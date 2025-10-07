<script setup>
import {computed} from 'vue'
import moment from 'moment'

const props = defineProps({
  modelValue: {
    type: String,
    default: null
  },
  label: String,
  hint: String,
  rules: Array,
  density: String,
  dataType: {
    type: String,
    required: true,
    validator: v => ['date', 'text'].includes(v),
  },
  textTypePattern: String,
})

const emit = defineEmits(['update:modelValue'])

const formattedDate = computed(() => {
  return props.modelValue
      ? moment(props.modelValue, 'YYYY-MM-DD').format('DD/MM/YYYY')
      : null
})

const updateDate = (newValue) => {
  if (props.dataType === 'text') {
    newValue = moment(newValue).format('YYYY-MM-DD');
  }
  emit('update:modelValue', newValue)
}
</script>
<template>
  <div>
    <v-menu
        transition="scale-transition"
        offset-y
        max-width="290px"
        min-width="auto"
        close-on-back
        scrim
        :persistent="false"
        :close-on-content-click="false"
    >
      <template v-slot:activator="{ props }">
        <v-text-field
            :model-value="formattedDate"
            :label="label"
            :hint="hint"
            prepend-inner-icon="mdi-calendar"
            variant="outlined"
            clearable
            :density
            :rules="rules"
            v-bind="props"
        ></v-text-field>
      </template>
      <v-locale-provider locale="pt-br">
        <v-date-picker
            title="Data de Nascimento"
            header-color="#7b3780"
            rounded
            color="blue"
            :model-value="modelValue"
            @update:modelValue="updateDate"
            elevation="5"
        ></v-date-picker>
      </v-locale-provider>
    </v-menu>
  </div>
</template>
<style scoped>
</style>