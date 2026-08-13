import {defineStore} from 'pinia'
import {IdadiFormQuestionAnswerService} from "@/services/idadiFormQuestionAnswerService.js";

export const useIdadiFormQuestionAnswer = defineStore('idadiFormQuestionAnswer', () => {
    const getIdadiFormAnswers = async (idPatient) => {
        return await IdadiFormQuestionAnswerService.getIdadiFormQuestionsAnswer(idPatient)
    }
    const saveIdadiFormAnswer = async (answerList) => {
        await IdadiFormQuestionAnswerService.saveIdadiFormQuestionsAnswer(answerList)
    }

    const updateIdadiFormAnswer = async (answerList) => {
        await IdadiFormQuestionAnswerService.updateIdadiFormQuestionsAnswer(answerList)
    }

    const deleteAllAnswers = async (idPatient) => {
        await IdadiFormQuestionAnswerService.deleteAllAnswers(idPatient)
    }

    return {
        getIdadiFormAnswers,
        saveIdadiFormAnswer,
        updateIdadiFormAnswer,
        deleteAllAnswers,
    }
})
