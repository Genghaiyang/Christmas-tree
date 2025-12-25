<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useChristmasStore } from '../stores/christmasStore'

const store = useChristmasStore()
const isMobile = ref(false)

// 检测是否为移动设备
const checkMobile = () => {
  isMobile.value = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    || window.innerWidth < 768
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<template>
  <div class="control-panel" v-if="!isMobile">
    <h3 class="panel-title">🎄 控制面板</h3>
    
    <div class="control-item">
      <span class="control-label">💡 彩灯</span>
      <button 
        class="control-btn"
        :class="{ active: store.lightsOn }"
        @click="store.toggleLights"
      >
        {{ store.lightsOn ? 'ON' : 'OFF' }}
      </button>
    </div>

    <div class="control-item">
      <span class="control-label">❄️ 雪花</span>
      <button 
        class="control-btn"
        :class="{ active: store.snowEnabled }"
        @click="store.toggleSnow"
      >
        {{ store.snowEnabled ? 'ON' : 'OFF' }}
      </button>
    </div>

    <div class="control-item">
      <span class="control-label">🔄 旋转</span>
      <button 
        class="control-btn"
        :class="{ active: store.autoRotate }"
        @click="store.toggleAutoRotate"
      >
        {{ store.autoRotate ? 'ON' : 'OFF' }}
      </button>
    </div>

    <div class="control-item">
      <span class="control-label">⚡ 速度</span>
      <input 
        type="range" 
        v-model.number="store.rotateSpeed" 
        min="0.1" 
        max="2" 
        step="0.1"
        class="speed-slider"
      />
    </div>
  </div>
</template>

<style scoped>
.control-panel {
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  min-width: 180px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  z-index: 100;
}

.panel-title {
  color: #ffd700;
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 16px 0;
  text-align: center;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.control-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.control-label {
  color: #fff;
  font-size: 14px;
}

.control-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #888;
  padding: 6px 16px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.control-btn.active {
  background: linear-gradient(135deg, #00c853, #00e676);
  color: #fff;
  border-color: #00e676;
  box-shadow: 0 0 15px rgba(0, 230, 118, 0.4);
}

.speed-slider {
  width: 80px;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  outline: none;
}

.speed-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  background: #ffd700;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.speed-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  background: #ffd700;
  border-radius: 50%;
  cursor: pointer;
  border: none;
}
</style>
