<script setup>
import Header from "@/layouts/Header.vue";
import Content from "@/layouts/Content.vue";
import {ref} from "vue";
import Navigation from "@/layouts/Navigation.vue";

let showDrawer = ref(false)
</script>

<template>
  <v-app>
    <Header v-model="showDrawer"/>
    <Navigation v-model:showDrawer="showDrawer"/>
    <Content/>
  </v-app>
</template>

<style scoped>
</style>
