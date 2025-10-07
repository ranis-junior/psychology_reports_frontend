import {ref} from 'vue'
import {defineStore} from 'pinia'
import {IdadiDomainsService} from "@/services/idadiDomainsService.js";

export const useIdadiDomains = defineStore('idadiDomains', () => {
    const idadiDomains = ref([])

    const loadIdadiDomains = async () => {
        idadiDomains.value = await IdadiDomainsService.getIdadiDomains();
    }

    return {idadiDomains, loadIdadiDomains}
})
