<script setup>
import {onMounted, ref, computed} from "vue";
import {useIdadiFormQuestion} from "@/stores/idadiFormQuestion.js";
import {useIdadiFormQuestionAnswer} from "@/stores/idadiFormQuestionAnswer.js";
import {useIdadi} from "@/stores/idadi.js";
import {storeToRefs} from "pinia";

const props = defineProps({
  idPatient: {
    type: Number,
  },
})

const idadiFormQuestionsStore = useIdadiFormQuestion()
const idadiFormQuestionsAnswerStore = useIdadiFormQuestionAnswer()

const idadiStore = useIdadi()

let {updateIdadi, loadIdadiFromIdPatient} = idadiStore
let {idadi} = storeToRefs(idadiStore)


const idadiFormQuestions = ref([])
const savingAnswers = ref(false)
const loadingQuestions = ref(false)
const openOptionsButtons = ref(false)

let {getIdadiFormQuestions} = idadiFormQuestionsStore
let {
  saveIdadiFormAnswer,
  updateIdadiFormAnswer,
  deleteAllAnswers
} = idadiFormQuestionsAnswerStore

const domainScores = computed(() => {
  return idadiFormQuestions.value.map(item => ({
    domain: item.domain,
    score: getScore(item.questions)
  }))
})


onMounted(async () => {
  if (props.idPatient) {
    loadingQuestions.value = true
    idadiFormQuestions.value = await getIdadiFormQuestions(props.idPatient, 4, 35)
    loadingQuestions.value = false
  } else {
    console.error("id_patient not specified")
    throw new Error("Must provide a valid id patient");
  }
})


async function handleSave() {
  savingAnswers.value = true
  const allQuestions = idadiFormQuestions.value.map(item => item.questions).flat()
  const updatedAnswers = allQuestions.filter(item => item.answer.id != null).map(item => item.answer)
  const newAnswers = allQuestions.filter(item => item.answer.id == null).map(item => item.answer)
  if (updatedAnswers.length > 0) {
    await updateIdadiFormAnswer(updatedAnswers)
  }
  if (newAnswers.length > 0) {
    newAnswers.forEach(item => item.id_patient = props.idPatient)
    await saveIdadiFormAnswer(newAnswers)
  }
  await persistIdadiScores()
  idadiFormQuestions.value = await getIdadiFormQuestions(props.idPatient, 4, 35)
  savingAnswers.value = false
}

async function persistIdadiScores() {
  try {
    const db_idadi = {
      "id": idadi.value.id,
      "id_patient": idadi.value.id_patient,
      "protocol_age": idadi.value.protocol_age,
      "application_date": idadi.value.application_date,
      values: []
    }
    for (const value of idadi.value.values) {
      const score = domainScores.value.filter(item => item.domain.id == value.domain.id)[0]
      value.raw_score = score.score

      db_idadi.values.push({
        "id": value.id,
        "raw_score": value.raw_score,
        "id_domain": value.domain.id,
      })
    }
    await updateIdadi(db_idadi)
    await loadIdadiFromIdPatient(props.idPatient)
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
    }
  }

}

async function handleResetAnswers() {
  savingAnswers.value = true
  await deleteAllAnswers(props.idPatient)
  idadiFormQuestions.value = await getIdadiFormQuestions(props.idPatient, 4, 35)
  await persistIdadiScores()
  savingAnswers.value = false
}

function getScore(questions) {
  let score = 0
  let maybeScore = 0
  for (const question of questions) {
    if (maybeScore >= 8) return score
    if (question.answer.yes) {
      score += 2
    }
    if (question.answer.maybe) {
      score += 1
      maybeScore += 1
      continue
    }
    maybeScore = 0
  }
  return score
}

function shouldDisableRow(question) {
  const initialAgeRange = question.initial_start_age_range
  const finalAgeRange = question.initial_end_age_range

  const protocolAge = idadi.value.protocol_age
  return !((protocolAge <= initialAgeRange) && (protocolAge >= finalAgeRange))
}

</script>

