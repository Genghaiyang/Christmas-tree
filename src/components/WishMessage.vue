<script setup lang="ts">
import { useChristmasStore } from '../stores/christmasStore'

const store = useChristmasStore()
</script>

<template>
  <div class="wish-container">
    <h1 class="wish-text">{{ store.wishMessage }}</h1>
    <p class="sub-text">Wishing you joy, peace, and happiness</p>
    <div class="sparkles">
      <span v-for="i in 20" :key="i" class="sparkle" :style="{ 
        '--delay': `${Math.random() * 3}s`,
        '--left': `${Math.random() * 100}%`,
        '--size': `${Math.random() * 4 + 2}px`
      }"></span>
    </div>
  </div>
</template>

<style scoped>
.wish-container {
  position: fixed;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  z-index: 100;
  pointer-events: none;
}

.wish-text {
  font-size: clamp(24px, 5vw, 48px);
  font-weight: 700;
  background: linear-gradient(135deg, #ffd700, #ff6b6b, #ffd700, #00ff88, #ffd700);
  background-size: 300% 300%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: gradientFlow 4s ease infinite;
  text-shadow: 0 0 30px rgba(255, 215, 0, 0.3);
  margin: 0;
  white-space: nowrap;
}

.sub-text {
  font-size: clamp(12px, 2vw, 18px);
  color: rgba(255, 255, 255, 0.7);
  margin-top: 10px;
  font-weight: 300;
  letter-spacing: 2px;
}

.sparkles {
  position: absolute;
  width: 100%;
  height: 100%;
  top: -50%;
  left: 0;
  overflow: visible;
}

.sparkle {
  position: absolute;
  width: var(--size);
  height: var(--size);
  background: #fff;
  border-radius: 50%;
  left: var(--left);
  animation: sparkle 2s ease-in-out infinite;
  animation-delay: var(--delay);
  opacity: 0;
}

@keyframes gradientFlow {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

@keyframes sparkle {
  0%, 100% { 
    opacity: 0; 
    transform: translateY(0) scale(0);
  }
  50% { 
    opacity: 1; 
    transform: translateY(-20px) scale(1);
  }
}
</style>
