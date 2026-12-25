import * as T from 'three'

export function createShopper(id,h){
 const{material,ball,cylinder,box,mesh,geometry}=h,group=new T.Group(),head=new T.Group();group.add(head)
 const white=material('#fffaf3'),ink=material('#424354'),pink=material('#ed9caf'),gold=material('#efc04c'),red=material('#e65863')
 const robot=id==='doraemon'||id==='dorami',rabbit=id==='rabbit',panda=id==='panda',fox=id==='fox',dorami=id==='dorami'
 const body=material(robot?(dorami?'#f3cf48':'#249cd4'):panda?'#fff9ed':rabbit?'#fffaf3':fox?'#df9053':'#cfa16a')
 const limb=panda?ink:body
 ball(.42,body,group,0,.66,0,1,1.25,.85);head.position.y=1.33
 ball(.46,body,head,0,0,0,1,1,.92)
 if(robot){
  ball(.385,white,head,0,-.06,-.18,1,.91,.78)
  for(const side of [-1,1]){ball(.145,white,head,side*.125,.19,-.35,.85,1.2,.45);ball(.04,ink,head,side*.08,.18,-.423,.6,1,.5)}
  ball(.082,dorami?pink:red,head,0,.025,-.477);ball(.18,white,group,0,.64,-.33,1.55,1.25,.3)
  cylinder(.38,.38,.08,red,group,0,1.045,0);ball(.092,gold,group,0,1.015,-.39);box(.11,.013,.012,ink,group,0,1.02,-.477)
  const smile=mesh(geometry(new T.TorusGeometry(.205,.012,6,24,Math.PI)),ink,head,0,-.06,-.443);smile.rotation.z=Math.PI
  if(dorami){
   for(const side of [-1,1]){ball(.17,body,head,side*.32,.35,.01,.75,1.2,.7);ball(.15,red,head,side*.13,.5,-.12,1.1,.7,.5)}ball(.055,red,head,0,.5,-.22)
   for(const x of [-.09,0,.09])box(.033,.13,.008,pink,group,x,.61,-.393)
  }else{
   for(const side of [-1,1])for(let i=0;i<3;i++){const whisker=box(.22,.011,.011,ink,head,side*.28,-.015-i*.08,-.415);whisker.rotation.z=side*(i-1)*.2}
   const pocket=mesh(geometry(new T.TorusGeometry(.17,.012,6,18,Math.PI)),ink,group,0,.7,-.394);pocket.rotation.z=Math.PI
  }
  ball(.065,red,group,0,.53,.38)
 }else{
  for(const side of [-1,1]){
   if(rabbit){ball(.135,white,head,side*.23,.57,0,.85,2.55,.68).rotation.z=side*-.16;ball(.08,pink,head,side*.23,.59,-.12,.8,3,.2).rotation.z=side*-.16}
   else if(fox){const ear=mesh(geometry(new T.ConeGeometry(.2,.44,3)),body,head,side*.3,.37,0);ear.rotation.z=side*-.2;ball(.09,white,head,side*.31,.46,-.055,.7,1.6,.3)}
   else ball(.17,panda?ink:body,head,side*.33,.32,0)
   if(panda)ball(.12,ink,head,side*.16,.02,-.36,.8,1.25,.3)
   ball(.043,panda?white:ink,head,side*.155,.025,-.411);ball(.045,pink,head,side*.28,-.1,-.34,1.3,.6,.25)
  }
  ball(.19,white,head,0,-.18,-.32,1.35,.75,.5);ball(.055,rabbit?pink:ink,head,0,-.12,-.432,1,.7,.5)
  if(rabbit){box(.075,.09,.05,white,head,0,-.25,-.43);ball(.19,white,group,0,.6,.34)}
  if(fox){ball(.26,body,group,.24,.48,.34,.8,.8,1.8).rotation.z=-.5;ball(.13,white,group,.36,.64,.63,1,1,1.4)}
  ball(.25,white,group,0,.64,-.25,1,1.25,.4)
  if(!panda){const scarf=material(rabbit?'#a99bd6':fox?'#81b8c8':'#e9b746');cylinder(.31,.31,.1,scarf,group,0,1.035,0);box(.13,.27,.06,scarf,group,.18,.88,-.3)}
 }
 const legs=[-1,1].map(side=>ball(.18,robot?white:limb,group,side*.24,.16,-.05,1,1,1.45))
 for(const side of [-1,1]){ball(.13,limb,group,side*.33,.9,-.25,.9,1,1.6);ball(.13,robot?white:limb,group,side*.33,.91,-.43)}
 group.scale.setScalar(1.18);return{group,head,legs}
}

