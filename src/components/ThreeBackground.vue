<template>
  <canvas ref="canvasRef" class="three-background" :class="{ 'three-disabled': !isEnabled }" />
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

// Helper to check if we're in test environment
const isTestEnv = () => typeof process !== 'undefined' && process.env.NODE_ENV === 'test'

function initThree() {
  if (!canvasRef.value || !props.isEnabled) {
    if (!isTestEnv()) {
      console.warn('Three.js: Canvas ref or isEnabled check failed', {
        hasCanvas: !!canvasRef.value,
        isEnabled: props.isEnabled
      })
    }
    return
  }

  try {
    // Scene
    scene = new THREE.Scene()
    // Reduced fog distance to make objects more visible
    scene.fog = new THREE.Fog(props.isDark ? 0x111827 : 0xf3f4f6, 5, 30)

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

    if (!isTestEnv()) {
      console.log('Three.js background initialized successfully', {
        cubes: cubes.length,
        spheres: spheres.length,
        isMobile,
        isLowEndDevice
      })
    }

  } catch (error) {
    // Only log errors in non-test environments
    if (!isTestEnv()) {
      console.error('Failed to initialize Three.js background:', error)
    }
    cleanup()
  }
}

function createGeometries() {
  if (!scene) return

  // Increased counts for better screen coverage
  const cubeCount = isLowEndDevice ? 12 : 24
  const sphereCount = isLowEndDevice ? 8 : 16

  // Create cubes with higher opacity and brighter colors
  const cubeGeometry = new THREE.BoxGeometry(1, 1, 1)
  const cubeMaterial = new THREE.MeshPhongMaterial({
    color: props.isDark ? 0x60a5fa : 0x2563eb, // Brighter blue
    transparent: true,
    opacity: 0.7, // Increased from 0.5 to 0.7
    wireframe: false,
    emissive: props.isDark ? 0x1e3a8a : 0x1e40af, // Add emissive for glow
    emissiveIntensity: 0.2
  })

  // Distribute cubes across screen zones (avoiding center where content is)
  for (let i = 0; i < cubeCount; i++) {
    const cube = new THREE.Mesh(cubeGeometry, cubeMaterial.clone())

    // Distribute objects in zones: left, right, top, bottom - avoiding center
    const zone = i % 4 // 0: left, 1: right, 2: top, 3: bottom
    let x, y, z

    switch (zone) {
      case 0: // Left side
        x = -15 + Math.random() * -10 // -25 to -15
        y = (Math.random() - 0.5) * 20
        z = (Math.random() - 0.5) * 12 - 3
        break
      case 1: // Right side
        x = 15 + Math.random() * 10 // 15 to 25
        y = (Math.random() - 0.5) * 20
        z = (Math.random() - 0.5) * 12 - 3
        break
      case 2: // Top
        x = (Math.random() - 0.5) * 20
        y = 10 + Math.random() * 8 // 10 to 18
        z = (Math.random() - 0.5) * 12 - 3
        break
      case 3: // Bottom
        x = (Math.random() - 0.5) * 20
        y = -10 + Math.random() * -8 // -18 to -10
        z = (Math.random() - 0.5) * 12 - 3
        break
    }

    cube.position.set(x, y, z)

    // Random rotation
    cube.rotation.x = Math.random() * Math.PI
    cube.rotation.y = Math.random() * Math.PI
    cube.rotation.z = Math.random() * Math.PI

    // Larger scale for better visibility - store original for pulsing animation
    const scale = 0.8 + Math.random() * 1.8
    cube.scale.setScalar(scale)
    cube.userData.originalScale = scale

    cubes.push(cube)
    scene.add(cube)
  }

  // Create spheres with higher opacity and brighter colors
  const sphereGeometry = new THREE.SphereGeometry(0.6, isLowEndDevice ? 10 : 20, isLowEndDevice ? 8 : 16)
  const sphereMaterial = new THREE.MeshPhongMaterial({
    color: props.isDark ? 0xa78bfa : 0x7c3aed, // Brighter purple
    transparent: true,
    opacity: 0.6, // Increased from 0.4 to 0.6
    wireframe: false,
    emissive: props.isDark ? 0x4c1d95 : 0x5b21b6, // Add emissive for glow
    emissiveIntensity: 0.3
  })

  // Distribute spheres across screen zones
  for (let i = 0; i < sphereCount; i++) {
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone())

    // Distribute in zones similar to cubes
    const zone = i % 4
    let x, y, z

    switch (zone) {
      case 0: // Left side
        x = -12 + Math.random() * -8 // -20 to -12
        y = (Math.random() - 0.5) * 18
        z = (Math.random() - 0.5) * 10 - 2
        break
      case 1: // Right side
        x = 12 + Math.random() * 8 // 12 to 20
        y = (Math.random() - 0.5) * 18
        z = (Math.random() - 0.5) * 10 - 2
        break
      case 2: // Top
        x = (Math.random() - 0.5) * 18
        y = 8 + Math.random() * 6 // 8 to 14
        z = (Math.random() - 0.5) * 10 - 2
        break
      case 3: // Bottom
        x = (Math.random() - 0.5) * 18
        y = -8 + Math.random() * -6 // -14 to -8
        z = (Math.random() - 0.5) * 10 - 2
        break
    }

    sphere.position.set(x, y, z)

    // Larger scale for better visibility - store original for pulsing
    const scale = 1.0 + Math.random() * 1.5
    sphere.scale.setScalar(scale)
    sphere.userData.originalScale = scale

    spheres.push(sphere)
    scene.add(sphere)
  }

  // Enhanced lighting for better visibility
  const ambientLight = new THREE.AmbientLight(
    props.isDark ? 0x606060 : 0x808080,
    0.8 // Increased for brighter scene
  )
  scene.add(ambientLight)

  // Main directional light
  const directionalLight = new THREE.DirectionalLight(
    props.isDark ? 0xffffff : 0xffffff,
    1.0 // Full intensity
  )
  directionalLight.position.set(5, 5, 5)
  scene.add(directionalLight)

  // Additional light from opposite side for better depth
  const directionalLight2 = new THREE.DirectionalLight(
    props.isDark ? 0x8888ff : 0x4444ff,
    0.4 // Softer secondary light
  )
  directionalLight2.position.set(-5, -3, -5)
  scene.add(directionalLight2)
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

  // Animate cubes with more dynamic movement
  cubes.forEach((cube, index) => {
    const time = currentTime * 0.001
    const speed = isLowPerformance ? 0.5 : 1.2 // Increased speed

    // Faster rotation for more dynamic effect
    cube.rotation.x += 0.008 * speed
    cube.rotation.y += 0.01 * speed
    cube.rotation.z += 0.005 * speed

    // More pronounced floating motion
    cube.position.y += Math.sin(time * 0.8 + index * 0.5) * 0.02 * speed
    cube.position.x += Math.cos(time * 0.6 + index * 0.3) * 0.015 * speed

    // Apply parallax with stronger effect
    cube.rotation.x += currentRotation.x * 0.5 * (index % 2 === 0 ? 1 : -1)
    cube.rotation.y += currentRotation.y * 0.5 * (index % 2 === 0 ? 1 : -1)

    // Subtle pulsing scale effect
    const pulseScale = 1 + Math.sin(time * 2 + index) * 0.05
    cube.scale.setScalar(cube.userData.originalScale * pulseScale)
  })

  // Animate spheres with more dynamic movement
  spheres.forEach((sphere, index) => {
    const time = currentTime * 0.001
    const speed = isLowPerformance ? 0.4 : 1.0 // Increased speed

    // Faster rotation
    sphere.rotation.x += 0.005 * speed
    sphere.rotation.y += 0.006 * speed
    sphere.rotation.z += 0.003 * speed

    // More pronounced floating motion
    sphere.position.x += Math.sin(time * 0.7 + index * 0.4) * 0.015 * speed
    sphere.position.y += Math.cos(time * 0.5 + index * 0.6) * 0.012 * speed
    sphere.position.z += Math.sin(time * 0.4 + index * 0.3) * 0.01 * speed

    // Apply parallax with stronger effect
    sphere.position.x += currentRotation.y * 3 * (index % 2 === 0 ? 1 : -1)
    sphere.position.y += currentRotation.x * 3 * (index % 2 === 0 ? 1 : -1)

    // Pulsing scale effect
    const pulseScale = 1 + Math.sin(time * 1.5 + index * 0.7) * 0.08
    sphere.scale.setScalar(sphere.userData.originalScale * pulseScale)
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

  // Update fog with reduced distance for better visibility
  scene.fog = new THREE.Fog(props.isDark ? 0x111827 : 0xf3f4f6, 5, 30)

  // Update materials with brighter colors
  cubes.forEach(cube => {
    if (cube.material instanceof THREE.MeshPhongMaterial) {
      cube.material.color.setHex(props.isDark ? 0x60a5fa : 0x2563eb)
      cube.material.emissive.setHex(props.isDark ? 0x1e3a8a : 0x1e40af)
    }
  })

  spheres.forEach(sphere => {
    if (sphere.material instanceof THREE.MeshPhongMaterial) {
      sphere.material.color.setHex(props.isDark ? 0xa78bfa : 0x7c3aed)
      sphere.material.emissive.setHex(props.isDark ? 0x4c1d95 : 0x5b21b6)
    }
  })

  // Update lighting
  const lights = scene.children.filter(child => child instanceof THREE.Light)
  lights.forEach((light, index) => {
    if (light instanceof THREE.AmbientLight) {
      light.color.setHex(props.isDark ? 0x606060 : 0x808080)
    } else if (light instanceof THREE.DirectionalLight && index === 1) {
      // Update secondary light color
      light.color.setHex(props.isDark ? 0x8888ff : 0x4444ff)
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

watch(() => props.isDark, (newVal) => {
  if (!isTestEnv()) {
    console.log('props.isDark changed to:', newVal, ' - Reinitializing Three.js')
  }
  cleanup() // Clean up old scene
  initThree() // Initialize new scene with updated theme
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
  z-index: 0;
  /* Changed from -1 to 0 to be above background but below content */
  pointer-events: none;
  opacity: 1;
  transition: opacity 0.3s ease;
  background: transparent;
}

.three-background.three-disabled {
  opacity: 0;
  pointer-events: none;
}

/* Reduce opacity on mobile for better readability */
@media (max-width: 768px) {
  .three-background {
    opacity: 0.6;
    /* Increased from 0.4 to 0.6 */
  }
}

/* Disable on very small screens or low-end devices */
@media (max-width: 480px),
(max-height: 480px) {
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