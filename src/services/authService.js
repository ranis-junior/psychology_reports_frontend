import httpClient from '@/utils/httpClient.js'

export const AuthService = {
    register(user) {
        return httpClient.post('/api/auth/register/user', JSON.stringify(user), {
            'Content-Type': 'application/json',
        })
    },
    verifyEmail(token) {
        return httpClient.post('/api/auth/verify/email', JSON.stringify({token}), {
            'Content-Type': 'application/json',
        })
    },
    async login(username, password) {
        const form = new URLSearchParams({username, password})
        const response = await httpClient.post('/api/auth/token', form, {
            'Content-Type': 'application/x-www-form-urlencoded',
        })
        localStorage.setItem('authToken', response.access_token)
        return response
    },
    logout() {
        localStorage.removeItem('authToken')
    },
    isAuthenticated() {
        const token = localStorage.getItem('authToken')
        if (!token) return false

        try {
            const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
            if (payload.exp > Date.now() / 1000) return true
        } catch (error) {
            // Token inválido ou malformado.
        }

        this.logout()
        return false
    },
}
