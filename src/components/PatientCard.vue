<script setup>
import {truncateString} from "@/utils/helpers.js";

const props = defineProps({
  patients: {
    required: true,
  },
})
const selected = defineEmits(['selected'])
</script>

<template>
  <v-container fluid class="container">
    <v-row>
      <v-col
          @click="selected('selected', patient.id)"
          cols="6"
          sm="6"
          xl="3"
          v-for="patient in patients"
          :key="patient.id"
      >
        <v-card elevation="8" class="card">
          <v-img
              class="card-header"
          >
            <v-card-title class="d-flex align-center">
              <div>Paciente</div>
              <v-spacer/>
              <v-icon class="text-white">mdi-account-circle-outline</v-icon>
            </v-card-title>
          </v-img>
          <v-card-text style="">
            <div class="d-flex justify-center">
              <v-avatar size="100">
                <v-img :src="patient.photo"/>
              </v-avatar>
            </div>
          </v-card-text>
          <v-divider/>
          <v-card-actions>
            <div class="d-flex justify-center w-100 font-italic">
              <p>{{ truncateString(patient.name, 30) }}</p>
            </div>
            <v-icon>mdi-lead-pencil</v-icon>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.container {
  padding: 0;
  border: 0;
}

.card-header {
  height: 2.8rem;
  background: var(--color-header-card);
}

.card-header .card-title {
  display: flex;
  align-items: flex-start;
}

.card {
  transition: 0.3s;
  border: 1px solid var(--color-border);
  background-color: var(--color-card-background);
  box-shadow: 2px 4px 15px var(--color-border-shadow) !important;
}

.card:active {
  transition: 0.3s;
  transform: scale(0.95) rotate(3deg);
  background-color: var(--color-card-background-active);
  box-shadow: 6px 4px 7px var(--color-border) !important;
}
</style>