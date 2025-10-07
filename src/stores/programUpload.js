import {ref} from 'vue'
import {defineStore} from 'pinia'
import {ProgramUploadService} from "@/services/programUploadService.js";

export const useProgramUpload = defineStore('programUpload', () => {
    const programs = ref([])

    const loadProgramsFromPsychologistId = async (idPsychologist) => {
        programs.value = await ProgramUploadService.getProgramUpload(idPsychologist);
    }

    const uploadProgramsPDF = async (idPsychologist, files) => {
        return await ProgramUploadService.uploadProgramsPDF(idPsychologist, files);
    }

    const uploadProgramsImage = async (idPsychologist, files) => {
        return await ProgramUploadService.uploadProgramsImage(idPsychologist, files);
    }

    const uploadProgramsImageURL = async (idPsychologist, urls) => {
        return await ProgramUploadService.uploadProgramsImageURL(idPsychologist, urls);
    }

    const deletePrograms = async (idProgram) => {
        await ProgramUploadService.deleteProgram(idProgram);
    }

    const duplicateProgram = async (idProgram) => {
        await ProgramUploadService.duplicateProgram(idProgram);
    }

    const generateMergedPDFs = async (idPsychologist, files) => {
        return await ProgramUploadService.generateMergedPDFs(idPsychologist, files);
    }
    return {
        programs,
        loadProgramsFromPsychologistId,
        deletePrograms,
        uploadProgramsPDF,
        uploadProgramsImage,
        uploadProgramsImageURL,
        generateMergedPDFs,
        duplicateProgram,
    }
})
