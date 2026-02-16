import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────────
// COMPONENT INFO
// ─────────────────────────────────────────────────────────────────
export const componentData = {
  outerShellL: {
    name: 'Outer Shell — Left',
    desc: 'Precision-machined 6063 aluminum alloy shell with Type III hard anodized finish. The acoustic chamber features internal ribbing to suppress standing waves and a tuned bass port for extended low-frequency response.',
  },
  outerShellR: {
    name: 'Outer Shell — Right',
    desc: 'Mirror-matched right shell housing the capacitive touch-control surface. Swipe gestures adjust volume, taps control playback, and a long-press toggles between ANC modes. IPX4 nano-coated.',
  },
  driverL: {
    name: '40mm Beryllium Driver',
    desc: 'Custom 40mm full-range transducer with a beryllium-coated bio-cellulose diaphragm and N52-grade neodymium ring magnets. THD < 0.05% at 1kHz/94dB SPL. Frequency response: 16Hz–42kHz.',
  },
  driverR: {
    name: '40mm Beryllium Driver — Right',
    desc: 'Individually impedance-matched and frequency-paired within ±0.3dB of the left driver for clinical stereo imaging. CCAW voice coil on a titanium former for superior transient response.',
  },
  cushionL: {
    name: 'Memory Foam Ear Cushion',
    desc: 'Dual-density slow-rebound memory foam (45kg/m³ outer, 60kg/m³ inner) wrapped in protein leather with perforated cooling channels. Ergonomically canted 15° with magnetic snap attachment.',
  },
  cushionR: {
    name: 'Memory Foam Ear Cushion — Right',
    desc: 'The oval aperture (67×42mm) accommodates 99th-percentile ear sizes. Passive seal enhances bass by 8dB at 60Hz. Replaceable — included in a second pair for travel.',
  },
  headband: {
    name: 'Adaptive Headband',
    desc: 'Spring-tempered 301 stainless steel band with PVD coating. Self-adjusting telescoping arms with 11 detented positions per side. Tested to 15,000+ flex cycles at ±40° deflection.',
  },
  headbandPad: {
    name: 'Headband Cushion',
    desc: 'Triple-layer construction: breathable Tencel knit outer, open-cell PU foam mid-layer, and firm silicone gel base. Distributes clamping force below 3.5N for all-day wearability.',
  },
  batteryL: {
    name: 'Li-Po Battery Pack',
    desc: '800mAh high-density lithium polymer cell per ear cup (1,600mAh total). TI BQ25180 charge controller supports USB-PD 3.0 fast charge — 10 min = 5 hours playback. 800+ charge cycles to 80% capacity.',
  },
  pcbL: {
    name: 'Main PCB / DSP',
    desc: 'Qualcomm QCC5181 BT 5.3 SoC with aptX Lossless, LDAC, LC3plus codec support. Dedicated Cadence Tensilica HiFi5 DSP core running 24-bit/96kHz adaptive ANC + spatial audio processing.',
  },
  ancMicL: {
    name: 'Hybrid ANC Microphone Array',
    desc: 'Six Knowles SiSonic MEMS microphones per side (3 feedforward + 3 feedback) with SNR > 65dB. Hybrid topology achieves 47dB broadband attenuation (20Hz–3kHz) with < 5ms latency.',
  },
  yoke: {
    name: 'Pivot Yoke Assembly',
    desc: 'CNC-machined 7075-T6 aluminum yoke with 90° flat-fold swivel and ±30° tilt. Sintered bronze self-lubricating bearings rated for 50,000+ articulation cycles. Laser-engraved L/R indicators.',
  },
}

// ─────────────────────────────────────────────────────────────────
// COLOR PALETTES
// ─────────────────────────────────────────────────────────────────
const COLORS = {
  midnight: { shell: 0x16162a, accent: 0x222240, cushion: 0x0e0e18, cushionInner: 0x1a1a28, headband: 0x1e1e35, metal: 0x3a3a52, grille: 0x1a1a2e, led: 0x4488ff },
  silver:   { shell: 0xbcbcc8, accent: 0xa5a5b8, cushion: 0x808088, cushionInner: 0x9a9aa0, headband: 0xd0d0dc, metal: 0x8e8e98, grille: 0xaaaabc, led: 0x44ff88 },
  navy:     { shell: 0x182f50, accent: 0x1f3d66, cushion: 0x0c1e38, cushionInner: 0x142a48, headband: 0x1c3a5e, metal: 0x3a5878, grille: 0x15284a, led: 0x4488ff },
  rose:     { shell: 0x7a4f5e, accent: 0x8a5f6e, cushion: 0x4a2a38, cushionInner: 0x5a3848, headband: 0x6a4555, metal: 0x5a3a4a, grille: 0x6a4555, led: 0xff6688 },
  forest:   { shell: 0x264038, accent: 0x305248, cushion: 0x152820, cushionInner: 0x1e3828, headband: 0x2c4a3e, metal: 0x3a5a4e, grille: 0x1e3830, led: 0x44ffaa },
}

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────

// Create an oval shape (ellipse) as an array of Vector2 points
function ovalPoints(rx, ry, segments = 64) {
  const pts = []
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    pts.push(new THREE.Vector2(Math.cos(a) * rx, Math.sin(a) * ry))
  }
  return pts
}

// Create an oval Shape
function ovalShape(rx, ry, segments = 64) {
  const shape = new THREE.Shape()
  shape.moveTo(rx, 0)
  for (let i = 1; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    shape.lineTo(Math.cos(a) * rx, Math.sin(a) * ry)
  }
  return shape
}

