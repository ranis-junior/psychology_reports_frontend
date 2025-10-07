<script setup>
const props = defineProps({
  loading: {type: Boolean, default: false},
  canExpand: {type: Boolean, default: false},
})

const saveAlert = defineModel('saveAlert', {default: false, required: true})
const errorAlert = defineModel('errorAlert', {default: false, required: true})
const errorCode = defineModel('errorCode', {default: 0, required: true})
const expanded = defineModel('expanded', {default: false})


const shrink = () => expanded.value = !expanded.value
</script>

<template>
  <v-card elevation="2"
          :loading="loading">
    <v-card-title v-if="$slots.title">
      <div @click="canExpand && shrink()"
           class="d-flex justify-space-between align-center font-weight-light text--secondary">
        <div class="card-title-text">
          <slot name="title"></slot>
        </div>
        <div v-if="canExpand">
          <v-icon v-if="expanded" class="text-purple">mdi-chevron-up</v-icon>
          <v-icon v-else class="text-purple pulse_animation">mdi-chevron-down</v-icon>
        </div>
      </div>
    </v-card-title>
    <v-expand-transition>
      <div v-show="(!canExpand) || (canExpand && expanded)" class="ma-0 pa-0">
        <v-card-text>
          <v-sheet
              class="mx-auto pb-6 pt-3"
              elevation="8"
              rounded="shaped"
          >
            <v-alert
                v-model="saveAlert"
                border="start"
                border-color="black"
                icon="mdi-check-bold"
                type="success"
                elevation="2"
                class="mx-2 mb-5 py-0"
                closable
            >
              Salvo com sucesso!
            </v-alert>
            <v-alert
                v-model="errorAlert"
                border="start"
                border-color="black"
                icon="mdi-alert-circle-outline"
                type="error"
                elevation="2"
                class="mx-2 mb-5 py-0"
                closable
            >
              Houve um erro ao salvar. Código: {{ errorCode }}
            </v-alert>
            <slot></slot>
          </v-sheet>
        </v-card-text>
        <v-card-actions v-if="$slots.actions">
          <div class="w-100 mb-2 ml-2">
            <slot name="actions">

            </slot>
          </div>
        </v-card-actions>
      </div>
    </v-expand-transition>
  </v-card>
</template>

<style scoped>
/* Mobile-first styles */
:deep(.v-field__input) {
  font-size: 1rem;
}

:deep(.v-alert__prepend) {
  align-self: center;
}

:deep(.v-label) {
  font-size: 0.9rem;
}

/* Adjust spacing for mobile */
@media (max-width: 600px) {
  :deep(.v-card-title) {
    padding-top: 1rem;
    padding-bottom: 0.5rem;
  }

  :deep(.v-card-text) {
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
  }
}

/* Ensure touch targets are large enough */
:deep(.v-btn) {
  min-height: 50px;
}

.pulse_animation {
  animation: heartBeat;
  animation-duration: 2s;
  animation-iteration-count: infinite;
  animation-timing-function: linear;
}

.card-title-text {
  font-size: 2.125rem !important;
  font-weight: 300;
  line-height: 1.175;
  letter-spacing: 0.0073529412em !important;
  font-family: "Roboto", sans-serif;
  text-transform: none !important;
}

@media (max-width: 600px) {
  .card-title-text {
    white-space: normal;      /* Permite quebra de linha */
  }
}

</style>