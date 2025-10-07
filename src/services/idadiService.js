import httpClient from '@/utils/httpClient.js';

export const IdadiService = {
    async getIdadiFromIdPatient(idPatient) {
        return await httpClient.get(`/api/idadi/${idPatient}`);
    },

    async updateIdadi(idadi) {
        await httpClient.put(`/api/idadi`, JSON.stringify(idadi), {
            'Content-Type': 'application/json',
        });
    },

    async saveIdadi(idadi) {
        return await httpClient.post('/api/idadi', JSON.stringify(idadi), {
            'Content-Type': 'application/json',
        });
    },
    async deleteIdadi(idIdadi) {
        await httpClient.delete(`/api/idadi/${idIdadi}`);
    },
    async generateReport(idPatient) {
        return await httpClient.get(`/api/idadi/report/generate/${idPatient}`);
    },
    async getStatusReport(idTask) {
        return await httpClient.get(`/api/idadi/report/status/${idTask}`);
    },
};