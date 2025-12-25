<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
// @ts-ignore
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
// @ts-ignore
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
// @ts-ignore
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { useChristmasStore } from '../stores/christmasStore'

const containerRef = ref<HTMLDivElement>()
const store = useChristmasStore()

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let composer: EffectComposer
let animationId: number
let snowParticles: THREE.Points
let fireflies: THREE.Points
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
  // renderer.shadowMap.enabled = true // 关闭这一行以去除阴影
  containerRef.value.appendChild(renderer.domElement)

  // 后期处理
  const renderScene = new RenderPass(scene, camera)
  
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(containerRef.value.clientWidth, containerRef.value.clientHeight),
    1.5, 0.4, 0.85
  )
  bloomPass.threshold = 0.2
  bloomPass.strength = 1.0 // 辉光强度
  bloomPass.radius = 0.5

  composer = new EffectComposer(renderer)
  composer.addPass(renderScene)
  composer.addPass(bloomPass)

  // 添加环境光 - 去除阴影后增强一点环境光以保持亮度
  const ambientLight = new THREE.AmbientLight(0x404060, 0.8) 
  scene.add(ambientLight)

  // 创建背景氛围
  createStarField()
  createMoon()

  // 创建圣诞树
  createChristmasTree()

  // 创建雪花
  createSnowParticles()

  // 创建萤火虫
  createFireflies()

  // 创建圣诞老人
  createSanta(new THREE.Vector3(-3, 0, 2))

  // 创建麋鹿
  createReindeer(new THREE.Vector3(3, 0, 2))
  
  // 创建螺旋流光
  createMagicSpiral()

  // 创建地面
  createGround()

  // 开始动画
  animate()
}

// ... 

// 动画循环
const animate = () => {
  animationId = requestAnimationFrame(animate)

  // ... (中间的动画逻辑保持不变，fireflies, snow, lights, camera 等)
  
  // 萤火虫动画
  if (fireflies && fireflies.geometry && fireflies.geometry.attributes.position) {
     // ... (fireflies animation logic)
     const positions = fireflies.geometry.attributes.position.array as Float32Array
     const time = Date.now() * 0.001
    
     for(let i = 0; i < 50; i++) {
        const idx = i * 3
        positions[idx] = positions[idx]! + Math.sin(time + i) * 0.01
        positions[idx + 1] = positions[idx + 1]! + Math.cos(time + i * 2) * 0.01
        positions[idx + 2] = positions[idx + 2]! + Math.sin(time + i * 3) * 0.01
        
        if (Math.abs(positions[idx]!) > 8) positions[idx] = positions[idx]! * 0.95
        
        let y = positions[idx + 1]!
        if (y > 10 || y < 1) {
          y = Math.max(1, Math.min(10, y))
          positions[idx + 1] = y
        }
        
        if (Math.abs(positions[idx + 2]!) > 8) positions[idx + 2] = positions[idx + 2]! * 0.95
     }
     fireflies.geometry.attributes.position.needsUpdate = true
  }

  // 雪花动画
  if (snowParticles && store.snowEnabled) {
      // ... (snow animation logic)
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
          
          positions[yIdx] = (positions[yIdx] as number) - velocity
          positions[xIdx] = (positions[xIdx] as number) + Math.sin(Date.now() * 0.001 + i) * 0.01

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
    const time = Date.now() * 0.001
    treeLights.forEach((light, i) => {
      const flicker = Math.sin(time * 2 + i) * 0.5 + Math.sin(time * 5 + i * 2) * 0.3 + 0.2
      light.intensity = 0.5 + Math.max(0, flicker) * 0.8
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

  // renderer.render(scene, camera) // 替换为 composer
  if (composer) {
    composer.render()
  } else {
    renderer.render(scene, camera)
  }
}

// 窗口大小变化
const handleResize = () => {
  if (!containerRef.value) return
  
  camera.aspect = containerRef.value.clientWidth / containerRef.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
  if (composer) {
    composer.setSize(containerRef.value.clientWidth, containerRef.value.clientHeight)
  }
}

// 创建星空背景
const createStarField = () => {
  const starsGeometry = new THREE.BufferGeometry()
  const starsCount = 1500
  const posArray = new Float32Array(starsCount * 3)
  
  for(let i = 0; i < starsCount * 3; i++) {
    // 在大范围内随机分布，如同满天繁星
    posArray[i] = (Math.random() - 0.5) * 100
  }
  
  starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3))
  
  const starsMaterial = new THREE.PointsMaterial({
    size: 0.15,
    color: 0xffffff,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  })
  
  const starMesh = new THREE.Points(starsGeometry, starsMaterial)
  scene.add(starMesh)
}

// 创建月亮
const createMoon = () => {
  const moonGeometry = new THREE.SphereGeometry(2, 32, 32)
  const moonMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffbb,
    emissive: 0xffffbb,
    emissiveIntensity: 0.2,
    roughness: 0.8
  })
  const moon = new THREE.Mesh(moonGeometry, moonMaterial)
  moon.position.set(15, 15, -20)
  scene.add(moon)

  // 月光辉光
  const moonGlowGeometry = new THREE.SphereGeometry(2.2, 32, 32)
  const moonGlowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffbb,
    transparent: true,
    opacity: 0.15,
    side: THREE.BackSide
  })
  const moonGlow = new THREE.Mesh(moonGlowGeometry, moonGlowMaterial)
  moon.add(moonGlow)

  // 月光光源 (替代原来的 moonLight)
  const dirLight = new THREE.DirectionalLight(0xaaccff, 0.5)
  dirLight.position.set(15, 15, -20)
  dirLight.castShadow = true
  dirLight.shadow.mapSize.width = 1024
  dirLight.shadow.mapSize.height = 1024
  scene.add(dirLight)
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
  // 添加彩灯
  createTreeLights(treeGroup)

  // 添加糖果拐杖
  createCandyCanes(treeGroup)

  scene.add(treeGroup)

  // 添加树下的礼物盒
  createGiftBoxes(new THREE.Vector3(0, 0, 0))
}

