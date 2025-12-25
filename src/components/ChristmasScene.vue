<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { useChristmasStore } from '../stores/christmasStore'

const containerRef = ref<HTMLDivElement>()
const store = useChristmasStore()

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let animationId: number
let snowParticles: THREE.Points
let treeLights: THREE.PointLight[] = []
let ornaments: THREE.Mesh[] = []
let angle = 0

// 初始化场景
const initScene = () => {
  if (!containerRef.value) return

  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a1628)
  scene.fog = new THREE.Fog(0x0a1628, 10, 50)

  // 创建相机
  const aspect = containerRef.value.clientWidth / containerRef.value.clientHeight
  camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000)
  camera.position.set(0, 5, 12)
  camera.lookAt(0, 3, 0)

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  containerRef.value.appendChild(renderer.domElement)

  // 添加环境光
  const ambientLight = new THREE.AmbientLight(0x404060, 0.5)
  scene.add(ambientLight)

  // 添加月光
  const moonLight = new THREE.DirectionalLight(0x8888ff, 0.3)
  moonLight.position.set(5, 10, 5)
  scene.add(moonLight)

  // 创建圣诞树
  createChristmasTree()

  // 创建雪花
  createSnowParticles()

  // 创建地面
  createGround()

  // 开始动画
  animate()
}

// 创建圣诞树
const createChristmasTree = () => {
  const treeGroup = new THREE.Group()

  // 树干
  const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1.5, 8)
  const trunkMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x4a2f1e,
    roughness: 0.8
  })
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial)
  trunk.position.y = 0.75
  trunk.castShadow = true
  treeGroup.add(trunk)

  // 多层树冠
  const layers = [
    { radius: 2.5, height: 2.5, y: 2.5 },
    { radius: 2.0, height: 2.2, y: 4.2 },
    { radius: 1.5, height: 2.0, y: 5.8 },
    { radius: 1.0, height: 1.8, y: 7.2 },
    { radius: 0.5, height: 1.5, y: 8.4 },
  ]

  layers.forEach((layer, index) => {
    const coneGeometry = new THREE.ConeGeometry(layer.radius, layer.height, 32)
    const coneMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(0.35, 0.8, 0.15 + index * 0.03),
      roughness: 0.7,
      metalness: 0.1
    })
    const cone = new THREE.Mesh(coneGeometry, coneMaterial)
    cone.position.y = layer.y
    cone.castShadow = true
    cone.receiveShadow = true
    treeGroup.add(cone)

    // 添加装饰球
    addOrnaments(treeGroup, layer.radius * 0.85, layer.y - layer.height * 0.3, 5 - index)
  })

  // 星星顶饰
  createStar(treeGroup)

  // 添加彩灯
  createTreeLights(treeGroup)

  scene.add(treeGroup)
}

// 添加装饰球
const addOrnaments = (group: THREE.Group, radius: number, y: number, count: number) => {
  const colors = [0xff0000, 0xffd700, 0x00ff00, 0x0066ff, 0xff69b4, 0xff6600]
  
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const sphereGeometry = new THREE.SphereGeometry(0.15, 16, 16)
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: colors[Math.floor(Math.random() * colors.length)],
      roughness: 0.2,
      metalness: 0.8
    })
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
    sphere.position.set(
      Math.cos(angle) * radius,
      y + (Math.random() - 0.5) * 0.5,
      Math.sin(angle) * radius
    )
    sphere.castShadow = true
    ornaments.push(sphere)
    group.add(sphere)
  }
}

// 创建星星
const createStar = (group: THREE.Group) => {
  const starShape = new THREE.Shape()
  const outerRadius = 0.5
  const innerRadius = 0.2
  const spikes = 5

  for (let i = 0; i < spikes * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius
    const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (i === 0) {
      starShape.moveTo(x, y)
    } else {
      starShape.lineTo(x, y)
    }
  }
  starShape.closePath()

  const extrudeSettings = { depth: 0.1, bevelEnabled: false }
  const starGeometry = new THREE.ExtrudeGeometry(starShape, extrudeSettings)
  const starMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xffaa00,
    emissiveIntensity: 0.5,
    roughness: 0.3,
    metalness: 0.8
  })
  const star = new THREE.Mesh(starGeometry, starMaterial)
  star.position.set(0, 9.3, 0)
  star.rotation.y = Math.PI / 2
  group.add(star)

  // 星星发光
  const starLight = new THREE.PointLight(0xffd700, 2, 5)
  starLight.position.set(0, 9.3, 0)
  group.add(starLight)
}

