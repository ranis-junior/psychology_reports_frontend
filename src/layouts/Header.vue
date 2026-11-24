<script setup>
import {useRouter} from 'vue-router'
import {AuthService} from '@/services/authService.js'

const router = useRouter()
const logout = () => {
  AuthService.logout()
  router.push({name: 'login'})
}

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <header>
    <v-app-bar
        color="teal-darken-4"
        image="https://picsum.photos/1920/1080?random"
    >
      <template v-slot:image>
        <v-img
            gradient="to top right, rgba(238, 174, 202, 0.5), rgba(148, 187, 233, 0.5)"
        ></v-img>
      </template>

      <template v-slot:prepend>
        <v-app-bar-nav-icon @click="emit('update:modelValue', !modelValue)" :active="modelValue"></v-app-bar-nav-icon>
      </template>

      <v-app-bar-title>Pacientes</v-app-bar-title>

      <v-btn icon>
        <v-icon>mdi-magnify</v-icon>
      </v-btn>

      <v-btn icon="mdi-logout" aria-label="Sair" @click="logout">
      </v-btn>
    </v-app-bar>
  </header>
</template>

<style scoped>

</style>
