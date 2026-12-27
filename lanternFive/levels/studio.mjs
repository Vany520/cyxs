import {T,bake,blob,box,brass,drum,flat,front,group,honey,milk,oak,prism,radial,red,rod,sides,star,torus} from '../../lantern100/view/craft.js';
import {pastime} from './vignettes.mjs';

export const walnut=0x60333a,navy=0x253959,green=0x156766,ruby=0xb2394d,pearl=0xffefc7,azure=0x36b0ce;
export const tilt=Math.PI/2;
export function moving(parent,name,at){
  const g=group(parent,name,at);g.userData.dynamic=true;return g;
}
export function handle(parent,actions,at=[0,0,0]){
  const g=moving(parent,actions,at);g.userData.moves=actions.split(' ');return g;
}
export function rivet(g,c,[x,y,z,r=.065]){
  drum(g,c,[[x,y,z],r,r,.075,10,front]);
}
export function knob(parent,action,[x,y,z,c=red,r=.185]){
  const g=handle(parent,action,[x,y,z]);
  drum(g,walnut,[[0,0,-.087],r*.97,r*1.17,.16,12,front]);
  torus(g,brass,[[0,0,-.015],r*.91,r*.17]);
  blob(g,c,[[0,0,.047],[r*.84,r*.84,r*.64],null,12]);
  return g;
}
export function wheel(parent,action,[x,y,z,r=.45,c=green]){
  const g=handle(parent,action,[x,y,z]);
  torus(g,c,[[0,0,0],r,.09]);
  radial(5,(u,v)=>rod(g,brass,[[0,0,0],[u*r,v*r,0],.043]));
  drum(g,walnut,[[0,0,0],.129,.129,.22,14,front]);rivet(g,brass,[0,0,.117,.082]);
  rod(g,walnut,[[r,0,0],[r,0,.27],.069]);blob(g,red,[[r,0,.29],[.108,.108,.146]]);
  return g;
}
export function cog(g,c,[x,y,z,r]){
  torus(g,c,[[x,y,z],r*.8,r*.132]);
  radial(12,(...point)=>{
    const [u,v,a,i]=point;
    box(g,c,[[x+r*u*.96,y+r*v*.96,z],[r*.27,r*.23,.14],.021,[0,0,a]]);
    if(i%2===0)rod(g,c,[[x,y,z],[x+r*u*.8,y+r*v*.8,z],r*.068]);
  });
  rivet(g,c,[x,y,z,r*.27]);rivet(g,walnut,[x,y,z+.06,r*.118]);
}
export function bench(g,[w=2.58,h=.72,d=1.78,c=green]){
  for(const side of sides)for(const end of sides){
    const x=side*(w*.5-.23),z=end*(d*.5-.24);
    box(g,walnut,[[x,h*.44,z],[.235,h*.87,.242],.031]);
    box(g,brass,[[x,.126,z],[.285,.102,.29],.013]);
  }
  box(g,c,[[0,h-.206,0],[w-.2,.306,d-.18],.067]);
  box(g,honey,[[0,h-.078,0],[w,.159,d],.052]);
  for(const side of sides)rivet(g,brass,[side*(w*.5-.26),h-.248,d*.5-.083]);
}
export function arch(g,[x,y,z,r,c=oak]){
  torus(g,c,[[x,y,z],r,.091,null,Math.PI]);
  for(const d of sides)box(g,c,[[x+d*r,y/2,z],[.17,y,.19],.025]);
}
export function paper(g,[x,y,z,w=1,h=.9]){
  box(g,milk,[[x,y,z],[w,h,.056],.023]);
  for(const d of sides)box(g,0xeaba76,[[x,y+d*h*.401,z+.035],[w*.85,.03,.018]]);
}
export function longLeaf(g,c,[x,y,z,r=1,a=0]){
  const leaf=group(g,'叶脉',[x,y,z]);leaf.rotation.z=a;
  blob(leaf,c,[[0,r*.38,0],[r*.34,r*.56,r*.103],null,9]);
  rod(leaf,0xbdd982,[[0,0,r*.082],[0,r*.83,r*.082],.022]);
  for(const d of sides)for(const h of [.23,.47])rod(leaf,0x8bc770,[[0,h*r,r*.095],[d*r*.218,(h+.143)*r,r*.08],.016]);
  return leaf;
}
export function drip(g,[x,y,z,r]){
  blob(g,azure,[[x,y,z],[r,r*1.13,r],null,14]);
  blob(g,0x97ede9,[[x-.18*r,y+.18*r,z+.24*r],[r*.78,r*.84,r*.8]]);
  blob(g,0xfff6e6,[[x-.38*r,y+.48*r,z+.86*r],[r*.19,r*.27,r*.065],[0,0,-.56]]);
}
export function dial(g,[x,y,z,r]){
  drum(g,pearl,[[x,y,z],r,r,.15,36,front]);torus(g,honey,[[x,y,z+.078],r,.058]);
  radial(12,(...point)=>{
    const [u,v,a,i]=point;
    box(g,i%3?oak:ruby,[[x+r*u*.8,y+r*v*.8,z+.09],[r*(i%3?.141:.25),.045,.044],0,[0,0,a]]);
  });
  star(g,brass,[[x,y,z+.11],r*.24,8]);
}
export function leafPad(g,c,[x,y,z,r]){
  drum(g,c,[[x,y,z],r,r*.98,.153,20]);
  radial(10,(u,v)=>rod(g,0xaad66a,[[x,y+.085,z],[x+r*u*.91,y+.085,z+r*v*.91],.019]));
  torus(g,0x9ed06c,[[x,y+.043,z],r,.053,flat]);
  prism(g,pearl,[[[-.19,-.05],[0,.39],[.19,-.05]],.04,[x,y+.128,z+r*.83],[tilt,0,0]]);
}

