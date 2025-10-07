import {ref} from 'vue'
import {defineStore} from 'pinia'
import {PatientService} from '@/services/patientService.js'

export const usePatients = defineStore('patients', () => {
    const patients = ref([])
    const patient = ref({})

    const getPatientsFromPsychologist = async (idPsychologist) => {
        return await PatientService.getPatientByPsychologyId(idPsychologist);
    }

    const getPatientById = async (idPatient) => {
        return await PatientService.getPatientById(idPatient);
    }

    const loadPatientsFromPsychologist = async (idPsychologist) => {
        patients.value = await getPatientsFromPsychologist(idPsychologist);
    }

    const loadPatientById = async (idPatient) => {
        patient.value = await getPatientById(idPatient);
    }

    const updatePatient = async (patient) => {
        await PatientService.updatePatient(patient);
    }

    const savePatient = async (patient) => {
        return await PatientService.savePatient(patient)
    }

    const deletePatient = async (idPatient) => {
        await PatientService.deletePatient(idPatient);
    }

    const uploadProfileImage = async (idPatient, image) => {
        await PatientService.uploadProfileImage(idPatient, image);
    }

    return {
        patients,
        patient,
        loadPatientsFromPsychologist,
        uploadProfileImage,
        loadPatientById,
        updatePatient,
        savePatient,
        deletePatient
    }
})
