<script setup>
import {onBeforeUnmount, onMounted, reactive, ref, watch, shallowRef} from "vue"
import {usePatients} from '@/stores/patients'
import {usePatientRecords} from '@/stores/patientRecords.js'
import {storeToRefs} from "pinia"
import DatePick from "@/components/DatePick.vue"
import CardForm from "@/components/CardForm.vue"
import {useRouter} from "vue-router"
import ImageCropper from "@/components/ImageCropper.vue"
import {calculateHashForPatient, downloadImageFromURL, downloadPDFFromURL} from "@/utils/helpers.js"
import moment from "moment"
import {useIdadi} from "@/stores/idadi.js"
import {useIdadiDomains} from "@/stores/idadiDomains.js"
import IdadiFormQuestions from "@/components/IdadiFormQuestions.vue";
import Pti from "@/views/Pti.vue";

const router = useRouter()
const props = defineProps({
  idPatient: {
    type: Number,
  },
})

onBeforeUnmount(() => {
  patient.value = {}
  idadi.value = {}
  patientRecord.value = {}
  idadiDomains.value = []
})

onMounted(async () => {
  if (props.idPatient) {
    loadingPatient.value = true
    try {
      const calls = [
        loadPatientById(props.idPatient),
        loadPatientRecordFromIdPatient(props.idPatient),
        loadIdadiDomains(),
        loadIdadiFromIdPatient(props.idPatient),
      ]
      const results = await Promise.allSettled(calls)
      for (const result of results) {
        if (result.status === 'rejected') {
          const error = result.reason
          if (error.status !== 404) {
            console.error(error)
            errorAlertPatientRecord.value = true
            errorCode.value = error.status
            console.error(error)
          }
        }
      }
    } catch (error) {
      if (error.status !== 404) {
        console.error(error)
        errorAlertPatientRecord.value = true
        errorCode.value = error.status
      }
    } finally {
      loadingPatient.value = false
      buildIdadiList(idadi.value, idadiDomains.value)
    }
  }
  if (patients.value.length === 0) {
    // reached when the patientDetail is called directly from URL
    await loadPatientsFromPsychologist(1)
  }
  for (const pt of patients.value) {
    pt.hash = await calculateHashForPatient(pt)
  }
})


// idadi map
const idadiValuesList = reactive([])
// store declarations
const idadiStore = useIdadi()
const idadiDomainsStore = useIdadiDomains()
const patientsStore = usePatients()
const patientRecordStore = usePatientRecords()

let {loadIdadiFromIdPatient, updateIdadi, saveIdadi, generateReport, getStatusReport, deleteIdadi} = idadiStore
let {idadi} = storeToRefs(idadiStore)
let {loadIdadiDomains} = idadiDomainsStore
let {idadiDomains} = storeToRefs(idadiDomainsStore)

let {
  loadPatientById,
  uploadProfileImage,
  updatePatient,
  savePatient,
  deletePatient,
  loadPatientsFromPsychologist
} = patientsStore
let {patient, patients} = storeToRefs(patientsStore)

let {
  loadPatientRecordFromIdPatient,
  updatePatientRecord,
  savePatientRecord,
  deletePatientRecord,
  getPatientRecordFromIdPatient
} = patientRecordStore
let {patientRecord} = storeToRefs(patientRecordStore)

const rules = {
  required: value => !!value || 'Obrigatório',
}
const gender = [
  {gender: 'male', label: 'Masculino'},
  {gender: 'female', label: 'Feminino'},
]
const snackbar = ref(false)
//loading control
const loadingPatient = ref(false)
const loadingPatientImageProfile = ref(false)
const loadingPatientRecord = ref(false)
const loadingIdadiValues = ref(false)
const loadingCopyPatientRecord = ref(false)
const loadingIdadiReport = ref(false)

//form
const idadiValuesFormValid = ref(false)
const patientRecordFormValid = ref(false)
const patientFormValid = ref(false)

const btnShowImageCropper = ref(null)
const btnShowIdadiQuestionForm = shallowRef(false)