<template>
  <div v-if="loadingQuestions" class="container">
    <v-skeleton-loader
        class="mx-3 border"
        type="image, article"
    ></v-skeleton-loader>
  </div>
  <div class="container" v-else v-for="item in idadiFormQuestions">
    <div class="title">
      <h1><b>DOMÍNIO {{ item.domain.name }}</b></h1>
    </div>
    <div class="introduction">
      <div class="introduction-box border-opacity-100 border-right">
        <div class=" border-thin pa-1">
          <h2><b>Avalia as habilidades das crianças em interpretar e responder ao seu meio ambiente.</b></h2>
        </div>
        <div class="border-thin border-opacity-100 pa-1">
        <span>
          As habilidades cognitivas avaliadas pelo instrumento devem estar relacionadas com a formação de
          conceitos, simbolização, abstração, percepção, atenção, velocidade de processamento da informação,
          processamento visuoespacial, solução de problemas e memória
        </span>
        </div>
      </div>
      <div class="introduction-box border-left">
        <table class="info-table">
          <thead>
          <tr>
            <th colspan="2">Procure a idade em meses do(a) seu
              filho e o código correspondente às
              questões a serem respondidas.
            </th>
          </tr>
          <tr>
            <th>Idade em Meses</th>
            <th>Código do Item</th>
          </tr>

          </thead>
          <tbody>
          <tr>
            <td>36-41 meses</td>
            <td>C35 a C71</td>
          </tr>
          <tr>
            <td>42-47 meses</td>
            <td>C35 a C74</td>
          </tr>
          <tr>
            <td>48-53 meses</td>
            <td>C40 a C80</td>
          </tr>
          <tr>
            <td>54-59 meses</td>
            <td>C41 a C85</td>
          </tr>
          <tr>
            <td>60-65 meses</td>
            <td>C51 a C87</td>
          </tr>
          <tr>
            <td>66-72 meses</td>
            <td>C51 a C90</td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>
    <v-overlay
        v-model="savingAnswers"
        class="align-center justify-center"
        contained
        persistent
    >
      <v-progress-circular
          color="primary"
          size="128"
          width="10"
          indeterminate
      ></v-progress-circular>
    </v-overlay>

    <v-table class="questions-table">
      <colgroup>
        <col style="width: 6%">
        <col style="width: 3%">
        <col style="width: 75%">
        <col style="width: 5%">
        <col style="width: 2%">
        <col style="width: 3%">
        <col style="width: 6%">
      </colgroup>
      <thead>
      <tr>
        <th/>
        <th class="text-left">
          Cód
        </th>
        <th class="text-left">
          Verificar-se
        </th>
        <th class="text-left">
          Sim
        </th>
        <th class="text-left">
          As vezes
        </th>
        <th class="text-left">
          Ainda não
        </th>
        <th/>
      </tr>
      </thead>
      <tbody>
      <tr style="position: relative"
          v-for="(question, index) in item.questions"
          :key="question.id"
          :class="{ 'disabled-row': shouldDisableRow(question) }"
      >
        <td>
          <div
              v-if="index === 0 || question.initial_start_age_range !== item.questions[index - 1].initial_start_age_range">
            <v-icon>mdi-arrow-right</v-icon>
            <br/>
            {{ question.initial_start_age_range }} - {{ question.final_start_age_range }}
          </div>
        </td>
        <td>{{ question.code }}</td>
        <td>{{ question.description }}</td>
        <td>
          <v-checkbox
              :disabled="shouldDisableRow(question)"
              color="indigo"
              v-model="question.answer.yes"
              @change="v => {
                if(v.target.checked) {
                  question.answer.maybe = false
                  question.answer.no = false
                }
              }"
              hide-details
          ></v-checkbox>
        </td>
        <td>
          <v-checkbox
              :disabled="shouldDisableRow(question)"
              color="orange"
              v-model="question.answer.maybe"
              @change="v => {
                if(v.target.checked) {
                  question.answer.yes = false
                  question.answer.no = false
                }
              }"
              hide-details
          ></v-checkbox>
        </td>
        <td>
          <v-checkbox
              :disabled="shouldDisableRow(question)"
              color="red"
              v-model="question.answer.no"
              @change="v => {
                if(v.target.checked) {
                  question.answer.yes = false
                  question.answer.maybe = false
                }
              }"
              hide-details
          ></v-checkbox>
        </td>
        <td>
          <div
              v-if="(index !== item.questions.length - 1 && question.initial_end_age_range !== item.questions[index + 1].initial_end_age_range)
