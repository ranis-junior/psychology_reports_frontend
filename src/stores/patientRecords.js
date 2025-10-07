import {ref} from 'vue'
import {defineStore} from 'pinia'
import {PatientRecordService} from "@/services/patientRecordService.js";

export const usePatientRecords = defineStore('patientRecords', () => {
    const patientRecord = ref({})

    const getPatientRecordFromIdPatient = async (idPatient) => {
        return await PatientRecordService.getPatientRecordFromPatientId(idPatient)
    }

    const loadPatientRecordFromIdPatient = async (idPatient) => {
        patientRecord.value = await getPatientRecordFromIdPatient(idPatient);
    }

    const updatePatientRecord = async (patient) => {
        await PatientRecordService.updatePatientRecord(patient);
    }

    const savePatientRecord = async (patient) => {
        return await PatientRecordService.savePatientRecord(patient)
    }

    const deletePatientRecord = async (idPatientRecord) => {
        await  PatientRecordService.deletePatientRecord(idPatientRecord)
    }

    return {patientRecord, loadPatientRecordFromIdPatient, getPatientRecordFromIdPatient, updatePatientRecord, savePatientRecord, deletePatientRecord}
})