// message and error alerts
const saveAlertPatient = ref(false)
const saveAlertPatientRecord = ref(false)
const saveAlertIdadiValues = ref(false)
const saveAlertPatientImageProfile = ref(false)
const errorAlertPatient = ref(false)
const errorAlertPatientRecord = ref(false)
const errorAlertIdadiValues = ref(false)
const errorAlertPatientImageProfile = ref(false)
const errorCode = ref(0)

// expand view control
const expandedPatientRecord = ref(false)
const expandedIdadiValuesRecord = ref(false)

const patientIdToCopyFrom = ref(null)
const profileImageUpload = ref(null)

watch(idadi, async (newValue, _) => {
  buildIdadiList(newValue, idadiDomains.value)
})

async function onSubmitPatient() {
  if (!patientFormValid.value) return
  loadingPatient.value = true
  saveAlertPatient.value = false
  errorAlertPatient.value = false

  try {
    if (!props.idPatient) {
      // @TODO replace the id_psychologist with a propper one
      let savedPatient = {
        "id_psychologist": 1,
        ...patient.value,
      }
      savedPatient = await savePatient(savedPatient)
      const hash = await calculateHashForPatient(savedPatient)
      const imageFile = await downloadImageFromURL(getAvatarLinkForHash(hash))
      await uploadProfileImage(savedPatient.id, imageFile)
      await loadPatientById(savedPatient.id)
      await loadIdadiDomains()
      buildIdadiList(idadi.value, idadiDomains.value)
      await onSubmitIdadiValues()
    } else {
      await updatePatient(patient.value)
    }
    saveAlertPatient.value = true
  } catch (error) {
    console.error(error)
    errorCode.value = error.status
    errorAlertPatient.value = true
  }
  loadingPatient.value = false
}

async function onSubmitPatientRecord() {
  if (!patientRecordFormValid.value) return
  loadingPatientRecord.value = true
  saveAlertPatientRecord.value = false
  errorAlertPatientRecord.value = false

  try {
    if (patientRecord.value.id) {
      await updatePatientRecord(patientRecord.value)
    } else {
      await savePatientRecord({
        "id_patient": patient.value.id,
        ...patientRecord.value
      })
      await loadPatientRecordFromIdPatient(patient.value.id)
    }
    saveAlertPatientRecord.value = true
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
      errorCode.value = error.status
      errorAlertPatientRecord.value = true
    }
  }
  loadingPatientRecord.value = false
}

async function onSubmitIdadiValues() {
  if (!idadiValuesFormValid.value) return
  loadingIdadiValues.value = true
  saveAlertIdadiValues.value = false
  errorAlertIdadiValues.value = false

  try {
    if (idadi.value.id) {
      const db_idadi = {
        id: idadi.value.id,
        id_patient: patient.value.id,
        protocol_age: idadi.value.protocol_age || 0,
        values: idadiValuesList.map(item => ({
          id: item.id,
          raw_score: item.raw_score,
          id_domain: item.id_domain,
        })),
      }
      await updateIdadi(db_idadi)
      await loadIdadiFromIdPatient(patient.value.id)
    } else {
      const db_idadi = {
        id_patient: patient.value.id,
        values: idadiValuesList.map(item => ({
          raw_score: item.raw_score,
          id_domain: item.id_domain
        })),
      }
      await saveIdadi(db_idadi)
      await loadIdadiFromIdPatient(patient.value.id)
    }
    saveAlertIdadiValues.value = true
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
      errorCode.value = error.status
      errorAlertIdadiValues.value = true
    }
  }
  loadingIdadiValues.value = false
}

async function copyRecordFromAnotherPatient() {
  loadingCopyPatientRecord.value = true
  if (!patientIdToCopyFrom.value) {
    alert("É necessário selecionar um paciente para copiar os dados!")
    return
  }
  try {
    let patientRecordToCopyFrom = await getPatientRecordFromIdPatient(patientIdToCopyFrom.value)
    let {id, id_patient, ...recordToCopyFrom} = patientRecordToCopyFrom
    patientRecord.value = recordToCopyFrom
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
      errorCode.value = error.status
      errorAlertPatientRecord.value = true
    }
  }
  loadingCopyPatientRecord.value = false
}

