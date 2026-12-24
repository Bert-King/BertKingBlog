import * as T from 'three'

export function createSpaceScene(host, planets, onArrival) {
  const renderer = new T.WebGLRenderer({ antialias:true, alpha:true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7))
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  host.appendChild(renderer.domElement)
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(48,1,.1,2400)
  scene.add(camera)
  scene.add(new T.AmbientLight('#a7bfef',1.5))
  const sun=new T.DirectionalLight('#fff0d3',3.5);sun.position.set(-20,25,30);scene.add(sun)
  const positions=[new T.Vector3(0,0,0),new T.Vector3(60,4,-60),new T.Vector3(140,-8,-30),new T.Vector3(205,12,-100),new T.Vector3(290,-4,-60)]
  const bodies=[]
  let seed=9241
  const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
  function mapFor(p) {
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384
    const ctx=canvas.getContext('2d');ctx.fillStyle=p.color;ctx.fillRect(0,0,768,384)
    if(p.id==='earth'){
      for(let n=0;n<28;n++){
        const x=random()*768,y=75+random()*245,r=12+random()*55
        ctx.beginPath()
        for(let a=0;a<=18;a++){const angle=a/18*Math.PI*2,rad=r*(.6+random()*.6);const px=x+Math.cos(angle)*rad,py=y+Math.sin(angle)*rad*.65;if(!a)ctx.moveTo(px,py);else ctx.lineTo(px,py)}
        ctx.closePath();ctx.fillStyle=n%3?'#689b75':'#b7b289';ctx.fill()
      }
      for(let n=0;n<60;n++){ctx.fillStyle='#ffffff38';ctx.beginPath();ctx.ellipse(random()*768,random()*384,10+random()*60,2+random()*5,-.15,0,Math.PI*2);ctx.fill()}
      ctx.fillStyle='#e4f3ee';ctx.fillRect(0,0,768,20);ctx.fillRect(0,366,768,18)
    }else{
      for(let n=0;n<130;n++){const y=random()*384;ctx.fillStyle=n%2?'#ffffff14':'#080c2418';ctx.fillRect(0,y,768,1+random()*8)}
      for(let n=0;n<(p.id==='moon'?160:45);n++){const x=random()*768,y=random()*384,r=2+random()*14;ctx.fillStyle='#17223425';ctx.beginPath();ctx.ellipse(x,y,r,r*.7,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffffff18';ctx.stroke()}
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map
  }
  const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.65,...extra})
  function mesh(geometry,material,parent,x=0,y=0,z=0){const object=new T.Mesh(geometry,material);object.position.set(x,y,z);parent.add(object);return object}
  planets.forEach((p,i)=>{
    const group=new T.Group();group.position.copy(positions[i]);scene.add(group)
    const radius=p.id==='saturn'?4.8:p.id==='moon'?2.7:4
    const ball=mesh(new T.SphereGeometry(radius,64,40),mat('#ffffff',{map:mapFor(p)}),group)
    ball.rotation.z=p.id==='earth'?.18:.07
    if(p.id!=='moon')mesh(new T.SphereGeometry(radius*1.035,40,28),new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.09,side:T.BackSide,depthWrite:false}),group)
    if(p.id==='saturn'){
      const ring=mesh(new T.RingGeometry(6.1,9,128),new T.MeshStandardMaterial({color:'#d1c49b',side:T.DoubleSide,transparent:true,opacity:.75,roughness:1}),group)
      ring.rotation.set(-1.1,.2,.12)
      const gap=mesh(new T.RingGeometry(7.5,7.65,128),new T.MeshBasicMaterial({color:'#0b1424',side:T.DoubleSide}),group);gap.rotation.copy(ring.rotation)
    }
    bodies.push({group,ball})
  })
  const starPositions=[],starColors=[]
  for(let n=0;n<3200;n++){starPositions.push((random()-.4)*1700,(random()-.5)*1400,(random()-.5)*1600);const c=new T.Color().setHSL(.52+random()*.2,.25,.5+random()*.5);starColors.push(c.r,c.g,c.b)}
  const starsGeometry=new T.BufferGeometry();starsGeometry.setAttribute('position',new T.Float32BufferAttribute(starPositions,3));starsGeometry.setAttribute('color',new T.Float32BufferAttribute(starColors,3))
  const stars=new T.Points(starsGeometry,new T.PointsMaterial({size:.8,vertexColors:true,sizeAttenuation:true,transparent:true,opacity:.9}));scene.add(stars)
  // A small explorer ship remains visible in front of the camera throughout the voyage.
  const ship=new T.Group();camera.add(ship);ship.position.set(2,-1.5,-6);ship.rotation.set(-.15,-.35,-.12)
  const hull=mat('#e4e9e8',{metalness:.55,roughness:.32}),teal=mat('#63b9bb',{metalness:.6,roughness:.3})
  const body=mesh(new T.CapsuleGeometry(.27,.85,8,16),hull,ship);body.rotation.x=Math.PI/2
  const nose=mesh(new T.ConeGeometry(.27,.6,20),hull,ship,0,0,-.86);nose.rotation.x=-Math.PI/2
  const glass=mesh(new T.SphereGeometry(.22,20,14),mat('#74daf0',{metalness:.75,roughness:.14}),ship,0,.18,-.35);glass.scale.set(1,.7,1.5)
  for(const side of [-1,1]){
    const wing=mesh(new T.BoxGeometry(.65,.07,.6),teal,ship,side*.42,-.05,.2);wing.rotation.y=side*.32
    const engine=mesh(new T.CylinderGeometry(.12,.14,.5,16),hull,ship,side*.54,-.04,.4);engine.rotation.x=Math.PI/2
    const flame=mesh(new T.ConeGeometry(.11,.65,16),new T.MeshBasicMaterial({color:'#90e9ff',transparent:true,opacity:.85}),ship,side*.54,-.04,.96);flame.rotation.x=Math.PI/2;flame.userData.flame=true
  }
  let current=0,flight=null,frame,disposed=false,yaw=0,pitch=0,distance=18,drag=null,lastTime=performance.now(),pinch=null
  const center=new T.Vector3(),offset=new T.Vector3(),look=new T.Vector3()
  const resize=()=>{const {width,height}=host.getBoundingClientRect();renderer.setSize(Math.max(width,1),Math.max(height,1));camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix()}
  const observer=new ResizeObserver(resize);observer.observe(host);resize()
  const canvas=renderer.domElement,pointers=new Map()
  const down=e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}}
  const move=e=>{
    if(!pointers.has(e.pointerId))return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)distance=T.MathUtils.clamp(distance*pinch/Math.max(d,1),13,32);pinch=d}
    else if(drag && !flight){yaw=T.MathUtils.clamp(yaw+(e.clientX-drag.x)*.004,-1.1,1.1);pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.003,-.4,.6)}
    drag={x:e.clientX,y:e.clientY}
  }
  const up=e=>{pointers.delete(e.pointerId);drag=null;pinch=null}
  const wheel=e=>{e.preventDefault();distance=T.MathUtils.clamp(distance+e.deltaY*.012,13,32)}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('wheel',wheel,{passive:false})
  const contextLost=e=>{e.preventDefault()};canvas.addEventListener('webglcontextlost',contextLost)
  const render=now=>{
    if(disposed)return
    const dt=Math.min((now-lastTime)/1000,.05);lastTime=now
    bodies.forEach(({ball})=>{ball.rotation.y+=dt*.045})
    if(flight){
      const p=T.MathUtils.clamp((now-flight.start)/9500,0,1),ease=p*p*(3-2*p)
      center.lerpVectors(positions[flight.from],positions[flight.to],ease);center.y+=Math.sin(p*Math.PI)*20
      ship.rotation.z=-.12+Math.sin(p*Math.PI*2)*.12
      if(p>=1){current=flight.to;flight=null;onArrival()}
    }else center.copy(positions[current])
    offset.set(-3+Math.sin(yaw)*distance,3+Math.sin(pitch)*distance,Math.cos(yaw)*distance)
    camera.position.copy(center).add(offset);look.copy(center).add(new T.Vector3(-Math.min(1.6,camera.aspect*.65),.3,0));camera.lookAt(look)
    ship.position.x=camera.aspect<1?.45:2;ship.scale.setScalar(camera.aspect<1?.75:1)
    ship.position.y=-1.5+Math.sin(now*.0017)*.045
    ship.children.forEach(o=>{if(o.userData.flame)o.scale.y=(flight?1.7:.6)+Math.sin(now*.025)*.12})
    renderer.render(scene,camera);frame=requestAnimationFrame(render)
  }
  frame=requestAnimationFrame(render)
  return {
    travel(from,to){yaw=0;pitch=0;distance=18;flight={from:planets.findIndex(p=>p.id===from),to:planets.findIndex(p=>p.id===to),start:performance.now()}},
    finish(id){current=planets.findIndex(p=>p.id===id);flight=null},
    dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('wheel',wheel);canvas.removeEventListener('webglcontextlost',contextLost);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{materials.add(m);if(m.map)textures.add(m.map)})});textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove()},
  }
}
