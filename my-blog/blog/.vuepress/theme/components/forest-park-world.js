import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Original, procedural scenery. Repeated clay shapes are instanced per destination
// so the large forest does not need a draw call for every leaf and flower.
export function buildForestPark({world,geo,mat,mesh,label,cube,sphere,roundGeo,targets,stars,animated,landmarks}){
 let seed=7219
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const C={grass:'#b6cc91',leaf:'#91af71',leafLight:'#bace91',leafDark:'#799c66',wood:'#b58158',woodLight:'#dfb180',cream:'#fff0d5',peach:'#df927f',pink:'#e1a3b6',lilac:'#ad95c9',water:'#85b6cd',ink:'#675b55',gold:'#efce7d'}
 const cylinder=geo(new T.CylinderGeometry(1,1,1,16)),stem=geo(new T.CylinderGeometry(1,1,1,8)),petal=geo(new T.SphereGeometry(1,10,7)),cone=geo(new T.ConeGeometry(1,1,20)),batches=new Map(),dummy=new T.Object3D()
 function stamp(p,g,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  const m=mat(color),key=p.uuid+g.uuid+m.uuid
  if(!batches.has(key))batches.set(key,{parent:p,geometry:g,material:m,matrices:[]})
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batches.get(key).matrices.push(dummy.matrix.clone())
 }
 const b=(p,x,y,z,w,h,d,color,rx=0,ry=0,rz=0)=>stamp(p,roundGeo,color,x,y,z,w,h,d,rx,ry,rz)
 const s=(p,x,y,z,r,color,sx=1,sy=1,sz=1)=>stamp(p,r<.55?petal:sphere,color,x,y,z,r*sx,r*sy,r*sz)
 const c=(p,x,y,z,r,h,color,rx=0,ry=0,rz=0)=>stamp(p,r<.12?stem:cylinder,color,x,y,z,r,h,r,rx,ry,rz)
 function line(p,points,color,r=.045){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return mesh(geo(new T.TubeGeometry(curve,Math.max(8,points.length*5),r,6,false)),mat(color),p)}
 function bar(p,a,bp,r,color){const from=new T.Vector3(...a),to=new T.Vector3(...bp),o=new T.Object3D();o.position.copy(from).add(to).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.clone().sub(from).normalize());o.scale.set(r,from.distanceTo(to),r);o.updateMatrix();const m=mat(color),key=p.uuid+cylinder.uuid+m.uuid;if(!batches.has(key))batches.set(key,{parent:p,geometry:cylinder,material:m,matrices:[]});batches.get(key).matrices.push(o.matrix.clone())}
 const height=(x,z)=>.1+.55*Math.sin(x*.09+z*.035)+.36*Math.cos(z*.14)-.75*Math.exp(-((x+17)**2/70+(z-10)**2/50))
 const group=(id,x,z,y=height(x,z))=>{const p=new T.Group();p.position.set(x,y,z);p.userData.portalId=id;world.add(p);targets[id]=new T.Vector3(x,y+1.5,z);landmarks[id]=p;return p}
 const groundGroup=new T.Group();world.add(groundGroup)

 // An irregular, rolling island, with a warm layered edge rather than a board.
 const seg=128,rings=32,pos=[],colors=[],indices=[],green=new T.Color(C.grass),pale=new T.Color('#d4d6ac')
 for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){
  const a=i/seg*Math.PI*2,t=j/rings,edge=1+.028*Math.sin(a*5)+.017*Math.cos(a*7),x=Math.cos(a)*40*t*edge,z=Math.sin(a)*33*t*edge
  pos.push(x,height(x,z)-Math.pow(t,12)*.35,z);const col=green.clone().lerp(pale,.2+.17*Math.sin(x*.22)*Math.cos(z*.19));colors.push(col.r,col.g,col.b)
  if(j<rings&&i<seg){const k=j*(seg+1)+i;indices.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1)}
 }
 const terrain=geo(new T.BufferGeometry());terrain.setAttribute('position',new T.Float32BufferAttribute(pos,3));terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.setIndex(indices);terrain.computeVertexNormals();mesh(terrain,mat('#ffffff',{vertexColors:true}),world)
 const edgePos=[],edgeIndex=[]
 for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,e=1+.028*Math.sin(a*5)+.017*Math.cos(a*7),x=Math.cos(a)*40*e,z=Math.sin(a)*33*e;edgePos.push(x,height(x,z)-.35,z,x*.97,-2.6+Math.sin(a*3)*.15,z*.97);if(i<seg){const k=i*2;edgeIndex.push(k,k+1,k+2,k+2,k+1,k+3)}}
 const cliff=geo(new T.BufferGeometry());cliff.setAttribute('position',new T.Float32BufferAttribute(edgePos,3));cliff.setIndex(edgeIndex);cliff.computeVertexNormals();mesh(cliff,mat('#c4aa84',{side:T.DoubleSide}),world)
 const bottom=mesh(geo(new T.CircleGeometry(1,128)),mat('#c4aa84'),world,0,-2.58,0,39,32,1);bottom.rotation.x=-Math.PI/2
 function ribbon(points,width,color,yOffset=.06,flatY=null){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z))),v=[],idx=[],count=110
  for(let i=0;i<=count;i++){const t=i/count,p=curve.getPoint(t),d=curve.getTangent(t),n=new T.Vector3(-d.z,0,d.x).normalize();for(const side of [-1,1]){const x=p.x+n.x*width/2*side,z=p.z+n.z*width/2*side;v.push(x,flatY===null?height(x,z)+yOffset:flatY,z)}if(i<count){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}
  const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const o=mesh(g,mat(color,{side:T.DoubleSide}),world);o.castShadow=false;return o
 }
 ribbon([[-23,-7],[-18,-2],[-9,2],[-2,4],[8,4],[17,9],[23,14]],2.8,'#f0dfb9')
 ribbon([[-18,-4],[-12,-10],[-4,-13],[7,-13],[17,-10],[23,-4]],2.5,'#f0dfb9')
 ribbon([[-20,14],[-11,17],[-3,15],[4,10],[7,3],[10,-5],[17,-10]],2.6,'#f0dfb9')
 ribbon([[-6,-12],[-4,-3],[-3,5],[-1,17],[9,20]],2.1,'#f0dfb9')
 ribbon([[28,-8],[23,-1],[14,1],[6,-1],[1,-2],[-5,0],[-10,4],[-14,9],[-22,13]],1.8,C.water,.08)
 // Low wooden footbridge over the stream at the centre.
 const bridge=new T.Group();bridge.position.set(-3,height(-3,1)+.28,1);bridge.rotation.y=-.3;world.add(bridge)
 for(let i=0;i<13;i++){const z=(i-6)*.36,y=.25+Math.sin(i/12*Math.PI)*.6;b(bridge,0,y,z,3,.14,.32,C.woodLight);for(const side of [-1,1]){if(i%3===0)c(bridge,side*1.3,y+.65,z,.08,1.25,C.wood);if(i<12)bar(bridge,[side*1.3,y+1.18,z],[side*1.3,.25+Math.sin((i+1)/12*Math.PI)*.6+1.18,z+.36],.065,C.wood)}}

 function tree(p,x,z,size=1,kind='oak',base=height(x,z)){
  const leaf=kind==='lavender'?C.lilac:kind==='gold'?'#c6ca91':C.leaf
  c(p,x,base+1.7*size,z,.35*size,3.4*size,C.wood)
  bar(p,[x,base+2.1*size,z],[x-.8*size,base+3.4*size,z],.15*size,C.wood)
  s(p,x,base+4.1*size,z,1.9*size,leaf,1,1.08,.9)
  s(p,x-1.25*size,base+3.7*size,z+.2*size,1.3*size,kind==='lavender'?'#c6b7d5':C.leafLight)
  s(p,x+1.2*size,base+3.8*size,z-.2*size,1.3*size,leaf)
  s(p,x+.1*size,base+5.2*size,z-.2*size,1.05*size,leaf,1.2,.9,1)
 }
 function flower(p,x,y,z,color,size=1){
  c(p,x,y+.22*size,z,.026*size,.44*size,C.leafDark);s(p,x+.1*size,y+.16*size,z,.13*size,C.leafLight,1,.3,.6)
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;s(p,x+Math.cos(a)*.14*size,y+.46*size,z+Math.sin(a)*.14*size,.12*size,color,1,.5,1)}s(p,x,y+.51*size,z,.075*size,C.gold,1,.55,1)
 }
 function eyes(p,x,y,z,spread,size=1){for(const side of [-1,1]){s(p,x+side*spread,y,z,.07*size,C.ink,.8,1.25,.5);s(p,x+side*spread-.018*size,y+.025*size,z+.035*size,.019*size,'#fff9ee');s(p,x+side*(spread+.12*size),y-.17*size,z-.025*size,.11*size,C.pink,1,.5,.22)}}
 function smile(p,x,y,z,size=1){line(p,[[x-.12*size,y+.04*size,z],[x,y-.025*size,z+.015*size],[x+.12*size,y+.04*size,z]],C.ink,.022*size)}
 function kitten(p,x,y,z,scale=1){
  const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g)
  s(g,0,.63,0,.52,'#ecc887',1,1.25,.85);s(g,0,1.4,.06,.67,'#f2d59b',1,.86,.86)
  for(const side of [-1,1]){stamp(g,cone,'#efcd91',side*.43,1.94,.02,.27,.55,.27,0,0,side*-.16);stamp(g,cone,'#dfa8a3',side*.43,1.96,.2,.14,.29,.08,0,0,side*-.16);s(g,side*.3,.18,.26,.22,'#edcf9d',1,.7,1.3);s(g,side*.51,.7,.1,.17,'#edcf9d',.8,1.5,.9)}
  s(g,0,.62,.42,.33,C.cream,1,1.1,.25);eyes(g,0,1.44,.61,.23,.8);s(g,0,1.28,.65,.065,'#b8887a',1,.7,.5);smile(g,0,1.15,.62,.7)
  line(g,[[.38,.3,-.15],[.85,.5,-.1],[1,.93,.03],[.78,1.1,.06]],'#ecc887',.13)
  b(g,0,1.01,.49,.48,.12,.14,C.peach);return g
 }
 function rabbit(p,x,y,z,scale=1){
  const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);p.add(g);s(g,0,.56,0,.48,C.cream,1,1.2,.8);s(g,0,1.25,.02,.55,C.cream,1,.94,.85)
  for(const side of [-1,1]){s(g,side*.27,2,.01,.19,C.cream,1,2.4,.8);s(g,side*.27,2,.14,.105,C.pink,1,3,.35);s(g,side*.25,.15,.17,.2,C.cream,1,.7,1.4);s(g,side*.43,.7,.08,.14,C.cream,1,1.6,1)}
  eyes(g,0,1.3,.51,.19,.75);s(g,0,1.13,.54,.06,C.peach);smile(g,0,1.04,.52,.6);b(g,0,.71,.36,.62,.55,.15,'#b5a2c8');return g
 }
 function sign(p,text,x,y,z,w=3,color=C.cream){c(p,x,y-.65,z,.08,1.8,C.wood);b(p,x,y,z,w,.85,.16,C.woodLight);label(p,text,x,y,z+.1,w*.9,color,C.ink)}
 function fence(p,x,z,count=5,rot=0){
  const dx=Math.cos(rot),dz=Math.sin(rot);for(let i=0;i<count;i++){const px=x+i*.65*dx,pz=z+i*.65*dz,y=height(px,pz);b(p,px,y+.62,pz,.35,1.3,.15,'#f3e4c7',0,-rot);stamp(p,cone,'#f3e4c7',px,y+1.36,pz,.22,.24,.15,0,-rot)}
  const end=[x+(count-1)*.65*dx,z+(count-1)*.65*dz];for(const h of [.35,.9])bar(p,[x,height(x,z)+h,z-.1],[end[0],height(...end)+h,end[1]-.1],.07,C.woodLight)
 }

 // The story treehouse: balcony, kitten, books, bunting and a climbing ladder.
 const house=group('hanzi',-17,-9);targets.hanzi.y=5.4
 c(house,0,4,-1,1.1,8,C.wood);c(house,.85,2,-1,.5,4,C.wood)
 bar(house,[0,4,-1],[-3,8,-2],.48,C.wood);bar(house,[0,6,-1],[3,9,-2],.42,C.wood)
 for(const [x,y,z,r,col]of[[-3,10.7,-3.4,4.1,C.leaf],[1,12,-3,4.6,C.leafLight],[4,10.8,-3,3.4,C.leaf],[-.9,14,-3.1,3.2,C.leafLight],[-5,12,-2,2.7,C.leaf],[5.4,12,-2.4,2.5,C.leafDark]])s(house,x,y,z,r,col,1,1,.9)
 b(house,0,4.3,1.5,9,.48,6,C.woodLight);b(house,0,6.3,0,7,3.6,3.7,'#d9b187')
 // Panel grooves and softly overhanging gabled roof.
 for(let i=0;i<9;i++)b(house,-3.15+i*.79,6.25,1.87,.055,3.1,.035,'#c79a70')
 for(const side of [-1,1]){b(house,side*1.88,8.6,0,4.5,.44,4.9,C.peach,0,0,side*-.43);bar(house,[side*3.9,7.75,2.5],[0,9.43,2.5],.12,'#e8b09c')}
 b(house,0,5.9,1.92,1.25,2.55,.1,'#8d8b77');b(house,.4,5.8,2.03,.09,.23,.12,C.gold)
 const window=mesh(geo(new T.TorusGeometry(.73,.13,8,32)),mat(C.cream),house,-2.15,6.6,1.98)
 s(house,-2.15,6.6,1.96,.66,'#a9c4ca',1,1,.1);b(house,-2.15,6.6,2.09,1.2,.07,.07,C.cream);b(house,-2.15,6.6,2.1,.07,1.2,.07,C.cream)
 b(house,2.1,6.15,2.02,1.45,2.3,.3,C.wood);for(const y of [5.18,5.91,6.65]){b(house,2.1,y,2.25,1.3,.1,.45,C.woodLight);for(let i=0;i<4;i++)b(house,1.65+i*.29,y+.29,2.24,.19,.46+(i%2)*.1,.3,[C.pink,C.lilac,C.gold,'#b2c3a1'][i])}
 for(let i=0;i<9;i++)c(house,-4+i,4.95,4.25,.075,1.1,C.wood);bar(house,[-4,5.5,4.25],[4,5.5,4.25],.09,C.woodLight)
 for(const side of [-1,1]){bar(house,[side*4,4.3,-1.3],[side*4,4.3,4.2],.1,C.wood);bar(house,[side*4,5.5,-1.3],[side*4,5.5,4.2],.09,C.woodLight)}
 line(house,[[-4,5.45,4.4],[-2,5.05,4.4],[0,4.97,4.4],[2,5.05,4.4],[4,5.45,4.4]],'#977d68',.025)
 const triangle=geo(new T.ConeGeometry(1,1,3))
 for(let i=0;i<9;i++){const x=-3.5+i*.87,y=5.04+Math.pow(x/4,2)*.35;stamp(house,triangle,[C.pink,C.gold,C.lilac,'#aec4b2'][i%4],x,y-.24,4.42,.22,.42,.05,0,0,Math.PI)}
 for(const side of [-1,1])bar(house,[side*.7,0,6.4],[side*.7,4.4,3.5],.1,C.wood)
 for(let i=0;i<10;i++)bar(house,[-.7,.15+i*.43,6.3-i*.28],[.7,.15+i*.43,6.3-i*.28],.09,C.woodLight)
 kitten(house,-2,4.55,3.25,1.05);c(house,-3.9,7.1,2.2,.08,.65,C.wood);s(house,-3.9,6.75,2.2,.28,C.gold,1,1.25,1);b(house,-3.9,7.05,2.2,.65,.16,.65,C.wood)
 sign(house,'故事树屋',2.6,1.8,5.7,3.9);flower(house,-3,0,5.2,C.pink,1.7)

 // A broad, lily-filled pond and a deliberately big, gentle-looking frog.
 const pond=group('frog',-17,11);targets.frog.y=1.9
 const water=mesh(geo(new T.CircleGeometry(1,80)),mat(C.water,{roughness:.35,metalness:.04}),pond,0,.15,0,8,6,1);water.rotation.x=-Math.PI/2;water.castShadow=false
 for(let i=0;i<38;i++){const a=i/38*Math.PI*2,x=Math.cos(a)*8.25,z=Math.sin(a)*6.25;s(pond,x,.2+rand()*.2,z,.45+rand()*.2,['#c9c5b4','#c4b5c9','#e2cfb4','#b9c5ac'][i%4],1.6,.65,1)}
 for(const [x,z,r]of[[-3,0,1.6],[1,2,1.25],[3,-1,1.4],[-1,-2.6,1.05],[4.6,2,1]]){
  const pad=mesh(geo(new T.CircleGeometry(r,28,.15,Math.PI*1.91)),mat('#a7bf83',{side:T.DoubleSide}),pond,x,.22,z);pad.rotation.x=-Math.PI/2;pad.castShadow=false
  for(let i=0;i<3;i++)bar(pond,[x,.24,z],[x+Math.cos(i*2)*r*.78,.24,z+Math.sin(i*2)*r*.78],.013,'#8fa76b')
 }
 for(const [x,z]of[[3,-1],[-1,-2.6],[4.6,2]]){for(let i=0;i<7;i++){const a=i*Math.PI*2/7;s(pond,x+Math.cos(a)*.28,.49,z+Math.sin(a)*.28,.26,'#eec7cc',.8,1.1,1.6)}s(pond,x,.55,z,.22,C.gold,.7,.8,.7)}
 for(const [x,z]of[[-6,-3],[6.8,-2],[-4,4.7]])for(let i=0;i<5;i++){const px=x+(i-2)*.23;c(pond,px,.85,z,.045,1.5,'#9aa573',0,0,(i-2)*.08);c(pond,px,1.62,z,.1,.48,'#aa8d68')}
 const frog=new T.Group();frog.position.set(-2.8,.33,.6);pond.add(frog)
 s(frog,0,1,0,1.65,'#96b678',1,.9,.9);s(frog,0,.88,1.25,1,'#e9e6b9',1,.9,.18)
 for(const side of [-1,1]){s(frog,side*.85,2.13,.22,.65,'#96b678');s(frog,side*.85,2.16,.71,.4,C.cream,1,1,.4);s(frog,side*.85,2.16,.85,.16,C.ink,1,1,.5);s(frog,side*.91,2.24,.92,.05,'#fffaf0');s(frog,side*1.65,.34,.3,.6,'#8da970',1.5,.5,1.2);s(frog,side*1.15,.57,1.2,.35,'#9dbd7f',.65,1.6,.65);s(frog,side*1.18,1.35,1.13,.26,C.pink,1,.5,.3)}
 smile(frog,0,1.22,1.53,2.4);animated.push({object:frog,type:'bob',base:.33})
 for(const [x,z]of[[1.5,2],[-3.2,-1.3]]){const ripple=mesh(geo(new T.TorusGeometry(1.3,.025,5,40)),mat('#c9dde1'),pond,x,.19,z);ripple.rotation.x=Math.PI/2;ripple.scale.y=.5;ripple.castShadow=false}
 sign(pond,'荷塘小青蛙',3,1.65,5.3,4.4)

 // The star station, set on a lavender ridge at the far end of the forest.
 const station=group('space',17,-10);targets.space.y=4.2
 s(station,0,.15,-.5,5.8,'#c0b3cb',1,.3,.82);c(station,0,1,0,3.6,.45,'#e0cee0');c(station,0,1.26,0,2.8,.12,'#f5dfc9')
 for(let i=0;i<5;i++)b(station,0,.18+i*.18,5-i*.55,3,.3,.7,'#d6c9d9')
 const rocket=new T.Group();rocket.position.set(0,1.34,0);station.add(rocket)
 c(rocket,0,2.5,0,1.15,4.1,C.cream);s(rocket,0,4.52,0,1.17,C.cream,1,.3,1);stamp(rocket,cone,C.peach,0,5.27,0,1.15,1.5,1.15)
 c(rocket,0,.64,0,.68,.7,'#ae95be');c(rocket,0,.18,0,.48,.35,C.gold)
 s(rocket,0,3,1.09,.56,'#b4a1c2',1,1,.24);s(rocket,0,3,1.2,.43,'#91b9ce',1,1,.2);s(rocket,-.14,3.13,1.3,.12,'#e0edf0',1,.8,.2)
 for(const side of [-1,1])b(rocket,side*1.18,1.1,0,.64,1.7,1.45,C.peach,0,0,side*-.23)
 label(rocket,'A',0,1.73,1.17,1.1,C.cream,'#b58b7e')
 // Launch tower, pennant and a floating ringed planet.
 for(const x of [-3.7,-2.5])c(station,x,3,-1.9,.09,6,C.woodLight)
 for(const y of [1.2,2.7,4.2,5.7])bar(station,[-3.7,y,-1.9],[-2.5,y+1.2,-1.9],.07,C.woodLight)
 b(station,-3.1,5.2,-1.9,2.2,.18,1.7,C.lilac);c(station,-3.7,6.65,-1.9,.055,1.8,C.wood)
 stamp(station,triangle,C.peach,-3.3,7.1,-1.9,.5,.7,.07,0,0,-Math.PI/2)
 const planet=new T.Group();planet.position.set(3,10,-1);station.add(planet);s(planet,0,0,0,1.85,C.lilac);const ring=mesh(geo(new T.TorusGeometry(2.7,.12,8,64)),mat('#ecd4aa'),planet);ring.rotation.set(1.15,.1,-.3);animated.push({object:planet,type:'bob',base:10})
 sign(station,'星星飞船站',.7,1.8,6,4.6)

 // Apples have faces; oversized number blocks make the orchard easy to spot.
 const orchard=group('math',15,12)
 function apple(p,x,y,z,r=.44){s(p,x-.12*r,y,z,r,'#d88273',.8,1,.8);s(p,x+.2*r,y,z,r,'#d88273',.8,1,.8);c(p,x,y+r,z,.055*r,.6*r,C.wood,0,0,-.2);s(p,x+.25*r,y+r,z,.23*r,C.leafDark,1,.25,.55);eyes(p,x,y+.03*r,z+.77*r,.22*r,.6*r);smile(p,x,y-.25*r,z+.78*r,.5*r)}
 for(const [x,z,size]of[[-4,-2,1],[1,-2,1.15],[5,1,.9]]){tree(orchard,x,z,size,'gold',0);for(const [dx,dy,dz]of[[-1,3.5,1.1],[.7,4.6,1],[1.3,3.7,.8],[-.2,3,1.2]])apple(orchard,x+dx*size,dy*size,z+dz*size,.5*size)}
 for(let i=0;i<3;i++){const x=-1.5+i*1.8,col=[C.peach,C.gold,'#a6bdcc'][i];b(orchard,x,.9,3.4,1.6,1.7,1.6,col,0,(i-1)*.12);label(orchard,String(i+1),x,.92,4.23,1.05,col,'#fff6e3')}
 b(orchard,-4,.4,3,1.6,.7,1.2,C.woodLight);for(let i=0;i<5;i++)apple(orchard,-4+(rand()-.5),.95+rand()*.2,3+(rand()-.5)*.6,.3)
 sign(orchard,'数一数果园',1,2,5.3,4.4)
 fence(groundGroup,19,18,9,-.15);fence(groundGroup,11,20,6,0)

 // A second clearing is a whole little market village, rather than one prop.
 function shop(id,x,z,color,text,kind){
  const g=group(id,x,z);b(g,0,1.75,0,5.5,3.5,4,C.cream);for(const side of [-1,1])b(g,side*1.4,4,0,3.5,.36,5,color,0,0,side*-.45)
  b(g,0,1.45,2.03,1.1,2.65,.09,'#a6b9bb');for(const side of [-1,1]){b(g,side*1.83,1.8,2.05,1.35,1.3,.1,'#b7ced0');b(g,side*1.83,1.8,2.12,.06,1.3,.07,C.cream);b(g,side*1.83,1.8,2.13,1.35,.06,.07,C.cream)}
  for(let i=0;i<10;i++)b(g,-2.7+i*.6,3.15,2.65,.6,.19,1.6,i%2?C.cream:color,.15)
  b(g,0,3.65,2.2,3.6,.85,.25,C.woodLight);label(g,text,0,3.65,2.35,3.2,C.cream,C.ink)
  for(const side of [-1,1])c(g,side*2.7,1.5,3.3,.07,3,C.wood)
  if(kind==='market'){
   for(let i=0;i<3;i++){b(g,-1.8+i*1.6,.5,3.9,1.35,.8,1.25,C.woodLight);for(let j=0;j<5;j++){const x=-1.8+i*1.6+(j%3-1)*.3,z=3.7+Math.floor(j/3)*.35;if(i===0)apple(g,x,1.05,z,.23);else s(g,x,1.05,z,.25,i===1?C.gold:'#c0bf7e',1,.85,1)}}
   const cart=new T.Group();g.add(cart);cart.position.set(4.1,0,2.8);b(cart,0,.95,0,1.5,1.05,1.8,'#c6afd4');for(const side of [-1,1]){s(cart,side*.65,.27,-.5,.25,C.wood);s(cart,side*.65,.27,.5,.25,C.wood)}line(cart,[[-.6,1.4,-.8],[-.6,1.9,-1.1],[.6,1.9,-1.1],[.6,1.4,-.8]],C.wood,.07)
  }
  if(kind==='bakery'){c(g,0,5,0,.7,.95,'#ce9f74');s(g,0,5.6,0,.95,'#efd0d5',1,.7,1);s(g,0,6.25,0,.23,'#d78388');b(g,0,.72,3.7,3.5,1.1,1.2,C.woodLight);for(let i=0;i<4;i++){c(g,-1.2+i*.8,1.4,3.7,.25,.35,'#cc9e73');s(g,-1.2+i*.8,1.66,3.7,.31,'#edd0d3',1,.6,1)}}
  if(kind==='post'){b(g,3.5,1.25,3,1.3,1.5,1,C.gold);c(g,3.5,.4,3,.11,.8,C.wood);label(g,'✉',3.5,1.3,3.53,.9,C.gold,C.ink);for(let i=0;i<3;i++){b(g,-1.5+i*.9,.35,3.8,.7,.65,.7,['#d9b896','#d0b7ce','#c2c99e'][i]);b(g,-1.5+i*.9,.69,3.8,.12,.02,.7,C.cream)}}
  return g
 }
 shop('supermarket',8,-19,C.pink,'小熊超市','market');shop('bakery',-1,-20,C.peach,'点心铺','bakery');shop('post',25,1,'#a8b9d1','小邮局','post')
 rabbit(landmarks.supermarket,-3.7,0,3.5,.85);kitten(landmarks.bakery,-3.5,0,2.7,.75)

 // Flower field, greenhouse, potting bench and a rabbit gardener.
 const garden=group('garden',1,15)
 b(garden,0,.2,0,7,.3,5,C.woodLight);for(let row=0;row<3;row++)for(let col=0;col<7;col++)flower(garden,-2.8+col*.9,.4,-1.6+row*1.4,[C.pink,C.gold,C.lilac,'#fff1db'][(col+row)%4],1.25)
 for(const side of [-1,1])c(garden,side*3.7,2.3,-2.8,.13,4.6,C.woodLight)
 const arch=mesh(geo(new T.TorusGeometry(3.7,.13,7,40,Math.PI)),mat(C.woodLight),garden,0,4.5,-2.8)
 for(let i=0;i<11;i++){const a=i/10*Math.PI;s(garden,Math.cos(a)*3.7,4.5+Math.sin(a)*3.7,-2.8,.4,C.leafLight);if(i%2===0)flower(garden,Math.cos(a)*3.7,4.3+Math.sin(a)*3.7,-2.65,C.pink,1.2)}
 rabbit(garden,-4.7,.1,2.1,1.1);b(garden,4.4,1.1,.7,2.7,.2,1.4,C.woodLight);for(const x of [3.5,5.3])b(garden,x,.55,.7,.17,1.1,1.15,C.wood)
 c(garden,4.1,1.5,.7,.35,.7,C.peach);flower(garden,4.1,1.8,.7,C.lilac,1.1);s(garden,5.1,1.5,.7,.36,'#a2bdc3',1,1,.8);line(garden,[[5.2,1.45,.7],[5.7,1.7,.7],[5.9,1.9,.7]],'#a2bdc3',.1)
 sign(garden,'小兔花田',-.2,1.5,4.1,3.8)

 const meadow=group('moles',-7,3)
 for(const [x,z]of[[-1.5,-.5],[1.4,-.3],[0,1.8]]){s(meadow,x,.14,z,.88,'#c3ab83',1,.2,.8);c(meadow,x,.28,z,.62,.04,'#8b7968')}
 const mole=new T.Group();mole.position.set(0,.15,1.8);meadow.add(mole);s(mole,0,.45,0,.65,'#b49883',1,1,.9);s(mole,0,.77,.2,.55,'#c9af98',1,.85,.8);eyes(mole,0,.87,.67,.2,.7);s(mole,0,.65,.74,.13,'#967b71');smile(mole,0,.49,.67,.6);for(const side of [-1,1])s(mole,side*.62,.38,.1,.19,'#c9af98');animated.push({object:mole,type:'bob',base:.15});sign(meadow,'谁探头啦',-2,1.6,2.3,3.2)

 // A friendly yellow trail guide and large letter stepping stones.
 const trail=group('robot',23,-7)
 const friend=new T.Group();friend.position.set(0,0,0);trail.add(friend)
 s(friend,0,.9,0,.72,'#e6cb80',1,1.2,.8);s(friend,0,2.1,0,.98,'#f0d48c',1,.9,.82);s(friend,0,1.93,.61,.73,C.cream,1,.85,.28)
 for(const side of [-1,1]){s(friend,side*.59,2.93,0,.28,'#e5c576');s(friend,side*.37,.25,.25,.32,'#eed18d',1,.7,1.2);s(friend,side*.8,1.18,.04,.23,'#f0d48c',1,1.5,1);s(friend,side*.2,2.24,.83,.13,C.cream,1,1.8,.4);s(friend,side*.2,2.23,.88,.055,C.ink)}
 s(friend,0,1.99,.86,.1,C.peach);smile(friend,0,1.75,.82,1.6);b(friend,0,1.28,.56,.8,.12,.16,C.peach);s(friend,0,1.16,.65,.13,C.gold)
 for(const side of [-1,1])s(friend,side*.28,2.98,.14,.3,C.peach,1.3,.8,.6);s(friend,0,2.98,.2,.15,'#c98282')
 for(let i=0;i<4;i++){const x=-1.5+i*1.25,z=3+Math.sin(i)*.5,col=[C.pink,C.gold,C.lilac,'#aec5c3'][i];b(trail,x,.2,z,1.1,.3,1.1,col);const l=label(trail,['A','B','C','D'][i],x,.37,z,.75,col,C.ink);l.rotation.x=-Math.PI/2}
 sign(trail,'林间字母路',-1.1,1.6,5.1,4)

 // Future neighbourhoods already have their own scenery and camera stops.
 // Their UI entries intentionally have no route until a real game is ready.
 ribbon([[-28,-9],[-32,-5],[-33,4],[-30,17],[-21,24],[-9,26],[5,27],[16,27],[29,21],[33,14]],2,'#f0dfb9')
 ribbon([[14,-17],[17,-23],[16,-27]],2.1,'#f0dfb9')
 const camp=group('firefly',-22,23)
 const tentShape=new T.Shape();tentShape.moveTo(-2.6,0);tentShape.lineTo(0,3.6);tentShape.lineTo(2.6,0);tentShape.closePath()
 mesh(geo(new T.ExtrudeGeometry(tentShape,{depth:3.6,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:2})),mat('#dca38c'),camp,0,.15,-1.8)
 const doorShape=new T.Shape();doorShape.moveTo(-1.1,.05);doorShape.lineTo(0,2.7);doorShape.lineTo(1.1,.05);doorShape.closePath();mesh(geo(new T.ShapeGeometry(doorShape)),mat('#b6a7bd',{side:T.DoubleSide}),camp,0,.18,1.95)
 b(camp,.2,.26,2.7,2.1,.15,1.3,'#e7c88f');for(const side of [-1,1])bar(camp,[side*2.5,0,1.9],[side*3.8,0,2.7],.035,C.wood)
 for(const x of [-4.4,4.2])c(camp,x,2.5,1,.07,5,C.wood)
 line(camp,[[-4.4,4.9,1],[0,4.3,1],[4.2,4.9,1]],C.wood,.025)
 for(let i=0;i<9;i++){const x=-4+i;s(camp,x,4.25+Math.pow(x/4,2)*.55,1,.16,C.gold)}
 for(const [x,z]of[[-3,3.8],[2.8,3.5]]){b(camp,x,.4,z,1.7,.65,.65,C.wood);s(camp,x,.83,z,.65,'#e2c0a3',1,.1,.5)}
 s(camp,-3,1,0,.35,C.gold,1,1.3,1);c(camp,-3,.4,0,.07,.8,C.wood);sign(camp,'萤火虫营地',1.7,1.5,4.1,4.4)

 const mushroom=group('mushroom',-32,-6);targets.mushroom.y=2.8
 c(mushroom,0,1.8,0,2,3.6,'#f1dfc5');s(mushroom,0,4,0,3.3,'#ce8c89',1,.5,1)
 for(const [x,z]of[[-1.7,1],[.3,2.2],[1.7,.7],[-.7,-1.7],[1.6,-1.3]])s(mushroom,x,4+1.65*Math.sqrt(Math.max(0,1-(x*x+z*z)/10.89))+.03,z,.45,C.cream,1,.22,1)
 b(mushroom,0,1.25,2,1.25,2.4,.12,'#b9a2bf');s(mushroom,-1.33,2.1,1.56,.42,'#a8c1c8',1,1,.15)
 for(let i=0;i<3;i++){b(mushroom,2.9,.35+i*.55,1,.95,.35,1.6,['#b9b6d2','#d8b1b7','#c6ca9c'][i],0,.1*(i-1));b(mushroom,2.9,.58+i*.55,1,.88,.07,1.5,C.cream,0,.1*(i-1))}
 kitten(mushroom,-2.6,.1,2,.7);sign(mushroom,'蘑菇故事屋',0,1.7,4,4.5)

 const observatory=group('observatory',16,-27);targets.observatory.y=2.9
 c(observatory,0,1.5,0,3,3,'#f0e0cb');const dome=mesh(geo(new T.SphereGeometry(3.15,28,16,0,Math.PI*2,0,Math.PI/2)),mat('#aaa6c9'),observatory,0,3,0)
 b(observatory,0,1.3,3,1.2,2.5,.15,'#b9accc');for(const x of [-1.8,1.8])s(observatory,x,1.8,2.5,.48,'#a5c4ce',1,1,.2)
 const scope=new T.Group();scope.position.set(0,4.65,.7);scope.rotation.x=.95;observatory.add(scope);c(scope,0,.5,0,.42,2.8,C.cream);c(scope,0,1.9,0,.59,.24,C.woodLight);c(scope,0,2.05,0,.48,.08,'#88a6bd');c(observatory,0,5.1,-2.4,.06,2,C.wood)
 stamp(observatory,triangle,C.gold,.4,5.9,-2.4,.5,.7,.06,0,0,-Math.PI/2);sign(observatory,'星空天文台',-.8,1.5,4.7,4.5)

 const dino=group('dinosaur',-8,26);targets.dinosaur.y=2.2
 s(dino,0,1.8,0,1.8,'#c9bb8c',1.4,1,.8);s(dino,1.5,3.5,0,1,'#c9bb8c',.85,1.6,.8);s(dino,1.85,4.2,.25,1,'#d9c69a',1.2,.7,.8)
 for(const [x,z]of[[-1,-.8],[-1,.8],[1,-.7],[1,.7]]){c(dino,x,.7,z,.32,1.4,'#c9bb8c');s(dino,x,.18,z+.1,.4,'#deccab',1,.5,1.2)}
 line(dino,[[-1.5,1.8,0],[-2.6,1.6,0],[-3.8,2,.1]],'#c9bb8c',.42);eyes(dino,1.85,4.36,1.02,.31,1);smile(dino,1.9,3.99,1.02,1.5)
 for(let i=0;i<5;i++)stamp(dino,cone,'#b1aa84',-1.9+i*.6,3.1+Math.sin(i*.5)*.3,0,.3,.6,.3,0,0,-.25)
 for(const [x,z]of[[-4,1.2],[3,2]]){s(dino,x,.5,z,.55,C.cream,.8,1.2,.8);s(dino,x,.63,z+.48,.13,C.peach,1,.7,.1)}sign(dino,'恐龙山谷',-.3,1.5,3.5,4)

 const falls=group('waterfall',32,13);targets.waterfall.y=3
 for(const [x,z,w,h,d]of[[-2,-1,3.5,5,3],[1,-2,3,7,3],[3,0,2,3,2],[-4,0,2,2.5,2]])b(falls,x,h/2,z,w,h,d,'#c3b9cb',0,(x+1)*.1)
 b(falls,-.2,3.3,.23,1.35,6.2,.14,'#acd1da');for(let i=0;i<3;i++)b(falls,-.6+i*.4,3.4,.33,.12,5.6,.04,'#dfedf0')
 const pool=mesh(geo(new T.CircleGeometry(3.8,48)),mat(C.water,{roughness:.35}),falls,0,.18,2,1,.7,1);pool.rotation.x=-Math.PI/2;pool.castShadow=false
 for(const col of ['#d6a3ac','#e7c48e','#cbd3a5','#b6c9d6','#c2b2d3']){const index=['#d6a3ac','#e7c48e','#cbd3a5','#b6c9d6','#c2b2d3'].indexOf(col),arc=mesh(geo(new T.TorusGeometry(2.1+index*.18,.095,6,36,Math.PI)),mat(col),falls,0,1.6,2.2);arc.castShadow=false}
 for(let i=0;i<8;i++)s(falls,(rand()-.5)*1.4,.4+rand()*.5,1.4+rand(),.2,'#dfedf0')
 sign(falls,'彩虹瀑布',0,1.5,5.1,4)

 const farm=group('windmill',15,27);targets.windmill.y=2.9
 stamp(farm,cone,C.cream,0,3,0,1.9,6,1.9);s(farm,0,5.5,0,1.6,C.peach,1,.55,1);b(farm,0,1.15,1.32,.8,2,.1,C.woodLight)
 const blades=new T.Group();blades.position.set(0,4.2,1.6);farm.add(blades)
 for(let i=0;i<4;i++){const a=i*Math.PI/2;bar(blades,[0,0,0],[Math.cos(a)*3.6,Math.sin(a)*3.6,0],.09,C.woodLight);b(blades,Math.cos(a)*2.5,Math.sin(a)*2.5,0,2.2,.66,.12,'#e8d7b3',0,0,a+.2)}s(blades,0,0,.12,.25,C.gold);animated.push({object:blades,type:'windmill'})
 for(let row=0;row<3;row++)for(let i=0;i<5;i++){const x=-4+i*.6,z=-1+row;flower(farm,x,0,z,C.gold,.85)}sign(farm,'风车小农场',1.2,1.5,3.8,4.4)

 // Twinkle is part of the landscape, on a little welcoming plaza.
 const plazaY=height(6,6);c(groundGroup,6,plazaY+.03,6,2.7,.15,'#ead8b2')
 const twinkle=new T.Group();twinkle.position.set(6,plazaY+2.2,6);twinkle.userData.greet=true;world.add(twinkle)
 const starShape=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.94:1.9,x=Math.cos(a)*r,y=Math.sin(a)*r;i?starShape.lineTo(x,y):starShape.moveTo(x,y)}starShape.closePath()
 mesh(geo(new T.ExtrudeGeometry(starShape,{depth:.58,bevelEnabled:true,bevelSegments:3,bevelSize:.14,bevelThickness:.14})),mat(C.gold),twinkle);eyes(twinkle,0,.12,.79,.4,1.35);smile(twinkle,0,-.28,.79,1.8)
 for(const side of [-1,1])s(twinkle,side*.48,-1.7,.2,.25,C.woodLight,1.3,.55,1.5)
 animated.push({object:twinkle,type:'bob',base:twinkle.position.y})

 // Soft woodland groves give the large map a forest silhouette.
 for(const [x,z,size,kind]of[[-36,-9,.95,'oak'],[-36,-2,1,'gold'],[-35,5,.85,'oak'],[-33,14,.85,'lavender'],[-29,21,.8,'gold'],[-28,-19,1.1,'oak'],[-22,-26,.85,'oak'],[-13,-29,1,'gold'],[-5,-28,.9,'oak'],[4,-29,.9,'lavender'],[24,-24,1,'lavender'],[31,-19,.9,'oak'],[35,-12,1.1,'gold'],[37,-3,.9,'oak'],[37,5,.8,'lavender'],[32,21,.7,'gold'],[26,25,.8,'oak'],[23,29,.7,'lavender'],[4,30,.8,'gold'],[-1,30,.8,'oak'],[-15,28,.6,'lavender'],[-27,26,.7,'gold']])tree(groundGroup,x,z,size,kind)
 for(const [x,z,colour]of[[-8,12,C.pink],[3,16,C.lilac],[-20,4,C.gold]]){const butterfly=new T.Group();butterfly.position.set(x,height(x,z)+2.2,z);world.add(butterfly);s(butterfly,0,0,0,.09,C.wood,.6,1.7,.6);for(const side of [-1,1]){s(butterfly,side*.17,.1,0,.19,colour,1,.95,.25);s(butterfly,side*.14,-.14,0,.14,colour,1,1,.25)}animated.push({object:butterfly,type:'butterfly',base:butterfly.position.y,phase:rand()*6})}
 // Layered background foliage, hills, clouds and many quiet pockets to explore.
 for(const [x,z,size,kind]of[[-28,-7,1.1,'oak'],[-25,-17,1.35,'oak'],[-17,-22,1.15,'oak'],[-9,-21,1,'gold'],[-25,-3,.85,'gold'],[-29,7,.85,'oak'],[-24,20,.9,'gold'],[-15,22,.85,'oak'],[-7,21,.8,'lavender'],[7,24,.65,'gold'],[27,13,1,'gold'],[28,-13,1.15,'lavender'],[20,-19,1.05,'lavender'],[-1,-7,.8,'oak'],[10,6,.65,'gold'],[12,-5,.65,'oak']])tree(groundGroup,x,z,size,kind)
 for(let i=0;i<10;i++){const x=-28+i*6.2,z=-23.7+Math.cos(i)*1.2;s(groundGroup,x,.3,z,3.7,['#c4bfd0','#c1c7ac','#b7bdc4'][i%3],1.1,.8,.7)}
 for(let i=0;i<190;i++){const a=rand()*Math.PI*2,r=.7+rand()*.27,x=Math.cos(a)*31*r,z=Math.sin(a)*25*r;if(z<-15||x<-24||x>28||z>21)flower(groundGroup,x,height(x,z)+.07,z,[C.pink,C.gold,'#fff2dd',C.lilac][i%4],.6+rand()*.65)}
 for(const [x,z,rx,rz]of[[-9,12,4,3],[6,-7,3,2],[-24,-1,2.6,2],[11,20,2.5,1.2]])for(let i=0;i<22;i++){const a=rand()*Math.PI*2,r=Math.sqrt(rand()),px=x+Math.cos(a)*rx*r,pz=z+Math.sin(a)*rz*r;flower(groundGroup,px,height(px,pz)+.09,pz,[C.pink,'#fff2dd',C.gold,C.lilac][i%4],.7+rand()*.55)}
 for(let i=0;i<42;i++){const a=rand()*Math.PI*2,r=.86+rand()*.12,x=Math.cos(a)*32*r,z=Math.sin(a)*26*r;s(groundGroup,x,height(x,z)+.14,z,.3+rand()*.35,['#b4b9a4','#c8b6c3','#d9c7ab'][i%3],1.5,.65,1)}
 function cloud(x,y,z,size){const p=new T.Group();p.position.set(x,y,z);world.add(p);for(const [dx,dy,r]of[[-1,0,1.1],[0,.4,1.5],[1.4,0,1],[-2,0,.7]])s(p,dx*size,dy*size,0,r*size,'#f6e4d8',1,.65,.65)}
 cloud(-23,16,-16,1.3);cloud(11,16,-19,1.2);cloud(27,13,5,.85)
 fence(groundGroup,-25,-2,7,.2)
 // Three discoveries are shared with the village theme.
 for(const [id,x,y,z]of[['tree',-22,11,-5],['cloud',10,14,-15],['garden',9,2.8,16]]){
  const p=new T.Group();p.position.set(x,y,z);p.userData.starId=id;world.add(p);mesh(geo(new T.ExtrudeGeometry(starShape,{depth:.25,bevelEnabled:true,bevelSegments:2,bevelSize:.07,bevelThickness:.07})),mat('#e8c16c'),p,0,0,0,.42,.42,.42);stars[id]=p;animated.push({object:p,type:'bob',base:y})
 }
 // Only a handful of GPU batches are needed for hundreds of flowers and leaves.
 batches.forEach(({parent,geometry,material,matrices})=>{const o=new T.InstancedMesh(geometry,material,matrices.length);matrices.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=true;o.receiveShadow=true;o.computeBoundingSphere();parent.add(o)})
 return{baseTarget:new T.Vector3(0,2,1),baseDistance:96,angle:.28,pitch:.67,fitAspect:1.65,focusDistance:{hanzi:35,frog:29,space:34,math:29,supermarket:25,bakery:24,post:24,garden:29,moles:20,robot:24,firefly:28,mushroom:25,observatory:29,dinosaur:27,waterfall:30,windmill:28},height}
}

export function createForestControls(camera,canvas){
 const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.09;controls.minDistance=16;controls.maxDistance=320;controls.minPolarAngle=.28;controls.maxPolarAngle=1.28;controls.rotateSpeed=.6;controls.panSpeed=.75;controls.zoomSpeed=.8;controls.screenSpacePanning=false
 return controls
}
