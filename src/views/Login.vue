<script setup>
import {ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {AuthService} from '@/services/authService.js'

const router = useRouter()
const route = useRoute()
const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const login = async () => {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    await AuthService.login(username.value, password.value)
    const redirect = route.query.redirect
    await router.replace(typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
        ? redirect : {name: 'listPatients'})
  } catch (err) {
    error.value = err.status === 401 ? 'Usuário ou senha inválidos.'
        : err.status === 400 ? 'Conta não verificada. Confirme seu e-mail antes de entrar.'
            : 'Não foi possível entrar. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container fluid class="auth-background d-flex align-center justify-center">
    <v-card width="420" max-width="100%" elevation="4" rounded="lg">
      <v-card-title class="text-center pt-8">Entrar</v-card-title>
      <v-card-subtitle class="text-center">Acesse seus pacientes e programas</v-card-subtitle>
      <v-card-text class="pa-6">
        <v-form @submit.prevent="login">
          <v-text-field v-model="username" label="Usuário" autocomplete="username" variant="outlined" required class="mb-2"/>
          <v-text-field v-model="password" label="Senha" type="password" autocomplete="current-password"
                        variant="outlined" required class="mb-2"/>
          <v-alert v-if="error" type="error" density="compact" class="mb-4">{{ error }}</v-alert>
          <v-btn type="submit" color="purple" size="large" block :loading="loading">Entrar</v-btn>
        </v-form>
        <div class="text-center mt-4">
          Ainda não tem uma conta? <router-link :to="{name: 'register'}">Cadastre-se</router-link>
        </div>
      </v-card-text>
    </v-card>
  </v-container>
</template>
