import {ref} from 'vue'
import {defineStore} from 'pinia'
import {IdadiService} from "@/services/idadiService.js";

export const useIdadi = defineStore('idadi', () => {
    const idadi = ref({})

    const loadIdadiFromIdPatient = async (idPatient) => {
        idadi.value = await IdadiService.getIdadiFromIdPatient(idPatient);
    }

    const updateIdadi = async (idadi) => {
        await IdadiService.updateIdadi(idadi);
    }

    const saveIdadi = async (idadi) => {
        return await IdadiService.saveIdadi(idadi)
    }

    const deleteIdadi = async (idsIdadi) => {
        await IdadiService.deleteIdadi(idsIdadi)
    }

    const generateReport = async (idPatient) => {
        return await IdadiService.generateReport(idPatient);
    }

    const getStatusReport = async (idTask) => {
        return await IdadiService.getStatusReport(idTask);
    }

    return {
        idadi,
        loadIdadiFromIdPatient,
        updateIdadi,
        saveIdadi,
        deleteIdadi,
        generateReport,
        getStatusReport
    }
})
