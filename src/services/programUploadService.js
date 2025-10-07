import httpClient from '@/utils/httpClient.js';

export const ProgramUploadService = {
    async getProgramUpload(id_psychologist) {
        return await httpClient.get(`/api/programs/${id_psychologist}`);
    },
    async uploadProgramsPDF(idPsychologist, files) {
        const formData = new FormData()
        for (const file of files) {
            formData.append('files', file)
        }
        return await httpClient.post(`/api/programs/upload/pdf/${idPsychologist}`, formData);
    },
    async uploadProgramsImage(idPsychologist, files) {
        const formData = new FormData()
        for (const file of files) {
            formData.append('files', file)
        }
        return await httpClient.post(`/api/programs/upload/image/${idPsychologist}`, formData);
    },
    async uploadProgramsImageURL(idPsychologist, urls) {
        return await httpClient.post(`/api/programs/upload/image-link/${idPsychologist}`, JSON.stringify(urls), {
            "Content-Type": "application/json",
        });
    },
    async generateMergedPDFs(idPsychologist, files) {
        return await httpClient.post(`/api/programs/generate/${idPsychologist}`, JSON.stringify(files), {
            "Content-Type": "application/json",
        });
    },
    async deleteProgram(idProgram) {
        await httpClient.delete(`/api/programs/${idProgram}`);
    },
    async duplicateProgram(idProgram) {
        await httpClient.post(`/api/programs/duplicate/${idProgram}`);
    }
};