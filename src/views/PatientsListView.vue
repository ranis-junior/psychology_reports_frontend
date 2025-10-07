<script setup>
import {usePatients} from '@/stores/patients'
import {onMounted} from "vue";
import {storeToRefs} from "pinia";
import PatientCard from "@/components/PatientCard.vue";

let patientsStore = usePatients();
let {loadPatientsFromPsychologist} = patientsStore
let {patients} = storeToRefs(patientsStore);

onMounted(async () => {
  await loadPatientsFromPsychologist(1)
})
// @TODO make the patient card not working with a list, but with a object, then put it on a v-for=patients
</script>

<template>
  <div>
    <div class="mb-3">
      <v-btn
          size="large"
          block
          append-icon="mdi-account-plus"
          color="purple"
          rounded variant="elevated"
          @click="() => $router.push({name: 'patientDetail'})"
      >Cadastrar Novo
      </v-btn>
    </div>
    <PatientCard :patients="patients" @selected="id => $router.push({name: 'patientDetail', params: {idPatient: id}})"/>
  </div>
</template>

<style scoped>

</style>