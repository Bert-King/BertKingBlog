<template><div class="adventure-canvas" ref="host" aria-hidden="true"></div></template>
<script>
export default {
  props: { progress: { type: Number, default: 0 } },
  async mounted() {
    this.disposed = false
    try {
      const T = await import(/* webpackChunkName: "adventure-3d" */ 'three')
      if (this.disposed) return
      this.createScene(T)
    } catch (_) { this.$emit('unavailable') }
  },
  beforeDestroy() {
    this.disposed = true
    cancelAnimationFrame(this.frame)
    if (this.observer) this.observer.disconnect()
    if (this.scene) this.scene.traverse(object => {
      if (object.geometry) object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach(material => { if (material) { if (material.map) material.map.dispose(); material.dispose() } })
    })
    if (this.renderer) { this.renderer.dispose(); this.renderer.forceContextLoss() }
  },
  methods: {
    createScene(T) {
      const host = this.$refs.host
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: false })
      this.renderer = renderer
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7))
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = T.PCFSoftShadowMap
      renderer.outputColorSpace = T.SRGBColorSpace
      renderer.toneMapping = T.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.15
      host.appendChild(renderer.domElement)
      const scene = new T.Scene()
      this.scene = scene
      scene.background = new T.Color('#c5dce0')
      scene.fog = new T.Fog('#c5dce0', 19, 47)
      const camera = new T.PerspectiveCamera(48, 1, .1, 150)
      scene.add(new T.HemisphereLight('#ecf6ff', '#636e45', 2.3))
      const sun = new T.DirectionalLight('#fff0d0', 3.2)
      sun.position.set(-14, 28, 10)
      sun.castShadow = true
      sun.shadow.mapSize.set(2048, 2048)
      Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 35, bottom: -25, far: 85 })
      sun.shadow.bias = -.001
      sun.shadow.normalBias = .06
      scene.add(sun)
      const mat = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: .9, ...extra })
      const texture = (base, grain, repeat) => {
        const canvas = document.createElement('canvas');canvas.width=canvas.height=128
        const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,128,128)
        for(let n=0;n<3500;n++) { ctx.fillStyle=n%2?'#ffffff10':grain;ctx.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*3,1+Math.random()*2) }
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat);return map
      }
      const grass = mat('#8ba371',{map:texture('#8a9d6f','#344a271a',45)}), bark = mat('#6c5541')
      const mesh = (geometry, material, x, y, z, parent = scene) => {
        const item = new T.Mesh(geometry, material)
        item.position.set(x, y, z); item.castShadow = true; item.receiveShadow = true; parent.add(item); return item
      }
      const ball = (parent, color, x, y, z, sx, sy, sz) => {
        const item = mesh(new T.SphereGeometry(1, 20, 14), mat(color), x, y, z, parent)
        item.scale.set(sx, sy, sz); return item
      }
      const ground = mesh(new T.PlaneGeometry(110, 110, 80, 80), grass, 0, -.12, -12)
      ground.rotation.x = -Math.PI / 2
      // Small undulations away from the trail; the central valley remains walkable.
      const vertices = ground.geometry.attributes.position
      for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i), y = vertices.getY(i)
        vertices.setZ(i, Math.sin(x * .21) * Math.cos(y * .19) * .12)
      }
      ground.geometry.computeVertexNormals()
      const points = [[-12,15],[-10,12],[-12,9],[-9,6],[-5,6],[-2,4],[1,2],[4,0],[7,-2],[8,-5],[6,-8],[9,-11],[12,-14],[12,-18]]
      const curve = new T.CatmullRomCurve3(points.map(([x,z]) => new T.Vector3(x,.08,z)))
      // A continuous, gently curving ground ribbon follows the entire journey.
      const route = curve.getPoints(240), positions = [], indices = []
      route.forEach((point, i) => {
        const tangent = curve.getTangent(i / 240)
        const normal = new T.Vector3(-tangent.z,0,tangent.x).normalize().multiplyScalar(.85)
        positions.push(point.x+normal.x,.08,point.z+normal.z,point.x-normal.x,.08,point.z-normal.z)
        if (i < 240) { const j=i*2; indices.push(j,j+2,j+1,j+1,j+2,j+3) }
      })
      const pathGeo = new T.BufferGeometry()
      pathGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3)); pathGeo.setIndex(indices); pathGeo.computeVertexNormals()
      mesh(pathGeo, new T.MeshStandardMaterial({color:'#bda581',roughness:1,side:T.DoubleSide}),0,0,0)
      let seed = 371
      const random = () => { seed = (seed * 16807) % 2147483647; return (seed-1)/2147483646 }
      // Irregular lake shore rather than a perfect ellipse.
      const lakeShape = new T.Shape()
      for(let i=0;i<=64;i++) { const a=i/64*Math.PI*2, r=1+.08*Math.sin(a*5)+.06*Math.cos(a*7); const x=Math.cos(a)*6.3*r,z=Math.sin(a)*3.7*r; if(!i)lakeShape.moveTo(x,z);else lakeShape.lineTo(x,z) }
      const water = mesh(new T.ShapeGeometry(lakeShape),mat('#5babb8',{metalness:.25,roughness:.23,transparent:true,opacity:.92,side:T.DoubleSide}),1,.13,2)
      water.rotation.x=-Math.PI/2
      const bridge = new T.Group(); bridge.position.set(1,.35,2); bridge.rotation.y=-Math.PI/4;scene.add(bridge)
      const wood=mat('#98704d'),rail=mat('#c7a77a')
      for(let i=0;i<24;i++) mesh(new T.BoxGeometry(2.25,.16,.28),wood,0,.15,-4+i*.35,bridge)
      for(const x of [-1.05,1.05]) {
        for(let z=-4;z<=4;z+=2) mesh(new T.CylinderGeometry(.07,.1,1.15,7),wood,x,.65,z,bridge)
        mesh(new T.BoxGeometry(.1,.13,8.35),rail,x,1.15,0,bridge)
      }
      const leaves = ['#3d6441','#537848','#67874c','#325b43'].map(c=>mat(c))
      function tree(x,z,scale) {
        const group = new T.Group();group.userData.isTree=true;group.position.set(x,0,z);group.scale.setScalar(scale);scene.add(group)
        mesh(new T.CylinderGeometry(.16,.27,2.5,9),bark,0,1.25,0,group)
        for(let n=0;n<6;n++) {
          const angle=n*2.4, radius=n===0?0:.65
          const crown=mesh(new T.IcosahedronGeometry(1,2),leaves[n%4],Math.cos(angle)*radius,2.6+random()*.9,Math.sin(angle)*radius,group)
          crown.scale.set(1+random()*.4,1.2+random()*.5,1+random()*.3)
        }
      }
      // Keep trees clear of the route, lake, palace and foreground camera.
      for(let i=0;i<145;i++) {
        const x=random()*61-30,z=random()*62-37
        if(route.some(p=>Math.hypot(p.x-x,p.z-z)<4.2) || ((x-1)/8)**2+((z-2)/5)**2<1 || Math.hypot(x-12,z+18)<6 || z>8)continue
        tree(x,z,.7+random()*.6)
      }
      const stoneMaterials=['#8c9385','#777f77','#9da398'].map(c=>mat(c))
      for(let i=0;i<30;i++) {
        const x=random()*60-30,z=-22-random()*22
        const rock=mesh(new T.IcosahedronGeometry(1,1),stoneMaterials[i%3],x,0,z)
        rock.scale.set(3+random()*5,4+random()*9,3+random()*5);rock.rotation.y=random()*3
      }
      // Low grass and trail-side stones provide texture and a believable sense of scale.
      const bladeGeo=new T.ConeGeometry(.065,.45,3)
      const blades=new T.InstancedMesh(bladeGeo,mat('#81965b'),1800)
      const dummy=new T.Object3D()
      for(let i=0;i<1800;i++) {
        const x=random()*60-30,z=random()*60-35
        const hidden=route.some(p=>Math.hypot(p.x-x,p.z-z)<1.2)||((x-1)/7)**2+((z-2)/4.3)**2<1
        dummy.position.set(x,.18,z);dummy.scale.setScalar(hidden?0:.5+random());dummy.rotation.y=random()*6;dummy.updateMatrix();blades.setMatrixAt(i,dummy.matrix)
      }
      scene.add(blades)
      for(let i=0;i<65;i++) {
        const p=curve.getPoint(random()), side=random()>.5?1:-1
        const rock=mesh(new T.DodecahedronGeometry(.16,0),stoneMaterials[i%3],p.x+side*1.05,.12,p.z+.3)
        rock.scale.set(1+random(),.6,1)
      }
      const palace = new T.Group();palace.position.set(12,0,-20);scene.add(palace)
      const wall=mat('#d6c7aa'),roof=mat('#667e88'),dark=mat('#4b5557')
      mesh(new T.BoxGeometry(6,3.8,3),wall,0,1.9,0,palace)
      for(const x of [-3,3]) {
        mesh(new T.CylinderGeometry(.85,1,5.2,20),wall,x,2.6,.6,palace)
        mesh(new T.ConeGeometry(1.2,2.2,20),roof,x,6.1,.6,palace)
        mesh(new T.BoxGeometry(.36,.8,.1),dark,x,3.4,1.46,palace)
      }
      mesh(new T.BoxGeometry(2.5,2.1,2.4),wall,0,4.7,-.3,palace)
      mesh(new T.ConeGeometry(2.1,2.3,4),roof,0,6.8,-.3,palace).rotation.y=Math.PI/4
      const gate=mesh(new T.BoxGeometry(1.5,2.4,.12),mat('#74583e'),0,1.2,1.56,palace)
      mesh(new T.TorusGeometry(.72,.14,8,20,Math.PI),wall,0,2.35,1.6,palace)
      const glow=mesh(new T.PlaneGeometry(1.3,2.2),new T.MeshBasicMaterial({color:'#ffdc82'}),0,1.2,1.52,palace)
      // A rounded 3D companion, including feet, bell, eyes and red bow.
      const actor = new T.Group();actor.scale.setScalar(1.45);scene.add(actor)
      ball(actor,'#f2cd42',0,.82,0,.48,.57,.36)
      ball(actor,'#fff8de',0,.85,.29,.36,.4,.12)
      ball(actor,'#f2cd42',0,1.65,0,.66,.59,.48)
      ball(actor,'#fff9ea',0,1.56,.36,.53,.41,.18)
      const feet = [-1,1].map(side=>{
        const pivot=new T.Group();pivot.position.set(side*.27,.38,0);actor.add(pivot)
        ball(pivot,'#fff9ea',0,-.16,.1,.28,.17,.4);return pivot
      })
      const arms = [-1,1].map(side=>{
        const pivot=new T.Group();pivot.position.set(side*.51,1.03,0);actor.add(pivot)
        ball(pivot,'#f2cd42',0,-.13,0,.18,.3,.18)
        ball(pivot,'#fff9ea',0,-.36,.06,.19,.18,.19);return pivot
      })
      const pupils=[]
      for(const x of [-.18,.18]) {ball(actor,'#fff',x,1.76,.46,.15,.2,.08);pupils.push(ball(actor,'#233c3f',x,1.75,.535,.055,.09,.035))}
      ball(actor,'#e45e68',0,1.55,.56,.09,.075,.06)
      ball(actor,'#dd5c65',0,1.13,.06,.45,.07,.34);ball(actor,'#e8ac39',0,1.08,.4,.115,.12,.09)
      ball(actor,'#dc5265',-.21,2.2,0,.26,.16,.12).rotation.z=-.4
      ball(actor,'#dc5265',.21,2.2,0,.26,.16,.12).rotation.z=.4
      ball(actor,'#ef7b83',0,2.2,.05,.1,.12,.12)
      const smile = new T.EllipseCurve(0,0,.23,.14,Math.PI,Math.PI*2,false,0).getPoints(20)
      const smileLine=new T.Line(new T.BufferGeometry().setFromPoints(smile.map(p=>new T.Vector3(p.x,1.43+p.y,.55))),new T.LineBasicMaterial({color:'#5c4943'}));actor.add(smileLine)
      // Turn the head slightly toward the viewer without changing walking direction.
      const head = new T.Group();head.position.y=1.65;actor.add(head)
      actor.children.slice().forEach(piece=>{
        if(piece!==head && piece.position.y>=1.3) {actor.remove(piece);piece.position.y-=1.65;head.add(piece)}
      })
      actor.remove(smileLine);smileLine.position.y-=1.65;head.add(smileLine)
      // Arrival changes the face from a quiet smile to a wide, happy grin.
      const happyFace=new T.Group();head.add(happyFace);happyFace.visible=false
      const mouthShape=new T.Shape()
      mouthShape.moveTo(-.26,-.22)
      mouthShape.quadraticCurveTo(0,-.29,.26,-.22)
      mouthShape.bezierCurveTo(.23,-.52,-.23,-.52,-.26,-.22)
      mesh(new T.ShapeGeometry(mouthShape),new T.MeshBasicMaterial({color:'#833e48',side:T.DoubleSide}),0,0,.57,happyFace)
      const tongue=ball(happyFace,'#ec8b93',0,-.41,.58,.13,.05,.012)
      const teethShape=new T.Shape()
      teethShape.moveTo(-.21,-.24);teethShape.quadraticCurveTo(0,-.29,.21,-.24)
      teethShape.lineTo(.17,-.3);teethShape.quadraticCurveTo(0,-.33,-.17,-.3);teethShape.closePath()
      mesh(new T.ShapeGeometry(teethShape),new T.MeshBasicMaterial({color:'#fff9e9',side:T.DoubleSide}),0,0,.585,happyFace)
      for(const side of [-1,1]) {
        ball(happyFace,'#efb0a0',side*.34,-.13,.51,.1,.055,.025)
        const eyePoints=[]
        for(let i=0;i<=20;i++) { const x=(i/20-.5)*.17;eyePoints.push(new T.Vector3(side*.18+x,.07+.07*Math.sin(i/20*Math.PI),.57)) }
        const eyePath=new T.CatmullRomCurve3(eyePoints)
        mesh(new T.TubeGeometry(eyePath,20,.015,6,false),mat('#344749'),0,0,0,happyFace)
      }
      // Small ripples catch the light without obscuring the wooden bridge.
      const ripples=[]
      for(let i=0;i<8;i++) {
        const ring=mesh(new T.RingGeometry(.6,.625,48),new T.MeshBasicMaterial({color:'#b4d5d4',transparent:true,opacity:.24,side:T.DoubleSide}),-3+random()*7,.145,1+random()*4)
        ring.rotation.x=-Math.PI/2;ring.scale.y=.6;ripples.push(ring)
      }
      let current=0,last=0,from=0,target=0,elapsed=0,duration=1.6,distance=0
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const cameraTarget=new T.Vector3(), cameraGoal=new T.Vector3(), lookGoal=new T.Vector3()
      let firstFrame=true,previousYaw=0,celebrationTime=0
      const footPrints=[]
      const printMaterial=new T.MeshBasicMaterial({color:'#795f43',transparent:true,opacity:.28,side:T.DoubleSide})
      let lastPrint=0
      this.observer=new ResizeObserver(()=>{
        const width=host.clientWidth,height=host.clientHeight
        if(!width||!height)return
        renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix()
      });this.observer.observe(host)
      const animate=time=>{
        if(this.disposed)return
        const dt=Math.min((time-last)/1000,.05);last=time
        if (Math.abs(this.progress-target)>.00001) {
          from=current;target=this.progress;elapsed=0
          // A new round resets immediately; each answer plays a complete short walk.
          if(target===0) { current=0;from=0;celebrationTime=0;head.rotation.y=0;arms.forEach(arm=>arm.rotation.set(0,0,0));footPrints.forEach(p=>{scene.remove(p);p.geometry.dispose()});footPrints.length=0 }
          duration=reduced?.01:1.65
        }
        const wasWalking=Math.abs(current-target)>.00001
        if(wasWalking) {
          elapsed=Math.min(duration,elapsed+dt)
          const ratio=elapsed/duration
          // Gentle acceleration and braking rather than sliding to an asymptotic stop.
          const ease=ratio*ratio*(3-2*ratio)
          const next=from+(target-from)*ease
          distance+=curve.getPointAt(current).distanceTo(curve.getPointAt(next))
          current=next
        }
        const pos=curve.getPointAt(current)
        const tangent=curve.getTangentAt(current)
        const walking=wasWalking && !reduced
        const gait=distance*7
        const bridgeHeight=T.MathUtils.smoothstep(current,.34,.4)*(1-T.MathUtils.smoothstep(current,.57,.64))*.43
        actor.position.copy(pos);actor.position.y=.13+bridgeHeight+(walking?Math.abs(Math.sin(gait))*.075:0)
        const yaw=Math.atan2(tangent.x,tangent.z)
        if(firstFrame)previousYaw=yaw
        previousYaw+=Math.atan2(Math.sin(yaw-previousYaw),Math.cos(yaw-previousYaw))*Math.min(1,dt*12)
        if(current<.99999 || target!==1) actor.rotation.set(0,previousYaw,walking?Math.sin(gait)*.035:0)
        feet.forEach((foot,i)=>{
          const stride=Math.sin(gait+i*Math.PI)
          foot.rotation.x=walking?stride*.5:0
          foot.position.y=.38+(walking?Math.max(0,stride)*.13:0)
        })
        arms.forEach((arm,i)=>{arm.rotation.x=walking?-Math.sin(gait+i*Math.PI)*.4:0})
        if(walking&&distance-lastPrint>.55) {
          lastPrint=distance
          const print=mesh(new T.CircleGeometry(.13,10),printMaterial,pos.x+(footPrints.length%2?.2:-.2),.095,pos.z)
          print.rotation.x=-Math.PI/2;print.scale.y=1.7;print.castShadow=false;footPrints.push(print)
          if(footPrints.length>36){const old=footPrints.shift();scene.remove(old);old.geometry.dispose()}
        }
        // A close travelling camera reveals only the next stretch of trail.
        // The side offset keeps the forward-facing companion visible in profile.
        const forward=curve.getTangentAt(Math.min(current,.97))
        const side=new T.Vector3(-forward.z,0,forward.x)
        const portrait=camera.aspect<1
        cameraGoal.copy(pos).addScaledVector(side,portrait?10:8.5).addScaledVector(forward,4.5)
        cameraGoal.y=pos.y+(portrait?7:5.6)
        lookGoal.copy(pos).addScaledVector(forward,portrait?.6:1.2);lookGoal.y=1.5
        const celebrating=current>=.99999 && target===1
        if(celebrating) {
          celebrationTime+=dt
          // At the palace, move outside the gate and face the audience.
          cameraGoal.copy(pos).add(new T.Vector3(portrait?6:5,5.4,9))
          lookGoal.copy(pos);lookGoal.y=1.7
        } else celebrationTime=0
        if(firstFrame||reduced){camera.position.copy(cameraGoal);cameraTarget.copy(lookGoal);firstFrame=false}
        else {const blend=1-Math.exp(-dt*4);camera.position.lerp(cameraGoal,blend);cameraTarget.lerp(lookGoal,blend)}
        camera.lookAt(cameraTarget)
        const viewerYaw=Math.atan2(camera.position.x-actor.position.x,camera.position.z-actor.position.z)
        const turnToViewer=Math.atan2(Math.sin(viewerYaw-actor.rotation.y),Math.cos(viewerYaw-actor.rotation.y))
        if(celebrating) {
          const turn=reduced?1:1-Math.exp(-dt*5)
          actor.rotation.y+=turnToViewer*turn
          head.rotation.y=T.MathUtils.damp(head.rotation.y,0,8,dt)
          const greeting=reduced?.35:Math.sin(celebrationTime*6)*.28
          arms[1].rotation.set(.15,0,2.35+greeting)
          arms[0].rotation.set(0,0,-.12)
        } else {
          head.rotation.y=T.MathUtils.damp(head.rotation.y,T.MathUtils.clamp(turnToViewer,-.5,.5),8,dt)
          arms.forEach(arm=>{arm.rotation.z=0})
        }
        happyFace.visible=celebrating
        smileLine.visible=!celebrating
        pupils.forEach(pupil=>{pupil.visible=!celebrating})
        // A small nod makes the greeting feel alive while keeping the face visible.
        head.rotation.x=celebrating&&!reduced?Math.sin(celebrationTime*3)*.045:0
        // Make nearby trees transparent if they stand between the camera and actor.
        scene.children.forEach(object=>{
          if(!object.userData.isTree)return
          const sightStart=actor.position.clone().add(new T.Vector3(0,1.7,0))
          const toTree=object.position.clone().add(new T.Vector3(0,2.8*object.scale.y,0)).sub(sightStart),toCamera=camera.position.clone().sub(sightStart)
          const projection=toTree.dot(toCamera)/toCamera.lengthSq()
          const nearSight=projection>0&&projection<1&&toTree.clone().addScaledVector(toCamera,-projection).length()<2.7*object.scale.y
          object.visible=!nearSight
        })
        gate.visible=current<.999;glow.visible=current>=.999
        if(!reduced)ripples.forEach((r,i)=>{const scale=1+Math.sin(time*.0007+i)*.2;r.scale.set(scale,scale*.65,1)})
        // Expose visible state for browser regression checks and local debugging.
        host.dataset.progress=current.toFixed(4)
        host.dataset.facingDot=new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),actor.rotation.y).dot(tangent).toFixed(3)
        host.dataset.cameraMode=celebrating?'celebration':'follow'
        host.dataset.faceVisibility=Math.cos(viewerYaw-actor.rotation.y-head.rotation.y).toFixed(3)
        host.dataset.waving=celebrating?'true':'false'
        host.dataset.expression=celebrating?'happy':'smile'
        host.dataset.waveAngle=arms[1].rotation.z.toFixed(3)
        if(wasWalking&&Math.abs(current-target)<.00001)this.$emit('arrived')
        renderer.render(scene,camera);this.frame=requestAnimationFrame(animate)
      }
      this.frame=requestAnimationFrame(animate)
      this.$emit('ready')
    },
  },
}
</script>
<style scoped>
.adventure-canvas { position:absolute;inset:0; }
.adventure-canvas >>> canvas { display:block;width:100%;height:100%; }
</style>
