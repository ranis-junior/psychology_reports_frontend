<script setup>
import {onMounted, ref} from 'vue'
import {useRoute} from 'vue-router'
import {AuthService} from '@/services/authService.js'

const route = useRoute()
const loading = ref(true)
const verified = ref(false)

onMounted(async () => {
  try {
    if (typeof route.query.token !== 'string' || !route.query.token) return
    await AuthService.verifyEmail(route.query.token)
    verified.value = true
  } catch (error) {
    // O link pode estar inválido ou expirado.
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <v-container class="d-flex align-center justify-center" style="min-height: 90vh">
    <v-card width="420" max-width="100%" elevation="4" rounded="lg">
      <v-card-title class="text-center pt-8">Confirmar e-mail</v-card-title>
      <v-card-text class="pa-6">
        <v-progress-linear v-if="loading" indeterminate color="purple"/>
        <v-alert v-else :type="verified ? 'success' : 'error'" class="mb-4">
          {{ verified ? 'E-mail confirmado! Sua conta já pode ser acessada.' : 'Link inválido ou expirado.' }}
        </v-alert>
        <v-btn :to="{name: 'login'}" color="purple" size="large" block>Ir para o login</v-btn>
      </v-card-text>
    </v-card>
  </v-container>
</template>
