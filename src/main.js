import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import gsap from 'gsap'
import { buildHeadphones, setHeadphoneColor, explodedOffsets, componentData } from './headphones.js'

// ─────────────────────────────────────────────────────────────────
// RENDERER
// ─────────────────────────────────────────────────────────────────
const canvas = document.getElementById('webgl')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.3
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace

// ─────────────────────────────────────────────────────────────────
// SCENE
// ─────────────────────────────────────────────────────────────────
const scene = new THREE.Scene()

// Gradient background sphere
const bgGeo = new THREE.SphereGeometry(90, 32, 32)
const bgMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    uTime: { value: 0 },
    uTop: { value: new THREE.Color(0x08081a) },
    uBottom: { value: new THREE.Color(0x10101f) },
    uAccent: { value: new THREE.Color(0x1a1040) },
  },
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 uTop, uBottom, uAccent;
    uniform float uTime;
    varying vec3 vWorldPos;
    void main() {
      float h = normalize(vWorldPos).y * 0.5 + 0.5;
      vec3 col = mix(uBottom, uTop, h);
      // Subtle shifting accent glow
      float glow = sin(vWorldPos.x * 0.03 + uTime * 0.15) * sin(vWorldPos.z * 0.03 + uTime * 0.1);
      col += uAccent * smoothstep(0.0, 1.0, glow) * 0.15;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
})
scene.add(new THREE.Mesh(bgGeo, bgMat))

// ─────────────────────────────────────────────────────────────────
// ENVIRONMENT MAP (procedural for reflections)
// ─────────────────────────────────────────────────────────────────
const pmremGenerator = new THREE.PMREMGenerator(renderer)
pmremGenerator.compileEquirectangularShader()

// Create a simple studio-like environment
function createStudioEnv() {
  const envScene = new THREE.Scene()

  // Warm top light
  const topGeo = new THREE.PlaneGeometry(20, 20)
  const topMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  const topPlane = new THREE.Mesh(topGeo, topMat)
  topPlane.position.set(0, 10, 0)
  topPlane.rotation.x = Math.PI / 2
  envScene.add(topPlane)

  // Side fill (blue)
  const sideMat = new THREE.MeshBasicMaterial({ color: 0x4466aa, side: THREE.DoubleSide })
  const sidePlane = new THREE.Mesh(topGeo.clone(), sideMat)
  sidePlane.position.set(-10, 0, 0)
  sidePlane.rotation.y = Math.PI / 2
  envScene.add(sidePlane)

  // Rim (warm orange from behind)
  const rimMat = new THREE.MeshBasicMaterial({ color: 0xcc8844, side: THREE.DoubleSide })
  const rimPlane = new THREE.Mesh(topGeo.clone(), rimMat)
  rimPlane.position.set(0, 0, -10)
  envScene.add(rimPlane)

  // Dark floor
  const floorMat = new THREE.MeshBasicMaterial({ color: 0x111122, side: THREE.DoubleSide })
  const floorPlane = new THREE.Mesh(topGeo.clone(), floorMat)
  floorPlane.position.set(0, -10, 0)
  floorPlane.rotation.x = Math.PI / 2
  envScene.add(floorPlane)

  const envMap = pmremGenerator.fromScene(envScene, 0.04).texture
  scene.environment = envMap
  envScene.traverse(child => {
    if (child.geometry) child.geometry.dispose()
    if (child.material) child.material.dispose()
  })
  pmremGenerator.dispose()
}
createStudioEnv()

// ─────────────────────────────────────────────────────────────────
// CAMERA
// ─────────────────────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 200)
camera.position.set(0, 1, 22) // Start further away for entrance

const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.dampingFactor = 0.06
controls.enableZoom = false
controls.enablePan = false
controls.minPolarAngle = Math.PI * 0.25
controls.maxPolarAngle = Math.PI * 0.75
controls.autoRotate = true
controls.autoRotateSpeed = 0.5

// ─────────────────────────────────────────────────────────────────
// LIGHTING
// ─────────────────────────────────────────────────────────────────
const ambientLight = new THREE.AmbientLight(0x303050, 0.4)
scene.add(ambientLight)

