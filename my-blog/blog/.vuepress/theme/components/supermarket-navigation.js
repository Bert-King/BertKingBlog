import { STORE, COLLIDERS } from './supermarket-data'
export function isWalkable(x,z,radius=1.05){
 if(x<STORE.minX+radius||x>STORE.maxX-radius||z<STORE.minZ+radius||z>STORE.maxZ-radius)return false
 return !COLLIDERS.some(b=>x>b.minX-radius&&x<b.maxX+radius&&z>b.minZ-radius&&z<b.maxZ+radius)
}
const key=(x,z)=>x+','+z
function clearSegment(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!isWalkable(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false}return true}
function nearest(point){const x=Math.round(point.x),z=Math.round(point.z);for(let r=0;r<=6;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;if(isWalkable(x+dx,z+dz)&&clearSegment(point,{x:x+dx,z:z+dz}))return{x:x+dx,z:z+dz}}return null}
export function findStorePath(start,destination){
 const a=nearest(start),b=nearest(destination);if(!a||!b)return []
 const queue=[a],parents=new Map([[key(a.x,a.z),null]]);let cursor=0,found=false
 while(cursor<queue.length){const node=queue[cursor++];if(node.x===b.x&&node.z===b.z){found=true;break}for(const [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0]]){const next={x:node.x+dx,z:node.z+dz},id=key(next.x,next.z);if(parents.has(id)||!isWalkable(next.x,next.z))continue;parents.set(id,node);queue.push(next)}}
 if(!found)return []
 const path=[];let node=b
 while(node){path.push(node);node=parents.get(key(node.x,node.z))}path.reverse()
 const result=[{x:start.x,z:start.z},a]
 for(let i=1;i<path.length-1;i++){const prev=path[i-1],p=path[i],next=path[i+1];if(p.x-prev.x!==next.x-p.x||p.z-prev.z!==next.z-p.z)result.push(p)}
 result.push(path[path.length-1]);if(isWalkable(destination.x,destination.z))result.push({x:destination.x,z:destination.z})
 return result.filter((p,i)=>i===0||Math.hypot(p.x-result[i-1].x,p.z-result[i-1].z)>.05)
}
