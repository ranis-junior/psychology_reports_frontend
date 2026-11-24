<script setup>
import Header from "@/layouts/Header.vue";
import Content from "@/layouts/Content.vue";
import {computed, ref} from "vue";
import Navigation from "@/layouts/Navigation.vue";
import {useRoute} from 'vue-router'

let showDrawer = ref(false)
const route = useRoute()
const isAuthPage = computed(() => ['login', 'register', 'verifyEmail'].includes(route.name))
</script>

<template>
  <v-app>
    <Header v-if="!isAuthPage" v-model="showDrawer"/>
    <Navigation v-if="!isAuthPage" v-model:showDrawer="showDrawer"/>
    <Content/>
  </v-app>
</template>

<style scoped>
</style>
