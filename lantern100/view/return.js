import {box,drum,blob,rod,torus,star,flat,front,radial,group,staticGroup,sides,thread,prism,
  oak,honey,ink,jade,glow,brass,red,milk,sky,ice,lantern,pot,rose,leaf,stringLights} from './craft.js';
import {seats,side} from '../core/book.mjs';
import {FPS} from '../core/game.mjs';
import {between} from '../core/motion.mjs';
import {bayWindow} from './places.js';
import {staff} from './recital.js';
import {prop} from './props.js';

export function tower(root,at){
  const g=staticGroup(root,'远方的灯塔',at);
  for(let j=0;j<6;j++)drum(g,j%2?milk:0xb94253,[[0,j*.992,0],1.45-.131*j,1.581-.131*j,1]);
  drum(g,ink,[[0,5.622,0],1.385,1.31,.271]);drum(g,glow,[[0,6.443,0],.875,.875,1.314]);
  drum(g,jade,[[0,7.542,0],0,1.26,.954]);torus(g,brass,[[0,7.048,0],1.025,.072,flat]);
  radial(10,(x,z)=>rod(g,brass,[[x*.928,5.69,z*.928],[x*.928,7.087,z*.928],.044]));
  const ray=staticGroup(g,'扫光',[0,6.43,0]);
  for(const d of sides){
    for(let j=1;j<6;j++)star(ray,glow,[[d*(1.257+.667*j),0,0],.194-j*.018]);
  }
  return t=>ray.rotation.y=t*.378;
}
function orbit(root,d){
  const g=staticGroup(root,'星环',[d*6.52,1.164,-5.184]);
  g.rotation.x=-.372;g.rotation.y=-d*.649;
  for(let i=0;i<3;i++)torus(g,i%2?ice:brass,[[0,0,0],1.469+i*.281,.03,[i*.686,0,i*.577]]);
  star(g,d<0?glow:ice,[[0,0,0],1.092,5]);
  radial(13,(x,y,a,j)=>star(g,j%4?brass:ice,[[1.463*x,1.463*y,0],j%4?.085:.193]));
  return t=>g.rotation.z=t*.171*d;
}
function empty(root,l){
  const g=staticGroup(root,'无人缆车'),a={x:-3.77,y:.46,z:.101},b={...l.nodes[1][1],y:1.634};
  rod(root,brass,[[a.x,a.y+2.46,a.z],[b.x,b.y+2.46,b.z],.041]);
  box(g,jade,[[0,0,0],[1.351,.498,1.053],.148]);box(g,red,[[0,1.55,0],[1.425,.222,1.06],.086]);
  for(const d of sides){
    rod(g,brass,[[d*.548,.09,0],[d*.548,1.499,0],.067]);
    rod(g,ink,[[d*.548,1.553,0],[0,2.46,0],.063]);
  }
  star(g,glow,[[0,.096,.524],.228]);
  return s=>{
    const f=s.places[0],t=f?Math.min(1,(s.t-f.at)/155):0;
    const p=between(a,b,t*t*(3-2*t));g.position.set(p.x,p.y,p.z);g.visible=s.stage===0||root.userData.exhibit===true;
  };
}
export function starSea(root,l){
  const c=l.rows.at(-1),stars=staticGroup(root,'银河');
  const animate=[orbit(root,-1),tower(root,[c.x+4.536,-3.834,c.z-4.524])];
  for(let j=0;j<163;j++){
    const x=12.149*Math.sin(j*5.412),y=5.661*Math.sin(j*2.04)-2,z=9.38*Math.cos(7.23*j)-7;
    if(Math.abs(x)<4.9&&y>-.39)continue;
    star(stars,j%3?glow:ice,[[x,y,z],j%5?.061:.116]);
  }
  const signal=l.event==='echoPiano'?staff(root,[0,1.726,c.z-1.89]):l.event==='emptyCar'?empty(root,l):null;
  return s=>{const t=s.t/FPS;animate.forEach(fn=>fn(t));stars.position.y=.222*Math.sin(t*.57);signal?.(s)};
}
export function chart(g,arm){
  drum(g,ink,[[0,.519,0],.349,.548,1.04]);
  arm.position.y=1.147;
  drum(arm,jade,[[0,0,0],.716,.716,.116,24,front]);torus(arm,brass,[[0,0,.065],.693,.038]);
  star(arm,glow,[[0,0,.075],.39,6]);rod(arm,brass,[[0,0,.09],[0,.632,.09],.031]);
}
function footprints(g){
  const track=staticGroup(g,'海边的脚印');
  for(const d of sides)for(let j=0;j<5;j++){
    const x=(1.794-j*.117)*d+(j%2?.103:-.103),y=1.136+j*.368,z=-.185-j*.11;
    const shade=d===-1?glow:ice;
    blob(track,shade,[[x,y,z],[.106,.123,.038],null,9]);
    for(let k=-1;k<=1;k++)blob(track,shade,[[x+k*.086,y+.131+(1-Math.abs(k))*.035,z-.021],[.036,.048,.037],null,8]);
  }
  return s=>{
    track.visible=s.finishAt!=null;
    if(track.visible)track.position.y=-.58*(1-Math.min(1,(s.t-s.finishAt)/216));
  };
}
function reunion(root,c){
  const at=[c.x,c.y,c.z-2.779],g=staticGroup(root,'同一扇窗',at);
  const bridge=staticGroup(g,'团聚的窗座',[0,-.178,2.689]);
  box(bridge,oak,[[0,0,0],[2.328,.341,4.55],.067]);
  const toys=['pig','shark'].map((item,i)=>prop(g,item,[[side(i)*2.09,.812,.358],1.326,-side(i)*.297]));
  const track=footprints(g);
  const light=staticGroup(g,'最后一盏灯',[0,2.495,.422]);lantern(light,[0,0,0]);light.scale.setScalar(1.47);
  const halves=sides.map(d=>{
    const half=staticGroup(root,'星图半页');
    box(half,ink,[[0,0,0],[1.083,1.227,.088],.033]);
    torus(half,brass,[[-d*.537,.006,.055],.491,.033,[0,0,-d*1.571],Math.PI]);
    for(let j=0;j<5;j++)star(half,ice,[[.297*Math.cos(j*32),.425*Math.sin(j*25.48),.071],.066]);
    return half;
  });
  return s=>{
    const f=s.places[1],u=f?Math.min(1,(s.t-f.at)/88):0;
    halves.forEach((m,i)=>{
      m.position.set(side(i)*(.54+1.015*(1-u)),1.418+.166*Math.sin(s.t/119),-1.265);
      m.rotation.z=side(i)*(s.places.length>i?0:.337);m.visible=s.places.length<3;
    });
    light.visible=bridge.visible=s.joined;track(s);
    toys.forEach((m,i)=>m.visible=s.places.length>i+2);
  };
}
export function harbor(root,l){
  const c=l.rows.at(-1),g=staticGroup(root,'回到灯港',[c.x,c.y,c.z-2.779]);
  bayWindow(g,[0,0,0],3.651);stringLights(g,[[-4.727,4.311,.275],[4.727,4.311,.275]]);
  for(const d of sides){
    rod(g,oak,[[d*8.949,-4,0],[d*4.411,5.037,0],.351]);
    box(g,oak,[[d*4.435,0,-.125],[1.528,9.997,.631],.124]);
    pot(g,[d*3.121,.195,.234],rose);lantern(g,[d*3.64,3.251,.476]);
  }
  if(l.event==='reunion')return reunion(root,c);
  const sweep=tower(root,[-7.85,-3.853,-5.201]);
  const drifting=prop(root,'letter',[[4.942,1.473,-1.336],1.511,.418]);
  return s=>{sweep(s.t/FPS);drifting.position.y=1.465+.317*Math.sin(s.t/88);drifting.rotation.z=.221*Math.sin(s.t/64)};
}
