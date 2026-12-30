import {T,group,bake,box,brass,rod,paint,drum,front,sides,star,torus,thread} from '../../../lantern100/view/craft.js';
import {place} from '../atelier/castings.mjs';

export const teak=0x572d37,ink=0x22344e,copper=0xd08a48,ivory=0xffdda1,berry=0xb14241,leaf=0x207464;
export const lit=paint(0xffdf94,true),ice=paint(0xade9fa,true);
const quarter=Math.PI/2;
export function compass(parent,level){
  const [w,d]=level.size,width=w/2+.27,depth=d/2+.31;
  const faces={south:[0,depth,Math.PI],east:[width,0,-quarter],west:[-width,0,quarter],north:[0,-depth,0]};
  const layout={};
  for(const [key,[x,z,a]] of Object.entries(faces)){
    const wall=group(parent,key,[x,0,z]);wall.rotation.y=a;
    Object.assign(wall.userData,{wall:key,span:x?depth*2:width*2});layout[key]=wall;
  }
  const ceiling=group(parent,'ceiling');ceiling.userData.wall='ceiling';
  return {...layout,ceiling};
}
export function finish(node){
  bake(node);
  node.traverse(n=>{if(n.isMesh){n.castShadow=false;n.raycast=()=>{}}});
}
export function lamps(g,at,size=.006){
  place(g,'globe',{at,size});
  const [x,y,z]=at;
  rod(g,copper,[[x,y+size*96,z],[x,y+size*162,z],.018]);
}
export function chain(g,[a,b],colors=[lit,ice]){
  const sag=.76,line=[];
  for(let i=0;i<=16;i++){
    const u=i/16,p=a.map((v,n)=>v*(1-u)+b[n]*u);
    p[1]-=u*(1-u)*4*sag;line.push(p);
    if(i%2)drum(g,colors[(i>>1)%colors.length],[[p[0],p[1]-.128,p[2]],.048,.095,.211,9]);
  }
  thread(g,teak,[line,.018,22]);
}
export function arch(g,[x,y,z],[r,c=teak]){
  torus(g,c,[[x,y,z],r,.146,null,Math.PI]);
  torus(g,copper,[[x,y,z+.084],r-.094,.056,null,Math.PI]);
  for(const d of sides){
    place(g,'baluster',{at:[x+d*r,0,z],size:[.015,y/100,.015],colors:{post:c}});
    drum(g,copper,[[x+d*r,y,z],.224,.236,.173,12]);
  }
  star(g,lit,[[x,y+r,z+.154],.238]);
}
export function balcony(g,{height=1.18,color=teak,posts=6}={}){
  const span=g.userData.span;
  box(g,color,[[0,height,-.131],[span+.17,.111,.247],.032]);
  box(g,copper,[[0,height-.102,-.122],[span,.048,.192]]);
  for(let i=0;i<=posts;i++){
    const x=span*(i/posts-.5);
    box(g,color,[[x,height/2,-.135],[.142,height,.162],.024]);
    drum(g,copper,[[x,height+.096,-.135],.099,.126,.103,8]);
    if(i<posts)thread(g,color,[[[x,height-.18,-.126],[x+span/posts/2,.329,-.126],[x+span/posts,height-.18,-.126]],.038]);
  }
}
export function pennant(g,[x,y,z],color){
  rod(g,copper,[[x,0,z],[x,y+.26,z],.047]);
  star(g,lit,[[x,y+.16,z],.176]);
  box(g,color,[[x+.342,y-.246,z],[.69,.472,.054],.014]);
  drum(g,ivory,[[x+.319,y-.246,z+.043],.128,.128,.018,10,front]);
}
export function pendulum(n,amplitude=.27,speed=1.27){
  return t=>{n.rotation.z=amplitude*Math.sin(t*speed)};
}
export const ironRail=(g,y)=>box(g,ink,[[0,y,-.18],[g.userData.span,.146,.197],.03]);
export function splitScenery(node,level){
  // 合批前将外沿的大件单独成组，保留原动画节点和内部物件的局部原点。
  const [w,d]=level.size,groups={};
  const box=new T.Box3(),v=new T.Vector3();
  for(const n of [...node.children]){
    if(!n.isMesh||n.userData.dynamic)continue;
    n.updateMatrix();if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
    box.copy(n.geometry.boundingBox).applyMatrix4(n.matrix).getCenter(v);
    if(box.max.y<.36)continue;
    const face=Math.abs(v.z)>d/2-.79?v.z<0?'north':'south':Math.abs(v.x)>w/2-.79?v.x<0?'west':'east':'';
    if(!face)continue;
    const section=groups[face]??=group(node,'原景·'+face);
    section.userData.wall=face;section.add(n);
  }
}
