import {createRouter, createWebHistory} from 'vue-router'
import {AuthService} from '@/services/authService.js'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/login',
            name: 'login',
            component: () => import('../views/Login.vue'),
        },
        {
            path: '/register',
            name: 'register',
            component: () => import('../views/Register.vue'),
        },
        {
            path: '/verify-email',
            name: 'verifyEmail',
            component: () => import('../views/VerifyEmail.vue'),
        },
        {
            path: '/',
            name: 'listPatients',
            component: () => import('../views/PatientsListView.vue'),
        },
        {
            path: '/patientDetail/:idPatient(\\d+)?',
            name: 'patientDetail',
            component: () => import('../views/PatientDetail.vue'),
            props: route => ({
                idPatient: route.params.idPatient ? Number(route.params.idPatient) : undefined,
            }),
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

router.beforeEach((to) => {
    if (to.name === 'login') return AuthService.isAuthenticated() ? {name: 'listPatients'} : true
    if (to.name === 'register' || to.name === 'verifyEmail') return true
    if (!AuthService.isAuthenticated()) return {name: 'login', query: {redirect: to.fullPath}}
})

export default router