// ─────────────────────────────────────────────────────────────────
// BUILD HEADPHONES
// ─────────────────────────────────────────────────────────────────
export function buildHeadphones(colorKey = 'midnight') {
  const c = COLORS[colorKey]
  const group = new THREE.Group()
  const parts = {}
  const allMaterials = []

  // ── Material Factory ──────────────────────────────────
  function mat(color, opts = {}) {
    const m = new THREE.MeshPhysicalMaterial({
      color,
      roughness: opts.roughness ?? 0.35,
      metalness: opts.metalness ?? 0.6,
      clearcoat: opts.clearcoat ?? 0.15,
      clearcoatRoughness: opts.clearcoatRoughness ?? 0.3,
      ...opts,
    })
    allMaterials.push(m)
    return m
  }

  // Primary materials
  const shellMat = mat(c.shell, { roughness: 0.15, metalness: 0.88, clearcoat: 0.8, clearcoatRoughness: 0.06 })
  const shellInnerMat = mat(0x0a0a12, { roughness: 0.7, metalness: 0.2, clearcoat: 0 })
  const accentMat = mat(c.accent, { roughness: 0.22, metalness: 0.75, clearcoat: 0.4 })
  const cushionMat = mat(c.cushion, { roughness: 0.95, metalness: 0.0, clearcoat: 0 })
  const cushionInnerMat = mat(c.cushionInner, { roughness: 0.85, metalness: 0.0, clearcoat: 0 })
  const headbandMat = mat(c.headband, { roughness: 0.18, metalness: 0.82, clearcoat: 0.6, clearcoatRoughness: 0.05 })
  const metalMat = mat(c.metal, { roughness: 0.1, metalness: 0.95, clearcoat: 0.9, clearcoatRoughness: 0.02 })
  const grilleMat = mat(c.grille, { roughness: 0.45, metalness: 0.65, clearcoat: 0.15 })
  const ledMat = mat(c.led, { roughness: 0.1, metalness: 0.1, clearcoat: 0, emissive: c.led, emissiveIntensity: 0.6 })

  // Component materials
  const driverFrameMat = mat(0x141414, { roughness: 0.4, metalness: 0.35, clearcoat: 0.1 })
  const diaphragmMat = mat(0x1e1e1e, { roughness: 0.55, metalness: 0.15, clearcoat: 0, side: THREE.DoubleSide })
  const copperMat = mat(0xc47a3a, { roughness: 0.18, metalness: 0.92, clearcoat: 0.5 })
  const magnetMat = mat(0x555560, { roughness: 0.25, metalness: 0.9, clearcoat: 0.3 })
  const pcbMat = mat(0x0d5a1e, { roughness: 0.6, metalness: 0.12, clearcoat: 0.05 })
  const pcbTraceMat = mat(0xb8933a, { roughness: 0.25, metalness: 0.92, clearcoat: 0 })
  const chipMat = mat(0x080808, { roughness: 0.15, metalness: 0.55, clearcoat: 0.4 })
  const batteryMat = mat(0x28283a, { roughness: 0.4, metalness: 0.45, clearcoat: 0.15 })
  const batteryWrapMat = mat(0x224488, { roughness: 0.7, metalness: 0.1, clearcoat: 0 })
  const micMat = mat(0x080808, { roughness: 0.3, metalness: 0.65 })
  const rubberMat = mat(0x0c0c0c, { roughness: 0.98, metalness: 0.0, clearcoat: 0 })
  const screwMat = mat(0x505060, { roughness: 0.12, metalness: 0.95, clearcoat: 0.7 })
  const fabricMat = mat(0x181820, { roughness: 0.92, metalness: 0.0, clearcoat: 0, side: THREE.DoubleSide })

  group.userData.mats = { shellMat, accentMat, cushionMat, headbandMat, metalMat, grilleMat, ledMat, cushionInnerMat, shellInnerMat }

  // ── Dimensions (real-world proportions ~1:1cm scale) ──
  const cupRX = 2.0     // ear cup horizontal radius (oval)
  const cupRY = 2.4     // ear cup vertical radius (taller than wide)
  const cupDepth = 1.1   // ear cup total depth
  const cupWall = 0.12   // shell wall thickness
  const CX = 3.5         // ear cup X offset from center

  // ═══════════════════════════════════════════════════════════════
  // EAR CUP ASSEMBLY
  // ═══════════════════════════════════════════════════════════════
  function buildEarCup(side) {
    const sign = side === 'L' ? -1 : 1
    const cupGroup = new THREE.Group()

    // ── Outer shell: extruded oval with beveled edges ───
    const outerShape = ovalShape(cupRX, cupRY, 72)
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: cupDepth,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 5,
      curveSegments: 72,
    })
    // Center the extrusion
    outerGeo.translate(0, 0, -cupDepth / 2)
    const outerShell = new THREE.Mesh(outerGeo, shellMat)
    outerShell.rotation.y = sign * Math.PI / 2
    cupGroup.add(outerShell)

    // ── Inner cavity (subtracted look — inset oval) ─────
    const innerShape = ovalShape(cupRX - cupWall, cupRY - cupWall, 72)
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: cupDepth - cupWall,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 72,
    })
    innerGeo.translate(0, 0, -cupDepth / 2 + cupWall * 0.3)
    const innerCavity = new THREE.Mesh(innerGeo, shellInnerMat)
    innerCavity.rotation.y = sign * Math.PI / 2
    innerCavity.position.x = sign * -0.01
    cupGroup.add(innerCavity)

    // ── Inner baffle (flat plate behind where driver sits) ──
    const baffleShape = ovalShape(cupRX - cupWall - 0.05, cupRY - cupWall - 0.05, 48)
    const baffleGeo = new THREE.ShapeGeometry(baffleShape, 48)
    const baffle = new THREE.Mesh(baffleGeo, shellInnerMat)
    baffle.rotation.y = sign * -Math.PI / 2
    baffle.position.x = sign * (cupDepth / 2 - cupWall * 0.8)
    cupGroup.add(baffle)

    // ── Acoustic damping felt (fabric inside the cup) ───
    const feltShape = ovalShape(cupRX - cupWall - 0.08, cupRY - cupWall - 0.08, 48)
    const feltGeo = new THREE.ShapeGeometry(feltShape, 48)
    const felt = new THREE.Mesh(feltGeo, fabricMat)
    felt.rotation.y = sign * -Math.PI / 2
    felt.position.x = sign * (cupDepth / 2 - cupWall * 0.75)
    cupGroup.add(felt)

    // ── Edge accent ring ────────────────────────────────
    const edgePts = ovalPoints(cupRX + 0.02, cupRY + 0.02, 72)
    const edgeCurve = new THREE.CatmullRomCurve3(
      edgePts.map(p => new THREE.Vector3(0, p.x, p.y)), true
    )
    const edgeGeo = new THREE.TubeGeometry(edgeCurve, 72, 0.025, 8, true)
    const edge = new THREE.Mesh(edgeGeo, accentMat)
    edge.position.x = sign * (-cupDepth / 2 - 0.06)
    cupGroup.add(edge)

    // ── Speaker grille (perforated pattern on outer face) ──
    const grilleGroup = new THREE.Group()
    // Concentric oval rings
    for (let i = 1; i <= 6; i++) {
      const frac = i / 7
      const grPts = ovalPoints(cupRX * 0.65 * frac, cupRY * 0.65 * frac, 48)
      const grCurve = new THREE.CatmullRomCurve3(
        grPts.map(p => new THREE.Vector3(0, p.x, p.y)), true
      )
      const grGeo = new THREE.TubeGeometry(grCurve, 48, 0.012, 6, true)
      grilleGroup.add(new THREE.Mesh(grGeo, grilleMat))
    }
    // Radial spokes
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const len = Math.sqrt((cupRX * 0.65 * Math.cos(a)) ** 2 + (cupRY * 0.65 * Math.sin(a)) ** 2)
      const spokeGeo = new THREE.CylinderGeometry(0.008, 0.008, len, 4)
      const spoke = new THREE.Mesh(spokeGeo, grilleMat)
      spoke.rotation.z = a
      spoke.position.set(0, Math.cos(a) * len / 2, Math.sin(a) * len / 2)
      grilleGroup.add(spoke)
    }
    grilleGroup.position.x = sign * (cupDepth / 2 + 0.07)
    cupGroup.add(grilleGroup)

    // ── Screws (6 around the outer face, hex heads) ─────
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 12
      const sx = Math.cos(a) * cupRX * 0.82
      const sy = Math.sin(a) * cupRY * 0.82
      // Hex head
      const screwGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.035, 6)
      const screw = new THREE.Mesh(screwGeo, screwMat)
      screw.rotation.x = Math.PI / 2
      screw.position.set(sign * (cupDepth / 2 + 0.08), sx, sy)
      cupGroup.add(screw)
    }

    // ── LED indicator ───────────────────────────────────
    const ledGeo = new THREE.CapsuleGeometry(0.035, 0.06, 4, 8)
    const led = new THREE.Mesh(ledGeo, ledMat)
    led.rotation.z = Math.PI / 2
    led.position.set(sign * (cupDepth / 2 + 0.07), -cupRY * 0.78, 0)
    led.name = `led${side}`
    cupGroup.add(led)

    // ── USB-C port (left only) ──────────────────────────
    if (side === 'L') {
      // Port housing
      const portBodyGeo = new THREE.BoxGeometry(0.22, 0.12, 0.42)
      portBodyGeo.translate(0, 0, 0)
      const portBody = new THREE.Mesh(portBodyGeo, shellMat)
      portBody.position.set(0, -(cupRY + 0.06), 0)
      cupGroup.add(portBody)

      // Port opening (rounded rectangle approximation)
      const portHoleGeo = new THREE.BoxGeometry(0.16, 0.06, 0.32)
      const portHole = new THREE.Mesh(portHoleGeo, mat(0x050505, { roughness: 0.5, metalness: 0.3, clearcoat: 0 }))
      portHole.position.set(0, -(cupRY + 0.04), 0)
      cupGroup.add(portHole)

      // USB tongue inside
      const tongueGeo = new THREE.BoxGeometry(0.10, 0.015, 0.20)
      const tongue = new THREE.Mesh(tongueGeo, mat(0xdddddd, { roughness: 0.3, metalness: 0.8, clearcoat: 0 }))
      tongue.position.set(0, -(cupRY + 0.035), 0)
      cupGroup.add(tongue)
    }

    // ── ANC mic ports (3 small holes) ───────────────────
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI - Math.PI / 2 + Math.PI / 3
      const mx = Math.cos(a) * cupRX * 0.92
      const my = Math.sin(a) * cupRY * 0.92
      const micPortGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12)
      const micPort = new THREE.Mesh(micPortGeo, micMat)
      micPort.rotation.x = Math.PI / 2
      micPort.position.set(sign * (-cupDepth / 2 - 0.05), mx, my)
      cupGroup.add(micPort)
      // Tiny mesh cover
      const meshGeo = new THREE.CircleGeometry(0.04, 12)
      const meshCover = new THREE.Mesh(meshGeo, grilleMat)
      meshCover.rotation.y = sign * Math.PI / 2
      meshCover.position.set(sign * (-cupDepth / 2 - 0.07), mx, my)
      cupGroup.add(meshCover)
    }

    // ── Rubber seal ring (where cushion meets shell) ────
    const sealPts = ovalPoints(cupRX - cupWall + 0.02, cupRY - cupWall + 0.02, 64)
    const sealCurve = new THREE.CatmullRomCurve3(
      sealPts.map(p => new THREE.Vector3(0, p.x, p.y)), true
    )
    const sealGeo = new THREE.TubeGeometry(sealCurve, 64, 0.03, 6, true)
    const seal = new THREE.Mesh(sealGeo, rubberMat)
    seal.position.x = sign * (-cupDepth / 2 - 0.04)
    cupGroup.add(seal)

    cupGroup.position.x = sign * CX
    return cupGroup
  }

  const leftCup = buildEarCup('L')
  leftCup.name = 'outerShellL'
  group.add(leftCup)
  parts.outerShellL = leftCup

  const rightCup = buildEarCup('R')
  rightCup.name = 'outerShellR'
  group.add(rightCup)
  parts.outerShellR = rightCup

  // ═══════════════════════════════════════════════════════════════
  // DRIVERS
  // ═══════════════════════════════════════════════════════════════
  function buildDriver(side) {
    const sign = side === 'L' ? -1 : 1
    const dg = new THREE.Group()

    // Frame ring
    const framePts = ovalPoints(1.1, 1.1, 48)
    const frameCurve = new THREE.CatmullRomCurve3(
      framePts.map(p => new THREE.Vector3(0, p.x, p.y)), true
    )
    const frameGeo = new THREE.TubeGeometry(frameCurve, 48, 0.06, 8, true)
    dg.add(new THREE.Mesh(frameGeo, driverFrameMat))

    // Surround (rubber ring)
    const surroundPts = ovalPoints(1.0, 1.0, 48)
    const surroundCurve = new THREE.CatmullRomCurve3(
      surroundPts.map(p => new THREE.Vector3(0, p.x, p.y)), true
    )
    const surroundGeo = new THREE.TubeGeometry(surroundCurve, 48, 0.04, 8, true)
    const surround = new THREE.Mesh(surroundGeo, rubberMat)
    surround.position.x = sign * -0.04
    dg.add(surround)

    // Diaphragm (flat cone — key part of a real driver)
    const diaGeo = new THREE.ConeGeometry(0.85, 0.12, 48, 1, true)
    const dia = new THREE.Mesh(diaGeo, diaphragmMat)
    dia.rotation.z = sign * Math.PI / 2
    dia.position.x = sign * -0.06
    dg.add(dia)

    // Dust cap (center dome)
    const capGeo = new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)
    const cap = new THREE.Mesh(capGeo, diaphragmMat)
    cap.rotation.z = sign * -Math.PI / 2
    cap.position.x = sign * -0.10
    dg.add(cap)

    // Voice coil (copper cylinder)
    const coilGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.15, 24, 1, true)
    const coil = new THREE.Mesh(coilGeo, copperMat)
    coil.rotation.z = Math.PI / 2
    coil.position.x = sign * 0.02
    dg.add(coil)

    // Voice coil wire wrapping (visible copper turns)
    for (let i = 0; i < 8; i++) {
      const wrapGeo = new THREE.TorusGeometry(0.28, 0.008, 4, 32)
      const wrap = new THREE.Mesh(wrapGeo, copperMat)
      wrap.rotation.y = Math.PI / 2
      wrap.position.x = sign * (-0.04 + i * 0.018)
      dg.add(wrap)
    }

    // Magnet (thick disc behind coil)
    const magGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.28, 32)
    const mag = new THREE.Mesh(magGeo, magnetMat)
    mag.rotation.z = Math.PI / 2
    mag.position.x = sign * 0.22
    dg.add(mag)

    // Top plate
    const topPlateGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.04, 32)
    const topPlate = new THREE.Mesh(topPlateGeo, magnetMat)
    topPlate.rotation.z = Math.PI / 2
    topPlate.position.x = sign * 0.07
    dg.add(topPlate)

    // Back plate
    const backPlateGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.04, 32)
    const backPlate = new THREE.Mesh(backPlateGeo, magnetMat)
    backPlate.rotation.z = Math.PI / 2
    backPlate.position.x = sign * 0.37
    dg.add(backPlate)

    // Spider (corrugated suspension)
    const spiderGeo = new THREE.RingGeometry(0.3, 0.95, 48, 3)
    const spider = new THREE.Mesh(spiderGeo, mat(0x775522, { roughness: 0.75, metalness: 0.05, clearcoat: 0, side: THREE.DoubleSide }))
    spider.rotation.y = Math.PI / 2
    spider.position.x = sign * 0.06
    dg.add(spider)

    // Terminal pins (2 solder points)
    for (let i = 0; i < 2; i++) {
      const pinGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.12, 6)
      const pin = new THREE.Mesh(pinGeo, copperMat)
      pin.position.set(sign * 0.35, -0.5, -0.15 + i * 0.3)
      dg.add(pin)
    }

    // Lead wires from pins to coil
    for (let i = 0; i < 2; i++) {
      const wireCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.35, -0.5, -0.15 + i * 0.3),
        new THREE.Vector3(sign * 0.2, -0.35, -0.1 + i * 0.25),
        new THREE.Vector3(sign * 0.05, -0.28, -0.05 + i * 0.1),
      ])
      const wireGeo = new THREE.TubeGeometry(wireCurve, 10, 0.008, 4, false)
      dg.add(new THREE.Mesh(wireGeo, copperMat))
    }

    dg.position.set(sign * (CX - 0.7), 0, 0)
    dg.name = `driver${side}`
    return dg
  }

  parts.driverL = buildDriver('L')
  group.add(parts.driverL)
  parts.driverR = buildDriver('R')
  group.add(parts.driverR)

  // ═══════════════════════════════════════════════════════════════
  // EAR CUSHIONS (proper oval donut with visible ear hole)
  // ═══════════════════════════════════════════════════════════════
  function buildCushion(side) {
    const sign = side === 'L' ? -1 : 1
    const cg = new THREE.Group()

    // Cross-section of cushion (a D-shaped profile that gets revolved along oval path)
    // We'll build it as a tube along an oval path with a thick radius
    const cushionRX = cupRX - cupWall + 0.05
    const cushionRY = cupRY - cupWall + 0.05
    const pathPts = ovalPoints(cushionRX, cushionRY, 72)
    const path = new THREE.CatmullRomCurve3(
      pathPts.map(p => new THREE.Vector3(0, p.x, p.y)), true
    )

    // Outer cushion body
    const outerGeo = new THREE.TubeGeometry(path, 72, 0.42, 16, true)
    cg.add(new THREE.Mesh(outerGeo, cushionMat))

    // Inner cushion lip (smaller ring inside)
    const innerPts = ovalPoints(cushionRX - 0.35, cushionRY - 0.35, 48)
    const innerPath = new THREE.CatmullRomCurve3(
      innerPts.map(p => new THREE.Vector3(0, p.x, p.y)), true
    )
    const innerGeo = new THREE.TubeGeometry(innerPath, 48, 0.1, 8, true)
    const innerLip = new THREE.Mesh(innerGeo, cushionInnerMat)
    innerLip.position.x = sign * -0.2
    cg.add(innerLip)

    // Inner fabric (the mesh you see through the ear hole)
    const fabricShape = ovalShape(cushionRX - 0.4, cushionRY - 0.4, 48)
    const fabricGeo = new THREE.ShapeGeometry(fabricShape, 48)
    const fabric = new THREE.Mesh(fabricGeo, fabricMat)
    fabric.rotation.y = sign * Math.PI / 2
    fabric.position.x = sign * -0.25
    cg.add(fabric)

    // Stitching seam (runs along the middle of the cushion ring)
    const seamPts = ovalPoints(cushionRX + 0.05, cushionRY + 0.05, 72)
    const seamPath = new THREE.CatmullRomCurve3(
      seamPts.map(p => new THREE.Vector3(sign * 0.02, p.x, p.y)), true
    )
    // Individual stitch marks
    const stitchCount = 60
    for (let i = 0; i < stitchCount; i++) {
      const t = i / stitchCount
      const pt = seamPath.getPointAt(t)
      const tangent = seamPath.getTangentAt(t)
      const stitchGeo = new THREE.BoxGeometry(0.008, 0.035, 0.008)
      const stitch = new THREE.Mesh(stitchGeo, rubberMat)
      stitch.position.copy(pt)
      stitch.lookAt(pt.clone().add(tangent))
      cg.add(stitch)
    }

    cg.position.set(sign * (CX - 1.0), 0, 0)
    cg.name = `cushion${side}`
    return cg
  }

  parts.cushionL = buildCushion('L')
  group.add(parts.cushionL)
  parts.cushionR = buildCushion('R')
  group.add(parts.cushionR)

  // ═══════════════════════════════════════════════════════════════
  // HEADBAND (proper arc with rectangular profile + slider rails)
  // ═══════════════════════════════════════════════════════════════
  const headbandGroup = new THREE.Group()
  headbandGroup.name = 'headband'

  const bandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-CX + 0.15, 0.6, 0),
    new THREE.Vector3(-CX + 0.5, 1.8, 0),
    new THREE.Vector3(-CX + 1.2, 3.0, 0),
    new THREE.Vector3(-1.5, 3.8, 0),
    new THREE.Vector3(0, 4.15, 0),
    new THREE.Vector3(1.5, 3.8, 0),
    new THREE.Vector3(CX - 1.2, 3.0, 0),
    new THREE.Vector3(CX - 0.5, 1.8, 0),
    new THREE.Vector3(CX - 0.15, 0.6, 0),
  ])

  // Rectangular cross-section profile
  const bandProfile = new THREE.Shape()
  const bw = 0.22, bh = 0.07
  const br = 0.02 // corner radius
  bandProfile.moveTo(-bw + br, -bh)
  bandProfile.lineTo(bw - br, -bh)
  bandProfile.quadraticCurveTo(bw, -bh, bw, -bh + br)
  bandProfile.lineTo(bw, bh - br)
  bandProfile.quadraticCurveTo(bw, bh, bw - br, bh)
  bandProfile.lineTo(-bw + br, bh)
  bandProfile.quadraticCurveTo(-bw, bh, -bw, bh - br)
  bandProfile.lineTo(-bw, -bh + br)
  bandProfile.quadraticCurveTo(-bw, -bh, -bw + br, -bh)

  const bandGeo = new THREE.ExtrudeGeometry(bandProfile, { steps: 120, extrudePath: bandCurve })
  headbandGroup.add(new THREE.Mesh(bandGeo, headbandMat))

  // Top edge chamfer (thin metal strip along top of band)
  const topEdgeCurve = new THREE.CatmullRomCurve3(
    bandCurve.getPoints(80).map(p => new THREE.Vector3(p.x, p.y + bh + 0.005, p.z))
  )
  const topEdgeGeo = new THREE.TubeGeometry(topEdgeCurve, 80, 0.01, 4, false)
  headbandGroup.add(new THREE.Mesh(topEdgeGeo, metalMat))

  // Bottom edge strip
  const botEdgeCurve = new THREE.CatmullRomCurve3(
    bandCurve.getPoints(80).map(p => new THREE.Vector3(p.x, p.y - bh - 0.005, p.z))
  )
  headbandGroup.add(new THREE.Mesh(new THREE.TubeGeometry(botEdgeCurve, 80, 0.01, 4, false), metalMat))

  // Slider rails (grooves with size-adjust notches on both arms)
  for (let side = -1; side <= 1; side += 2) {
    // Rail groove
    for (let i = 0; i < 8; i++) {
      const t = side < 0 ? 0.06 + i * 0.018 : 1 - 0.06 - i * 0.018
      const p = bandCurve.getPointAt(t)
      const tangent = bandCurve.getTangentAt(t)

      // Notch indent
      const notchGeo = new THREE.BoxGeometry(0.015, 0.025, 0.18)
      const notch = new THREE.Mesh(notchGeo, metalMat)
      notch.position.copy(p)
      notch.lookAt(p.clone().add(tangent))
      headbandGroup.add(notch)
    }

    // Slider button (the little bump you pull to extend)
    const btnT = side < 0 ? 0.12 : 0.88
    const btnPos = bandCurve.getPointAt(btnT)
    const btnGeo = new THREE.CapsuleGeometry(0.03, 0.08, 4, 8)
    const btn = new THREE.Mesh(btnGeo, accentMat)
    btn.position.copy(btnPos)
    btn.position.z += 0.13
    btn.rotation.x = Math.PI / 2
    headbandGroup.add(btn)
  }

  group.add(headbandGroup)
  parts.headband = headbandGroup

  // ═══════════════════════════════════════════════════════════════
  // HEADBAND CUSHION PAD
  // ═══════════════════════════════════════════════════════════════
  const padGroup = new THREE.Group()
  padGroup.name = 'headbandPad'

  const padCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.8, 3.65, 0),
    new THREE.Vector3(-1.0, 3.95, 0),
    new THREE.Vector3(0, 4.08, 0),
    new THREE.Vector3(1.0, 3.95, 0),
    new THREE.Vector3(1.8, 3.65, 0),
  ])

  // Cushion cross-section (wider, flatter)
  const padProfile = new THREE.Shape()
  const pw = 0.30, ph = 0.12
  padProfile.moveTo(-pw, -ph)
  padProfile.quadraticCurveTo(-pw - 0.04, 0, -pw, ph)
  padProfile.lineTo(pw, ph)
  padProfile.quadraticCurveTo(pw + 0.04, 0, pw, -ph)
  padProfile.lineTo(-pw, -ph)

  const padGeo = new THREE.ExtrudeGeometry(padProfile, { steps: 50, extrudePath: padCurve })
  padGroup.add(new THREE.Mesh(padGeo, cushionMat))

  // Stitching seams along both long edges
  const padPoints = padCurve.getPoints(40)
  for (const p of padPoints) {
    for (let s = -1; s <= 1; s += 2) {
      const sg = new THREE.BoxGeometry(0.008, 0.03, 0.008)
      const sm = new THREE.Mesh(sg, rubberMat)
      sm.position.set(p.x, p.y + s * (ph + 0.015), p.z + pw + 0.01)
      padGroup.add(sm)
    }
  }

  group.add(padGroup)
  parts.headbandPad = padGroup

  // ═══════════════════════════════════════════════════════════════
  // YOKE (fork assembly connecting band to ear cup)
  // ═══════════════════════════════════════════════════════════════
  function buildYoke(side) {
    const sign = side === 'L' ? -1 : 1
    const yg = new THREE.Group()

    // Two fork arms (flat bars with rounded ends)
    const armWidth = 0.06
    const armDepth = 0.5
    for (let z = -1; z <= 1; z += 2) {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.15, z * armDepth / 2),
        new THREE.Vector3(0, 0.6, z * armDepth / 2),
        new THREE.Vector3(sign * 0.1, 1.4, z * armDepth / 2),
        new THREE.Vector3(sign * 0.15, 1.7, z * armDepth / 2),
      ])
      const armProfile = new THREE.Shape()
      armProfile.moveTo(-armWidth, -0.035)
      armProfile.lineTo(armWidth, -0.035)
      armProfile.quadraticCurveTo(armWidth + 0.01, 0, armWidth, 0.035)
      armProfile.lineTo(-armWidth, 0.035)
      armProfile.quadraticCurveTo(-armWidth - 0.01, 0, -armWidth, -0.035)

      const armGeo = new THREE.ExtrudeGeometry(armProfile, { steps: 30, extrudePath: armCurve })
      yg.add(new THREE.Mesh(armGeo, metalMat))
    }

    // Pivot axle (connects the two arms at the bottom)
    const axleGeo = new THREE.CylinderGeometry(0.05, 0.05, armDepth + 0.1, 12)
    const axle = new THREE.Mesh(axleGeo, screwMat)
    axle.rotation.x = Math.PI / 2
    axle.position.set(0, -0.15, 0)
    yg.add(axle)

    // Pivot bolt heads (visible on both sides)
    for (let z = -1; z <= 1; z += 2) {
      const boltGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.03, 6)
      const bolt = new THREE.Mesh(boltGeo, screwMat)
      bolt.rotation.x = Math.PI / 2
      bolt.position.set(0, -0.15, z * (armDepth / 2 + 0.05))
      yg.add(bolt)
    }

    // L/R indicator etching (tiny flat circle)
    const indGeo = new THREE.CircleGeometry(0.04, 12)
    const indMat2 = mat(0xffffff, { roughness: 0.5, metalness: 0.3, clearcoat: 0 })
    const ind = new THREE.Mesh(indGeo, indMat2)
    ind.position.set(sign * 0.065, 0.3, armDepth / 2 + 0.04)
    yg.add(ind)

    yg.position.set(sign * (CX - 0.08), 0.1, 0)
    return yg
  }

  const yokeL = buildYoke('L')
  yokeL.name = 'yoke'
  group.add(yokeL)
  parts.yoke = yokeL
  group.add(buildYoke('R'))

  // ═══════════════════════════════════════════════════════════════
  // BATTERY
  // ═══════════════════════════════════════════════════════════════
  const battGroup = new THREE.Group()
  battGroup.name = 'batteryL'

  // Pouch cell shape (real Li-Po is flat & rectangular with rounded edges)
  const battShape = new THREE.Shape()
  const bW = 0.6, bH = 0.4, bR = 0.06
  battShape.moveTo(-bW + bR, -bH)
  battShape.lineTo(bW - bR, -bH)
  battShape.quadraticCurveTo(bW, -bH, bW, -bH + bR)
  battShape.lineTo(bW, bH - bR)
  battShape.quadraticCurveTo(bW, bH, bW - bR, bH)
  battShape.lineTo(-bW + bR, bH)
  battShape.quadraticCurveTo(-bW, bH, -bW, bH - bR)
  battShape.lineTo(-bW, -bH + bR)
  battShape.quadraticCurveTo(-bW, -bH, -bW + bR, -bH)

  const battGeo = new THREE.ExtrudeGeometry(battShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  })
  battGeo.translate(0, 0, -0.07)
  const battBody = new THREE.Mesh(battGeo, batteryMat)
  battBody.rotation.y = Math.PI / 2
  battGroup.add(battBody)

  // Battery wrap label
  const wrapGeo = new THREE.PlaneGeometry(1.0, 0.6)
  const wrap = new THREE.Mesh(wrapGeo, batteryWrapMat)
  wrap.rotation.y = Math.PI / 2
  wrap.position.x = 0.075
  battGroup.add(wrap)

  // Tab terminals (flat copper tabs sticking out from top)
  for (let i = -1; i <= 1; i += 2) {
    const tabGeo = new THREE.BoxGeometry(0.04, 0.18, 0.01)
    const tab = new THREE.Mesh(tabGeo, copperMat)
    tab.position.set(0, bH + 0.08, i * 0.15)
    battGroup.add(tab)
  }

  // Flex cable
  const flexCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, bH + 0.17, 0.15),
    new THREE.Vector3(0.15, bH + 0.25, 0.2),
    new THREE.Vector3(0.25, bH + 0.2, 0.15),
  ])
  const flexGeo = new THREE.TubeGeometry(flexCurve, 8, 0.015, 4, false)
  battGroup.add(new THREE.Mesh(flexGeo, copperMat))

  battGroup.position.set(-CX - 0.55, 0, 0)
  group.add(battGroup)
  parts.batteryL = battGroup

  // ═══════════════════════════════════════════════════════════════
  // PCB
  // ═══════════════════════════════════════════════════════════════
  const pcbGroup = new THREE.Group()
  pcbGroup.name = 'pcbL'

  // Main board (proper rounded rectangle PCB)
  const pcbShape = new THREE.Shape()
  const pcbW = 0.55, pcbH = 0.6, pcbR = 0.08
  pcbShape.moveTo(-pcbW + pcbR, -pcbH)
  pcbShape.lineTo(pcbW - pcbR, -pcbH)
  pcbShape.quadraticCurveTo(pcbW, -pcbH, pcbW, -pcbH + pcbR)
  pcbShape.lineTo(pcbW, pcbH - pcbR)
  pcbShape.quadraticCurveTo(pcbW, pcbH, pcbW - pcbR, pcbH)
  pcbShape.lineTo(-pcbW + pcbR, pcbH)
  pcbShape.quadraticCurveTo(-pcbW, pcbH, -pcbW, pcbH - pcbR)
  pcbShape.lineTo(-pcbW, -pcbH + pcbR)
  pcbShape.quadraticCurveTo(-pcbW, -pcbH, -pcbW + pcbR, -pcbH)

  const boardGeo = new THREE.ExtrudeGeometry(pcbShape, {
    depth: 0.06,
    bevelEnabled: false,
  })
  boardGeo.translate(0, 0, -0.03)
  const board = new THREE.Mesh(boardGeo, pcbMat)
  board.rotation.y = Math.PI / 2
  pcbGroup.add(board)

  // Copper traces (curved paths on the board surface)
  const traceData = [
    [[-0.4, -0.3], [-0.2, -0.1], [0.1, 0.0], [0.3, 0.2]],
    [[-0.3, 0.3], [-0.1, 0.2], [0.2, 0.35]],
    [[0.0, -0.4], [0.15, -0.25], [0.4, -0.1]],
    [[-0.4, 0.0], [-0.25, 0.1], [0.0, 0.15]],
  ]
  traceData.forEach(pts => {
    const curve = new THREE.CatmullRomCurve3(
      pts.map(([y, z]) => new THREE.Vector3(0.032, y, z))
    )
    const tGeo = new THREE.TubeGeometry(curve, 12, 0.008, 3, false)
    pcbGroup.add(new THREE.Mesh(tGeo, pcbTraceMat))
  })

  // Main SoC (QFN package)
  const socGeo = new THREE.BoxGeometry(0.065, 0.32, 0.32)
  const soc = new THREE.Mesh(socGeo, chipMat)
  soc.position.set(0.032, 0.05, 0.0)
  pcbGroup.add(soc)

  // SoC die marking (tiny lighter square on top)
  const markGeo = new THREE.PlaneGeometry(0.18, 0.18)
  const markMesh = new THREE.Mesh(markGeo, mat(0x151515, { roughness: 0.3, metalness: 0.4, clearcoat: 0 }))
  markMesh.rotation.y = Math.PI / 2
  markMesh.position.set(0.066, 0.05, 0.0)
  pcbGroup.add(markMesh)

  // QFN pads (around all 4 sides)
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i < 8; i++) {
      const padGeo = new THREE.BoxGeometry(0.065, 0.006, 0.025)
      const pad = new THREE.Mesh(padGeo, pcbTraceMat)
      const offset = (i - 3.5) * 0.035
      if (s === 0) pad.position.set(0.032, 0.05 + 0.18, offset)
      else if (s === 1) pad.position.set(0.032, 0.05 - 0.18, offset)
      else if (s === 2) pad.position.set(0.032, 0.05 + offset, 0.18)
      else pad.position.set(0.032, 0.05 + offset, -0.18)
      pcbGroup.add(pad)
    }
  }

  // SMD capacitors (various sizes)
  const capSizes = [
    { y: -0.3, z: -0.35, s: 0.08 },
    { y: -0.15, z: -0.35, s: 0.06 },
    { y: 0.3, z: -0.3, s: 0.08 },
    { y: 0.35, z: 0.25, s: 0.05 },
    { y: -0.35, z: 0.3, s: 0.07 },
  ]
  capSizes.forEach(({ y, z, s }) => {
    const cGeo = new THREE.BoxGeometry(0.055, s, s * 0.6)
    const cMesh = new THREE.Mesh(cGeo, mat(0x28282e, { roughness: 0.35, metalness: 0.4, clearcoat: 0 }))
    cMesh.position.set(0.032, y, z)
    pcbGroup.add(cMesh)
    // End caps (metallic)
    for (let end = -1; end <= 1; end += 2) {
      const ecGeo = new THREE.BoxGeometry(0.056, s * 0.2, s * 0.62)
      const ec = new THREE.Mesh(ecGeo, pcbTraceMat)
      ec.position.set(0.032, y + end * s * 0.4, z)
      pcbGroup.add(ec)
    }
  })

  // Crystal oscillator
  const crystalGeo = new THREE.BoxGeometry(0.06, 0.12, 0.08)
  const crystal = new THREE.Mesh(crystalGeo, mat(0xcccccc, { roughness: 0.2, metalness: 0.8, clearcoat: 0.3 }))
  crystal.position.set(0.032, -0.1, 0.35)
  pcbGroup.add(crystal)

  // Through-hole connector (2x3 pin header)
  for (let r = 0; r < 2; r++) {
    for (let cc = 0; cc < 3; cc++) {
      const pinGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.12, 4)
      const pin = new THREE.Mesh(pinGeo, copperMat)
      pin.position.set(0.032, 0.35 + r * 0.05, -0.45 + cc * 0.05)
      pcbGroup.add(pin)
    }
  }

  pcbGroup.position.set(-CX - 0.25, 0.15, 0)
  group.add(pcbGroup)
  parts.pcbL = pcbGroup

  // ═══════════════════════════════════════════════════════════════
  // ANC MICROPHONES
  // ═══════════════════════════════════════════════════════════════
  const micGroup = new THREE.Group()
  micGroup.name = 'ancMicL'

  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + Math.PI / 4
    const mg = new THREE.Group()

    // MEMS mic housing (realistic tiny rectangle)
    const housingGeo = new THREE.BoxGeometry(0.08, 0.15, 0.15)
    mg.add(new THREE.Mesh(housingGeo, micMat))

    // Sound port (hole on top)
    const portGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.02, 8)
    const port = new THREE.Mesh(portGeo, mat(0x000000, { roughness: 0.5, metalness: 0.2, clearcoat: 0 }))
    port.rotation.z = Math.PI / 2
    port.position.x = 0.04
    mg.add(port)

    // Solder pads
    for (let p = 0; p < 4; p++) {
      const padGeo2 = new THREE.BoxGeometry(0.01, 0.03, 0.02)
      const pad2 = new THREE.Mesh(padGeo2, pcbTraceMat)
      pad2.position.set(-0.04, -0.05 + p * 0.035, 0)
      mg.add(pad2)
    }

    mg.position.set(
      -(CX + cupDepth / 2 + 0.18),
      Math.sin(angle) * cupRY * 0.7,
      Math.cos(angle) * cupRX * 0.7
    )
    micGroup.add(mg)
  }

  group.add(micGroup)
  parts.ancMicL = micGroup

  group.userData.allMaterials = allMaterials
  group.userData.parts = parts
  return group
}

