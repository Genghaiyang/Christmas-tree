<script setup lang="ts">
import ChristmasScene from './components/ChristmasScene.vue'
import ControlPanel from './components/ControlPanel.vue'
import WishMessage from './components/WishMessage.vue'
</script>

<template>
  <div class="app-container">
    <ChristmasScene />
    <ControlPanel />
    <WishMessage />
  </div>
</template>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  position: relative;
  background: linear-gradient(180deg, #0a1628 0%, #1a2d4a 100%);
}
</style>