// 创建糖果拐杖
const createCandyCanes = (group: THREE.Group) => {
  const caneCount = 8
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.5, 0),
    new THREE.Vector3(0.1, 0.6, 0),
    new THREE.Vector3(0.2, 0.5, 0)
  ])

  const tubeGeometry = new THREE.TubeGeometry(curve, 20, 0.04, 8, false)
  
  for (let i = 0; i < caneCount; i++) {
    // 创建红白纹理
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 32
    const context = canvas.getContext('2d')
    if (context) {
      context.fillStyle = '#ff0000'
      context.fillRect(0, 0, 32, 16)
      context.fillStyle = '#ffffff'
      context.fillRect(0, 16, 32, 16)
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(1, 4)

    const caneMaterial = new THREE.MeshStandardMaterial({ 
      map: texture,
      roughness: 0.2,
      metalness: 0.1
    })
    
    const cane = new THREE.Mesh(tubeGeometry, caneMaterial)
    
    // 随机位置（在树枝上）
    const layerIndex = Math.floor(Math.random() * 3) // 下面3层
    const radius = 2.5 - layerIndex * 0.5
    const y = 2.5 + layerIndex * 1.7
    const angle = Math.random() * Math.PI * 2
    
    cane.position.set(
      Math.cos(angle) * (radius * 0.7),
      y - 0.2,
      Math.sin(angle) * (radius * 0.7)
    )
    
    // 随机旋转
    cane.rotation.set(
      Math.random() * 0.5,
      Math.random() * Math.PI * 2,
      Math.random() * 0.5
    )
    
    cane.castShadow = true
    group.add(cane)
  }
}

// 创建礼物盒
const createGiftBoxes = (centerPos: THREE.Vector3) => {
  const boxColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff]
  const boxCount = 5
  
  for (let i = 0; i < boxCount; i++) {
    const size = 0.4 + Math.random() * 0.4
    const geometry = new THREE.BoxGeometry(size, size, size)
    const material = new THREE.MeshStandardMaterial({
      color: boxColors[Math.floor(Math.random() * boxColors.length)],
      roughness: 0.3
    })
    
    const box = new THREE.Mesh(geometry, material)
    
    // 在树干周围随机分布
    const angle = (i / boxCount) * Math.PI * 2 + Math.random() * 0.5
    const dist = 1.0 + Math.random() * 1.5
    
    box.position.set(
      centerPos.x + Math.cos(angle) * dist,
      size / 2,
      centerPos.z + Math.sin(angle) * dist
    )
    
    box.rotation.y = Math.random() * Math.PI
    box.castShadow = true
    scene.add(box) // 直接添加到场景，不随树旋转
  }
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

// 创建萤火虫/星光
const createFireflies = () => {
  const count = 50
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  
  for(let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 10
    positions[i * 3 + 1] = Math.random() * 8 + 1
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10
    
    // 暖黄色
    const color = new THREE.Color()
    color.setHSL(0.1 + Math.random() * 0.1, 1, 0.5 + Math.random() * 0.5)
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
  }
  
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  
  const material = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    map: getGlowTexture()
  })
  
  fireflies = new THREE.Points(geometry, material)
  scene.add(fireflies)
}

// 简单的发光纹理生成
const getGlowTexture = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 32
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16)
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.5)')
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 32, 32)
  }
  const texture = new THREE.CanvasTexture(canvas)
  return texture
}

