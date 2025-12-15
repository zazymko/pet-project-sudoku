<template>
  <canvas
    ref="canvasRef"
    class="three-background"
    :class="{ 'three-disabled': !isEnabled }"
  />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as THREE from 'three'

interface Props {
  isEnabled?: boolean
  isDark?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isEnabled: true,
  isDark: true
})

// Refs
const canvasRef = ref<HTMLCanvasElement | null>(null)

// Three.js objects
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let renderer: THREE.WebGLRenderer | null = null
let animationId: number | null = null

// Geometry objects
const cubes: THREE.Mesh[] = []
const spheres: THREE.Mesh[] = []

// Mouse tracking
const mouse = { x: 0, y: 0 }
const targetRotation = { x: 0, y: 0 }
const currentRotation = { x: 0, y: 0 }

// Performance monitoring
let lastFrameTime = 0
let frameCount = 0
let fps = 60
let isLowPerformance = false

// Device detection
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
const isLowEndDevice = isMobile || navigator.hardwareConcurrency <= 2

function initThree() {
  if (!canvasRef.value || !props.isEnabled) return

  try {
    // Scene
    scene = new THREE.Scene()
    scene.fog = new THREE.Fog(props.isDark ? 0x111827 : 0xf3f4f6, 10, 50)

    // Camera
    camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.z = 15

    // Renderer
    renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.value,
      alpha: true,
      antialias: !isLowEndDevice,
      powerPreference: isLowEndDevice ? 'low-power' : 'high-performance'
    })
    
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isLowEndDevice ? 1 : 2))
    renderer.setClearColor(0x000000, 0)

    // Create geometries
    createGeometries()

    // Start animation
    animate()

    // Add event listeners
    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)

  } catch (error) {
    console.warn('Failed to initialize Three.js background:', error)
    cleanup()
  }
}

function createGeometries() {
  if (!scene) return

  const cubeCount = isLowEndDevice ? 8 : 15
  const sphereCount = isLowEndDevice ? 5 : 10

  // Create cubes
  const cubeGeometry = new THREE.BoxGeometry(1, 1, 1)
  const cubeMaterial = new THREE.MeshPhongMaterial({
    color: props.isDark ? 0x3b82f6 : 0x1d4ed8,
    transparent: true,
    opacity: 0.3,
    wireframe: false
  })

  for (let i = 0; i < cubeCount; i++) {
    const cube = new THREE.Mesh(cubeGeometry, cubeMaterial.clone())
    
    // Random position
    cube.position.x = (Math.random() - 0.5) * 30
    cube.position.y = (Math.random() - 0.5) * 30
    cube.position.z = (Math.random() - 0.5) * 30
    
    // Random rotation
    cube.rotation.x = Math.random() * Math.PI
    cube.rotation.y = Math.random() * Math.PI
    cube.rotation.z = Math.random() * Math.PI
    
    // Random scale
    const scale = 0.5 + Math.random() * 1.5
    cube.scale.setScalar(scale)
    
    cubes.push(cube)
    scene.add(cube)
  }

  // Create spheres
  const sphereGeometry = new THREE.SphereGeometry(0.5, isLowEndDevice ? 8 : 16, isLowEndDevice ? 6 : 12)
  const sphereMaterial = new THREE.MeshPhongMaterial({
    color: props.isDark ? 0x8b5cf6 : 0x7c3aed,
    transparent: true,
    opacity: 0.2,
    wireframe: false
  })

  for (let i = 0; i < sphereCount; i++) {
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone())
    
    // Random position
    sphere.position.x = (Math.random() - 0.5) * 25
    sphere.position.y = (Math.random() - 0.5) * 25
    sphere.position.z = (Math.random() - 0.5) * 25
    
    // Random scale
    const scale = 0.8 + Math.random() * 1.2
    sphere.scale.setScalar(scale)
    
    spheres.push(sphere)
    scene.add(sphere)
  }

  // Lighting
  const ambientLight = new THREE.AmbientLight(
    props.isDark ? 0x404040 : 0x606060,
    0.4
  )
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(
    props.isDark ? 0xffffff : 0xffffff,
    0.6
  )
  directionalLight.position.set(5, 5, 5)
  scene.add(directionalLight)
}