async function deletePatientData() {
  try {
    if (patientRecord.value.id) {
      await deletePatientRecord(patientRecord.value.id)
    }
    if (idadi.value.id) {
      await deleteIdadi(idadi.value.id)
    }
    await deletePatient(patient.value.id)
    await router.replace({path: '/'})
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
      errorAlertPatient.value = true
      errorCode.value = error.status
    }
  }
}

async function uploadProfileImageEvent({image}) {
  loadingPatientImageProfile.value = true
  try {
    await uploadProfileImage(patient.value.id, image)
    await loadPatientById(patient.value.id)
    saveAlertPatientImageProfile.value = true
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
      errorAlertPatientImageProfile.value = true
      errorCode.value = error.status
    }
  } finally {
    profileImageUpload.value = null
    loadingPatientImageProfile.value = false
  }
}

async function removeImageProfile() {
  loadingPatientImageProfile.value = true
  const hash = await calculateHashForPatient(patient.value)
  const imageFile = await downloadImageFromURL(getAvatarLinkForHash(hash))
  await uploadProfileImage(patient.value.id, imageFile)
  await loadPatientById(patient.value.id)
  loadingPatientImageProfile.value = false
  saveAlertPatientImageProfile.value = true
  snackbar.value = true
}

function getAvatarLinkForHash(hash) {
  return `https://robohash.org/${hash}?set=set4`
}

function buildIdadiList(idadi, domains) {
  idadiValuesList.length = 0
  if (!idadi.id || idadi.values.length === 0) {
    for (const domain of domains) {
      idadiValuesList.push({
        id_domain: domain.id,
        name: domain.name,
        id_patient: props.idPatient,
        raw_score: 0,
      })
    }
  } else {
    for (const domain of domains) {
      const value = idadi.values.find(item => item.domain.id === domain.id)
      idadiValuesList.push({
        id: value.id,
        id_domain: domain.id,
        name: domain.name,
        id_patient: props.idPatient,
        raw_score: value?.raw_score,
        standard_score: value?.standard_score,
      })
    }
  }
}

const generateIdadiReport = async () => {
  try {
    loadingIdadiReport.value = true
    const generated_task = await generateReport(props.idPatient)
    const reportIntervalId = setInterval(async () => {
      try {
        const response = await getStatusReport(generated_task['task_id'])
        if (response.status_code !== 202) {
          clearInterval(reportIntervalId)
          if (response.status_code === 200) {
            await downloadPDFFromURL(response['result'], 'idadi_report')
            loadingIdadiReport.value = false
          }
        }
      } catch (error) {
        if (error.status === 500) {
          console.error(error)
          errorAlertIdadiValues.value = true
          errorCode.value = error.status
        }
        clearInterval(reportIntervalId)
        loadingIdadiReport.value = false
      }
    }, 1000)
  } catch (error) {
    if (error.status !== 404) {
      console.error(error)
      errorAlertIdadiValues.value = true
      errorCode.value = error.status
      loadingIdadiReport.value = false
    }
  }
}

</script>

