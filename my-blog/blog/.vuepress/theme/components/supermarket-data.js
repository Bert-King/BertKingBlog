export const STORE = { minX:-28, maxX:28, minZ:-38, maxZ:37, spawn:{x:0,z:32} }
export const DEPARTMENTS = [
 {id:'produce',zh:'果蔬乐园',en:'Fruit & veg',icon:'🍎',color:'#a6cc79'},
 {id:'bakery',zh:'香香面包房',en:'Bakery',icon:'🥐',color:'#efbe6b'},
 {id:'dairy',zh:'牛奶小冰屋',en:'Dairy',icon:'🥛',color:'#8fbed9'},
 {id:'snacks',zh:'零食小街',en:'Snacks',icon:'🍪',color:'#e5a0b6'},
 {id:'toys',zh:'玩具天地',en:'Toys',icon:'🧸',color:'#b59bdb'},
 {id:'daily',zh:'生活小帮手',en:'Everyday things',icon:'🧼',color:'#9fc9b1'},
]
export const PRODUCTS = [
 {id:'apple',zh:'苹果',en:'Apple',department:'produce',icon:'🍎',price:2,type:'apple',color:'#e26959'},
 {id:'banana',zh:'香蕉',en:'Banana',department:'produce',icon:'🍌',price:2,type:'banana',color:'#edcf62'},
 {id:'orange',zh:'橙子',en:'Orange',department:'produce',icon:'🍊',price:2,type:'orange',color:'#edaa50'},
 {id:'carrot',zh:'胡萝卜',en:'Carrot',department:'produce',icon:'🥕',price:1,type:'carrot',color:'#e8a04f'},
 {id:'milk',zh:'牛奶',en:'Milk',department:'dairy',icon:'🥛',price:3,type:'carton',color:'#77b7db'},
 {id:'yogurt',zh:'酸奶',en:'Yogurt',department:'dairy',icon:'🥣',price:2,type:'cup',color:'#d889b5'},
 {id:'cheese',zh:'奶酪',en:'Cheese',department:'dairy',icon:'🧀',price:3,type:'cheese',color:'#ebcb64'},
 {id:'bread',zh:'吐司面包',en:'Bread',department:'bakery',icon:'🍞',price:3,type:'bread',color:'#cda779'},
 {id:'croissant',zh:'可颂',en:'Croissant',department:'bakery',icon:'🥐',price:2,type:'croissant',color:'#cfaa7e'},
 {id:'cake',zh:'小蛋糕',en:'Little cake',department:'bakery',icon:'🧁',price:4,type:'cake',color:'#e28faf'},
 {id:'cereal',zh:'麦片',en:'Cereal',department:'snacks',icon:'🥣',price:3,type:'box',color:'#e4bf67'},
 {id:'biscuit',zh:'饼干',en:'Biscuits',department:'snacks',icon:'🍪',price:2,type:'box',color:'#e7ab72'},
 {id:'juice',zh:'果汁',en:'Juice',department:'snacks',icon:'🧃',price:3,type:'carton',color:'#a1c46c'},
 {id:'chocolate',zh:'巧克力',en:'Chocolate',department:'snacks',icon:'🍫',price:2,type:'box',color:'#ad7661'},
 {id:'rice',zh:'大米',en:'Rice',department:'daily',icon:'🍚',price:4,type:'bag',color:'#debc7f'},
 {id:'noodles',zh:'面条',en:'Noodles',department:'daily',icon:'🍜',price:3,type:'box',color:'#d8b86b'},
 {id:'eggs',zh:'鸡蛋',en:'Eggs',department:'daily',icon:'🥚',price:4,type:'eggs',color:'#d5c6a7'},
 {id:'water',zh:'矿泉水',en:'Water',department:'daily',icon:'💧',price:1,type:'bottle',color:'#86bddb'},
 {id:'soap',zh:'香皂',en:'Soap',department:'daily',icon:'🧼',price:2,type:'box',color:'#b4a1d9'},
 {id:'tissue',zh:'纸巾',en:'Tissues',department:'daily',icon:'🧻',price:2,type:'box',color:'#e9b79c'},
 {id:'toothbrush',zh:'牙刷',en:'Toothbrush',department:'daily',icon:'🪥',price:2,type:'box',color:'#86beb0'},
 {id:'teddy',zh:'小熊玩偶',en:'Teddy bear',department:'toys',icon:'🧸',price:8,type:'teddy',color:'#c9aa88'},
 {id:'blocks',zh:'积木',en:'Building blocks',department:'toys',icon:'🧱',price:6,type:'blocks',color:'#b3a0dc'},
 {id:'ball',zh:'小皮球',en:'Ball',department:'toys',icon:'🏐',price:4,type:'ball',color:'#dc96ad'},
]
export const SHELVES = [
 {x:-18,z:8,ids:['water','soap','tissue'],department:'daily'},
 {x:-8,z:8,ids:['rice','noodles','eggs'],department:'daily'},
 {x:8,z:8,ids:['cereal','biscuit','juice','chocolate'],department:'snacks'},
 {x:18,z:8,ids:['teddy','blocks','ball'],department:'toys'},
 {x:-18,z:-16,ids:['water','soap','toothbrush'],department:'daily'},
 {x:-8,z:-16,ids:['rice','noodles','eggs'],department:'daily'},
 {x:8,z:-16,ids:['cereal','biscuit','juice','chocolate'],department:'snacks'},
 {x:18,z:-16,ids:['teddy','blocks','ball'],department:'toys'},
]
export const CHECKOUTS = [{x:-21,z:30},{x:-11,z:30},{x:18,z:30}].map((c,i)=>({...c,id:i,approach:{x:c.x+3.7,z:c.z}}))
export const PRODUCT_SPOTS = {}
SHELVES.forEach(s=>s.ids.forEach((id,i)=>{
 if(PRODUCT_SPOTS[id])return
 const z=s.z-7.5+i*15/Math.max(1,s.ids.length-1),side=s.x>0?-1:1
 PRODUCT_SPOTS[id]={x:s.x+side*1.05,z,nav:{x:s.x+side*3.5,z}}
}))
;['apple','banana','orange','carrot'].forEach((id,i)=>{PRODUCT_SPOTS[id]={x:-23+i*5,z:-32.5,nav:{x:-23+i*5,z:-28.6}}})
;['milk','yogurt','cheese'].forEach((id,i)=>{PRODUCT_SPOTS[id]={x:-3+i*5,z:-35.8,nav:{x:-3+i*5,z:-32.1}}})
;['bread','croissant','cake'].forEach((id,i)=>{PRODUCT_SPOTS[id]={x:13+i*5,z:-32.5,nav:{x:13+i*5,z:-28.6}}})
export const COLLIDERS = [
 ...SHELVES.map(s=>({minX:s.x-1.45,maxX:s.x+1.45,minZ:s.z-10,maxZ:s.z+10})),
 ...[0,1,2,3].map(i=>({minX:-25+i*5,maxX:-21+i*5,minZ:-34,maxZ:-31})),
 {minX:-5.5,maxX:9.5,minZ:-37.2,maxZ:-34.4},
 {minX:10.5,maxX:25.5,minZ:-34,maxZ:-31},
 ...CHECKOUTS.map(c=>({minX:c.x-1.5,maxX:c.x+1.5,minZ:c.z-3.8,maxZ:c.z+3.8})),
]
export const getProduct = id => PRODUCTS.find(p=>p.id===id)
export function makeShoppingList(){return ['produce','dairy','bakery','snacks','toys'].map(department=>{const pool=PRODUCTS.filter(p=>p.department===department);return{id:pool[Math.floor(Math.random()*pool.length)].id,quantity:1}})}
