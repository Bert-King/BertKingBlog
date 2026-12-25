import * as T from 'three'
import { createProductModel } from './supermarket-products'
import { createShopper, createCartDecoration } from './supermarket-characters'
import { SHOPPERS, CART_STYLES } from './supermarket-wardrobe'
import { STORE, DEPARTMENTS, PRODUCTS, SHELVES, CHECKOUTS, PRODUCT_SPOTS, getProduct } from './supermarket-data'
import { isWalkable, findStorePath } from './supermarket-navigation'

export function createSupermarket(host, callbacks={}) {
 const geometries=new Set(),materials=new Set(),textures=new Set(),signs=[]
 const geometry=g=>(geometries.add(g),g)
 const material=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.72,...extra});materials.add(m);return m}
 const mesh=(g,m,parent,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 const box=(w,h,d,m,parent,x=0,y=0,z=0)=>mesh(geometry(new T.BoxGeometry(w,h,d)),m,parent,x,y,z)
 const ball=(r,m,parent,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=mesh(geometry(new T.SphereGeometry(r,14,10)),m,parent,x,y,z);o.scale.set(sx,sy,sz);return o}
 const cylinder=(r1,r2,h,m,parent,x=0,y=0,z=0)=>mesh(geometry(new T.CylinderGeometry(r1,r2,h,12)),m,parent,x,y,z)
 function canvasTexture(text,bg='#fff5df',fg='#8c7759',small='') {
  const c=document.createElement('canvas');c.width=512;c.height=192
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,192);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+(text.length<=3&&!small?160:52)+'px "PingFang SC", "Microsoft Yahei", Arial';ctx.fillText(text,256,small?75:99,480)
  if(small){ctx.font='24px Arial';ctx.globalAlpha=.8;ctx.fillText(small,256,142,470)}
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;textures.add(texture);return texture
 }
 function sign(text,bg,width,parent,x,y,z,rotation=0,small=''){
  const m=new T.MeshBasicMaterial({map:canvasTexture(text,bg,'#74644c',small),side:T.DoubleSide});materials.add(m)
  const s=mesh(geometry(new T.PlaneGeometry(width,width*192/512)),m,parent,x,y,z);s.rotation.y=rotation;s.castShadow=false;signs.push(s);return s
 }
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;host.appendChild(renderer.domElement)
 const scene=new T.Scene();scene.background=new T.Color('#efe8d9');scene.fog=new T.Fog('#f4efea',62,125)
 const camera=new T.PerspectiveCamera(57,1,.1,130)
 scene.add(new T.HemisphereLight('#ffffff','#c4cad0',1.6))
 const sun=new T.DirectionalLight('#fff8ee',1.9);sun.position.set(-18,38,24);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-42,right:42,top:48,bottom:-48,near:1,far:110});sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun)
 const fillLight=new T.DirectionalLight('#ffffff',.85);fillLight.position.set(12,16,-30);scene.add(fillLight)
 const cream=material('#f3ecda'),floorMat=material('#f0e8de'),wood=material('#d1b998'),shelfMat=material('#e0d4bc'),frameMat=material('#bbc4b9',{metalness:.18,roughness:.55}),darkMat=material('#766f63'),glass=material('#c7dad6',{metalness:.08,roughness:.3,transparent:true,opacity:.25})
 box(59,.16,79,floorMat,scene,0,-.12,-.5)
 const grid=new T.GridHelper(80,64,'#d4c9b7','#dcd2c1');grid.position.y=-.028;scene.add(grid);geometries.add(grid.geometry);materials.add(grid.material)
 box(59,5.8,.35,cream,scene,0,2.8,-39);box(.35,5.8,79,cream,scene,-29.5,2.8,-.5);box(.35,5.8,79,cream,scene,29.5,2.8,-.5)
 const wallSage=material('#c7d4e4');box(59,1.3,.4,wallSage,scene,0,.6,-38.8)
 for(const x of [-29.25,29.25])box(.4,1.3,79,wallSage,scene,x,.6,-.5)
 // An open, high ceiling keeps the chase camera inside a bright, spacious shop.
 for(let z=-34;z<=34;z+=17){box(59,.25,.5,wood,scene,0,12.2,z);for(const x of [-22,-11,0,11,22]){const light=material('#fff3d5',{emissive:'#fff2d9',emissiveIntensity:.5});box(4.8,.1,1.4,light,scene,x,11.9,z)}}
 for(const x of [-29,29])for(let z=-27;z<=24;z+=17){box(.4,6,.4,wood,scene,x,2.9,z);box(.15,2.7,10,glass,scene,x,3.7,z+3)}
 box(20,.1,4,material('#e5c8df'),scene,0,.01,34);sign('欢迎来到小熊超市','#f8ead2',6,scene,-24,4.6,36,0,'WELCOME · TAKE YOUR LITTLE TROLLEY')
 function floorMark(text,x,z,width=5,color='#a87949',angle=0,small=''){
  const m=new T.MeshBasicMaterial({map:canvasTexture(text,'#f6edda',color,small),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});materials.add(m)
  const o=mesh(geometry(new T.PlaneGeometry(width,width*.375)),m,scene,x,.018,z);o.rotation.set(-Math.PI/2,0,angle);o.castShadow=false;o.receiveShadow=false;o.userData.floorMark=true;return o
 }
 function floorArrow(x,z,angle,color){
  const shape=new T.Shape();shape.moveTo(-.22,-.8);shape.lineTo(.22,-.8);shape.lineTo(.22,.2);shape.lineTo(.6,.2);shape.lineTo(0,1);shape.lineTo(-.6,.2);shape.lineTo(-.22,.2);shape.closePath()
  const o=mesh(geometry(new T.ShapeGeometry(shape)),new T.MeshBasicMaterial({color,depthWrite:false}),scene,x,.023,z);materials.add(o.material);o.rotation.set(-Math.PI/2,0,angle);o.castShadow=false
 }
 floorMark('← 安全出口',-5,25.5,4.5,'#527960',0,'EXIT · VIA THE OUTER AISLE');floorMark('安全出口 →',7,25.5,4.5,'#527960',0,'EXIT · VIA THE OUTER AISLE')
 floorMark('欢迎光临 · 从这里开始',0,30,8,'#8c724b',0,'WELCOME · EXPLORE THE AISLES')
 for(const z of [22,0,-23]){floorMark('↓ 收银台 · CHECKOUT',0,z,6,'#aa783e',0,'FOLLOW THE GOLD ARROWS');floorArrow(0,z+2.1,Math.PI,'#be985f')}
 for(const c of CHECKOUTS){floorMark('收银 '+(c.id+1)+' · 排队等候',c.approach.x,c.z-5.5,4.5,'#a47947',0,'CHECKOUT · WAIT HERE');for(let i=0;i<3;i++)box(1.5,.016,.09,material('#c4a979'),scene,c.approach.x,.022,c.z-3.8-i*1.6)}
 // Exit markings follow the clear outer aisles to two visible rear doors.
 for(const x of [-26.8,26.8]){
  for(const z of [23,3,-18]){floorMark('↑ 安全出口',x,z,4,'#527960',Math.PI/2,'EXIT · KEEP CLEAR');floorArrow(x,z-2.2,0,'#70977a')}
  box(2.6,3.5,.14,material('#9ebba7'),scene,x,1.75,-38.65);box(.06,1,.05,material('#f6f4dd'),scene,x+.7,1.3,-38.52)
  sign('安全出口  EXIT ↑','#d5e6d7',3.6,scene,x,4.2,-38.4)
  floorMark('↑ 安全出口 · EXIT',x,-35.8,4,'#527960',0,'KEEP THE AISLE CLEAR')
 }
 ;[[-16,'果蔬乐园'],[2,'牛奶小冰屋'],[18,'香香面包房']].forEach(([x,title])=>floorMark('↑ '+title,x,-28.5,4.5,'#927752'))
 ;[[-13,'生活用品'],[0,'继续逛逛'],[13,'零食 · 玩具']].forEach(([x,title])=>floorMark('↑ '+title,x,21.5,5,'#927752'))
 const prototypes={},labelMaterials={},placements={},locations={}
 function prototype(p){
  if(!prototypes[p.id])prototypes[p.id]=createProductModel(p,{geometry,material,mesh,ball,cylinder,box,textures,materials})
  return prototypes[p.id]
 }
 function placeProduct(id,x,y,z,rotation=0,scale=1,nav=null){
  if(!placements[id])placements[id]=[];const dummy=new T.Object3D();dummy.position.set(x,y,z);dummy.rotation.y=rotation;dummy.scale.setScalar(scale);dummy.updateMatrix();placements[id].push(dummy.matrix.clone())
  if(nav){if(!locations[id])locations[id]=[];if(!locations[id].some(p=>Math.hypot(p.x-x,p.z-z)<.1))locations[id].push({x,z,nav})}
 }
 const clickable=[],cartTargets=[]
 SHELVES.forEach(s=>{
  const department=DEPARTMENTS.find(d=>d.id===s.department),color=material(department.color)
  box(2.85,.25,20,color,scene,s.x,.15,s.z);box(.12,4.05,20,material(department.color),scene,s.x,2.05,s.z)
  for(const z of [s.z-10,s.z+10])box(2.85,4.15,.18,color,scene,s.x,2.1,z)
  for(const y of [.55,1.7,2.85]){box(2.8,.11,20,cream,scene,s.x,y,s.z);for(const side of [-1,1])box(.06,.09,20,color,scene,s.x+side*1.4,y-.05,s.z)}
  for(const side of [-1,1])s.ids.forEach((id,i)=>{
   const z=s.z-7.5+i*15/Math.max(s.ids.length-1,1),nav={x:s.x+side*3.5,z}
   for(const y of [.61,1.76,2.91])for(let copy=-1;copy<=1;copy++)placeProduct(id,s.x+side*.9,y,z+copy*1.05,side*Math.PI/2,1.2,copy===0&&y===.61?nav:null)
   const label=sign(getProduct(id).zh+'  '+getProduct(id).price+' 枚','#fff2d9',2.4,scene,s.x+side*1.455,.32,z,side*Math.PI/2);label.userData.productId=id;clickable.push(label)
  })
  box(2.9,.2,20,color,scene,s.x,4.17,s.z);sign(department.icon,department.color,2.3,scene,s.x,2.5,s.z+10.11);sign(department.zh,'#fff8ef',4.6,scene,s.x,5.1,s.z+9.95,0,department.en.toUpperCase())
 })
 ;['apple','banana','orange','carrot'].forEach((id,i)=>{const x=-23+i*5,z=-32.5;box(4,1.05,3,wood,scene,x,.5,z);box(3.8,.15,2.8,material('#b8c49d'),scene,x,1.1,z);for(const row of [-.5,.5])for(let col=-1;col<=1;col++)placeProduct(id,x+col*.95,1.2,z+row,0,1.45,{x,z:-28.6});sign(getProduct(id).zh+' '+getProduct(id).price+' 枚','#f9efdc',2.4,scene,x,.6,z+1.53)})
 sign('果蔬乐园','#e7ecd7',10,scene,-16,4.4,-35.5,0,'FRUIT & VEG')
 ;['milk','yogurt','cheese'].forEach((id,i)=>{const x=-3+i*5,z=-35.8;box(.17,4.2,2.4,frameMat,scene,x-2.32,2.1,z);box(.17,4.2,2.4,frameMat,scene,x+2.32,2.1,z);box(4.8,.16,2.4,frameMat,scene,x,4.2,z);box(4.8,.16,2.4,frameMat,scene,x,.08,z);box(4.5,3.9,.12,material('#e8f0e8'),scene,x,2.1,z-1.05);for(const y of [.35,1.6,2.85]){box(4.4,.08,2,cream,scene,x,y,z);for(let c=-2;c<=2;c++)placeProduct(id,x+c*.72,y+.07,z+.5,0,1.2,{x,z:-32.1})}sign(getProduct(id).zh+' '+getProduct(id).price+' 枚','#f2f5eb',3,scene,x,4.16,z+1.23)})
 sign('牛奶小冰屋','#e3ece7',9,scene,2,4.6,-37.7,0,'DAIRY · KEEP COOL')
 box(15,1.1,3,wood,scene,18,.55,-32.5);box(15,.16,3.1,cream,scene,18,1.16,-32.5)
 ;['bread','croissant','cake'].forEach((id,i)=>{const x=13+i*5;for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++)placeProduct(id,x+c*.95,1.26,-32.5+r*.85,0,1.35,{x,z:-28.6});sign(getProduct(id).zh+' '+getProduct(id).price+' 枚','#fff0d8',2.5,scene,x,.7,-30.96)})
 sign('香香面包房','#f2e0bf',10,scene,18,4.4,-35.5,0,'BAKED WITH A LITTLE KINDNESS')
 // Product copies are instanced: hundreds of real 3D groceries without hundreds of draw calls.
 const matrix=new T.Matrix4()
 Object.entries(placements).forEach(([id,list])=>{const proto=prototype(getProduct(id));proto.traverse(child=>{if(!child.isMesh)return;const instances=new T.InstancedMesh(child.geometry,child.material,list.length);list.forEach((placement,i)=>{matrix.multiplyMatrices(placement,child.matrixWorld);instances.setMatrixAt(i,matrix)});instances.userData.productId=id;instances.userData.shelfProduct=true;instances.receiveShadow=true;scene.add(instances);clickable.push(instances)})})
 const bearMat=material('#c6aa86'),muzzleMat=material('#f0dfbe'),eyeMat=material('#655449')
 function makeBear(parent,scale=1){const bear=new T.Group();parent.add(bear);bear.scale.setScalar(scale);ball(.42,bearMat,bear,0,.64,0,1,1.25,.8);const head=new T.Group();bear.add(head);head.position.y=1.22;ball(.4,bearMat,head,0,0,0,1,.93,.9);for(const side of [-1,1]){ball(.15,bearMat,head,side*.29,.28,0);ball(.04,eyeMat,head,side*.14,.04,-.33);ball(.15,bearMat,bear,side*.24,.15,-.03,1,1,.9)}ball(.17,muzzleMat,head,0,-.13,-.31,1,.8,.55);ball(.055,eyeMat,head,0,-.09,-.45);const legs=[-1,1].map(side=>ball(.16,bearMat,bear,side*.23,.24,0,.8,1.4,.8));return{group:bear,head,legs}}
 const registers=[]
 CHECKOUTS.forEach((c,i)=>{
  const register=new T.Group();register.position.set(c.x,0,c.z);scene.add(register)
  box(3,1.05,7.6,wood,register,0,.5,0);box(3.08,.12,7.6,cream,register,0,1.07,0)
  box(1.8,.06,5.7,material('#9eaaa0'),register,0,1.17,.1)
  const scanner=box(1.3,.045,.6,material('#adc8af',{emissive:'#8fb397',emissiveIntensity:.05}),register,0,1.22,-1.6)
  box(.12,.65,.12,darkMat,register,-.9,1.48,-2.8);box(1.1,.65,.12,darkMat,register,-.9,1.92,-2.8);sign('收银台 '+(i+1),'#e9efd9',1,register,-.9,1.93,-2.72)
  const clerk=makeBear(register,1.1);clerk.group.position.set(-2.1,0,-1.8);clerk.group.rotation.y=-Math.PI/2
  sign('收银台 '+(i+1),'#f7e3b8',4.4,register,0,4,0,0,'CHECKOUT · SHOPPING COINS')
  register.traverse(o=>{if(o.isMesh){o.userData.checkoutId=i;clickable.push(o)}});registers.push({group:register,scanner})
 })
 const trolley=new T.Group();trolley.scale.setScalar(1.18);scene.add(trolley)
 const metal=material('#e0b365',{metalness:.4,roughness:.35}),handleMat=material('#c799ce'),wheelMat=material('#7e827b')
 box(1.55,.12,2,metal,trolley,0,.36,0)
 const basket=new T.Group();trolley.add(basket);basket.position.y=.77
 box(1.5,.07,1.9,metal,basket,0,-.15,0)
 for(const y of [0,.28,.56]){box(1.6,.035,.035,metal,basket,0,y,-.98);box(1.6,.035,.035,metal,basket,0,y,.98);box(.035,.035,1.98,metal,basket,-.8,y,0);box(.035,.035,1.98,metal,basket,.8,y,0)}
 for(let i=0;i<9;i++){box(.025,.62,.025,metal,basket,-.76+i*.19,.26,-.98);box(.025,.62,.025,metal,basket,-.76+i*.19,.26,.98)}
 for(let i=0;i<10;i++){box(.025,.62,.025,metal,basket,-.8,.26,-.9+i*.2);box(.025,.62,.025,metal,basket,.8,.26,-.9+i*.2)}
 for(const x of [-.73,.73])box(.045,.5,.045,metal,trolley,x,.85,1.11)
 const handle=box(1.7,.1,.1,handleMat,trolley,0,1.13,1.11)
 const wheels=[];for(const x of [-.62,.62])for(const z of [-.72,.72]){const wheel=cylinder(.17,.17,.12,wheelMat,trolley,x,.2,z);wheel.rotation.z=Math.PI/2;wheels.push(wheel)}
 const modelHelpers={geometry,material,mesh,ball,cylinder,box},shopperCache={},cartStyleCache={}
 let shopper,decoration,shopperId='',cartStyleId=''
 function setAppearance(characterId,styleId){
  if(SHOPPERS.some(c=>c.id===characterId)&&characterId!==shopperId){
   if(shopper)trolley.remove(shopper.group)
   shopper=shopperCache[characterId]||(shopperCache[characterId]=createShopper(characterId,modelHelpers));shopper.group.position.set(0,0,1.75);trolley.add(shopper.group);shopperId=characterId
  }
  if(CART_STYLES.some(c=>c.id===styleId)&&styleId!==cartStyleId){
   if(decoration)trolley.remove(decoration)
   decoration=cartStyleCache[styleId]||(cartStyleCache[styleId]=createCartDecoration(styleId,modelHelpers));trolley.add(decoration);cartStyleId=styleId
   const color=CART_STYLES.find(c=>c.id===styleId).color;metal.color.set(color);handleMat.color.set(color)
  }
  shadowDirty=true;setHover(null)
 }
 // A forgiving drop volume makes the entire open basket a valid drag destination.
 const cartZone=box(1.65,.9,2.05,material('#ffffff',{transparent:true,opacity:0,depthWrite:false}),trolley,0,1.03,0);cartZone.castShadow=false;cartZone.receiveShadow=false;cartZone.userData.cartDropZone=true
 basket.traverse(o=>{if(o.isMesh)o.userData.cartBasket=true});
 const groceries=new T.Group();groceries.position.y=.68;trolley.add(groceries)
 const guideMat=material('#dbc395',{emissive:'#b79e71',emissiveIntensity:.12,transparent:true,opacity:.65})
 const guide=new T.Group();scene.add(guide)
 const ring=mesh(geometry(new T.RingGeometry(.75,.87,40)),guideMat,scene);ring.rotation.x=-Math.PI/2;ring.position.y=.035;ring.visible=false;ring.castShadow=false
 let shadowDirty=true,state={x:STORE.spawn.x,z:STORE.spawn.z,heading:0},pressed=new Set(),route=[],routeGoal=null,arrivalHeading=null,selected='',checkoutMode=null,paused=false,disposed=false,frame,last=performance.now(),lastPublish=0,orbit=0,zoom=10,drag=null,time=0,scan=null,transfer=null,hover=null,lastPointer=null,lastHoverKey='',lastHoverAt=0,wardrobe=false
 const lookSign=new T.Vector3(),cameraAim=new T.Vector3(),desiredCamera=new T.Vector3(),look=new T.Vector3(),raycaster=new T.Raycaster(),pointer=new T.Vector2()
 trolley.position.set(state.x,0,state.z)
 const transferGroup=new T.Group();scene.add(transferGroup)
 function syncCart(items){
  while(groceries.children.length)groceries.remove(groceries.children[0]);cartTargets.length=0
  let n=0
  for(const item of items)for(let j=0;j<item.quantity&&n<30;j++,n++){
   const proto=prototype(getProduct(item.id)).clone(true);proto.scale.setScalar(.49);proto.position.set((n%3-1)*.44,.05+Math.floor(n/15)*.34,-.72+Math.floor(n%15/3)*.35);proto.rotation.y=(n%3-1)*.22
   proto.traverse(o=>{if(o.isMesh){o.userData={cartProductId:item.id};cartTargets.push(o)}});groceries.add(proto)
  }
  shadowDirty=true;setHover(null)
 }
 function animateTransfer(id,direction,source){
  if(transfer){transferGroup.remove(transfer.object);transfer=null}
  const p=getProduct(id);if(!p)return
  const object=prototype(p).clone(true);transferGroup.add(object);object.scale.setScalar(.8)
  const cartPoint=trolley.localToWorld(new T.Vector3(0,1.05,-.15))
  const nearest=(locations[id]||[]).slice().sort((a,b)=>Math.hypot(a.x-state.x,a.z-state.z)-Math.hypot(b.x-state.x,b.z-state.z))[0]
  const shelfPoint=source?new T.Vector3(source.x,source.y,source.z):nearest?new T.Vector3(nearest.x,1.45,nearest.z):cartPoint.clone().add(new T.Vector3(1,0,0))
  // Returning far from its shelf uses a short, gentle return animation.
  if(shelfPoint.distanceTo(cartPoint)>7)shelfPoint.copy(cartPoint).add(new T.Vector3(0,1.1,-2))
  transfer={object,from:direction==='take'?shelfPoint:cartPoint,to:direction==='take'?cartPoint:shelfPoint,elapsed:0};object.position.copy(transfer.from)
 }
 function pathTo(destination){const path=findStorePath(state,destination);if(!path.length)return false;route=path.slice(1);routeGoal=destination;arrivalHeading=null;pressed.clear();orbit=0;updateGuide();return true}
 function updateGuide(){while(guide.children.length){const old=guide.children[0];guide.remove(old);old.geometry.dispose();geometries.delete(old.geometry)}let prev={x:state.x,z:state.z};for(const point of route){const length=Math.hypot(point.x-prev.x,point.z-prev.z),steps=Math.max(1,Math.floor(length/1.4));for(let i=1;i<=steps;i++){const dot=mesh(geometry(new T.CircleGeometry(.115,8)),guideMat,guide,prev.x+(point.x-prev.x)*i/steps,.028,prev.z+(point.z-prev.z)*i/steps);dot.rotation.x=-Math.PI/2;dot.castShadow=false}prev=point}ring.visible=Boolean(routeGoal);if(routeGoal)ring.position.set(routeGoal.x,.035,routeGoal.z)}
 const distanceToProduct=id=>Math.min(...(locations[id]||[]).map(p=>Math.hypot(p.x-state.x,p.z-state.z)))
 function nearestCheckout(){return CHECKOUTS.slice().sort((a,b)=>Math.hypot(a.approach.x-state.x,a.approach.z-state.z)-Math.hypot(b.approach.x-state.x,b.approach.z-state.z))[0]}
 function publish(now){if(now-lastPublish<100)return;lastPublish=now;const near=PRODUCTS.map(p=>({id:p.id,distance:distanceToProduct(p.id)})).sort((a,b)=>a.distance-b.distance),checkout=nearestCheckout(),checkoutDistance=Math.hypot(checkout.approach.x-state.x,checkout.approach.z-state.z);let zone='入口广场';if(state.z<-27)zone=state.x<-6?'果蔬乐园':state.x>10?'香香面包房':'牛奶小冰屋';else if(state.z<20)zone=state.x>13?'玩具天地':state.x>1?'零食小街':'生活小帮手';else if(checkoutDistance<6)zone='收银区';callbacks.onState&&callbacks.onState({...state,nearIds:near.filter(p=>p.distance<=5.25).map(p=>p.id),nearestId:near[0]&&near[0].distance<=5.25?near[0].id:'',nearCheckout:checkoutDistance<=3.1,checkoutId:checkout.id,walking:route.length>0,zone,goal:routeGoal})}
 function movement(dt){let moving=false;if(paused||wardrobe)return false
  if(pressed.size){if(route.length){route=[];routeGoal=null;updateGuide()}const turn=(pressed.has('left')?1:0)-(pressed.has('right')?1:0);state.heading+=turn*dt*1.8;const speed=((pressed.has('forward')?1:0)-(pressed.has('back')?1:0))*4.8;const dx=-Math.sin(state.heading)*speed*dt,dz=-Math.cos(state.heading)*speed*dt;if(isWalkable(state.x+dx,state.z))state.x+=dx;if(isWalkable(state.x,state.z+dz))state.z+=dz;moving=Math.abs(speed)>0;orbit*=Math.exp(-dt*3)}
  else if(route.length){const next=route[0],dx=next.x-state.x,dz=next.z-state.z,distance=Math.hypot(dx,dz),step=Math.min(distance,5.3*dt);if(distance<.14){route.shift();if(!route.length){if(arrivalHeading!==null)state.heading=arrivalHeading;routeGoal=null;updateGuide();callbacks.onArrived&&callbacks.onArrived()}}else{const x=state.x+dx/distance*step,z=state.z+dz/distance*step;if(isWalkable(x,z)){state.x=x;state.z=z}else{route=[];routeGoal=null;updateGuide()}const angle=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(angle-state.heading),Math.cos(angle-state.heading));state.heading+=delta*Math.min(1,dt*7);moving=true}}
  return moving
 }
 function render(now){if(disposed)return;const dt=Math.min((now-last)/1000,.06);last=now;time+=dt;const moving=movement(dt)
  trolley.position.set(state.x,0,state.z);trolley.rotation.y=state.heading;wheels.forEach(w=>{if(moving)w.rotation.x+=dt*8});shopper.group.position.y=moving?Math.sin(time*11)*.035:Math.sin(time*2)*.01;shopper.legs.forEach((leg,i)=>{leg.rotation.x=moving?Math.sin(time*11+i*Math.PI)*.35:0})
  if(transfer){transfer.elapsed+=dt;const t=Math.min(transfer.elapsed/.6,1),ease=t*t*(3-2*t);transfer.object.position.lerpVectors(transfer.from,transfer.to,ease);transfer.object.position.y+=Math.sin(t*Math.PI)*.85;transfer.object.rotation.y=t*.5;if(t>=1){transferGroup.remove(transfer.object);transfer=null;shadowDirty=true}}
  if(scan){scan.elapsed+=dt;const t=Math.min(scan.elapsed/.75,1);scan.object.position.set(0,1.24,2.1-t*4);registers[scan.checkout].scanner.material.emissiveIntensity=Math.sin(t*Math.PI)*.45;if(t>=1){registers[scan.checkout].group.remove(scan.object);registers[scan.checkout].scanner.material.emissiveIntensity=.05;scan=null}}
  if(wardrobe){const angle=state.heading+Math.PI-.45;desiredCamera.set(state.x+Math.sin(angle)*6.7,4.2,state.z+Math.cos(angle)*6.7);look.copy(trolley.localToWorld(new T.Vector3(0,1.1,.6)));if(host.clientWidth>600){const right=new T.Vector3().subVectors(look,desiredCamera).cross(new T.Vector3(0,1,0)).normalize();look.addScaledVector(right,1.9)}else{look.y-=1.1}}else if(checkoutMode!==null){const c=CHECKOUTS[checkoutMode];desiredCamera.set(c.x+8,7.8,c.z+8);look.set(c.x,1,c.z)}else{const angle=state.heading+orbit;desiredCamera.set(state.x+Math.sin(angle)*zoom,6.4+(zoom-10)*.25,state.z+Math.cos(angle)*zoom);desiredCamera.x=T.MathUtils.clamp(desiredCamera.x,-28.6,28.6);desiredCamera.z=T.MathUtils.clamp(desiredCamera.z,-38.3,39);look.set(state.x-Math.sin(state.heading)*1.7,1.2,state.z-Math.cos(state.heading)*1.7)}
  camera.position.lerp(desiredCamera,1-Math.exp(-dt*5));cameraAim.lerp(look,1-Math.exp(-dt*6));camera.lookAt(cameraAim);camera.updateMatrixWorld();signs.forEach(s=>{s.getWorldPosition(lookSign);s.visible=lookSign.y<=3.5||camera.position.distanceTo(lookSign)>7});ring.rotation.z=time*.25
  renderer.shadowMap.needsUpdate=moving||Boolean(scan)||Boolean(transfer)||time<2||shadowDirty;shadowDirty=false;renderer.render(scene,camera);if(lastPointer&&!drag&&now-lastHoverAt>90){lastHoverAt=now;setHover(pick(lastPointer))}publish(now);frame=requestAnimationFrame(render)
 }
 camera.position.set(0,7,39);cameraAim.set(0,1,27)
 const resize=()=>{const rect=host.getBoundingClientRect();renderer.setSize(Math.max(1,rect.width),Math.max(1,rect.height));camera.aspect=rect.width/Math.max(1,rect.height);camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(host);resize()
 const canvas=renderer.domElement
 function pick(e){
  if(paused||wardrobe||route.length)return null
  const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera)
  const hits=raycaster.intersectObjects(scene.children,true)
  for(const hit of hits){
   const o=hit.object;if(!o.visible||o.userData.floorMark||o.parent===guide||o===ring||o.parent===transferGroup)continue
   // Invisible labels are excluded by Three's raycaster only at material level.
   let hidden=false;for(let parent=o;parent;parent=parent.parent){if(!parent.visible){hidden=true;break}}if(hidden)continue
   const d=o.userData
   if(d.cartDropZone){const item=hits.find(h=>h.object.userData.cartProductId&&h.distance<hit.distance+2.7);return item?{kind:'return',id:item.object.userData.cartProductId,point:item.point.clone()}:{kind:'cart'}}
   if(d.cartProductId)return{kind:'return',id:d.cartProductId,point:hit.point.clone()}
   if(d.cartBasket){
    const item=hits.find(h=>h.object.userData.cartProductId&&h.distance<hit.distance+.65)
    return item?{kind:'return',id:item.object.userData.cartProductId,point:item.point.clone()}:{kind:'cart'}
   }
   if(d.productId){const near=Math.hypot(hit.point.x-state.x,hit.point.z-state.z)<=5.5&&distanceToProduct(d.productId)<=5.25;return{kind:near?'take':'far',id:d.productId,point:hit.point.clone()}}
   if(Number.isInteger(d.checkoutId))return{kind:'checkout',id:d.checkoutId}
   // Opaque shelving, walls and other fixtures block interaction through them.
   if(o.isMesh&&!o.material.transparent)return null
  }
  return null
 }
 const handCursor='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="44" viewBox="0 0 40 44"><path d="M13 25V9c0-5 6-5 6 0v11-3c0-5 6-5 6 0v3c0-4 6-4 6 0v3c0-4 6-3 6 1v7c0 7-5 10-11 10h-3c-6 0-8-4-11-8l-6-7c-3-5 2-8 5-4l2 3Z" fill="#fffaf0" stroke="#8a6a48" stroke-width="2"/></svg>')+'") 14 9, pointer'
 function setHover(value){
  hover=value;const active=value&&['take','return','cart','checkout'].includes(value.kind);canvas.style.cursor=active?handCursor:value&&value.kind==='far'?'help':'grab'
  const rect=canvas.getBoundingClientRect(),key=value?value.kind+':'+(value.id||''):''
  if(key!==lastHoverKey||value){lastHoverKey=key;callbacks.onHover&&callbacks.onHover(value?{kind:value.kind,id:value.id,x:Math.min(rect.width-16,Math.max(16,lastPointer?lastPointer.clientX-rect.left:0)),y:lastPointer?lastPointer.clientY-rect.top:0}:null)}
 }
 const down=e=>{
  if(e.button!==0||paused||wardrobe)return
  lastPointer={clientX:e.clientX,clientY:e.clientY};const target=pick(e)
  if(target&&['take','return'].includes(target.kind)){pressed.clear();route=[];routeGoal=null;updateGuide()}
  drag={x:e.clientX,y:e.clientY,lastX:e.clientX,moved:0,target};canvas.setPointerCapture(e.pointerId);setHover(target)
 }
 const move=e=>{
  lastPointer={clientX:e.clientX,clientY:e.clientY}
  if(!drag){setHover(pick(e));return}
  drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))
  if(drag.target&&['take','return'].includes(drag.target.kind)){
   canvas.style.cursor='grabbing';callbacks.onHover&&callbacks.onHover({kind:'drag-'+drag.target.kind,id:drag.target.id,x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top})
  }else if(drag.moved>6)orbit+=(e.clientX-drag.lastX)*.006
  drag.lastX=e.clientX
 }
 const up=e=>{
  if(!drag)return;const action=drag;drag=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(paused){setHover(null);return}
  const target=action.target,tap=action.moved<7
  if(target&&target.kind==='take'){
   const dest=pick(e);if(tap||dest&&['cart','return'].includes(dest.kind))callbacks.onProduct&&callbacks.onProduct(target.id,true,target.point)
  }else if(target&&target.kind==='return'){
   const dest=pick(e);if(tap||!dest||!['cart','return'].includes(dest.kind))callbacks.onReturn&&callbacks.onReturn(target.id)
  }else if(tap&&target){
   if(target.kind==='far')callbacks.onProduct&&callbacks.onProduct(target.id,false)
   else if(target.kind==='cart')callbacks.onCart&&callbacks.onCart()
   else if(target.kind==='checkout'){const c=CHECKOUTS[target.id],near=Math.hypot(c.approach.x-state.x,c.approach.z-state.z)<=3.1;callbacks.onCheckout&&callbacks.onCheckout(target.id,near)}
  }
  setHover(pick(e))
 }
 const leave=()=>{if(!drag){lastPointer=null;setHover(null)}}
 const wheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom+e.deltaY*.008,6.5,13)}
 const cancel=()=>{drag=null;lastPointer=null;setHover(null)};const contextLost=e=>{e.preventDefault();paused=true;pressed.clear();callbacks.onUnavailable&&callbacks.onUnavailable()}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('pointerleave',leave);canvas.addEventListener('wheel',wheel,{passive:false});canvas.addEventListener('webglcontextlost',contextLost)
 setAppearance('bear','classic')
 frame=requestAnimationFrame(render)
 return {
  setAppearance,
  setWardrobe(value){wardrobe=value;pressed.clear();route=[];routeGoal=null;updateGuide();cancel()},
  setMove(action,value){if(value&&!paused)pressed.add(action);else pressed.delete(action)},
  stop(){pressed.clear();route=[];routeGoal=null;updateGuide()},
  setPaused(value){paused=value;if(value){pressed.clear();cancel()}},
  navigateProduct(id){if(paused||!locations[id])return false;selected=id;const candidates=locations[id].slice().sort((a,b)=>Math.hypot(a.nav.x-state.x,a.nav.z-state.z)-Math.hypot(b.nav.x-state.x,b.nav.z-state.z));const target=candidates[0],ok=pathTo(target.nav);if(ok)arrivalHeading=Math.atan2(target.nav.x-target.x,target.nav.z-target.z);return ok},
  navigateCheckout(){if(paused)return false;const target=nearestCheckout(),ok=pathTo(target.approach);if(ok)arrivalHeading=Math.PI/2;return ok},
  syncCart,animateTransfer,
  enterCheckout(id){checkoutMode=id;paused=true;pressed.clear();route=[];routeGoal=null;updateGuide()},
  exitCheckout(){checkoutMode=null;paused=false},
  scanProduct(id){if(checkoutMode===null||!getProduct(id))return;const register=registers[checkoutMode];if(scan)registers[scan.checkout].group.remove(scan.object);const object=prototype(getProduct(id)).clone(true);object.scale.setScalar(1.05);register.group.add(object);object.position.set(0,1.24,2.1);scan={object,checkout:checkoutMode,elapsed:0}},
  dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('pointerleave',leave);canvas.removeEventListener('wheel',wheel);canvas.removeEventListener('webglcontextlost',contextLost);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove()},
 }
}