const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2)
keyLight.position.set(6, 10, 8)
keyLight.castShadow = true
keyLight.shadow.mapSize.set(2048, 2048)
keyLight.shadow.camera.near = 1
keyLight.shadow.camera.far = 30
keyLight.shadow.camera.left = -8
keyLight.shadow.camera.right = 8
keyLight.shadow.camera.top = 8
keyLight.shadow.camera.bottom = -8
keyLight.shadow.bias = -0.001
scene.add(keyLight)

const fillLight = new THREE.DirectionalLight(0x7788cc, 0.6)
fillLight.position.set(-6, 3, -5)
scene.add(fillLight)

const rimLight = new THREE.DirectionalLight(0xffaa66, 0.8)
rimLight.position.set(0, -3, -10)
scene.add(rimLight)

// Moving accent spotlight
const spotLight = new THREE.SpotLight(0x6688ff, 1.5, 30, Math.PI * 0.15, 0.5)
spotLight.position.set(-5, 6, 5)
spotLight.target.position.set(0, 0, 0)
scene.add(spotLight)
scene.add(spotLight.target)

const envLight = new THREE.HemisphereLight(0x5566aa, 0x181825, 0.5)
scene.add(envLight)

// ─────────────────────────────────────────────────────────────────
// GROUND
// ─────────────────────────────────────────────────────────────────
const groundGeo = new THREE.PlaneGeometry(40, 40)
const groundMat = new THREE.ShadowMaterial({ opacity: 0.2 })
const ground = new THREE.Mesh(groundGeo, groundMat)
ground.rotation.x = -Math.PI / 2
ground.position.y = -4.5
ground.receiveShadow = true
scene.add(ground)

// ─────────────────────────────────────────────────────────────────
// HEADPHONES
// ─────────────────────────────────────────────────────────────────
const headphones = buildHeadphones('midnight')
headphones.rotation.x = 0.1
scene.add(headphones)

headphones.traverse((child) => {
  if (child.isMesh) {
    child.castShadow = true
    child.receiveShadow = true
  }
})

const parts = headphones.userData.parts
const originalPositions = {}
for (const [key, mesh] of Object.entries(parts)) {
  originalPositions[key] = mesh.position.clone()
}

// ─────────────────────────────────────────────────────────────────
// FLOATING DUST PARTICLES
// ─────────────────────────────────────────────────────────────────
const dustCount = 300
const dustGeo = new THREE.BufferGeometry()
const dustPositions = new Float32Array(dustCount * 3)
const dustVelocities = []

for (let i = 0; i < dustCount; i++) {
  dustPositions[i * 3] = (Math.random() - 0.5) * 30
  dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 20
  dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 30
  dustVelocities.push({
    x: (Math.random() - 0.5) * 0.003,
    y: Math.random() * 0.002 + 0.001,
    z: (Math.random() - 0.5) * 0.003,
  })
}

dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
const dustMat = new THREE.PointsMaterial({
  size: 0.03,
  color: 0x8888cc,
  transparent: true,
  opacity: 0.3,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
})
const dustParticles = new THREE.Points(dustGeo, dustMat)
scene.add(dustParticles)

// ─────────────────────────────────────────────────────────────────
// EXPLODED VIEW CONNECTION LINES
// ─────────────────────────────────────────────────────────────────
const lineMaterial = new THREE.LineBasicMaterial({
  color: 0x4466aa,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
})

const connectionLines = []
const lineGroup = new THREE.Group()
scene.add(lineGroup)

function createConnectionLines() {
  // Clear existing
  connectionLines.forEach(l => { l.geometry.dispose(); lineGroup.remove(l) })
  connectionLines.length = 0

  // Pairs: internal component -> shell it belongs to
  const connections = [
    ['driverL', 'outerShellL'],
    ['cushionL', 'outerShellL'],
    ['batteryL', 'outerShellL'],
    ['pcbL', 'outerShellL'],
    ['ancMicL', 'outerShellL'],
    ['driverR', 'outerShellR'],
    ['cushionR', 'outerShellR'],
    ['headbandPad', 'headband'],
    ['yoke', 'headband'],
  ]

  connections.forEach(([from, to]) => {
    const fromPart = parts[from]
    const toPart = parts[to]
    if (!fromPart || !toPart) return

    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(6)
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const line = new THREE.Line(geometry, lineMaterial.clone())
    lineGroup.add(line)
    connectionLines.push({ line, from: fromPart, to: toPart })
  })
}
createConnectionLines()

