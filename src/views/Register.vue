<script setup>
import {ref} from 'vue'
import {AuthService} from '@/services/authService.js'
import DatePick from '@/components/DatePick.vue'

const form = ref(null)
const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const name = ref('')
const crp = ref('')
const birthDate = ref('')
const error = ref('')
const loading = ref(false)
const registered = ref(false)

const required = value => !!String(value || '').trim() || 'Campo obrigatório'

const register = async () => {
  if (loading.value) return
  const {valid} = await form.value.validate()
  if (!valid) return

  loading.value = true
  error.value = ''
  try {
    await AuthService.register({
      username: username.value.trim(),
      email: email.value.trim(),
      password: password.value,
      psychologist: {
        name: name.value.trim(),
        crp: crp.value.trim(),
        birth_date: birthDate.value,
      },
    })
    registered.value = true
  } catch (err) {
    error.value = err.status === 409 ? 'Usuário ou e-mail já cadastrado.'
        : err.status === 422 ? 'Confira os dados informados e tente novamente.'
            : 'Não foi possível criar a conta. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container fluid class="auth-background d-flex align-center justify-center">
    <v-card width="520" max-width="100%" elevation="4" rounded="lg">
      <v-card-title class="text-center pt-8">Criar conta</v-card-title>
      <v-card-subtitle class="text-center">Dados de acesso e do profissional</v-card-subtitle>
      <v-card-text class="pa-6">
        <template v-if="registered">
          <v-alert type="success" class="mb-4">Conta criada! Confira seu e-mail para confirmar o cadastro antes de entrar.</v-alert>
          <v-btn :to="{name: 'login'}" color="purple" size="large" block>Ir para o login</v-btn>
        </template>
        <v-form v-else ref="form" @submit.prevent="register">
          <v-text-field v-model="username" label="Usuário" autocomplete="username" variant="outlined"
                        :rules="[required]" class="mb-2"/>
          <v-text-field v-model="email" label="E-mail" type="email" autocomplete="email" variant="outlined"
                        :rules="[required, value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'E-mail inválido']" class="mb-2"/>
          <v-text-field v-model="password" label="Senha" type="password" autocomplete="new-password"
                        variant="outlined" :rules="[required]" class="mb-2"/>
          <v-text-field v-model="confirmPassword" label="Confirmar senha" type="password" autocomplete="new-password"
                        variant="outlined" :rules="[required, value => value === password || 'As senhas não coincidem']" class="mb-2"/>
          <v-divider class="my-4"/>
          <v-text-field v-model="name" label="Nome completo" autocomplete="name" variant="outlined"
                        :rules="[required]" class="mb-2"/>
          <v-text-field v-model="crp" label="CRP" variant="outlined" :rules="[required]" class="mb-2"/>
          <DatePick v-model="birthDate" label="Data de nascimento" data-type="text" :rules="[required]"/>
          <v-alert v-if="error" type="error" density="compact" class="mb-4">{{ error }}</v-alert>
          <v-btn type="submit" color="purple" size="large" block :loading="loading">Cadastrar</v-btn>
        </v-form>
        <div v-if="!registered" class="text-center mt-4">
          Já tem uma conta? <router-link :to="{name: 'login'}">Entrar</router-link>
        </div>
      </v-card-text>
    </v-card>
  </v-container>
</template>