// 创建圣诞老人
const createSanta = (position: THREE.Vector3) => {
  const santaGroup = new THREE.Group()
  santaGroup.position.copy(position)
  
  // 身体
  const bodyGeo = new THREE.CylinderGeometry(0.5, 0.7, 1.2, 8)
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff0000, roughness: 0.3 })
  const body = new THREE.Mesh(bodyGeo, bodyMat)
  body.position.y = 0.6
  santaGroup.add(body)
  
  // 头部
  const headGeo = new THREE.SphereGeometry(0.35, 16, 16)
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffccaa, roughness: 0.5 })
  const head = new THREE.Mesh(headGeo, headMat)
  head.position.y = 1.35
  santaGroup.add(head)
  
  // 胡子
  const beardGeo = new THREE.SphereGeometry(0.35, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)
  const beardMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
  const beard = new THREE.Mesh(beardGeo, beardMat)
  beard.position.set(0, 1.25, 0.1)
  beard.rotation.x = Math.PI * 0.2
  santaGroup.add(beard)
  
  // 帽子
  const hatGeo = new THREE.ConeGeometry(0.36, 0.8, 16)
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xff0000 })
  const hat = new THREE.Mesh(hatGeo, hatMat)
  hat.position.y = 1.7
  hat.rotation.x = -0.1
  santaGroup.add(hat)
  
  // 帽子毛球
  const pompomGeo = new THREE.SphereGeometry(0.1, 8, 8)
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff })
  const pompom = new THREE.Mesh(pompomGeo, whiteMat)
  pompom.position.y = 2.1
  pompom.position.z = -0.1
  santaGroup.add(pompom)
  
  // 手臂
  const armGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.8)
  const armLeft = new THREE.Mesh(armGeo, bodyMat)
  armLeft.position.set(-0.6, 1.0, 0)
  armLeft.rotation.z = Math.PI * 0.3
  santaGroup.add(armLeft)
  
  const armRight = new THREE.Mesh(armGeo, bodyMat)
  armRight.position.set(0.6, 1.0, 0)
  armRight.rotation.z = -Math.PI * 0.8 
  santaGroup.add(armRight)
  
  scene.add(santaGroup)

  // 简单的招手动画
  const animateArm = () => {
    // 检查 santaGroup 是否还在 scene 中 (可能组件已卸载)
    if(!santaGroup.parent) return
    const time = Date.now() * 0.005
    armRight.rotation.z = -Math.PI * 0.8 + Math.sin(time) * 0.1
    requestAnimationFrame(animateArm)
  }
  animateArm()
}

// 创建麋鹿
const createReindeer = (position: THREE.Vector3) => {
  const deerGroup = new THREE.Group()
  deerGroup.position.copy(position)
  
  const brownMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8 })
  
  // 身体
  const simpleBody = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.9), brownMat)
  simpleBody.position.y = 0.7
  deerGroup.add(simpleBody)
  
  // 腿
  const legGeometry = new THREE.CylinderGeometry(0.08, 0.06, 0.7)
  const leg1 = new THREE.Mesh(legGeometry, brownMat)
  leg1.position.set(-0.2, 0.35, 0.3)
  deerGroup.add(leg1)
  const leg2 = new THREE.Mesh(legGeometry, brownMat)
  leg2.position.set(0.2, 0.35, 0.3)
  deerGroup.add(leg2)
  const leg3 = new THREE.Mesh(legGeometry, brownMat)
  leg3.position.set(-0.2, 0.35, -0.3)
  deerGroup.add(leg3)
  const leg4 = new THREE.Mesh(legGeometry, brownMat)
  leg4.position.set(0.2, 0.35, -0.3)
  deerGroup.add(leg4)
  
  // 脖子
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.5), brownMat)
  neck.position.set(0, 1.0, 0.35)
  neck.rotation.x = -0.5
  deerGroup.add(neck)
  
  // 头
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.4), brownMat)
  head.position.set(0, 1.25, 0.55)
  deerGroup.add(head)
  
  // 鼻子 (鲁道夫!)
  const noseMat = new THREE.MeshStandardMaterial({ 
    color: 0xff0000, 
    emissive: 0xff0000, 
    emissiveIntensity: 0.8 
  })
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08), noseMat)
  nose.position.set(0, 1.25, 0.75)
  deerGroup.add(nose)
  
  // 鹿角
  const antlerGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.4)
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0xeebb99 })
  
  const antlerL = new THREE.Mesh(antlerGeo, antlerMat)
  antlerL.position.set(-0.15, 1.55, 0.5)
  antlerL.rotation.z = 0.5
  deerGroup.add(antlerL)
  
  const antlerR = new THREE.Mesh(antlerGeo, antlerMat)
  antlerR.position.set(0.15, 1.55, 0.5)
  antlerR.rotation.z = -0.5
  deerGroup.add(antlerR)
  
  scene.add(deerGroup)
}

