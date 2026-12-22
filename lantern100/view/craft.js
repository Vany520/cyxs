import * as T from 'three';
import {bake,blob,box,drum,flat,group,paint,prism,rod,sides,star,tau,thread,torus} from '../../lantern3d/mesh.js';
import {brass,ink,milk,jade,red,glow,ice,bloom,lantern,radial} from '../../lantern3d/landmarks.js';
export {T,bake,blob,box,drum,flat,group,paint,prism,rod,sides,star,tau,thread,torus,
  brass,ink,milk,jade,red,glow,ice,bloom,lantern,radial};
export const oak=0x804126,cocoa=0x58334a,rust=0xbc5b49,honey=0xeeae6a,leaf=0x359578;
export const sky=0x76cbd7,rose=0xe48796,violet=0x715a96,mint=0x9cd7b0;
export const front=[Math.PI/2,0,0],up=[-Math.PI/2,0,0];
const finishes=new Map();
export function grain(style){
  if(finishes.has(style))return finishes.get(style);
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const ctx=c.getContext('2d');
  const tones={oak:'#ca8454',pale:'#f6ce91',sand:'#f6cd8d',tile:'#d58665',velvet:'#ac425a',paper:'#ffecca',slate:'#536086'};
  ctx.fillStyle=tones[style];ctx.fillRect(0,0,512,512);
  let seed=1717;
  const random=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
  for(let j=0;j<32000;j++){
    const x=random()*512,z=random()*512;
    ctx.fillStyle=random()>.4?'#fff8d523':'#56202016';ctx.fillRect(x,z,1+random()*2,1+random()*2);
  }
  if(['oak','pale'].includes(style))woodGrain(ctx,random);
  if(style==='tile'||style==='slate')tiles(ctx);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const paint=new T.MeshStandardMaterial({map:texture,roughness:.87});finishes.set(style,paint);return paint;
}
function woodGrain(ctx,random){
  for(let j=0;j<350;j++){
    const y=random()*512;
    ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(173,y+random()*13,328,y-random()*7,512,y);
    ctx.strokeStyle=j%3?'#71311a14':'#fff9ae24';ctx.lineWidth=random()*2.8;ctx.stroke();
  }
  for(let j=0;j<7;j++){
    ctx.fillStyle='#4c221953';ctx.fillRect(0,j*512/7,512,2);
    ctx.fillStyle='#ffecb655';ctx.fillRect(0,j*512/7+2,512,2);
  }
}
function tiles(ctx){
  for(let x=0;x<512;x+=128)for(let y=0;y<512;y+=96){
    ctx.lineWidth=5;ctx.strokeStyle='#51252755';ctx.strokeRect(x,y,128,96);
    ctx.lineWidth=3;ctx.strokeStyle='#ffebc96b';ctx.strokeRect(x+4,y+4,120,88);
  }
}
export function board(g,style,[w,d,y=0]){
  const face=new T.Mesh(new T.PlaneGeometry(w-.1,d-.1),grain(style));
  face.rotation.x=-Math.PI/2;face.position.y=y+.003;face.receiveShadow=true;g.add(face);return face;
}
export function stack(g,[x,y,z],n=3){
  for(let j=0;j<n;j++){
    const a=j*.39,f=[rust,jade,cocoa,violet][j%4],h=y+j*.348;
    box(g,f,[[x,h+.17,z],[1.95,.342,1.17],.046,[0,a,0]]);
    box(g,milk,[[x,h+.17,z+.02],[1.97,.22,1.17],.03,[0,a,0]]);
    box(g,f,[[x-.56*Math.sin(a),h+.17,z-.56*Math.cos(a)],[1.92,.324,.09],.043,[0,a,0]]);
  }
}
export function dialFace(g,[x,y,z],r){
  drum(g,milk,[[x,y,z],r,r,.18,36,front]);torus(g,brass,[[x,y,z+.1],r,.056]);
  radial(12,(u,v,a)=>box(g,oak,[[x+r*u*.82,y+r*v*.82,z+.1],[r*.16,.048,.04],0,[0,0,a]]));
  rod(g,ink,[[x,y,z+.146],[x+r*.17,y+r*.65,z+.146],.034]);
  rod(g,ink,[[x,y,z+.14],[x-r*.41,y+r*.13,z+.14],.041]);star(g,brass,[[x,y,z+.164],r*.15]);
}
export function pot(g,[x,y,z],c=milk){
  drum(g,rust,[[x,y+.27,z],.38,.291,.54,10]);torus(g,honey,[[x,y+.513,z],.373,.063,flat]);
  radial(6,(u,v,a,i)=>{
    blob(g,leaf,[[x+.34*u,y+.652,z+.34*v],[.428,.144,.195],[0,-a,.41],8]);
    bloom(g,i%3?c:milk,[x+u*.39,y+.93+Math.sin(i*27)*.15,z+v*.39,.215,-.73]);
  });
}
export function stringLights(g,[a,b],flags=false){
  const mid=a.map((v,j)=>(v+b[j])*.5);mid[1]-=.91;
  thread(g,oak,[[a,mid,b],.026]);
  for(let j=1;j<13;j++){
    const t=j/13,q=a.map((v,i)=>v+(b[i]-v)*t);q[1]-=3.62*t*(1-t);
    if(flags&&j%2)prism(g,[red,milk,jade][j%3],[[[-.328,0],[0,-.546],[.328,0]],.038,q]);
    else blob(g,j%3?glow:ice,[q,[.099,.16,.099],null,9]);
  }
}
export function staticGroup(parent,name,at){
  const g=group(parent,name,at);g.userData.fixed=true;return g;
}
export function combine(root){
  const layers=[];root.traverse(n=>{if(n.isGroup&&n.userData.fixed)layers.push(n)});
  for(const n of layers.reverse())bake(n);
}
export function spindle(g,at,r=.54){
  torus(g,brass,[at,r,.078]);
  radial(6,(dx,dy)=>rod(g,oak,[at,[at[0]+dx*r,at[1]+dy*r,at[2]],.042]));
  drum(g,brass,[at,.127,.127,.249,12,front]);
}
