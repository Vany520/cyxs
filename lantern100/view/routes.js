import {group,box,blob,bake,rod,torus,drum,star,flat,thread,sides,paint,glow,milk,brass,leaf,
  ink,jade,sky,honey,oak,rose,red,ice,radial,bloom} from './craft.js';
import {between,moving,gaps,widthOf} from '../core/motion.mjs';
import {seats,endPoint} from '../core/book.mjs';
import {FPS} from '../core/game.mjs';

export const lights=[paint(0xffcc50,true),paint(0x58efff,true)];
export const xyz=p=>[p.x,p.y,p.z];
function beam(g,path,{w,len,dy}){
  const n=Math.max(4,Math.ceil(len/.513));
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,z=len*(.5-t),h=dy*t,d=len/n;
    const c={beam:glow,key:milk,wet:honey,shade:sky,rope:oak,fold:i%2?milk:rose,stairs:0xb8714b,gear:brass};
    const thickness=path==='stairs'?.34:.178;
    box(g,c[path]||0xce9066,[[0,h-thickness*.5,z],[w,thickness,d-.017],.035]);
    if(path==='key'&&i%3!==1)box(g,ink,[[w*.272,h+.055,z-d*.51],[w*.45,.134,d*.531],.038]);
    if(path==='stairs')box(g,brass,[[0,h+.003,z+d*.389],[w-.053,.012,.052]]);
  }
  if(path!=='rope'&&path!=='shade')return;
  for(const d of sides){
    const x=d*w*.483;
    for(const [y,z] of [[0,len*.5],[dy,-len*.5]])rod(g,oak,[[x,y-.12,z],[x,y+.63,z],.045]);
    thread(g,milk,[[[x,.58,len*.5],[x,.27+dy*.5,0],[x,.58+dy,-len*.5]],.036]);
  }
}
function discs(g,path,{w,len,dy}){
  for(let j=0;j<3;j++){
    const h=(j+.51)/3*dy,z=len*(1-j)/3;
    const at=[0,h-.118,z];drum(g,path==='gear'?brass:leaf,[at,w*.5,w*.5,.23,17]);
    if(path==='gear'){
      torus(g,ink,[[0,h,z],w*.294,.052,flat]);
      radial(10,(u,v,a)=>box(g,brass,[[.52*w*u,h-.11,z+.52*w*v],[.281,.215,.269],.037,[0,-a,0]]));
    }else bloom(g,j%2?rose:milk,[0,h,z,.409,-1.54]);
  }
}
function air(g,path,{len,dy}){
  if(path==='spin')return;
  const c=path==='dash'?ice:glow;
  for(let j=0;j<9;j++){
    const t=(j+1)/10,y=t*dy+(path==='bounce'?13:7)*t*(1-t);
    blob(g,c,[[0,y,len*(.5-t)],[.052,.052,.052],null,7]);
  }
  if(path==='dash')torus(g,ice,[[0,2.04,0],1.38,.074]);
  if(path==='bounce'){
    drum(g,red,[[0,.03,len*.5+.55],.83,.88,.193]);
    star(g,glow,[[0,.137,len*.5+.55],.43,5]).rotation.x=-Math.PI/2;
  }
}
function shuttle(g,path){
  const cabin=group(g,'接应台');
  if(path==='ride'){
    box(cabin,jade,[[0,-.231,0],[2.39,.451,2.103],.176]);
    for(const d of sides)rod(cabin,brass,[[1.108*d,0,0],[.754*d,2.64,0],.055]);
    box(cabin,red,[[0,2.59,0],[2.395,.212,1.751],.102]);
  }else{
    drum(cabin,leaf,[[0,-.121,0],1.343,1.21,.243]);
    torus(cabin,0xc3dc8a,[[0,-.038,0],1.232,.053,flat]);
    bloom(cabin,rose,[.82,.088,.36,.301,-1.46]);
  }
  return bake(cabin);
}
function passage(root,l,{r,k,i,path}){
  const a=l.nodes[k][i],b=l.nodes[k+1][i],dz=a.z-b.z;
  const left=between(a,b,(a.d*.5-.077)/dz),right=between(a,b,1-(b.d*.5-.072)/dz);
  const len=Math.hypot(left.x-right.x,left.z-right.z),w=widthOf(path),dy=b.y-a.y;
  const mid=between(left,right,.5),g=group(root,'路径_'+path,[mid.x,a.y,mid.z]);
  g.rotation.y=Math.atan2(left.x-right.x,left.z-right.z);
  const deck=group(g,'桥面'),marker=group(g,'待接应');
  if(gaps.has(path))air(deck,path,{len,dy});
  else if(['flower','gear'].includes(path))discs(deck,path,{w,len,dy});
  else if(!moving.has(path))beam(deck,path,{w,len,dy});
  const car=moving.has(path)?shuttle(root,path):null;
  for(const d of sides){
    rod(marker,brass,[[d*.937,.014,len*.5],[d*.937,.34,len*.5],.039]);
    blob(marker,lights[i],[[d*.937,.37,len*.5],[.097,.105,.097],null,8]);
  }
  for(let j=-2;j<=2;j++)box(marker,lights[i],[[.36*j,.234,len*.5],[.239,.047,.038]]);
  bake(marker);bake(deck);
  return s=>{
    const place=s.places.find(v=>v.stage===k&&v.i!==i);
    const active=s.open[i]>k&&(place?.road??r.trail[i])===path,p=s.cats[i];
    marker.visible=s.open[i]===k&&s.stage===k&&path!=='spin'&&path===r.trail[i];deck.visible=active;
    deck.scale.x=place?Math.min(1,.18+(s.t-place.at)/38):1;
    if(!car)return;
    car.visible=active&&p.pad<=k;
    const t=p.ride&&p.pad===k?Math.min(1,(s.t-p.ride)/(FPS*1.38)):0;
    car.position.fromArray(xyz(between(a,b,p.pad>k?.783:Math.max(.237,Math.min(.783,t*t*(3-2*t))))));
    car.position.y-=.022;
  };
}
function branches(root,l,{r,k,i}){
  const p=r.tasks[1-i].puzzle;
  const others=p?.kind==='fork'?p.options.map(o=>o.road).filter(Boolean):[];
  return [...new Set([r.trail[i],...others])].map(path=>passage(root,l,{r,k,i,path}));
}
function reward(root,l,k){
  const jewels=l.nodes[k+1].map((a,i)=>{
    const g=group(root,'星屑'+i,xyz(a));star(g,lights[i],[[0,0,0],.259,5]);
    g.userData.overlay=true;
    torus(g,brass,[[0,0,0],.332,.022]);return bake(g);
  });
  return s=>jewels.forEach((m,i)=>{
    m.visible=!!(s.open[i]>k&&!(s.cats[i].stars&(1<<(k+1))));
    m.position.y=l.nodes[k+1][i].y+.62+.1*Math.sin(s.t/40);m.rotation.y=s.t/59;
  });
}
export function roads(root,l){
  const updates=l.rounds.flatMap((r,k)=>[...seats.flatMap(i=>branches(root,l,{r,k,i})),reward(root,l,k)]);
  const goals=seats.map(i=>{
    const p=endPoint(l,i),g=group(root,'港灯终点',[p.x,p.y+.053,p.z]);
    g.userData.overlay=true;
    torus(g,lights[i],[[0,0,0],.84,.056,flat]);torus(g,brass,[[0,0,0],.746,.023,flat]);return bake(g);
  });
  return s=>{
    updates.forEach(fn=>fn(s));
    goals.forEach(g=>g.visible=s.stage===l.rounds.length&&s.finishAt==null);
  };
}