export function createCartDecoration(id,h){
 const{material,ball,box,mesh,geometry}=h,g=new T.Group()
 const colors={classic:'#e7b965',bunny:'#ec9fbe',cat:'#e8ad66',dino:'#83bf9b',sprout:'#92bb66',strawberry:'#e97c96',cloud:'#aaa4db'}
 const body=material(colors[id]||colors.classic),white=material('#fff8ef'),ink=material('#51546a'),pink=material('#f0a1b9')
 // Low side panels leave the basket open so every grocery remains easy to point at.
 for(const side of [-1,1]){box(.07,.42,1.92,body,g,side*.82,.85,0);for(let i=0;i<3;i++)ball(.09,white,g,side*.865,.89,-.52+i*.5,.12,1,1)}
 box(1.62,.32,.075,body,g,0,.85,-1.02)
 const face=(z=-1.09)=>{for(const side of [-1,1]){ball(.055,ink,g,side*.27,.94,z,1,1,.4);ball(.08,pink,g,side*.48,.84,z,1.1,.55,.2)}ball(.035,ink,g,0,.84,z-.015,1.3,.6,.5)}
 if(id==='bunny'){
  for(const side of [-1,1]){ball(.14,white,g,side*.58,1.41,-.87,.9,2.4,.65).rotation.z=-side*.2;ball(.085,pink,g,side*.58,1.43,-.966,.75,2.5,.12).rotation.z=-side*.2}face()
 }else if(id==='cat'){
  for(const side of [-1,1]){const ear=mesh(geometry(new T.ConeGeometry(.19,.36,3)),body,g,side*.58,1.27,-.86);ear.rotation.z=side*-.1;ball(.095,pink,g,side*.58,1.3,-.96,.8,1,.2)}face();for(const side of [-1,1])for(let i=0;i<2;i++)box(.2,.012,.015,ink,g,side*.51,.96-i*.07,-1.1)
 }else if(id==='dino'){
  for(const side of [-1,1])for(let i=0;i<4;i++)mesh(geometry(new T.ConeGeometry(.12,.29,3)),material('#e6c96b'),g,side*.83,1.23,-.68+i*.44);face();ball(.18,body,g,0,.6,1.1,1,.6,1.8)
 }else if(id==='sprout'){
  for(const side of [-1,1]){const leaf=ball(.2,material('#73a85c'),g,side*.17,1.25,-.98,1.25,.45,.7);leaf.rotation.z=-side*.55}box(.04,.25,.04,body,g,0,1.13,-.99);face();for(const side of [-1,1]){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(.075,pink,g,side*.875,.94+Math.sin(a)*.1,Math.cos(a)*.1, .25,1,1)}ball(.07,material('#edc664'),g,side*.9,.94,0,.3,1,1)}
 }else if(id==='strawberry'){
  for(let i=0;i<5;i++){const leaf=ball(.16,material('#72aa72'),g,(i-2)*.2,1.19,-.94,1.2,.25,.8);leaf.rotation.z=(i-2)*.22}face();for(const side of [-1,1])for(let i=0;i<5;i++)ball(.035,material('#ffe0a0'),g,side*.872,.8+(i%2)*.13,-.7+i*.34,.18,1.6,1)
 }else if(id==='cloud'){
  for(let i=0;i<5;i++)ball(.21,white,g,(i-2)*.28,1.06+(i%2)*.06,-1.03,1,1,.32);face(-1.12);for(const side of [-1,1]){const star=mesh(geometry(new T.OctahedronGeometry(.16)),material('#f1ce66'),g,side*.87,1.2,.3);star.scale.x=.3}
 }else{for(const side of [-1,1]){for(let i=0;i<4;i++)box(.08,.3,.08,material(['#ed9b9b','#edc667','#a9c78c','#aaa5d6'][i]),g,side*.87,.91,-.45+i*.28)}face()}
 g.traverse(o=>{if(o.isMesh)o.userData.cartBasket=true});return g
}
