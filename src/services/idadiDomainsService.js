import httpClient from '@/utils/httpClient.js';

export const IdadiDomainsService = {
    async getIdadiDomains() {
        return await httpClient.get('/api/idadi-domains/');
    },
};