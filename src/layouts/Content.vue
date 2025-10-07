<script setup>

</script>

<template>
  <v-main>
    <router-view v-slot="{ Component}">
      <transition name="fade" mode="out-in" :duration="500">
        <component :is="Component"/>
      </transition>
    </router-view>
  </v-main>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>