import * as T from 'three'
import { STAR_FLIGHT_MS } from './star-alphabet-data'

// Letter worlds in a closed fantasy galaxy. The ship moves through world space;
// the camera leaves the departure world and follows behind the moving ship.
export function createAlphabetSpaceScene(host, planets, onArrival, onAnchor) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7))
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  host.appendChild(renderer.domElement)
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(48, 1, .1, 2500)
  scene.add(new T.AmbientLight('#d1c4ff', 1.7))
  const sun = new T.DirectionalLight('#fff1d3', 3.5)
  sun.position.set(-10, 22, 30); scene.add(sun)
  const positions = planets.map((_, i) => {
    const a = i / planets.length * Math.PI * 2
    return new T.Vector3(Math.sin(a) * 190, Math.sin(a * 3) * 9, (Math.cos(a) - 1) * 190)
  })
  let seed = 75421
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646 }
  const mat = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: .5, ...extra })
  function mesh(geometry, material, parent, x = 0, y = 0, z = 0) {
    const object = new T.Mesh(geometry, material); object.position.set(x, y, z); parent.add(object); return object
  }
  function fantasyTexture(planet, index) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 256
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = planet.color; ctx.fillRect(0, 0, 512, 256)
    // Luminous, wavy candy bands distinguish the fantasy worlds.
    for (let band = 0; band < 11; band++) {
      ctx.beginPath()
      for (let x = 0; x <= 512; x += 4) {
        const y = band * 28 - 20 + Math.sin(x / 60 + index + band) * 16
        if (!x) ctx.moveTo(x, y); else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = band % 2 ? '#ffffff40' : '#24316528'; ctx.lineWidth = 7 + band % 3 * 4; ctx.stroke()
    }
    for (let n = 0; n < 45; n++) {
      const x = random() * 512, y = random() * 256, r = 1 + random() * 2.2
      ctx.fillStyle = '#fff5ceaa'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
    }
    const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace; return texture
  }
  function labelTexture(letter) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d'); ctx.font = 'bold 94px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.shadowColor = '#121d45'; ctx.shadowBlur = 16; ctx.fillStyle = '#fff9e8'; ctx.fillText(letter, 64, 68)
    const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace; return texture
  }
  const bodies = planets.map((planet, i) => {
    const group = new T.Group(); group.position.copy(positions[i]); scene.add(group)
    const radius = 4.1 + i % 3 * .25
    const ball = mesh(new T.SphereGeometry(radius, 48, 32), mat('#ffffff', { map: fantasyTexture(planet, i), metalness: .13 }), group)
    ball.rotation.z = .12 + i * .07
    mesh(new T.SphereGeometry(radius * 1.055, 32, 24), new T.MeshBasicMaterial({ color: planet.color, transparent: true, opacity: .16, side: T.BackSide, depthWrite: false }), group)
    if (planet.ring) {
      const ring = mesh(new T.RingGeometry(radius * 1.25, radius * 1.7, 96), new T.MeshStandardMaterial({ color: '#f7d9ee', emissive: planet.color, emissiveIntensity: .15, side: T.DoubleSide, transparent: true, opacity: .68 }), group)
      ring.rotation.set(-1.15, .25, .2)
    }
    // The letter is part of its world, and remains visible on both worlds in flight.
    const badge = new T.Sprite(new T.SpriteMaterial({ map: labelTexture(planet.letter), transparent: true, depthTest: true, depthWrite: false }))
    badge.scale.set(3.8, 3.8, 1); badge.renderOrder = 2; group.add(badge)
    return { group, ball, badge, radius, letter:planet.letter }
  })
  const starVertices = [], colors = []
  for (let i = 0; i < 2600; i++) {
    starVertices.push((random() - .5) * 1800, (random() - .5) * 1300, (random() - .65) * 1800)
    const color = new T.Color().setHSL(.5 + random() * .3, .35, .6 + random() * .4); colors.push(color.r, color.g, color.b)
  }
  const starsGeo = new T.BufferGeometry(); starsGeo.setAttribute('position', new T.Float32BufferAttribute(starVertices, 3)); starsGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  scene.add(new T.Points(starsGeo, new T.PointsMaterial({ size: .75, vertexColors: true, transparent: true, opacity: .9 })))

  // A stylized shuttle with a pointed nose, canopy, swept wings and two engines.
  const ship = new T.Group(); scene.add(ship)
  const hull = mat('#eff2ed', { metalness: .35, roughness: .3 }), accent = mat('#ffb46b', { metalness: .2 })
  const body = mesh(new T.CapsuleGeometry(.42, 1.65, 8, 20), hull, ship); body.rotation.x = Math.PI / 2
  const nose = mesh(new T.ConeGeometry(.42, .85, 24), hull, ship, 0, 0, -1.48); nose.rotation.x = -Math.PI / 2
  const canopy = mesh(new T.SphereGeometry(.34, 24, 16), mat('#72d4ed', { metalness: .65, roughness: .12, emissive: '#124e65', emissiveIntensity: .35 }), ship, 0, .3, -.55); canopy.scale.set(1, .65, 1.75)
  const wingShape = new T.Shape(); wingShape.moveTo(0, -.65); wingShape.lineTo(1.55, .8); wingShape.lineTo(.12, .55); wingShape.closePath()
  for (const side of [-1, 1]) {
    const wing = mesh(new T.ExtrudeGeometry(wingShape, { depth: .09, bevelEnabled: false }), accent, ship, side * .2, -.12, .3)
    wing.rotation.x = Math.PI / 2; wing.scale.x = side
    const engine = mesh(new T.CylinderGeometry(.19, .22, .9, 20), hull, ship, side * .75, -.08, .65); engine.rotation.x = Math.PI / 2
    const exhaust = mesh(new T.ConeGeometry(.18, 1.5, 20), new T.MeshBasicMaterial({ color: '#84edff', transparent: true, opacity: .85 }), ship, side * .75, -.08, 1.75); exhaust.rotation.x = Math.PI / 2; exhaust.userData.exhaust = true
  }
  // Short luminous particles stream behind the actual moving shuttle.
  const wakeGeo = new T.BufferGeometry(), wakePoints = new Float32Array(80 * 3)
  for (let i = 0; i < 80; i++) { wakePoints[i * 3] = (random() - .5) * 1.6; wakePoints[i * 3 + 1] = (random() - .5) * .55; wakePoints[i * 3 + 2] = 2 + random() * 8 }
  wakeGeo.setAttribute('position', new T.BufferAttribute(wakePoints, 3))
  const wake = new T.Points(wakeGeo, new T.PointsMaterial({ size: .075, color: '#a3edff', transparent: true, opacity: .7 })); ship.add(wake)

  let current = 0, flight = null, frame, disposed = false, lastTime = performance.now(), zoom = 1
  const docking = new T.Vector3(5.4, -.7, 5.5), dockCamera = new T.Vector3(10, 7, 25)
  const fromDock = new T.Vector3(), toDock = new T.Vector3(), tangent = new T.Vector3(), facing = new T.Vector3(0, 0, -1)
  const dockView = new T.Vector3(), followView = new T.Vector3(), look = new T.Vector3(), center = new T.Vector3(), front = new T.Vector3(), badgePosition = new T.Vector3()
  const resize = () => { const { width, height } = host.getBoundingClientRect(); renderer.setSize(Math.max(width, 1), Math.max(height, 1)); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix() }
  const observer = new ResizeObserver(resize); observer.observe(host); resize()
  const wheel = e => { e.preventDefault(); if (!flight) zoom = T.MathUtils.clamp(zoom + e.deltaY * .0008, .8, 1.4) }
  const canvas = renderer.domElement; canvas.addEventListener('wheel', wheel, { passive: false })
  const contextLost = e => e.preventDefault(); canvas.addEventListener('webglcontextlost', contextLost)
  function dock(index) {
    ship.position.copy(positions[index]).add(docking)
    tangent.copy(positions[(index + 1) % planets.length]).sub(positions[index]).normalize()
    ship.quaternion.setFromUnitVectors(facing, tangent)
  }
  dock(0)
  function render(now) {
    if (disposed) return
    const dt = Math.min((now - lastTime) / 1000, .05); lastTime = now
    bodies.forEach(body => { body.ball.rotation.y += dt * .06 })
    let travelProgress = 0
    if (flight) {
      travelProgress = T.MathUtils.clamp((now - flight.start) / STAR_FLIGHT_MS, 0, 1)
      const eased = travelProgress * travelProgress * (3 - 2 * travelProgress)
      fromDock.copy(positions[flight.from]).add(docking); toDock.copy(positions[flight.to]).add(docking)
      ship.position.lerpVectors(fromDock, toDock, eased); ship.position.y += Math.sin(travelProgress * Math.PI) * 5
      tangent.copy(toDock).sub(fromDock).normalize()
      ship.quaternion.setFromUnitVectors(facing, tangent)
      // A camera behind the ship shows A receding and B growing ahead.
      const following = Math.sin(travelProgress * Math.PI) ** 2
      center.lerpVectors(positions[flight.from], positions[flight.to], eased)
      dockView.copy(center).addScaledVector(dockCamera, zoom)
      followView.copy(ship.position).addScaledVector(tangent, -13).add(new T.Vector3(0, 5, 3))
      camera.position.copy(dockView).lerp(followView, following)
      look.copy(center).lerp(ship.position.clone().addScaledVector(tangent, 9), following)
      if (travelProgress >= 1) { current = flight.to; flight = null; dock(current); onArrival() }
    } else {
      dock(current); ship.position.y += Math.sin(now * .0015) * .12
      const mobileScale = camera.aspect < 1 ? 1.15 : 1
      camera.position.copy(positions[current]).addScaledVector(dockCamera, zoom * mobileScale)
      look.copy(positions[current]).add(new T.Vector3(0, .4, 0))
    }
    camera.lookAt(look); camera.updateMatrixWorld()
    bodies.forEach((body, index) => {
      body.badge.visible = true
      front.copy(camera.position).sub(positions[index]).normalize()
      body.badge.position.copy(front).multiplyScalar(body.radius * 1.03)
    })
    ship.children.forEach(child => { if (child.userData.exhaust) child.scale.y = (flight ? 1.2 : .25) + Math.sin(now * .03) * .06 })
    wake.visible = Boolean(flight)
    if (flight) {
      const attr = wakeGeo.attributes.position
      for (let i = 0; i < attr.count; i++) { let z = attr.getZ(i) + dt * 18; if (z > 10) z = 2; attr.setZ(i, z) }
      attr.needsUpdate = true
    }
    if (!flight && onAnchor) {
      front.copy(camera.position).sub(positions[current]).normalize()
      badgePosition.copy(positions[current]).addScaledVector(front, bodies[current].radius * 1.03).project(camera)
      onAnchor({ x: (badgePosition.x * .5 + .5) * 100, y: (-badgePosition.y * .5 + .5) * 100 })
    }
    renderer.render(scene, camera); frame = requestAnimationFrame(render)
  }
  frame = requestAnimationFrame(render)
  const find = id => planets.findIndex(planet => planet.id === id)
  return {
    setWorlds(worlds) {
      worlds.forEach(world => {
        const index = find(world.id); if (index < 0 || bodies[index].letter === world.letter) return
        const badge = bodies[index].badge; badge.material.map.dispose()
        badge.material.map = labelTexture(world.letter); badge.material.needsUpdate = true
        bodies[index].letter = world.letter
      })
    },
    travel(from, to) { const a = find(from), b = find(to); if (a < 0 || b !== (a + 1) % planets.length) return; zoom = 1; flight = { from: a, to: b, start: performance.now() } },
    finish(id) { const index = find(id); if (index < 0) return; current = index; flight = null; zoom = 1; dock(current) },
    dispose() {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); canvas.removeEventListener('wheel', wheel); canvas.removeEventListener('webglcontextlost', contextLost)
      const geometries = new Set(), materials = new Set(), textures = new Set()
      scene.traverse(object => { if (object.geometry) geometries.add(object.geometry); if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => { materials.add(material); if (material.map) textures.add(material.map) }) })
      textures.forEach(texture => texture.dispose()); materials.forEach(material => material.dispose()); geometries.forEach(geometry => geometry.dispose()); renderer.dispose(); renderer.forceContextLoss(); canvas.remove()
    },
  }
}