// 合并静景，但给能直接触摸的零件和独立转轴保留各自的局部坐标。
function assemble(g){
  const groups=[];g.traverse(n=>{if(n.isGroup&&!n.userData.baked)groups.push(n)});
  for(const node of groups.reverse()){
    bake(node);node.userData.baked=true;
  }
}
function place(root,site,craft){
  const g=group(root,site.name,site.base);g.userData.site=site.key;
  const animate=craft(g,site),parts=[];
  g.traverse(n=>{if(n.userData.moves)parts.push(n)});
  return (frame,level)=>{
    const {s,key,seat}=frame,study=site.key===key;
    animate?.(s,frame);
    const choices=study?level.inspect(s,key,seat).choices:[];
    for(const n of parts)n.userData.action=n.userData.moves.find(id=>choices.some(([k])=>k===id));
    // 近景剖去镜头前的其他高件，不动机关本身，也不改变伙伴的视角。
    const focus=level.sites.find(t=>t.key===key);
    g.visible=!focus||study||site.base[2]<focus.base[2]+1||Math.abs(site.base[0]-focus.base[0])>2.6;
  };
}
function handPose(p,level){
  const site=level.sites.find(item=>item.key===p.item);
  if(!site)return;
  const [x,,z]=site.base,dir=p.seat?1:-1;
  return {x:x+dir*1.56,z:z+1.14,face:-dir*2.08,motion:p.gesture?'Knock':'Carry'};
}
export function setPiece(level,building,{parts,pose,set}){
  const root=new T.Group(),room=group(root,level.place);
  const ambient=building(room,level),detail=set?.(room,level);
  const draws=level.sites.map(site=>place(root,site,site.extra?pastime:parts[site.key]));
  assemble(root);
  function update(frame){
    const now={time:0,seat:0,dt:1/60,...frame};
    if(now.calm)now.time=0;
    ambient?.(now.s,now);detail?.(now.s,now);
    for(const draw of draws)draw(now,level);
  }
  return {root,update,pose:(s,p)=>pose?.(s,p)||handPose(p,level)};
}
