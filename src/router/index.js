import {createRouter, createWebHistory} from 'vue-router'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'listPatients',
            component: () => import('../views/PatientsListView.vue'),
        },
        {
            path: '/patientDetail/:idPatient(\\d+)?',
            name: 'patientDetail',
            component: () => import('../views/PatientDetail.vue'),
            props: true,
        },
        {
            path: '/programs',
            name: 'programs',
            component: () => import('../views/Programs.vue'),
            props: true,
        },
    ],
    scrollBehavior: () => ({top: 0}),
})

export default router