function animate() {
  if (!props.isEnabled || !scene || !camera || !renderer) return

  animationId = requestAnimationFrame(animate)

  // Performance monitoring
  const currentTime = performance.now()
  if (lastFrameTime > 0) {
    const deltaTime = currentTime - lastFrameTime
    frameCount++
    
    if (frameCount % 60 === 0) {
      fps = 1000 / deltaTime
      isLowPerformance = fps < 30
      
      // Reduce quality if performance is poor
      if (isLowPerformance && !isLowEndDevice) {
        renderer.setPixelRatio(1)
        cubes.forEach(cube => {
          if (cube.material instanceof THREE.MeshPhongMaterial) {
            cube.material.wireframe = true
          }
        })
      }
    }
  }
  lastFrameTime = currentTime

  // Smooth mouse parallax
  const parallaxStrength = isLowPerformance ? 0.02 : 0.05
  targetRotation.x = mouse.y * parallaxStrength
  targetRotation.y = mouse.x * parallaxStrength
  
  currentRotation.x += (targetRotation.x - currentRotation.x) * 0.05
  currentRotation.y += (targetRotation.y - currentRotation.y) * 0.05

  // Animate cubes
  cubes.forEach((cube, index) => {
    const time = currentTime * 0.001
    const speed = isLowPerformance ? 0.5 : 1
    
    cube.rotation.x += 0.005 * speed
    cube.rotation.y += 0.007 * speed
    cube.rotation.z += 0.003 * speed
    
    // Subtle floating motion
    cube.position.y += Math.sin(time + index) * 0.01 * speed
    
    // Apply parallax
    cube.rotation.x += currentRotation.x * (index % 2 === 0 ? 1 : -1)
    cube.rotation.y += currentRotation.y * (index % 2 === 0 ? 1 : -1)
  })

  // Animate spheres
  spheres.forEach((sphere, index) => {
    const time = currentTime * 0.001
    const speed = isLowPerformance ? 0.3 : 0.8
    
    // Gentle rotation
    sphere.rotation.x += 0.003 * speed
    sphere.rotation.y += 0.004 * speed
    
    // Floating motion
    sphere.position.x += Math.sin(time * 0.5 + index) * 0.008 * speed
    sphere.position.z += Math.cos(time * 0.3 + index) * 0.006 * speed
    
    // Apply parallax
    sphere.position.x += currentRotation.y * 2 * (index % 2 === 0 ? 1 : -1)
    sphere.position.y += currentRotation.x * 2 * (index % 2 === 0 ? 1 : -1)
  })

  // Apply camera parallax
  if (camera) {
    camera.position.x = currentRotation.y * 2
    camera.position.y = -currentRotation.x * 2
    camera.lookAt(0, 0, 0)
  }

  renderer.render(scene, camera)
}

function handleResize() {
  if (!camera || !renderer) return

  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

function handleMouseMove(event: MouseEvent) {
  if (!props.isEnabled) return

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
}

function updateTheme() {
  if (!scene) return

  // Update fog
  scene.fog = new THREE.Fog(props.isDark ? 0x111827 : 0xf3f4f6, 10, 50)

  // Update materials
  cubes.forEach(cube => {
    if (cube.material instanceof THREE.MeshPhongMaterial) {
      cube.material.color.setHex(props.isDark ? 0x3b82f6 : 0x1d4ed8)
    }
  })

  spheres.forEach(sphere => {
    if (sphere.material instanceof THREE.MeshPhongMaterial) {
      sphere.material.color.setHex(props.isDark ? 0x8b5cf6 : 0x7c3aed)
    }
  })

  // Update lighting
  const lights = scene.children.filter(child => child instanceof THREE.Light)
  lights.forEach(light => {
    if (light instanceof THREE.AmbientLight) {
      light.color.setHex(props.isDark ? 0x404040 : 0x606060)
    }
  })
}

function cleanup() {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }

  // Dispose geometries and materials
  cubes.forEach(cube => {
    if (cube.geometry) cube.geometry.dispose()
    if (cube.material instanceof THREE.Material) cube.material.dispose()
  })
  
  spheres.forEach(sphere => {
    if (sphere.geometry) sphere.geometry.dispose()
    if (sphere.material instanceof THREE.Material) sphere.material.dispose()
  })

  cubes.length = 0
  spheres.length = 0

  if (renderer) {
    renderer.dispose()
    renderer = null
  }

  scene = null
  camera = null

  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousemove', handleMouseMove)
}

// Watch for prop changes
watch(() => props.isEnabled, (enabled) => {
  if (enabled) {
    initThree()
  } else {
    cleanup()
  }
})

watch(() => props.isDark, () => {
  updateTheme()
})

// Lifecycle
onMounted(() => {
  if (props.isEnabled) {
    // Small delay to ensure DOM is ready
    setTimeout(initThree, 100)
  }
})

onUnmounted(() => {
  cleanup()
})
</script>

<style scoped>
.three-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  opacity: 0.8;
  transition: opacity 0.3s ease;
}

.three-background.three-disabled {
  opacity: 0;
  pointer-events: none;
}

/* Reduce opacity on mobile for better readability */
@media (max-width: 768px) {
  .three-background {
    opacity: 0.4;
  }
}

/* Disable on very small screens or low-end devices */
@media (max-width: 480px), (max-height: 480px) {
  .three-background {
    display: none;
  }
}

/* Respect user's motion preferences */
@media (prefers-reduced-motion: reduce) {
  .three-background {
    opacity: 0.3;
  }
}
</style>