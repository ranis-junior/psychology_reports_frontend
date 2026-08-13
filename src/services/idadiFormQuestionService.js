import httpClient from '@/utils/httpClient.js';

export const IdadiFormQuestionService = {
    async getIdadiFormQuestions(idPatient, initialAgeRange, finalAgeRange) {
        return await httpClient.get(
            `/api/idadi-form-question/between-age/?id_patient=${idPatient}&initial_age_range=${initialAgeRange}&final_age_range=${finalAgeRange}`);
    },
};