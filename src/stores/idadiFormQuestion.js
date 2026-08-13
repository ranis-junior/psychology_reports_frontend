import {defineStore} from 'pinia'
import {IdadiFormQuestionService} from "@/services/idadiFormQuestionService.js";

export const useIdadiFormQuestion = defineStore('idadiFormQuestion', () => {
    const getIdadiFormQuestions = async (idPatient, initialAgeRange, finalAgeRange) => {
        let values = await IdadiFormQuestionService.getIdadiFormQuestions(idPatient, initialAgeRange, finalAgeRange);
        const valuesWithoutAnswer = values.filter(item => item.answer == null)
        valuesWithoutAnswer.forEach(item => item.answer = {
            id_idadi_form_question: item.id,
            yes: false,
            no: false,
            maybe: false
        })
        values = values.sort((a, b) => a.id - b.id)
        const domains = values.reduce((acc, item) => {
            if (!acc.some(x => x.id === item.domain.id)) {
                acc.push(item.domain);
            }
            return acc;
        }, []);

        return domains.map(domain => ({
            domain,
            questions: values.filter(item => item.domain.id === domain.id)
        }))
    }
    const saveIdadiFormAnswer = async (idPatient, idadiFormAnswer) => {

    }

    const updateIdadiFormAnswer = async (idPatient, idadiFormAnswer) => {

    }

    const deleteIdadiFormAnswer = async (idIdadiFormAnswer) => {

    }

    return {
        getIdadiFormQuestions,
        saveIdadiFormAnswer,
        updateIdadiFormAnswer,
        deleteIdadiFormAnswer,
    }
})
