import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useChristmasStore = defineStore('christmas', () => {
    // 灯光开关状态
    const lightsOn = ref(true)

    // 雪花效果开关
    const snowEnabled = ref(true)

    // 雪花密度 (0-100)
    const snowDensity = ref(50)

    // 自动旋转
    const autoRotate = ref(true)

    // 旋转速度
    const rotateSpeed = ref(0.5)

    // 祝福语
    const wishMessage = ref('🎄 Merry Christmas! 圣诞快乐！🎅')

    // 切换灯光
    const toggleLights = () => {
        lightsOn.value = !lightsOn.value
    }

    // 切换雪花
    const toggleSnow = () => {
        snowEnabled.value = !snowEnabled.value
    }

    // 切换自动旋转
    const toggleAutoRotate = () => {
        autoRotate.value = !autoRotate.value
    }

    return {
        lightsOn,
        snowEnabled,
        snowDensity,
        autoRotate,
        rotateSpeed,
        wishMessage,
        toggleLights,
        toggleSnow,
        toggleAutoRotate,
    }
})