function updateConnectionLines() {
  connectionLines.forEach(({ line, from, to }) => {
    const pos = line.geometry.getAttribute('position')
    const wp1 = new THREE.Vector3()
    const wp2 = new THREE.Vector3()
    from.getWorldPosition(wp1)
    to.getWorldPosition(wp2)
    pos.setXYZ(0, wp1.x, wp1.y, wp1.z)
    pos.setXYZ(1, wp2.x, wp2.y, wp2.z)
    pos.needsUpdate = true
  })
}

// ─────────────────────────────────────────────────────────────────
// VIEWS
// ─────────────────────────────────────────────────────────────────
const views = {
  hero: {
    camPos: { x: 0, y: 1, z: 14 },
    camTarget: { x: 0, y: 0.5, z: 0 },
    rotation: { x: 0.1, y: 0 },
    autoRotate: true,
    exploded: false,
  },
  side: {
    camPos: { x: 11, y: 2.5, z: 7 },
    camTarget: { x: 0, y: 0.5, z: 0 },
    rotation: { x: 0.15, y: -0.3 },
    autoRotate: true,
    exploded: false,
  },
  exploded: {
    camPos: { x: 2, y: 4, z: 22 },
    camTarget: { x: 0, y: 1, z: 0 },
    rotation: { x: 0.05, y: 0 },
    autoRotate: true,
    exploded: true,
  },
  customize: {
    camPos: { x: -4, y: 0.5, z: 12 },
    camTarget: { x: 0, y: 0.5, z: 0 },
    rotation: { x: 0.1, y: 0.4 },
    autoRotate: true,
    exploded: false,
  },
}

// ─────────────────────────────────────────────────────────────────
// EXPLODED VIEW
// ─────────────────────────────────────────────────────────────────
let isExploded = false

function animateToExploded(explode) {
  if (explode === isExploded) return
  isExploded = explode

  // Show/hide connection lines
  const targetOpacity = explode ? 0.25 : 0
  connectionLines.forEach(({ line }, i) => {
    gsap.to(line.material, {
      opacity: targetOpacity,
      duration: 0.8,
      delay: explode ? 0.6 + i * 0.05 : 0,
    })
  })

  for (const [key, mesh] of Object.entries(parts)) {
    const orig = originalPositions[key]
    const offset = explodedOffsets[key] || { x: 0, y: 0, z: 0 }

    const target = explode
      ? { x: orig.x + offset.x, y: orig.y + offset.y, z: orig.z + offset.z }
      : { x: orig.x, y: orig.y, z: orig.z }

    gsap.to(mesh.position, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: 1.6,
      ease: 'power3.inOut',
      delay: explode ? Math.random() * 0.4 : Math.random() * 0.2,
    })

    // Slight rotation on explode for drama
    if (explode) {
      gsap.to(mesh.rotation, {
        x: mesh.rotation.x + (Math.random() - 0.5) * 0.15,
        y: mesh.rotation.y + (Math.random() - 0.5) * 0.15,
        duration: 1.6,
        ease: 'power3.inOut',
        delay: Math.random() * 0.3,
      })
    } else {
      gsap.to(mesh.rotation, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.2,
        ease: 'power2.inOut',
      })
    }
  }
}

// ─────────────────────────────────────────────────────────────────
// CAMERA TRANSITIONS
// ─────────────────────────────────────────────────────────────────
let currentView = 'hero'

function transitionToView(viewName) {
  if (viewName === currentView) return
  currentView = viewName
  const v = views[viewName]
  if (!v) return

  gsap.to(camera.position, {
    x: v.camPos.x, y: v.camPos.y, z: v.camPos.z,
    duration: 2.0,
    ease: 'power2.inOut',
  })

  gsap.to(controls.target, {
    x: v.camTarget.x, y: v.camTarget.y, z: v.camTarget.z,
    duration: 2.0,
    ease: 'power2.inOut',
  })

  gsap.to(headphones.rotation, {
    x: v.rotation.x, y: v.rotation.y,
    duration: 1.8,
    ease: 'power2.inOut',
  })

  controls.autoRotate = v.autoRotate
  animateToExploded(v.exploded)
}

