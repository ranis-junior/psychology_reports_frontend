import httpClient from '@/utils/httpClient.js';

export const PatientService = {
    async getPatientByPsychologyId(id_psychologist) {
        return await httpClient.get(`/api/patients/from_psychologist/${id_psychologist}`);
    },
    async getPatientById(id_patient) {
        return await httpClient.get(`/api/patients/${id_patient}`);
    },
    async updatePatient(patient) {
        await httpClient.put(`/api/patients/${patient.id}`, JSON.stringify(patient), {
            "Content-Type": "application/json",
        });
    },
    async savePatient(patient) {
        return await httpClient.post('/api/patients/', JSON.stringify(patient), {
            'Content-Type': 'application/json',
        });
    },
    async deletePatient(idPatient) {
        await httpClient.delete(`/api/patients/${idPatient}`);
    },
    async uploadProfileImage(idPatient, image) {
        const formData = new FormData()
        formData.append('file', image)
        await httpClient.post(`/api/patients/upload/${idPatient}`, formData);
    },
};