|| (index === item.questions.length - 1)">
            <v-icon color="red" size="28">mdi-alert-octagon</v-icon>
            <br/>
            {{ question.initial_end_age_range }} - {{ question.final_end_age_range }}
          </div>
        </td>
      </tr>
      </tbody>
      <tfoot>
      <tr>
        <td/>
        <td colspan="5">
          <div style="display: flex; justify-content: space-between;" class="px-6">
            <div><h3><b>Pontuação:</b></h3></div>
            <div><h3><b>{{ getScore(item.questions) }} Pontos</b></h3></div>
          </div>
        </td>
        <td/>
      </tr>
      </tfoot>
    </v-table>
  </div>
  <v-fab size="x-large" icon class="action-buttons" :loading="savingAnswers || loadingQuestions">
    <v-icon>{{ openOptionsButtons ? 'mdi-close' : 'mdi-plus' }}</v-icon>
    <v-speed-dial v-model="openOptionsButtons" location="left top" transition="fab-transition" activator="parent">
      <v-btn
          key="1"
          color="success"
          append-icon="mdi-content-save"
          rounded variant="elevated"
          size="large"
          density="comfortable"
          text="Salvar"
          @click="handleSave"
      ></v-btn>

      <v-btn
          key="2"
          color="warning"
          append-icon="mdi-delete-alert"
          rounded variant="elevated"
          size="large"
          density="comfortable"
          text="Apagar tudo"
          @click="handleResetAnswers"
      ></v-btn>
    </v-speed-dial>
  </v-fab>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  width: 100% !important;
  margin-top: 0.5rem;
  margin-bottom: 5rem;
}

.title {
  height: 5rem;
  background-color: var(--color-question-form-title-background);
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1px solid var(--color-question-form-border);
  border-radius: 10px;
}

.introduction {
  display: flex;
  width: 100%;
}

.introduction-box {
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 50%;
  padding: 0.3rem 0.5rem;
}

.border-right {
  border-right: 1px solid var(--color-question-form-border);
}

.border-left {
  border-left: 1px solid var(--color-question-form-border);
}

.info-table {
  border: 2px solid var(--color-question-form-border);
  border-collapse: collapse;
}

.info-table th, .info-table td {
  border: 1px solid #ccc;
  padding: 0.3rem;
  text-align: left;
}

/* Header ocupando todas as colunas */
.info-table thead > tr:first-child > th {
  text-align: center;
  background: var(--color-question-form-table-header-background);
  font-size: 1.1rem;
}

/* Header das colunas */
.info-table thead th {
  font-weight: bold;
}

/* Linhas ímpares (efeito zebra) */
.info-table tbody tr:nth-child(odd) {
  background: var(--color-question-form-odd-rows);
}

.questions-table {
  border: 1px solid var(--color-question-form-border);
}

.questions-table th, .questions-table td {
  border: 1px solid #ccc;
  text-align: left;
}

.questions-table td:first-child {
  text-align: center;
  border-top: none !important;
  border-bottom: none !important;
  background-color: white !important;
  padding: 0 !important;
}

.questions-table td:nth-child(2) {
  text-align: center;
  padding: 0 !important;
  font-weight: bold;
  font-style: italic;
}

.questions-table td:last-child {
  text-align: center;
  border-top: none !important;
  border-bottom: none !important;
  background-color: white !important;
  padding: 0 !important;
}

/* Header ocupando todas as colunas */
.questions-table thead > tr:first-child > th {
  background-color: var(--color-question-form-table-header-background);
  font-size: 1.1rem;
}

.questions-table thead > tr:first-child > th:first-child {
  background-color: transparent;
  border-top: none !important;
  border-bottom: none !important;
  border-left: none !important;
}

.questions-table thead > tr:first-child > th:last-child {
  background-color: transparent;
  border-top: none !important;
  border-bottom: none !important;
  border-right: none !important;
}

/* Header das colunas */
.questions-table thead th {
  font-weight: bold !important;
}

/* Linhas ímpares (efeito zebra) */
.questions-table tbody tr:nth-child(odd) {
  background: var(--color-question-form-odd-rows);
}

.action-buttons {
  position: fixed;
  right: 2.5rem;
  bottom: 2.5rem;
}

.disabled-row {
  opacity: 0.5;
  position: relative;
}

.disabled-row::after {
  user-select: none;
  background-color: rgba(255, 255, 255, 0.6); /* overlay igual aos cards disabled */
  z-index: 2;
}
</style>