// ─────────────────────────────────────────────────────────────────
// COLOR CHANGE
// ─────────────────────────────────────────────────────────────────
export function setHeadphoneColor(group, colorKey) {
  const c = COLORS[colorKey]
  if (!c || !group.userData.mats) return
  const m = group.userData.mats
  m.shellMat.color.setHex(c.shell)
  m.shellInnerMat.color.setHex(0x0a0a12)
  m.accentMat.color.setHex(c.accent)
  m.cushionMat.color.setHex(c.cushion)
  m.cushionInnerMat.color.setHex(c.cushionInner)
  m.headbandMat.color.setHex(c.headband)
  m.metalMat.color.setHex(c.metal)
  m.grilleMat.color.setHex(c.grille)
  m.ledMat.color.setHex(c.led)
  m.ledMat.emissive.setHex(c.led)
}

// ─────────────────────────────────────────────────────────────────
// EXPLODED OFFSETS
// ─────────────────────────────────────────────────────────────────
export const explodedOffsets = {
  outerShellL:  { x: -2.5, y: 0, z: 0 },
  outerShellR:  { x: 2.5, y: 0, z: 0 },
  driverL:      { x: -1.5, y: -2.0, z: 2.5 },
  driverR:      { x: 1.5, y: -2.0, z: 2.5 },
  cushionL:     { x: -2.0, y: 0, z: 3.0 },
  cushionR:     { x: 2.0, y: 0, z: 3.0 },
  headband:     { x: 0, y: 3.0, z: 0 },
  headbandPad:  { x: 0, y: 4.5, z: 0 },
  batteryL:     { x: -3.0, y: -2.5, z: -1.5 },
  pcbL:         { x: -1.5, y: -3.0, z: -2.0 },
  ancMicL:      { x: -3.5, y: 2.0, z: -2.0 },
  yoke:         { x: -2.0, y: 2.5, z: 1.5 },
}
