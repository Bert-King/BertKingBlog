import * as T from 'three'
import { STAR_FLIGHT_MS } from './star-alphabet-data'

// An astronaut leaps along a visible arc between ordered letter worlds.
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

  // A soft toy astronaut, standing on the surface with articulated limbs.
  const astronaut = new T.Group(); scene.add(astronaut)
  const suit=mat('#fff1dc'), trim=mat('#d8b5cb'), glass=mat('#536b88',{metalness:.25,roughness:.3}), blush=mat('#e6a0a5')
  const ball=(parent,x,y,z,r,material,sx=1,sy=1,sz=1)=>{const o=mesh(new T.SphereGeometry(r,20,14),material,parent,x,y,z);o.scale.set(sx,sy,sz);return o}
  ball(astronaut,0,1.25,0,.62,suit,1,1.15,.75)
  mesh(new T.BoxGeometry(.75,.9,.35),trim,astronaut,0,1.32,-.48)
  ball(astronaut,0,2.25,0,.83,suit)
  ball(astronaut,0,2.28,.57,.65,glass,1,.8,.5)
  ball(astronaut,-.25,2.5,.88,.17,mat('#c4e0e6'),1,.35,.1)
  for(const side of [-1,1]){ball(astronaut,side*.27,2.27,.9,.055,mat('#fff4dc'));ball(astronaut,side*.4,2.1,.83,.08,blush,1,.5,.3)}
  mesh(new T.BoxGeometry(.5,.38,.12),trim,astronaut,0,1.35,.46)
  for(let i=0;i<3;i++)ball(astronaut,-.15+i*.15,1.4,.55,.045,mat(['#e6b96e','#9bb8a3','#dc9297'][i]))
  const arms=[],legs=[]
  for(const side of [-1,1]){
    const arm=new T.Group();arm.position.set(side*.62,1.65,0);astronaut.add(arm)
    ball(arm,side*.13,-.3,0,.22,suit,1,1.9,1);ball(arm,side*.2,-.65,0,.25,trim);arms.push(arm)
    const leg=new T.Group();leg.position.set(side*.28,.85,0);astronaut.add(leg)
    ball(leg,0,-.28,0,.23,suit,1,1.6,1);ball(leg,0,-.65,.12,.28,trim,1,.65,1.4);legs.push(leg)
  }
  astronaut.scale.setScalar(1.15)
  const landing=new T.Mesh(new T.RingGeometry(.7,1.05,40),new T.MeshBasicMaterial({color:'#ffe3a0',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));landing.rotation.x=-Math.PI/2;scene.add(landing)
  let landedAt=-10000
  function pose(crouch,air){
    astronaut.scale.set(1.15*(1+crouch*.12),1.15*(1-crouch*.2),1.15)
    arms.forEach((arm,i)=>{arm.rotation.z=(i?1:-1)*(air?1.8:.15);arm.rotation.x=air?-.35:0})
    legs.forEach((leg,i)=>{leg.rotation.x=air?(i?.5:-.5):crouch*.5})
  }
  let current = 0, flight = null, frame, disposed = false, lastTime = performance.now(), zoom = 1
  const dockCamera = new T.Vector3(10, 7, 25)
  const fromDock = new T.Vector3(), toDock = new T.Vector3(), tangent = new T.Vector3()
  const dockView = new T.Vector3(), followView = new T.Vector3(), look = new T.Vector3(), center = new T.Vector3(), front = new T.Vector3(), badgePosition = new T.Vector3()
  const resize = () => { const { width, height } = host.getBoundingClientRect(); renderer.setSize(Math.max(width, 1), Math.max(height, 1)); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix() }
  const observer = new ResizeObserver(resize); observer.observe(host); resize()
  const wheel = e => { e.preventDefault(); if (!flight) zoom = T.MathUtils.clamp(zoom + e.deltaY * .0008, .8, 1.4) }
  const canvas = renderer.domElement; canvas.addEventListener('wheel', wheel, { passive: false })
  const contextLost = e => e.preventDefault(); canvas.addEventListener('webglcontextlost', contextLost)
  function dock(index) {
    astronaut.position.copy(positions[index]); astronaut.position.y += bodies[index].radius + .08
    tangent.copy(positions[(index + 1) % planets.length]).sub(positions[index]).normalize()
    astronaut.rotation.y = Math.atan2(tangent.x,tangent.z)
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
      fromDock.copy(positions[flight.from]);fromDock.y+=bodies[flight.from].radius+.08;toDock.copy(positions[flight.to]);toDock.y+=bodies[flight.to].radius+.08
      const jump=T.MathUtils.clamp((travelProgress-.12)/.88,0,1), along=jump*jump*(3-2*jump)
      astronaut.position.lerpVectors(fromDock,toDock,along);astronaut.position.y+=Math.sin(jump*Math.PI)*15
      pose(travelProgress<.12?Math.sin(travelProgress/.12*Math.PI):0,jump>0&&jump<.96)
      tangent.copy(toDock).sub(fromDock).normalize()
      astronaut.rotation.y = Math.atan2(tangent.x,tangent.z)
      // Pull back during the leap so departure, arc and destination stay visible.
      const following = Math.sin(travelProgress * Math.PI) ** 2
      center.lerpVectors(positions[flight.from], positions[flight.to], eased)
      const fit=Math.max(1,1.4/camera.aspect)
      dockView.copy(center).addScaledVector(dockCamera,zoom*(camera.aspect<1?1.15:1))
      followView.copy(center).add(new T.Vector3(9,20,52).multiplyScalar(fit))
      camera.position.copy(dockView).lerp(followView,following)
      look.copy(center).add(new T.Vector3(0,5+following*5,0))
      if (travelProgress >= 1) { current = flight.to; flight = null; landedAt=now; dock(current); onArrival() }
    } else {
      dock(current); const settle=Math.max(0,1-(now-landedAt)/650);pose(Math.sin(settle*Math.PI)*.8,false);astronaut.rotation.y=.15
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
    const landingAge=(now-landedAt)/850
    landing.visible=landingAge>=0&&landingAge<1
    if(landing.visible){landing.position.copy(positions[current]);landing.position.y+=bodies[current].radius+.1;landing.scale.setScalar(1+landingAge*3);landing.material.opacity=(1-landingAge)*.7}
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
