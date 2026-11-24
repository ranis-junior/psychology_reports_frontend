<script setup>
import {ref} from 'vue'

const props = defineProps({
  showDrawer: {
    type: Boolean,
  }
})

const emit = defineEmits(['update:showDrawer'])

</script>

<template>
  <v-navigation-drawer
      temporary
      :model-value="showDrawer"
      @update:model-value="val => emit('update:showDrawer', val)"
  >
    <v-list-item
        prepend-icon="mdi-account-circle"
        title="Menu"
    ></v-list-item>

    <v-divider></v-divider>

    <v-list density="compact" nav>
      <v-list-item
          prepend-icon="mdi-view-list"
          title="Pacientes"
          value="listPatients"
          to="/"
      ></v-list-item>
      <v-list-item
          prepend-icon="mdi-file-document-multiple"
          title="Programas"
          value="programs"
          to="/programs"
      ></v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>

<style scoped>

</style>