// ─────────────────────────────────────────────────────────────────
// SCROLL OBSERVER
// ─────────────────────────────────────────────────────────────────
const sections = document.querySelectorAll('.section')
const navLinks = document.querySelectorAll('.nav-links a')

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const view = entry.target.dataset.view
      transitionToView(view)
      navLinks.forEach(l => l.classList.remove('active'))
      const href = '#' + entry.target.id
      document.querySelector(`.nav-links a[href="${href}"]`)?.classList.add('active')
    }
  })
}, { threshold: 0.4 })

sections.forEach(s => observer.observe(s))

navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault()
    document.querySelector(link.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' })
  })
})

// ─────────────────────────────────────────────────────────────────
// COMPONENT CLICK (exploded view)
// ─────────────────────────────────────────────────────────────────
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()
const compNameEl = document.getElementById('comp-name')
const compDescEl = document.getElementById('comp-desc')
const compInfoEl = document.getElementById('component-info')

let highlightedPart = null

function clearHighlight() {
  if (highlightedPart) {
    highlightedPart.traverse(child => {
      if (child.isMesh && child.userData.hasHighlight) {
        // Restore original emissive color and intensity
        const origColor = child.userData.origEmissiveColor
        const origIntensity = child.userData.origEmissiveIntensity
        gsap.killTweensOf(child.material)
        child.material.emissive.setRGB(origColor.r, origColor.g, origColor.b)
        gsap.to(child.material, { emissiveIntensity: origIntensity, duration: 0.4 })
        child.userData.hasHighlight = false
      }
    })
    highlightedPart = null
  }
}

