import {landmark,cottage} from '../../lantern3d/landmarks.js';
import {river} from '../../lantern3d/port.js';
import {branchX,center,currentAt,gates} from '../../river.mjs';
import {FPS} from '../core/game.mjs';
import {mix} from '../core/motion.mjs';
import {instrument} from './machines.js';
import {direction} from './direction.js';
import {box,blob,rod,torus,thread,star,drum,flat,sides,brass,ink,ice,milk,glow,red,oak,honey,jade,
  staticGroup,lantern,bloom,sky,rose} from './craft.js';
import {prop} from './props.js';

const motifs=new Set(['scale','base','pocket','buoy','crab','bottle','archway','sail','horn','tray','brace','fan','camera',
  'yarn','screen','shelf','gear','harp','case','signal','track','magnet','cart']);
function display(root,{motif,x,z,size}){
  const stage=staticGroup(root,'布景_'+motif,[x,-.282,z]);
  const propName=({archway:'arch',yarn:'ball'})[motif]||motif;
  const {g,arm}=instrument(stage,{prop:propName});
  g.scale.setScalar(size);g.rotation.y=-.482*Math.sign(x);
  const r=size*.691;
  drum(stage,jade,[[0,-.524,0],r,r*.77,1.057,13]);torus(stage,brass,[[0,-.056,0],r,.047,flat]);
  if(motif==='tray')for(let j=-1;j<=1;j++)prop(stage,'berry',[[j*.841,2.479,0],1.284]);
  if(motif==='yarn')for(const q of sides)prop(stage,'ball',[[q*.942,.514,.427],1.157]);
  if(motif==='case')prop(stage,'ticket',[[.591,.886,.733],1.395]);
  if(motif==='base')prop(stage,'lamp',[[0,2.317,0],1.903]);
  const y=arm.position.y;
  return (t,u)=>{
    if(['gear','fan','yarn'].includes(motif))arm.rotation.z=-t*.585-u*1.235;
    else if(['pocket','screen','sail','magnet','bottle','harp'].includes(motif))arm.rotation.y=Math.sin(t*1.73)*.169+u*.49;
    else if(['scale','signal','track','crab'].includes(motif))arm.rotation.z=.264*(1-u)+.043*Math.sin(t*2.17);
    else arm.position.y=y+.035*Math.sin(t*2.214)+.121*u;
  };
}
function oldPiece(root,{motif,x,z,size}){
  const art=landmark(root,{landmark:motif},[x,-.594,z]);art.g.scale.setScalar(size);
  return (t,u)=>{art.animate(t+.643*u);art.g.position.y+=.482*u};
}
export function vignette(root,l){
  const set=direction(l);if(!set.motif)return ()=>{};
  const animate=(motifs.has(set.motif)?display:oldPiece)(root,set);
  return s=>{
    const f=s.places[0],progress=f?Math.min(1,(s.t-f.at)/87):0;
    animate(s.t/FPS,progress);
  };
}
function bank(root,d){
  const g=staticGroup(root,'河岸小径');
  for(let j=0;j<17;j++){
    const depth=j*8.811-4,x=center(depth)+d*(12.73+2.466*Math.sin(j*2.517+d));
    const h=2.222+Math.cos(j*1.38)*1.572;
    blob(g,j%3?0x57b197:0x4e9884,[[x,-1.235,-depth],[4.436,h,5.734],null,10]);
    if(j%3===0){
      const house=staticGroup(g,'河畔民居',[x,-.217,-depth]);house.rotation.y=-d*.74;
      cottage(house,j%2?0xebad6a:0xeb816b,[4+j%3]);continue;
    }
    for(let n=0;n<3;n++){
      const at=x+Math.sin(j*n),z=-depth+1.317*n;
      drum(g,oak,[[at,.919,z],.115,.197,2.187,9]);
      blob(g,n%2?0x31795f:0x6ead63,[[at,2.173,z],[1.34,1.63,1.244],null,8]);
    }
  }
}
function split(root,d){
  const g=staticGroup(root,d<0?'荷花支流':'星鱼支流');
  for(let j=0;j<7;j++){
    const z=39+j*4,x=branchX(z,d)+d*1.914;
    if(d<0){
      drum(g,0x7bba65,[[x,.013,-z],.517,.556,.117,12]);bloom(g,rose,[x,.236,-z,.426,-1.39]);
    }else{
      blob(g,brass,[[x,.179,-z],[.173,.226,.421]]);star(g,glow,[[x,.17,-z+.42],.224,5]);
    }
  }
  return t=>g.position.y=.07*Math.cos(t*3.124);
}
export function waterway(root){
  const sail=river(root),tide=sides.map(d=>split(root,d));sides.forEach(d=>bank(root,d));
  const edge=staticGroup(root,'河面');box(edge,0x4095a2,[[0,-.592,-58],[193,.76,219]]);
  const dock=staticGroup(root,'水上邮局',[0,0,-122]);cottage(dock,jade,[5]);
  for(const d of sides){
    for(let j=0;j<5;j++)box(dock,honey,[[d*3.68,.083,j*1.14],[3.458,.152,1.111],.041]);
    lantern(dock,[d*2.198,.192,4.61]);
  }
  const ripple=sides.map(d=>{
    const wave=staticGroup(root,'桨花');
    for(let j=0;j<8;j++)blob(wave,j%3?sky:milk,[[d*(1.579+j*.121),0,j*.529],[.134,.039,.217],null,6]);
    return wave;
  });
  const current=staticGroup(root,'偏流浮叶');
  for(let j=0;j<3;j++)prop(current,'leaf',[[(j-1)*.689,0,-j*.376],.797]);
  return (s,me)=>{
    const t=s.t/FPS,b=s.boat;sail(s,me,t);tide.forEach(fn=>fn(t));
    ripple.forEach(w=>{w.visible=b.speed>.6;w.position.set(b.x,.02+.033*Math.sin(t*12),-b.d+1.322);w.rotation.y=-b.angle});
    current.visible=!!currentAt(b.d);current.position.set(center(b.d+5)+currentAt(b.d)*(t%1.55),.146,-b.d-5);
  };
}