// 创建螺旋流光
const createMagicSpiral = () => {
  const curvePoints: THREE.Vector3[] = []
  const rounds = 5
  const height = 10
  const radius = 3.5
  
  for(let i = 0; i <= 100; i++) {
    const t = i / 100
    const angle = t * Math.PI * 2 * rounds
    const r = radius * (1 - t * 0.8) // 向上变细
    const x = Math.cos(angle) * r
    const z = Math.sin(angle) * r
    const y = t * height
    curvePoints.push(new THREE.Vector3(x, y, z))
  }
  
  const curve = new THREE.CatmullRomCurve3(curvePoints)
  const tubeGeo = new THREE.TubeGeometry(curve, 100, 0.05, 8, false)
  const tubeMat = new THREE.MeshBasicMaterial({ 
    color: 0x00ffff,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending
  })
  const spiral = new THREE.Mesh(tubeGeo, tubeMat)
  scene.add(spiral)
  
  // 流动的粒子
  const particleCount = 100
  const particlesGeo = new THREE.BufferGeometry()
  const positions = new Float32Array(particleCount * 3)
  const particleOffsets = new Float32Array(particleCount)
  
  for(let i = 0; i < particleCount; i++) {
    particleOffsets[i] = Math.random()
  }
  
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  
  const particleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.2,
    transparent: true,
    blending: THREE.AdditiveBlending,
    map: getGlowTexture()
  })
  
  const flowParticles = new THREE.Points(particlesGeo, particleMat)
  scene.add(flowParticles)
  
  // 动画
  const updateParticles = () => {
    // 检查 geometry 是否还存在
    if(!flowParticles.geometry) return

    const time = Date.now() * 0.0005
    const posArr = flowParticles.geometry.attributes.position!.array as Float32Array
    
    for(let i = 0; i < particleCount; i++) {
      let t = (time + particleOffsets[i]!) % 1
      const pos = curve.getPoint(t)
      posArr[i*3] = pos.x
      posArr[i*3+1] = pos.y
      posArr[i*3+2] = pos.z
    }
    flowParticles.geometry.attributes.position!.needsUpdate = true
    requestAnimationFrame(updateParticles)
  }
  updateParticles()
}

// 交互点击粒子爆发
const createParticleExplosion = (position: THREE.Vector3) => {
  const count = 30
  const geo = new THREE.BufferGeometry()
  const posArr = new Float32Array(count * 3)
  const velocityArr: THREE.Vector3[] = []
  
  for(let i=0; i<count; i++) {
    posArr[i*3] = position.x
    posArr[i*3+1] = position.y
    posArr[i*3+2] = position.z
    
    velocityArr.push(new THREE.Vector3(
      (Math.random()-0.5) * 0.5,
      (Math.random()-0.5) * 0.5 + 0.2,
      (Math.random()-0.5) * 0.5
    ))
  }
  
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3))
  const mat = new THREE.PointsMaterial({
    size: 0.3,
    color: Math.random() * 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    map: getGlowTexture()
  })
  
  const points = new THREE.Points(geo, mat)
  scene.add(points)
  
  let life = 1.0
  const animateExplosion = () => {
    life -= 0.02
    if(life <= 0) {
      scene.remove(points)
      geo.dispose()
      mat.dispose()
      return
    }
    
    const pos = points.geometry.attributes.position!.array as Float32Array
    for(let i=0; i<count; i++) {
      const v = velocityArr[i]!
      pos[i*3]! += v.x
      pos[i*3+1]! += v.y
      pos[i*3+2]! += v.z
      v.y -= 0.01 // gravity
    }
    points.geometry.attributes.position!.needsUpdate = true
    mat.opacity = life
    requestAnimationFrame(animateExplosion)
  }
  animateExplosion()
}

// 点击事件处理
const onMouseClick = (event: MouseEvent) => {
  if (!containerRef.value) return 
  
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()
  
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
  
  raycaster.setFromCamera(mouse, camera)
  
  // 检测与地面的交叉，忽略粒子等
  // 我们只检测与场景中 Mesh 的交叉，简单起见检测所有 children
  const intersects = raycaster.intersectObjects(scene.children, true)
  
  // 过滤掉不可见的或者是 Points 类型的（只在实体上产生爆炸）
  const validIntersect = intersects.find(hit => hit.object instanceof THREE.Mesh)
  
  if (validIntersect) {
    createParticleExplosion(validIntersect.point)
  }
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
// 动画循环 (已在上方定义，此处删除)
// 窗口大小变化 (已在上方定义，此处删除)

onMounted(() => {
  initScene()
  window.addEventListener('resize', handleResize)
  window.addEventListener('click', onMouseClick)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('click', onMouseClick)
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