canvas.addEventListener('click', (e) => {
  if (!isExploded) return

  mouse.x = (e.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1

  raycaster.setFromCamera(mouse, camera)

  const meshes = []
  for (const mesh of Object.values(parts)) {
    mesh.traverse(child => { if (child.isMesh) meshes.push(child) })
  }

  const intersects = raycaster.intersectObjects(meshes, false)

  clearHighlight()

  if (intersects.length > 0) {
    let partKey = null

    // Walk up to find named part
    let current = intersects[0].object
    while (current && current !== scene) {
      if (current.name && componentData[current.name]) {
        partKey = current.name
        break
      }
      current = current.parent
    }

    if (partKey && componentData[partKey]) {
      const data = componentData[partKey]
      compNameEl.textContent = data.name
      compDescEl.textContent = data.desc
      compInfoEl.classList.remove('hidden')

      const part = parts[partKey]
      highlightedPart = part

      // Save originals BEFORE changing anything, then apply highlight
      part.traverse(child => {
        if (child.isMesh) {
          // Store the original values only if not already highlighted
          if (!child.userData.hasHighlight) {
            child.userData.origEmissiveColor = child.material.emissive.clone()
            child.userData.origEmissiveIntensity = child.material.emissiveIntensity ?? 0
          }
          child.userData.hasHighlight = true

          // Apply highlight glow
          child.material.emissive.setHex(0x4466aa)
          gsap.killTweensOf(child.material)
          gsap.fromTo(child.material,
            { emissiveIntensity: 0 },
            { emissiveIntensity: 0.6, duration: 0.35, ease: 'power2.out' }
          )
        }
      })

      // Pop animation
      gsap.to(part.scale, {
        x: 1.12, y: 1.12, z: 1.12,
        duration: 0.25,
        ease: 'back.out(2)',
        yoyo: true,
        repeat: 1,
      })
    }
  } else {
    compInfoEl.classList.add('hidden')
  }
})

// Hover cursor change
canvas.addEventListener('mousemove', (e) => {
  if (!isExploded) { canvas.style.cursor = 'grab'; return }

  mouse.x = (e.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1

  raycaster.setFromCamera(mouse, camera)
  const meshes = []
  for (const mesh of Object.values(parts)) {
    mesh.traverse(child => { if (child.isMesh) meshes.push(child) })
  }
  const hit = raycaster.intersectObjects(meshes, false).length > 0
  canvas.style.cursor = hit ? 'pointer' : 'grab'
})

// ─────────────────────────────────────────────────────────────────
// COLOR CUSTOMIZATION
// ─────────────────────────────────────────────────────────────────
const colorNames = {
  midnight: 'Midnight Black',
  silver: 'Arctic Silver',
  navy: 'Deep Navy',
  rose: 'Dusty Rose',
  forest: 'Forest Green',
}

document.querySelectorAll('.color-swatch').forEach(swatch => {
  swatch.addEventListener('click', () => {
    const colorKey = swatch.dataset.color
    document.querySelector('.color-swatch.active')?.classList.remove('active')
    swatch.classList.add('active')
    document.getElementById('color-label').textContent = colorNames[colorKey] || colorKey

    setHeadphoneColor(headphones, colorKey)

    // Dramatic spin
    gsap.to(headphones.rotation, {
      y: headphones.rotation.y + Math.PI * 2,
      duration: 1.5,
      ease: 'power2.inOut',
    })

    // Flash the exposure
    gsap.to(renderer, {
      toneMappingExposure: 2.0,
      duration: 0.2,
      yoyo: true,
      repeat: 1,
      ease: 'power2.out',
    })
  })
})

// ─────────────────────────────────────────────────────────────────
// ENTRANCE ANIMATION
// ─────────────────────────────────────────────────────────────────
headphones.scale.set(0, 0, 0)
headphones.rotation.y = -Math.PI

gsap.timeline({ delay: 0.3 })
  .to(headphones.scale, {
    x: 1, y: 1, z: 1,
    duration: 1.8,
    ease: 'elastic.out(1, 0.6)',
  }, 0)
  .to(headphones.rotation, {
    y: 0,
    duration: 2.0,
    ease: 'power3.out',
  }, 0)
  .to(camera.position, {
    z: 14,
    duration: 2.5,
    ease: 'power2.out',
  }, 0.2)

// ─────────────────────────────────────────────────────────────────
// ANIMATION LOOP
// ─────────────────────────────────────────────────────────────────
const clock = new THREE.Clock()
const ledL = headphones.getObjectByName('ledL')
const ledR = headphones.getObjectByName('ledR')

function animate() {
  requestAnimationFrame(animate)
  const elapsed = clock.getElapsedTime()

  // Background time
  bgMat.uniforms.uTime.value = elapsed

  // Idle float
  headphones.position.y = Math.sin(elapsed * 0.6) * 0.18

  // LED pulse
  if (ledL && ledL.material) {
    const pulse = 0.4 + Math.sin(elapsed * 2.5) * 0.4
    ledL.material.emissiveIntensity = pulse
  }
  if (ledR && ledR.material) {
    const pulse = 0.4 + Math.sin(elapsed * 2.5 + Math.PI) * 0.4
    ledR.material.emissiveIntensity = pulse
  }

  // Moving accent spotlight
  spotLight.position.x = Math.sin(elapsed * 0.3) * 8
  spotLight.position.z = Math.cos(elapsed * 0.3) * 8

  // Dust particles
  const dustPos = dustGeo.getAttribute('position')
  for (let i = 0; i < dustCount; i++) {
    dustPos.array[i * 3] += dustVelocities[i].x
    dustPos.array[i * 3 + 1] += dustVelocities[i].y
    dustPos.array[i * 3 + 2] += dustVelocities[i].z

    // Wrap around
    if (dustPos.array[i * 3 + 1] > 10) dustPos.array[i * 3 + 1] = -10
    if (Math.abs(dustPos.array[i * 3]) > 15) dustPos.array[i * 3] *= -0.9
    if (Math.abs(dustPos.array[i * 3 + 2]) > 15) dustPos.array[i * 3 + 2] *= -0.9
  }
  dustPos.needsUpdate = true

  // Update connection lines in exploded view
  if (isExploded) {
    updateConnectionLines()
  }

  controls.update()
  renderer.render(scene, camera)
}

animate()

// ─────────────────────────────────────────────────────────────────
// RESIZE
// ─────────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})