// 创建彩灯
const createTreeLights = (group: THREE.Group) => {
  const lightColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff]
  const positions = [
    { x: 1.5, y: 3, z: 1.5 },
    { x: -1.5, y: 3.5, z: 1 },
    { x: 1, y: 4.5, z: -1.2 },
    { x: -1, y: 5, z: 1 },
    { x: 0.8, y: 6, z: 0.8 },
    { x: -0.6, y: 7, z: -0.6 },
    { x: 0.3, y: 8, z: 0.3 },
  ]

  positions.forEach((pos, i) => {
    // 灯泡几何体
    const bulbGeometry = new THREE.SphereGeometry(0.08, 8, 8)
    const color = lightColors[i % lightColors.length]
    const bulbMaterial = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 1,
      transparent: true,
      opacity: 0.9
    })
    const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial)
    bulb.position.set(pos.x, pos.y, pos.z)
    group.add(bulb)

    // 点光源
    const light = new THREE.PointLight(color, 0.5, 3)
    light.position.set(pos.x, pos.y, pos.z)
    treeLights.push(light)
    group.add(light)
  })
}

// 创建雪花粒子
const createSnowParticles = () => {
  const particleCount = 2000
  const positions = new Float32Array(particleCount * 3)
  const velocities: number[] = []

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 40
    positions[i * 3 + 1] = Math.random() * 30
    positions[i * 3 + 2] = (Math.random() - 0.5) * 40
    velocities.push(0.02 + Math.random() * 0.03)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  ;(geometry as any).velocities = velocities

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.1,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  })

  snowParticles = new THREE.Points(geometry, material)
  scene.add(snowParticles)
}

// 创建地面
const createGround = () => {
  const groundGeometry = new THREE.CircleGeometry(20, 64)
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    metalness: 0.1
  })
  const ground = new THREE.Mesh(groundGeometry, groundMaterial)
  ground.rotation.x = -Math.PI / 2
  ground.position.y = 0
  ground.receiveShadow = true
  scene.add(ground)
}

// 动画循环
const animate = () => {
  animationId = requestAnimationFrame(animate)

  // 雪花动画
  if (snowParticles && store.snowEnabled) {
    const positionAttribute = snowParticles.geometry.attributes.position
    if (positionAttribute) {
      const positions = positionAttribute.array as Float32Array
      const velocities = (snowParticles.geometry as any).velocities as number[]
      const particleCount = Math.floor(positions.length / 3)

      for (let i = 0; i < particleCount; i++) {
        const xIdx = i * 3
        const yIdx = i * 3 + 1
        const zIdx = i * 3 + 2
        const velocity = velocities[i] ?? 0.02
        
        // 更新 Y 位置（下落）
        positions[yIdx] = (positions[yIdx] as number) - velocity
        // 更新 X 位置（飘动）
        positions[xIdx] = (positions[xIdx] as number) + Math.sin(Date.now() * 0.001 + i) * 0.01

        // 如果雪花落到地面以下，重置到顶部
        if ((positions[yIdx] as number) < 0) {
          positions[yIdx] = 30
          positions[xIdx] = (Math.random() - 0.5) * 40
          positions[zIdx] = (Math.random() - 0.5) * 40
        }
      }
      positionAttribute.needsUpdate = true
    }
  }

  // 雪花可见性
  if (snowParticles) {
    snowParticles.visible = store.snowEnabled
  }

  // 灯光闪烁
  if (store.lightsOn) {
    treeLights.forEach((light, i) => {
      light.intensity = 0.3 + Math.sin(Date.now() * 0.003 + i * 0.5) * 0.3
    })
  } else {
    treeLights.forEach(light => {
      light.intensity = 0
    })
  }

  // 相机自动旋转
  if (store.autoRotate) {
    angle += store.rotateSpeed * 0.01
    camera.position.x = Math.sin(angle) * 12
    camera.position.z = Math.cos(angle) * 12
    camera.lookAt(0, 4, 0)
  }

  renderer.render(scene, camera)
}

// 窗口大小变化
const handleResize = () => {
  if (!containerRef.value) return
  
  camera.aspect = containerRef.value.clientWidth / containerRef.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
}

onMounted(() => {
  initScene()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<template>
  <div ref="containerRef" class="christmas-scene"></div>
</template>

<style scoped>
.christmas-scene {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
</style>
