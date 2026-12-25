import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Original packaging artwork and shaped groceries, shared by shelves, cart and scanner.
export function createProductModel(p,h){
 const {geometry,material,mesh,ball,cylinder,box,textures,materials}=h,g=new T.Group()
 const body=material(p.color),white=material('#fffaf0'),green=material('#628452'),brown=material('#815030')
 const round=(w,ht,d,m,x=0,y=ht/2,z=0,r=.035)=>mesh(geometry(new RoundedBoxGeometry(w,ht,d,2,r)),m,g,x,y,z)
 const tex=(draw,w=384,ht=512)=>{const c=document.createElement('canvas');c.width=w;c.height=ht;draw(c.getContext('2d'),w,ht);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.add(t);return t}
 const label=tex((c,w,ht)=>{
  c.fillStyle=p.color;c.fillRect(0,0,w,ht);c.fillStyle='#fff8e9';c.fillRect(14,14,w-28,ht-28)
  c.fillStyle=p.color;c.fillRect(14,14,w-28,67);c.fillStyle='#fff';c.textAlign='center';c.font='600 24px Arial';c.fillText('LITTLE BEAR MARKET',w/2,55)
  c.fillStyle='#574b3d';c.font='700 42px "PingFang SC",sans-serif';c.fillText(p.zh,w/2,145,w-35)
  c.font='22px Arial';c.fillText(p.en.toUpperCase(),w/2,181,w-40)
  // Food illustration printed on the pack, plus batch information and a barcode.
  c.fillStyle=p.color;c.beginPath();c.ellipse(w/2,ht*.57,111,91,0,0,Math.PI*2);c.fill()
  c.font='106px "Apple Color Emoji",sans-serif';c.fillText(p.icon,w/2,ht*.65)
  c.fillStyle='#827566';c.font='20px Arial';c.fillText(p.id==='milk'?'FRESH MILK · 1 L':p.id==='rice'?'PREMIUM RICE · 1 kg':'FRESH & LOVELY · 250 g',w/2,ht-104,w-32)
  c.fillStyle='#35312d';for(let i=0;i<58;i++){const x=90+i*3.4;c.fillRect(x,ht-76,1+(i*7%3),i%5===0?40:32)}c.font='13px monospace';c.fillText('6 012345 678901',w/2,ht-23)
 })
 const lm=new T.MeshStandardMaterial({map:label,roughness:.6});materials.add(lm)
 const print=(w,ht,z,y=ht/2,x=0)=>{for(const side of [-1,1]){const o=mesh(geometry(new T.PlaneGeometry(w,ht)),lm,g,x,y,z*side);if(side<0)o.rotation.y=Math.PI;o.castShadow=false}}
 if(['apple','orange'].includes(p.id)){
  const skin=tex((c,w,ht)=>{c.fillStyle=p.id==='apple'?'#cb473a':'#eb952c';c.fillRect(0,0,w,ht);let seed=39;for(let i=0;i<2400;i++){seed=(seed*16807)%2147483647;const x=seed%w;seed=(seed*16807)%2147483647;const y=seed%ht;c.fillStyle=i%3?'#ffffff24':'#572f1820';c.fillRect(x,y,1.7,1.7)}},256,128)
  const m=material('#ffffff',{map:skin,roughness:p.id==='apple'?.32:.85});ball(.29,m,g,0,.3,0,1,p.id==='apple'?.94:1,1);cylinder(.024,.033,.13,brown,g,0,.61,0);ball(.105,green,g,.1,.62,0,1,.18,.55).rotation.z=-.35
 }else if(p.id==='banana'){
  const yellow=material('#edcb51',{roughness:.5});for(let i=0;i<3;i++){const b=mesh(geometry(new T.TorusGeometry(.25,.069,9,24,Math.PI*.95)),yellow,g,(i-1)*.1,.3,0);b.rotation.set(.2,(i-1)*.12,-.8);ball(.031,brown,g,(i-1)*.1+.17,.12,.02)}
 }else if(p.id==='carrot'){
  const c=mesh(geometry(new T.ConeGeometry(.13,.64,18)),material('#e38c35'),g,0,.34,0);c.rotation.z=Math.PI;for(let i=0;i<5;i++)ball(.1,green,g,(i-2)*.034,.73,0,.25,1.7,.25).rotation.z=(i-2)*.3
 }else if(p.id==='milk'||p.id==='juice'){
  round(.52,.7,.4,white,0,.35,0);const roof=mesh(geometry(new T.CylinderGeometry(.33,.33,.52,3)),body,g,0,.76,0);roof.rotation.set(0,0,Math.PI/2);roof.scale.set(.5,1,.65);box(.52,.04,.05,white,g,0,.91,0);print(.49,.64,.205,.36);cylinder(.055,.055,.045,white,g,.15,.82,.06)
 }else if(p.id==='water'){
  const water=material('#c3dfe6',{metalness:.05,roughness:.17,transparent:true,opacity:.87});cylinder(.18,.18,.51,water,g,0,.29,0);ball(.18,water,g,0,.55,0,1,.65,1);cylinder(.065,.085,.14,water,g,0,.69,0);cylinder(.09,.09,.09,material('#648fa4'),g,0,.79,0);cylinder(.185,.185,.23,lm,g,0,.32,0);for(const y of [.1,.15,.49])cylinder(.184,.184,.015,white,g,0,y,0)
 }else if(p.id==='yogurt'){
  cylinder(.235,.16,.4,white,g,0,.23,0);cylinder(.24,.24,.025,body,g,0,.445,0);print(.29,.24,.207,.25);ball(.065,body,g,.19,.465,0,1,.15,.7)
 }else if(p.id==='cheese'){
  const shape=new T.Shape();shape.moveTo(-.28,-.2);shape.lineTo(.28,-.2);shape.lineTo(.02,.27);shape.closePath();const wedge=mesh(geometry(new T.ExtrudeGeometry(shape,{depth:.28,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2})),material('#edc65b'),g,0,.03,.12);wedge.rotation.x=-Math.PI/2;for(const [x,z] of [[-.13,.09],[.09,.05],[0,-.07]])ball(.05,material('#cc9f37'),g,x,.323,z,1,.15,1)
 }else if(p.id==='bread'){
  const crust=material('#b97d3e');round(.54,.32,.38,crust,0,.2,0,.08);ball(.28,material('#d7a45f'),g,0,.39,0,1,.68,.73);for(const x of [-.14,0,.14])box(.013,.02,.28,brown,g,x,.565,0);print(.29,.17,.199,.21)
 }else if(p.id==='croissant'){
  const pastry=material('#cf913f');mesh(geometry(new T.TorusGeometry(.24,.105,12,24,Math.PI*1.35)),pastry,g,0,.16,0).rotation.set(Math.PI/2,0,-.5);for(let i=0;i<5;i++){const a=i*.6-.4;const ridge=mesh(geometry(new T.TorusGeometry(.105,.012,6,12)),brown,g,Math.cos(a)*.24,.16,Math.sin(a)*.24);ridge.rotation.y=-a}
 }else if(p.id==='cake'){
  cylinder(.21,.16,.25,material('#c29a70'),g,0,.13,0);for(let i=0;i<14;i++){const a=i*Math.PI/7;box(.012,.2,.018,white,g,Math.cos(a)*.19,.15,Math.sin(a)*.19)}ball(.235,white,g,0,.32,0,1,.6,1);for(let i=0;i<3;i++)ball(.12,white,g,Math.cos(i*2.1)*.08,.42,Math.sin(i*2.1)*.08);ball(.075,material('#cc514b'),g,0,.54,0)
 }else if(p.id==='eggs'){
  round(.68,.11,.43,material('#b5a286'),0,.065,0,.04);for(let x=-1;x<=1;x++)for(const z of [-1,1])ball(.108,material('#f6e4cc'),g,x*.2,.18,z*.11,.85,1.25,.85)
 }else if(p.id==='rice'||p.id==='noodles'){
  round(.54,.7,.28,body,0,.36,0,.06);print(.49,.64,.146,.36);box(.51,.025,.3,white,g,0,.72,0)
 }else if(p.id==='chocolate'){
  round(.44,.66,.09,material('#643a28'),0,.34,0,.015);for(let x=0;x<2;x++)for(let y=0;y<3;y++)round(.19,.13,.025,material('#7e4d34'),(x-.5)*.205,.5+y*.045,.057,.01);print(.44,.42,.064,.23)
 }else if(p.id==='soap'){
  round(.48,.25,.3,material('#bdc4dc',{roughness:.36}),0,.14,0,.065);print(.36,.17,.155,.15)
 }else if(p.id==='tissue'){
  round(.62,.3,.39,body,0,.16,0);print(.57,.25,.203,.16);box(.28,.015,.06,brown,g,0,.315,0);const tissue=mesh(geometry(new T.PlaneGeometry(.25,.24,2,2)),material('#fffaf5',{side:T.DoubleSide}),g,0,.42,0);tissue.rotation.y=.4;tissue.rotation.z=.25
 }else if(p.id==='toothbrush'){
  round(.13,.82,.035,white,0,.42,0,.025);round(.055,.52,.055,material('#78aaa1'),0,.28,.04,.02);round(.1,.2,.055,body,0,.65,.04);for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(.018,.025,.04,white,g,(j-1)*.025,.59+i*.035,.082)
 }else if(p.id==='ball'){
  ball(.31,material('#ede0c9'),g,0,.32,0);for(let i=0;i<3;i++){const ring=mesh(geometry(new T.TorusGeometry(.311,.012,6,36)),material('#ac6677'),g,0,.32,0);ring.rotation.set(i*Math.PI/3,i*.7,0)}
 }else if(p.id==='blocks'){
  const colors=['#d2a35d','#779bb3','#c87e7f','#99ac76'];for(let i=0;i<4;i++)round(.24,.24,.24,material(colors[i]),(i%2-.5)*.25,.13+Math.floor(i/2)*.25,0,.025)
 }else if(p.id==='teddy'){
  const fur=material('#b88a5e');ball(.25,fur,g,0,.34,0,.9,1.25,.7);ball(.24,fur,g,0,.69,0,1,.9,.8);for(const s of [-1,1]){ball(.09,fur,g,s*.18,.86,0);ball(.08,fur,g,s*.27,.37,0,.7,1.5,.7);ball(.09,fur,g,s*.12,.1,.05);ball(.024,brown,g,s*.08,.71,.18)}ball(.09,white,g,0,.62,.18,1,.7,.5);ball(.025,brown,g,0,.64,.23)
 }else{round(.53,.75,.32,body);print(.49,.71,.166,.375)}
 g.updateMatrixWorld(true);return g
}
