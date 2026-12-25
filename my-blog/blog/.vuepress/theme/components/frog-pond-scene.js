import * as T from 'three'

export function createFrogPond(host, onAnchors) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap
  host.appendChild(renderer.domElement)
  const scene = new T.Scene(); scene.background = new T.Color('#e8e2d7'); scene.fog = new T.Fog('#e8e2d7', 32, 95)
  const camera = new T.PerspectiveCamera(42, 1, .1, 130)
  scene.add(new T.HemisphereLight('#fff8e9', '#b2ad95', 2.1))
  const sun = new T.DirectionalLight('#fff1db', 2.4); sun.position.set(-6, 20, 10); sun.castShadow = true
  sun.shadow.mapSize.set(1536,1536); Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-14,near:1,far:65}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.035
  scene.add(sun); scene.add(sun.target)
  const mat = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...extra })
  function mesh(geometry, material, parent=scene, x=0,y=0,z=0) { const object=new T.Mesh(geometry,material);object.position.set(x,y,z);object.castShadow=true;object.receiveShadow=true;parent.add(object);return object }
  function ellipsoid(parent, material, x,y,z,sx,sy,sz) { const object=mesh(new T.SphereGeometry(1,24,16),material,parent,x,y,z);object.scale.set(sx,sy,sz);return object }
  function bone(parent, material, from, to, radius=.065) { const a=new T.Vector3(...from),b=new T.Vector3(...to),delta=b.clone().sub(a);const object=mesh(new T.CylinderGeometry(radius*.8,radius,delta.length(),10),material,parent);object.position.copy(a).lerp(b,.5);object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return object }
  let seed=41791
  const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646}
  function texture(base, kind) {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256
    const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256)
    if(kind==='leaf') {
      const shade=ctx.createRadialGradient(128,128,2,128,128,160);shade.addColorStop(0,'#eee8cb55');shade.addColorStop(1,'#67745822');ctx.fillStyle=shade;ctx.fillRect(0,0,256,256)
      for(let n=0;n<26;n++){const angle=n/26*Math.PI*2;ctx.beginPath();ctx.moveTo(128,128);ctx.quadraticCurveTo(128+Math.cos(angle+.15)*70,128+Math.sin(angle+.15)*70,128+Math.cos(angle)*125,128+Math.sin(angle)*125);ctx.strokeStyle='#ede9d04f';ctx.lineWidth=n%3?1:2;ctx.stroke()}
    } else {
      for(let n=0;n<2200;n++){const x=random()*256,y=random()*256,r=kind==='skin'?.4+random()*1.6:.4+random()*2.8;ctx.fillStyle=n%3?'#153a2730':'#fff1af32';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
      if(kind==='skin')for(let n=0;n<32;n++){ctx.fillStyle='#203d2145';ctx.beginPath();ctx.ellipse(random()*256,random()*256,3+random()*5,2+random()*3,random()*3,0,Math.PI*2);ctx.fill()}
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;return map
  }
  const mudMap=texture('#746b4b','ground');mudMap.repeat.set(22,5)
  mesh(new T.PlaneGeometry(82,30),mat('#887d55',{map:mudMap}),scene,30,-.7,0).rotation.x=-Math.PI/2
  const waterUniforms={time:{value:0},deep:{value:new T.Color('#9aabb5')},shallow:{value:new T.Color('#c0cdd0')}}
  const waterMaterial=new T.ShaderMaterial({uniforms:waterUniforms,transparent:true,depthWrite:false,vertexShader:`
    uniform float time;varying vec3 world;varying vec3 normalWater;
    void main(){vec3 p=position;float a=p.x*.8+time*.85,b=p.y*1.2-time*.55,c=(p.x+p.y)*2.7+time*1.1;
    p.z=sin(a)*.035+sin(b)*.022+sin(c)*.008;
    vec4 w=modelMatrix*vec4(p,1.);world=w.xyz;
    normalWater=normalize(vec3(-cos(a)*.028-cos(c)*.0216,1.,cos(b)*.0264+cos(c)*.0216));
    gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float time;uniform vec3 deep;uniform vec3 shallow;varying vec3 world;varying vec3 normalWater;
    void main(){vec3 view=normalize(cameraPosition-world),n=normalize(normalWater);float fresnel=pow(1.-max(dot(n,view),0.),3.);
    float light=pow(max(dot(reflect(-normalize(vec3(-.3,1.,.65)),n),view),0.),100.);
    float bands=sin(world.x*1.5+sin(world.z*2.+time)*.55+time*.6)*sin(world.z*2.4-world.x*.2-time*.5);
    vec3 color=mix(deep,shallow,.3+bands*.065);color=mix(color,vec3(.73,.85,.8),fresnel*.3);color+=vec3(1.,.94,.74)*light*.25;
    color+=vec3(.09,.11,.07)*pow(max(0.,sin(world.x*4.+time+sin(world.z*4.-time))),14.)*.13;
    gl_FragColor=vec4(color,.92);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`})
  const water=mesh(new T.PlaneGeometry(82,30,150,50),waterMaterial,scene,30,-.03,0);water.rotation.x=-Math.PI/2;water.castShadow=false;water.receiveShadow=false
  const bankMaterial=mat('#ddd3bc',{roughness:1})
  for(const side of [-1,1]){
    const shore=new T.Shape();shore.moveTo(-12,side*6)
    for(let x=-12;x<=78;x+=2)shore.lineTo(x,side*(6.1+Math.sin(x*.45)*.4+Math.cos(x*.81)*.14))
    shore.lineTo(78,side*18);shore.lineTo(-12,side*18);shore.closePath()
    const bank=mesh(new T.ExtrudeGeometry(shore,{depth:.9,bevelEnabled:false}),bankMaterial,scene,0,-.7,0);bank.rotation.x=-Math.PI/2
  }
  for(const end of [false,true]){
    const shore=new T.Shape(),edge=end?61.5:-1.3,outer=end?76:-12
    shore.moveTo(edge,-18)
    for(let z=-18;z<=18;z+=1)shore.lineTo(edge+Math.sin(z*.65)*.35,z)
    shore.lineTo(outer,18);shore.lineTo(outer,-18);shore.closePath()
    const bank=mesh(new T.ExtrudeGeometry(shore,{depth:.95,bevelEnabled:false}),bankMaterial,scene,0,-.7,0);bank.rotation.x=-Math.PI/2
  }
  const stoneMat=mat('#cec6b5',{roughness:1})
  const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),stoneMat,150),dummy=new T.Object3D()
  for(let i=0;i<150;i++){const x=-5+random()*75,z=(i%2?1:-1)*(5.8+random()*1.6);dummy.position.set(x,-.05+random()*.1,z);dummy.scale.set(.15+random()*.45,.1+random()*.22,.15+random()*.5);dummy.rotation.set(random(),random()*6,random());dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)}
  stones.castShadow=true;stones.receiveShadow=true;scene.add(stones)
  const bladeGeo=new T.BufferGeometry();bladeGeo.setAttribute('position',new T.Float32BufferAttribute([-.05,0,0,.05,0,0,.035,.65,.1,0,1.1,.22,-.035,.65,.1],3));bladeGeo.setIndex([0,1,2,0,2,4,4,2,3]);bladeGeo.computeVertexNormals()
  const grass=new T.InstancedMesh(bladeGeo,mat('#9baa82',{side:T.DoubleSide}),800)
  for(let i=0;i<800;i++){const x=-6+random()*78,z=(i%2?1:-1)*(6.1+random()*3.9);dummy.position.set(x,.08,z);dummy.scale.setScalar(.5+random()*1.3);dummy.rotation.set((random()-.5)*.2,random()*6,(random()-.5)*.25);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);grass.setColorAt(i,new T.Color().setHSL(.2+random()*.04,.12,.52+random()*.1))}
  grass.castShadow=true;scene.add(grass)
  const reedStem=mat('#9ba780'),reedHead=mat('#b69a77')
  for(let i=0;i<48;i++){const x=-3+random()*69,z=(i%2?1:-1)*(5.6+random()*.5),height=1.1+random()*1.4;bone(scene,reedStem,[x,-.1,z],[x+.12,height,z],.025);const head=mesh(new T.CapsuleGeometry(.07,.38,3,8),reedHead,scene,x+.12,height,z);head.rotation.z=-.07}
  const leaves=Array.from({length:5},(_,i)=>mat(['#d2dbc4','#c1cdb0','#dce0cc','#b7c4a5','#e3dec6'][i],{map:texture('#b4bd91','leaf'),roughness:.82}))
  function lilyGeometry(radius=1.2){const shape=new T.Shape();shape.moveTo(0,0);for(let i=0;i<=64;i++){const a=.16+i/64*(Math.PI*2-.32),r=radius*(1+.025*Math.sin(a*7)+.015*Math.cos(a*11));shape.lineTo(Math.cos(a)*r,Math.sin(a)*r)}shape.lineTo(0,0);return new T.ShapeGeometry(shape,32)}
  const leafGeometry=lilyGeometry(),pads=[]
  const padPoint=index=>new T.Vector3(index*3,.11,Math.sin(index*1.75)*.9)
  for(let i=1;i<=20;i++){const group=new T.Group();group.position.copy(padPoint(i));scene.add(group);const leaf=mesh(leafGeometry,leaves[i%leaves.length],group);leaf.rotation.x=-Math.PI/2;leaf.rotation.z=i*.87;group.userData.phase=i*2;const stem=mesh(new T.CylinderGeometry(.018,.028,.7,6),mat('#507247'),group,0,-.35,0);stem.castShadow=false;pads.push({group,leaf})}
  for(let i=0;i<30;i++){const x=-1+random()*65,z=(i%2?1:-1)*(2.5+random()*2.6);const leaf=mesh(leafGeometry,leaves[i%5],scene,x,.055,z);leaf.rotation.set(-Math.PI/2,0,random()*6);leaf.scale.setScalar(.3+random()*.6)}
  const petalMat=mat('#ddb4be',{side:T.DoubleSide,roughness:.7}),flowerCenter=mat('#d1ad4e')
  for(let n=0;n<9;n++){const flower=new T.Group();flower.position.set(3+n*7,.13,(n%2?1:-1)*3.8);scene.add(flower);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const petal=ellipsoid(flower,petalMat,Math.cos(a)*.21,.15,Math.sin(a)*.21,.075,.16,.27);petal.rotation.set(Math.cos(a)*.6,-a,Math.sin(a)*.4)}ellipsoid(flower,flowerCenter,0,.15,0,.12,.09,.12)}
  // A friendly storybook frog, with a rounded silhouette and soft toy-like colors.
  const skin=mat('#a4bc7c',{roughness:.65}),belly=mat('#e6dfb5',{roughness:.9}),dark=mat('#627b51'),pupil=mat('#233d43',{roughness:.3}),white=mat('#fffef5',{roughness:.8}),blush=mat('#dba59c',{roughness:.9})
  const frog=new T.Group();scene.add(frog)
  const torso=new T.Group();frog.add(torso)
  ellipsoid(torso,skin,-.25,.53,0,.64,.49,.56)
  ellipsoid(torso,belly,.1,.4,.05,.46,.35,.46)
  ellipsoid(torso,skin,.35,.65,0,.62,.43,.68)
  const eyes=[]
  for(const side of [-1,1]){
    ellipsoid(torso,skin,.4,1.0,side*.4,.26,.32,.27)
    const eye=ellipsoid(torso,white,.51,1.05,side*.47,.19,.23,.21);eyes.push(eye)
    ellipsoid(torso,pupil,.64,1.06,side*.53,.095,.14,.12)
    ellipsoid(torso,white,.699,1.12,side*.55,.035,.047,.039)
    ellipsoid(torso,blush,.7,.57,side*.43,.075,.07,.125)
  }
  const smile=new T.CatmullRomCurve3([new T.Vector3(.81,.56,-.3),new T.Vector3(.91,.47,0),new T.Vector3(.81,.56,.3)])
  mesh(new T.TubeGeometry(smile,20,.018,8,false),dark,torso)
  const hindLegs=[]
  for(const side of [-1,1]){
    const hind=new T.Group();hind.position.set(-.55,.27,side*.4);frog.add(hind);hindLegs.push(hind)
    ellipsoid(hind,skin,-.08,.01,side*.12,.35,.26,.3)
    ellipsoid(hind,skin,.27,-.14,side*.25,.35,.09,.2)
    for(let toe=0;toe<3;toe++)ellipsoid(hind,skin,.51,-.14,side*(.11+toe*.13),.13,.055,.065)
    bone(torso,skin,[.18,.48,side*.49],[.38,.13,side*.7],.11)
    ellipsoid(torso,skin,.52,.09,side*.67,.22,.08,.17)
    for(let toe=0;toe<3;toe++)ellipsoid(torso,skin,.66,.09,side*(.55+toe*.1),.1,.045,.05)
  }
  const butterflies=[]
  for(let i=0;i<7;i++){
    const butterfly=new T.Group();scene.add(butterfly)
    const wingMaterial=mat(['#e5c5ce','#e9d8b3','#c3cddd'][i%3],{side:T.DoubleSide,roughness:1})
    const wings=[]
    for(const side of [-1,1]){const wing=ellipsoid(butterfly,wingMaterial,side*.11,0,0,.14,.018,.2);wings.push(wing)}
    ellipsoid(butterfly,mat('#776747'),0,0,0,.02,.025,.15)
    butterflies.push({group:butterfly,wings,x:2+i*9,z:i%2?3.5:-3.8,phase:i*1.7})
  }
  const shadow=mesh(new T.CircleGeometry(.75,32),new T.MeshBasicMaterial({color:'#173325',transparent:true,opacity:.18,depthWrite:false}),scene,0,.125,0);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false
  const ripplePool=Array.from({length:6},()=>{const ring=mesh(new T.RingGeometry(.6,.62,64),new T.MeshBasicMaterial({color:'#d8eee1',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.castShadow=false;return {mesh:ring,age:10}})
  const drops=Array.from({length:16},()=>{const drop=mesh(new T.SphereGeometry(.035,6,5),new T.MeshBasicMaterial({color:'#cae8dd',transparent:true,opacity:0}));drop.castShadow=false;return {mesh:drop,age:10,velocity:new T.Vector3()}})
  let rippleIndex=0
  function splash(point){for(let n=0;n<2;n++){const r=ripplePool[rippleIndex++%ripplePool.length];r.mesh.position.set(point.x,.06,point.z);r.age=-n*.18}drops.forEach((d,i)=>{const a=i/16*Math.PI*2;d.mesh.position.copy(point);d.mesh.position.y=.18;d.velocity.set(Math.cos(a)*(.7+random()*.8),1+random()*1.5,Math.sin(a)*(.7+random()*.8));d.age=0})}
  let correct=0,section=0,nextPad=0,hop=null,paused=false,disposed=false,frame,last=performance.now(),time=0,focusX=3.8,waveUntil=0
  const startPoint=new T.Vector3(-.8,.16,0),frogPoint=index=>index?padPoint(index).add(new T.Vector3(0,.08,0)):startPoint.clone()
  const frogPos=frogPoint(0);frog.position.copy(frogPos)
  const cameraTarget=new T.Vector3(),projected=new T.Vector3()
  const resize=()=>{const {width,height}=host.getBoundingClientRect();renderer.setSize(Math.max(width,1),Math.max(height,1));camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix()}
  const observer=new ResizeObserver(resize);observer.observe(host);resize()
  const render=now=>{
    if(disposed)return
    const dt=paused?0:Math.min((now-last)/1000,.05);last=now;time+=dt;waterUniforms.time.value=time
    butterflies.forEach(b=>{b.group.position.set(b.x+Math.sin(time*.7+b.phase)*.8,1.3+Math.sin(time*1.3+b.phase)*.35,b.z+Math.cos(time*.8+b.phase)*.6);b.group.rotation.y=Math.sin(time*.7+b.phase);b.wings.forEach((wing,i)=>{wing.rotation.z=(i?1:-1)*Math.sin(time*17+b.phase)*.8})})
    if(hop){hop.elapsed+=dt;const p=Math.min(hop.elapsed/.55,1),u=T.MathUtils.clamp((p-.12)/.76,0,1),ease=u*u*(3-2*u);frog.position.lerpVectors(hop.from,hop.to,ease);frog.position.y+=Math.sin(u*Math.PI)*1.5;torso.scale.y=1-Math.sin(p*Math.PI*2)*.13;hindLegs.forEach((leg,i)=>{leg.rotation.z=(i?1:-1)*Math.sin(u*Math.PI)*.25;leg.rotation.y=(i?1:-1)*Math.sin(u*Math.PI)*.35});if(p>=1){frog.position.copy(hop.to);splash(hop.to);pads[Math.min(correct-1,19)].group.userData.landed=time;hop=null;torso.scale.y=1;hindLegs.forEach(leg=>leg.rotation.set(0,0,0))}}
    else{torso.scale.y=1+Math.sin(time*2.5)*.022;torso.rotation.z=time<waveUntil?Math.sin(time*15)*.08:0}
    pads.forEach(({group},i)=>{const landing=group.userData.landed===undefined?10:time-group.userData.landed;group.position.y=.11+Math.sin(time*1.25+i)*.016+(landing<1?Math.sin(landing*18)*.045*Math.exp(-landing*4):0);group.rotation.x=Math.sin(time*.9+i)*.018;group.rotation.z=Math.cos(time*.7+i)*.014})
    shadow.position.set(frog.position.x,.135,frog.position.z);shadow.material.opacity=.18/(1+Math.max(0,frog.position.y-.2)*2)
    ripplePool.forEach(r=>{r.age+=dt;r.mesh.visible=r.age>=0&&r.age<1.7;if(r.mesh.visible){r.mesh.scale.setScalar(1+r.age*2.4);r.mesh.material.opacity=(1-r.age/1.7)*.32}})
    drops.forEach(d=>{d.age+=dt;d.mesh.visible=d.age<.7;if(d.mesh.visible){d.velocity.y-=dt*5;d.mesh.position.addScaledVector(d.velocity,dt);d.mesh.material.opacity=1-d.age/.7;if(d.mesh.position.y<0)d.mesh.visible=false}})
    const mobile=camera.aspect<1,desiredFocus=correct*3+(mobile?2.5:4.2)
    focusX=T.MathUtils.lerp(focusX,desiredFocus,1-Math.exp(-dt*4.5));cameraTarget.set(focusX,0,0)
    const width=mobile?12:18,distance=width/(2*Math.tan(T.MathUtils.degToRad(21))*camera.aspect)
    camera.position.copy(cameraTarget).add(new T.Vector3(1.5,distance*.63,distance*.78));camera.lookAt(cameraTarget)
    sun.position.set(focusX-8,20,10);sun.target.position.set(focusX,0,0);camera.updateMatrixWorld()
    const anchors=Array.from({length:4},(_,i)=>{const index=section*4+i;projected.copy(pads[Math.min(index,19)].group.position).add(new T.Vector3(0,.06,0)).project(camera);return {x:(projected.x*.5+.5)*100,y:(-projected.y*.5+.5)*100,visible:projected.z<1&&projected.x>-.9&&projected.x<.9&&projected.y>-.85&&projected.y<.85}})
    onAnchors(anchors);renderer.render(scene,camera);frame=requestAnimationFrame(render)
  }
  const raycaster=new T.Raycaster(),pointer=new T.Vector2(),waterPlane=new T.Plane(new T.Vector3(0,1,0),0),hitPoint=new T.Vector3()
  const pointerDown=e=>{
    if(paused)return
    const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1)
    raycaster.setFromCamera(pointer,camera)
    if(raycaster.intersectObject(frog,true).length){waveUntil=time+1;return}
    if(raycaster.ray.intersectPlane(waterPlane,hitPoint))splash(hitPoint)
  }
  renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.style.cursor='pointer'
  frame=requestAnimationFrame(render)
  return {
    hop(value){if(value<=correct||value>20)return;const from=frog.position.clone(),to=frogPoint(value);correct=value;const direction=to.clone().sub(from);frog.rotation.y=-Math.atan2(direction.z,direction.x);hop={from,to,elapsed:0}},
    seek(value){correct=value;hop=null;frog.position.copy(frogPoint(value));focusX=value*3+3.8},
    setSection(value,pad){section=value;nextPad=pad;pads.forEach(({leaf},i)=>{leaf.material=leaves[i%5];if(i===section*4+nextPad){leaf.material=leaves[4]}})},
    setPaused(value){paused=value},
    dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener('pointerdown',pointerDown);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{materials.add(m);for(const value of Object.values(m))if(value&&value.isTexture)textures.add(value)})});textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()},
  }
}
