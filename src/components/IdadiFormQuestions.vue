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

const virtualRows = computed(() => {
  const protocolAge = idadi.value.protocol_age
  return idadiFormQuestions.value.flatMap(item => [
    {type: 'domain', key: `domain-${item.domain.id}`, domain: item.domain},
    {type: 'header', key: `header-${item.domain.id}`},
    ...item.questions.map((question, index) => ({
      type: 'question', key: `question-${question.id}`, question,
      disabled: shouldDisableRow(question, protocolAge),
      showStart: index === 0 || question.initial_start_age_range !== item.questions[index - 1].initial_start_age_range,
      showEnd: index === item.questions.length - 1 || question.initial_end_age_range !== item.questions[index + 1].initial_end_age_range
    })),
    {type: 'score', key: `score-${item.domain.id}`, questions: item.questions}
  ])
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

function shouldDisableRow(question, protocolAge) {
  const initialAgeRange = question.initial_start_age_range
  const finalAgeRange = question.initial_end_age_range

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
  <div class="container" v-else>
    <v-virtual-scroll :items="virtualRows" item-key="key" :item-height="76" height="calc(100vh - 72px)" class="questions-scroll">
      <template #default="{ item }">
        <template v-if="item.type === 'domain'">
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
        </template>
        <div v-else-if="item.type === 'header'" class="question-row question-header">
          <div></div>
          <div>Cód</div>
          <div>Verificar-se</div>
          <div>Sim</div>
          <div>As vezes</div>
          <div>Ainda não</div>
          <div></div>
        </div>
        <div v-else-if="item.type === 'question'" class="question-row"
             :class="{ 'disabled-row': item.disabled }">
          <div class="age-marker">
            <div v-if="item.showStart">
              <v-icon>mdi-arrow-right</v-icon><br/>
              {{ item.question.initial_start_age_range }} - {{ item.question.final_start_age_range }}
            </div>
          </div>
          <div class="question-code">{{ item.question.code }}</div>
          <div>{{ item.question.description }}</div>
          <div>
            <v-checkbox :disabled="item.disabled" color="indigo" v-model="item.question.answer.yes"
                        @change="v => {
                          if (v.target.checked) {
                            item.question.answer.maybe = false
                            item.question.answer.no = false
                          }
                        }" hide-details></v-checkbox>
          </div>
          <div>
            <v-checkbox :disabled="item.disabled" color="orange" v-model="item.question.answer.maybe"
                        @change="v => {
                          if (v.target.checked) {
                            item.question.answer.yes = false
                            item.question.answer.no = false
                          }
                        }" hide-details></v-checkbox>
          </div>
          <div>
            <v-checkbox :disabled="item.disabled" color="red" v-model="item.question.answer.no"
                        @change="v => {
                          if (v.target.checked) {
                            item.question.answer.yes = false
                            item.question.answer.maybe = false
                          }
                        }" hide-details></v-checkbox>
          </div>
          <div class="age-marker">
            <div v-if="item.showEnd">
              <v-icon color="red" size="28">mdi-alert-octagon</v-icon><br/>
              {{ item.question.initial_end_age_range }} - {{ item.question.final_end_age_range }}
            </div>
          </div>
        </div>
        <div v-else-if="item.type === 'score'" class="question-row score-row">
          <div></div>
          <div class="score-content">
            <h3><b>Pontuação:</b></h3>
            <h3><b>{{ getScore(item.questions) }} Pontos</b></h3>
          </div>
          <div></div>
        </div>
      </template>
    </v-virtual-scroll>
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
  position: relative;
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

.questions-scroll {
  width: 100%;
}

.questions-scroll :deep(.v-virtual-scroll__container) {
  width: 100%;
}

.question-row {
  display: grid;
  grid-template-columns: minmax(56px, 4%) minmax(48px, 4%) minmax(220px, 1fr) repeat(3, minmax(72px, 7%)) minmax(60px, 4%);
  width: 100%;
  min-width: 640px;
  min-height: 64px;
}

.question-row > div {
  border: 1px solid #ccc;
  padding: 0 0.5rem;
  text-align: left;
  display: flex;
  align-items: center;
}

.question-row .age-marker {
  text-align: center;
  justify-content: center;
  padding: 0 0.25rem;
  background-color: white !important;
}

.question-row .question-code {
  text-align: center;
  justify-content: center;
  font-weight: bold;
  font-style: italic;
}

.question-header > div {
  background-color: var(--color-question-form-table-header-background);
  font-size: 1.1rem;
  font-weight: bold;
}

.question-header > div:first-child {
  background-color: transparent;
}

.question-header > div:last-child {
  background-color: transparent;
}

.score-row {
  grid-template-columns: minmax(56px, 4%) 1fr minmax(60px, 4%);
}

.score-content {
  justify-content: space-between;
  padding: 0 1.5rem !important;
}

.question-row:nth-child(odd):not(.question-header):not(.score-row) {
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
