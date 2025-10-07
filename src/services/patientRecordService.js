import httpClient from '@/utils/httpClient.js';

export const PatientRecordService = {
    async getPatientRecordFromPatientId(idPatient) {
        return await httpClient.get(`/api/patient_records/${idPatient}`);
    },

    async updatePatientRecord(patientRecord) {
        await httpClient.put(`/api/patient_records/${patientRecord.id}`, JSON.stringify(patientRecord), {
            "Content-Type": "application/json",
        });
    },

    async savePatientRecord(patientRecord) {
        return await httpClient.post('/api/patient_records', JSON.stringify(patientRecord), {
            "Content-Type": "application/json",
        });
    },
    async deletePatientRecord(idPatientRecord) {
        await httpClient.delete(`/api/patient_records/${idPatientRecord}`);
    },
};