<template>
  <div>
    <v-snackbar
        v-model="snackbar"
        timeout="5000"
    >
      Foto removida, adicionado imagem padrão!

      <template v-slot:actions>
        <v-btn
            color="pink"
            variant="text"
            @click="snackbar = false"
        >
          Fechar
        </v-btn>
      </template>
    </v-snackbar>
    <div class="mb-3 d-flex justify-start justify-space-between">
      <v-btn prepend-icon="mdi-keyboard-backspace" density="compact" color="purple" rounded variant="plain"
             @click="$router.replace('/')">
        <h3>Voltar</h3>
      </v-btn>
      <v-dialog max-width="500">
        <template v-slot:activator="{ props: activatorProps }">
          <v-btn :disabled="!patient.id" v-bind="activatorProps" append-icon="mdi-trash-can" density="compact"
                 color="red" rounded
                 variant="outlined">
            <h3>Excluir Paciente</h3>
          </v-btn>
        </template>

        <template v-slot:default="{ isActive }">
          <v-card title="Dialog">
            <v-card-text>
              Tem certeza que deseja excluir este paciente? Todos os dados serão apagados de forma
              <h3 style="display: inline"><b>irreversível</b></h3>.
            </v-card-text>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                  text="Cancelar"
                  @click="isActive.value = false"
              ></v-btn>
              <v-btn
                  text="excluir"
                  @click="() => {isActive.value = false; deletePatientData()}"
              ></v-btn>
            </v-card-actions>
          </v-card>
        </template>
      </v-dialog>
    </div>
    <v-dialog :activator="btnShowImageCropper" persistent>
      <template v-slot:default="{ isActive }">
        <v-card
            prepend-icon="mdi-image"
            title="Selecione uma foto"
        >
          <ImageCropper @update:cropped-data="image => profileImageUpload = image"/>
          <template v-slot:actions>
            <div>
              <v-btn
                  class="ml-auto"
                  text="Salvar"
                  :disabled="!profileImageUpload"
                  @click="async () => {
                    isActive.value = false;
                    await uploadProfileImageEvent(profileImageUpload)
                  }"
              ></v-btn>
              <v-btn
                  class="ml-auto"
                  text="Fechar"
                  @click="() => {
                    isActive.value = false;
                    profileImageUpload = null
                  }"
              ></v-btn>
            </div>
          </template>
        </v-card>
      </template>
    </v-dialog>
    <CardForm :save-alert="saveAlertPatientImageProfile" :error-alert="errorAlertPatientImageProfile"
              :loading="loadingPatientImageProfile">
      <template #title>
        Imagem do Perfil
      </template>
      <div v-if="!loadingPatient" class="d-flex flex-column align-center">
        <v-avatar v-if="patient.id" size="200" :image="patient.photo" class="avatar-border"/>
        <v-avatar v-else size="200" class="avatar-border" style="background-color: lightgrey">
        </v-avatar>
        <div class="profile-image-btn-container">
          <v-btn :disabled="!patient.id" :loading="loadingPatientImageProfile" prepend-icon="mdi-upload"
                 density="compact" color="green" rounded
                 variant="flat"
                 style="flex: 1" ref="btnShowImageCropper">
            <h3>Adicionar Foto</h3>
          </v-btn>
          <v-btn :disabled="!patient.id || !patient.photo" :loading="loadingPatientImageProfile"
                 append-icon="mdi-trash-can"
                 @click="removeImageProfile"
                 density="compact" color="red" rounded
                 variant="flat" style="flex: 1">
            <h3>Remover Foto</h3>
          </v-btn>
        </div>
      </div>
      <div v-else class="ma-3">
        <v-skeleton-loader type="card"></v-skeleton-loader>
      </div>
    </CardForm>
    <v-divider class="my-5"/>
    <v-form v-model="patientFormValid" @submit.prevent="onSubmitPatient">
      <CardForm :loading="loadingPatient" v-model:error-alert="errorAlertPatient" v-model:save-alert="saveAlertPatient"
                v-model:error-code="errorCode">
        <template #title>
          Dados do Paciente
        </template>

        <v-row density="compact" class="px-2 mx-xl-6">
          <v-col cols="12">
            <v-text-field
                v-model="patient.name"
                :rules="[rules.required]"
                density="comfortable"
                label="Nome"
                variant="outlined"
                clearable
            ></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <DatePick
                v-model="patient.birth_date"
                label="Nascimento"
                :rules="[rules.required]"
                density="comfortable"
                data-type="text"
            />
          </v-col>

          <v-col cols="12" sm="6">
            <v-select
                v-model="patient.gender"
                :items="gender"
                item-title="label"
                item-value="gender"
                :rules="[rules.required]"
                density="comfortable"
                label="Gênero"
                variant="outlined"
            ></v-select>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field
                v-model="patient.mother"
                density="comfortable"
                label="Mãe"
                variant="outlined"
                clearable
            ></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field
                v-model="patient.mother_profession"
                density="comfortable"
                label="Profissão da Mãe"
                variant="outlined"
                clearable
            ></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field
                v-model="patient.father"
                density="comfortable"
                label="Pai"
                variant="outlined"
                clearable
            ></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field
                v-model="patient.father_profession"
                density="comfortable"
                label="Profissão do Pai"
                variant="outlined"
                clearable
            ></v-text-field>
          </v-col>
        </v-row>
        <template #actions>
          <v-btn
              :disabled="!patientFormValid"
              :loading="loadingPatient"
              color="success"
              size="large"
              type="submit"
              variant="elevated"
              block
          >
            <span v-if="idPatient">Atualizar</span>
            <span v-else>Salvar</span>
          </v-btn>
        </template>
      </CardForm>
    </v-form>
    <v-divider class="my-5"/>
    <v-form v-model="patientRecordFormValid" @submit.prevent="onSubmitPatientRecord">
      <CardForm :loading="loadingPatientRecord" v-model:error-alert="errorAlertPatientRecord"
                v-model:save-alert="saveAlertPatientRecord"
                v-model:error-code="errorCode" can-expand :expanded="expandedPatientRecord">
        <template #title>
          Relatório de Avaliação Comportamental
        </template>

        <v-row density="compact" class="px-2">
          <v-col cols="12" sm="3" class="mb-3">
            <v-tooltip text="Clique para copiar os dados de outro paciente." location="top">
              <template v-slot:activator="{ props }">
                <v-btn :disabled="!patientIdToCopyFrom" @click="copyRecordFromAnotherPatient" v-bind="props"
                       append-icon="mdi-content-copy" :loading="loadingCopyPatientRecord"
                       color="purple" rounded variant="outlined" block>
                  Copiar dados
                </v-btn>
              </template>
            </v-tooltip>
          </v-col>
          <v-col cols="12" sm="9">
            <v-select v-model="patientIdToCopyFrom"
                      :items="patients.map(x => ({id: x.id, name: x.name, photo: x.photo, hash: x.hash}))"
                      item-title="name" label="Pacientes" item-value="id"
                      variant="outlined" clearable>
              <template v-slot:item="{ props: itemProps, item }">
                <v-list-item v-bind="itemProps">
                  <template #append>
                    <v-avatar size="60">
                      <v-img v-if="item.raw.photo" :src="item.raw.photo"/>
                      <v-img v-else :src="getAvatarLinkForHash(item.raw.hash)"/>
                    </v-avatar>
                  </template>
                </v-list-item>
              </template>
            </v-select>
          </v-col>
          <v-col cols="12">
            <v-textarea
                v-model="patientRecord.demand_description"
                density="comfortable"
                label="Descrição da Demanda"
                variant="outlined"
                counter
                auto-grow
                prepend-inner-icon="mdi-comment"
                bg-color="amber-lighten-4"
                color="orange orange-darken-4"
                clearable
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-textarea
                v-model="patientRecord.instruments_used"
                density="comfortable"
                label="Instrumentos Utilizados"
                variant="outlined"
                counter
                auto-grow
                prepend-inner-icon="mdi-comment"
                bg-color="amber-lighten-4"
                color="orange orange-darken-4"
                clearable
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-textarea
                v-model="patientRecord.idadi_analysis"
                density="comfortable"
                label="Idadi Análise"
                variant="outlined"
                counter
                auto-grow
                prepend-inner-icon="mdi-comment"
                bg-color="amber-lighten-4"
                color="orange orange-darken-4"
                clearable
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-textarea
                v-model="patientRecord.anamnese_analysis"
                density="comfortable"
                label="Anamnese Análise"
                variant="outlined"
                counter
                auto-grow
                prepend-inner-icon="mdi-comment"
                bg-color="amber-lighten-4"
                color="orange orange-darken-4"
                clearable
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-textarea
                v-model="patientRecord.anamnese_result"
                density="comfortable"
                label="Anamnese Resultados"
                variant="outlined"
                counter
                auto-grow
                prepend-inner-icon="mdi-comment"
                bg-color="amber-lighten-4"
                color="orange orange-darken-4"
                clearable
            ></v-textarea>
          </v-col>

          <v-col cols="12">
            <v-textarea
                v-model="patientRecord.conclusion"
                density="comfortable"
                label="Conclusão"
                variant="outlined"
                counter
                auto-grow
                prepend-inner-icon="mdi-comment"
                bg-color="amber-lighten-4"
                color="orange orange-darken-4"
                clearable
            ></v-textarea>
          </v-col>
        </v-row>
        <template #actions>
          <v-btn
              :disabled="!patientRecordFormValid || !patient.id"
              :loading="loadingPatientRecord"
              color="success"
              size="large"
              type="submit"
              variant="elevated"
              block
          >
            <span v-if="patientRecord.id">Atualizar</span>
            <span v-else>Salvar</span>
          </v-btn>
        </template>
      </CardForm>
    </v-form>
    <v-divider class="my-5"/>
    <v-form v-model="idadiValuesFormValid" @submit.prevent="onSubmitIdadiValues">
      <CardForm :loading="loadingIdadiValues" v-model:error-alert="errorAlertIdadiValues"
                v-model:save-alert="saveAlertIdadiValues"
                v-model:error-code="errorCode" can-expand :expanded="expandedIdadiValuesRecord">
        <template #title>
          IDADI
        </template>
        <v-row density="compact" class="px-12 mb-2 justify-xl-center">
          <v-col>
            <div class="text-center px-4">
              <v-dialog
                  v-model="btnShowIdadiQuestionForm"
                  transition="dialog-bottom-transition"
                  fullscreen
                  :content-props="{ style: { overflowY: 'hidden' } }"
              >
                <template v-slot:activator="{ props: activatorProps }">
                  <v-btn
                      :disabled="!patientRecordFormValid || !patient.id || !idadi.id"
                      prepend-icon="mdi-form-select"
                      size="large"
                      color="purple"
                      text="Abrir questionário Idadi"
                      v-bind="activatorProps"
                      rounded
                      block
                  ></v-btn>
                </template>
                <v-card style="overflow-y: hidden">
                  <v-toolbar border rounded color="purple">
                    <v-btn
                        icon="mdi-close"
                        @click="btnShowIdadiQuestionForm = false"
                    ></v-btn>
                    <v-toolbar-title>Idadi - Questionário</v-toolbar-title>
                  </v-toolbar>
                  <div class="overflow-hidden">
                    <IdadiFormQuestions :idPatient="patient.id"/>
                  </div>
                </v-card>
              </v-dialog>
            </div>
          </v-col>
        </v-row>
        <v-row density="compact" class="px-2 mb-2 justify-xl-center">
          <v-col cols="12" sm="6" class="mt-3" xl="3">
            <v-text-field
                :model-value="moment(idadi.application_date || new Date(), 'YYYY-MM-DD').format('DD/MM/YYYY')"
                hide-details
                variant="outlined" readonly append-inner-icon="mdi-calendar" label="Ultima alteração:"/>
          </v-col>
          <v-col cols="12" sm="6" xl="3" class="mt-3">
            <v-number-input
                v-model="idadi.protocol_age"
                hide-details
                clearable
                control-variant="hidden"
                variant="outlined" append-inner-icon="mdi-clock-time-eight-outline"
                label="Idade do protocolo:"/>
          </v-col>
        </v-row>
        <v-divider thickness="5"/>
        <div v-if="$vuetify.display.width > 600">
          <v-row density="compact" class="px-2 justify-xl-center">
            <v-table class="w-xl-75 w-sm-100">
              <thead>
              <tr>
                <th class="text-left">
                  Domínios de Desenvolvimento
                </th>
                <th class="text-left">
                  Avaliação / Escore Bruto
                </th>
                <th class="text-left">
                  Escore Padronizado
                </th>
              </tr>
              </thead>
              <tbody>
              <tr
                  v-for="item in idadiValuesList"
                  :key="item.id_domain"
              >
                <td>{{ item.name }}</td>
                <td>
                  <v-col class="pa-0" xl="8">
                    <v-number-input
                        v-model="item.raw_score"
                        variant="outlined"
                        density="compact"
                        control-variant="split"
                        hide-details
                        single-line
                        class="pt-0"
                    >
                      <template #label>
                        <span class="d-sr-only">Escore bruto de {{ item.name }}</span>
                      </template>
                    </v-number-input>
                  </v-col>
                </td>
                <td>
                  <v-col class="pa-0" xl="8">
                    <v-number-input
                        v-model="item.standard_score"
                        variant="outlined"
                        readonly
                        density="compact"
                        control-variant="split"
                        hide-details
                        single-line
                        class="pt-0"
                    >
                      <template #label>
                        <span class="d-sr-only">Escore padronizado de {{ item.name }}</span>
                      </template>
                    </v-number-input>
                  </v-col>
                </td>
              </tr>
              </tbody>
            </v-table>
          </v-row>
        </div>
        <div v-else class="w-100">
          <v-card v-for="item in idadiValuesList" :key="item.name" class="mb-2">
            <v-card-text>
              <div class="mb-2"><strong>{{ item.name }}</strong></div>

              <div class="d-flex align-center mb-1">
                <span class="text-caption flex-shrink-0 me-2">Escore Padronizado</span>
                <span>{{ item.standard_score }}</span>
              </div>

              <div class="d-flex align-center">
                <span class="text-caption flex-shrink-0 me-2">Avaliação / Escore Bruto:</span>
                <v-number-input
                    variant="outlined"
                    density="compact"
                    control-variant="split"
                    :precision="1"
                    hide-details
                    single-line
                    v-model="item.raw_score"
                    class="pt-0"
                >
                  <template #label>
                    <span class="d-sr-only">Escore bruto de {{ item.name }}</span>
                  </template>
                </v-number-input>
              </div>
            </v-card-text>
          </v-card>
        </div>
        <template #actions>
          <v-row density="compact" class="px-2 mx-xl-6">
            <v-col cols="12" sm="6">
              <v-btn
                  :disabled="!patientRecordFormValid || !patient.id"
                  :loading="loadingPatientRecord"
                  color="success"
                  size="large"
                  type="submit"
                  variant="elevated"
                  block
              >
                <span v-if="idadi && idadi.id">Calcular e Atualizar</span>
                <span v-else>Calcular e Salvar</span>
              </v-btn>
            </v-col>
            <v-col cols="12" sm="6">
              <v-btn
                  :disabled="!patientRecordFormValid || !patient.id"
                  :loading="loadingIdadiReport"
                  color="success"
                  size="large"
                  variant="elevated"
                  @click="generateIdadiReport"
                  block
              >
                Gerar Relatório
              </v-btn>
            </v-col>
          </v-row>
        </template>
      </CardForm>
    </v-form>
    <v-divider class="my-5"/>
    <v-form>
      <CardForm>
        <template #title>
          PTI - Programa de Terapia Individualizado
        </template>
        <Pti/>
        <template #actions>
          <v-row density="compact" class="px-2 mx-xl-6">

          </v-row>
        </template>
      </CardForm>
    </v-form>

  </div>
</template>

<style scoped>
/* Ensure touch targets are large enough */
:deep(.v-btn) {
  min-height: 50px;
}

.profile-image-btn-container {
  display: flex;
  flex-flow: row;
  width: 60%;
  justify-content: center;
  column-gap: 1rem;
  margin-top: 2rem;
}

@media (max-width: 600px) {
  .profile-image-btn-container {
    flex-direction: column;
    width: 90%;
    align-content: center;
    row-gap: 0.5rem;
    margin-top: 1rem;
  }
}

@media (min-width: 1024px) {
  .profile-image-btn-container {
    width: 35%;
    column-gap: 5rem;
  }
}

.avatar-border {
  border: var(--avatar-border-solid) var(--color-avatar-border);
  box-shadow: var(--avatar-box-shadow) var(--color-avatar-box-shadow) !important;
}
</style>
