import {box,blob,rod,drum,torus,star,paint,bake,flat,group,sides} from './mesh.js';
import {bloom,lantern,brass,ink,jade,glow,ice,milk,red,radial} from './landmarks.js';
import {apart,tile,last} from './campaign.mjs';
import {hoop,playable} from './game.mjs';
import {scenery,barrier,track} from './scenery.js';
export const amber=paint(0xffca46,true),blue=paint(0x71edff,true),lights=[amber,blue];
const stain=[0xb96148,0x286670,0xa95684,0x37496c,0x574d97];
const floors={wood:[0xeaac71,0xe4a26b],dock:[0xb77e60,0xc98464],tile:[0xbf7161,0xcd7868],book:[0xffdfb0,0xffebb6],
  brass:[0xc38449,0xd59456],leaf:[0x6fb490,0x85c296],flower:[0xa2ce9d,0x90c49e],parasol:[0xef8469,0xf3bb8c],
  key:[0xffeed4,0xf8dfc2],gem:[0x85bdd1,0x78acbf],candy:[0xe89197,0xffc0a2],bubble:[0x80c9cf,0xa4d8dd],
  cake:[0xf7d0ac,0xe9ac8f],mail:[0xe8b37b,0xeec394],kite:[0xb36f68,0xc57d70],train:[0x445477,0x4d5f80],
  meteor:[0x70669e,0x8276ae],star:[0x506794,0x5973a7],cloud:[0x9db7d7,0xa6c0dc]};
function frame(g,p,l){
  const {w,d,big}=p,wood=stain[l.ch],style=p.kind==='train'?'train':l.deck;
  const panels=style==='key'?7:big?13:6,wide=style==='key'||style==='parasol',colors=floors[style];
  box(g,wood,[[0,-.51,0],[w,.88,d],.23]);
  box(g,brass,[[0,-.35,0],[w+.06,.11,d+.07],.048]);
  box(g,ink,[[0,-.86,0],[w-.22,.25,d-.22],.09]);
  const step=((wide?w:d)-.22)/panels;
  for(let j=0;j<panels;j++){
    const a=step*(j+.5-panels/2);
    box(g,colors[j%2],[wide?[a,-.084,0]:[0,-.084,a],wide?[step-.02,.168,d-.22]:[w-.22,.168,step-.02],.046]);
    if(style==='key'&&![2,6].includes(j))box(g,ink,[[a+step*.48,.018,-d*.29],[step*.47,.1,d*.38],.04]);
  }
  for(const q of sides){
    box(g,brass,[[q*(w*.5-.14),-.011,0],[.083,.065,d-.13]]);
    box(g,brass,[[0,-.011,q*(d*.5-.14)],[w-.18,.065,.083]]);
    for(const f of sides)drum(g,brass,[[q*(w*.5-.31),.014,f*(d*.5-.31)],.095,.09,.053,8]);
  }
  return style;
}
function garden(g,l){
  for(const q of sides){
    for(let j=0;j<5;j++){
      const x=q*(4.99+.12*Math.sin(j)),z=2.14-j*1.1;
      blob(g,j%2?0x2c8265:0x68aa67,[[x,.28,z],[.53,.45,.91],null,8]);
      if(j%2===0)bloom(g,l.ch===1?0xff9184:milk,[x,.74,z,.39,-.77]);
    }
  }
}
function plaza(g,l){
  const c=stain[l.ch];
  drum(g,c,[[0,-1.41,0],5.72,4.27,1.28,8]);drum(g,ink,[[0,-2.51,0],4.29,2.41,1.19,8]);
  drum(g,brass,[[0,-3.12,0],2.54,2.36,.17,8]);
  torus(g,c,[[0,.007,0],3.85,.034,flat]);torus(g,brass,[[0,.009,0],3.74,.024,flat]);
  radial(12,(x,z,a)=>box(g,brass,[[3.81*x,.031,3.81*z],[.23,.06,.22],0,[0,-a+.785,0]]));
  for(const q of sides){
    for(const f of sides){
      const x=q*5.01,z=f*4.91,h=f<0?2.51:.66;
      drum(g,ink,[[x,h/2,z],.13,.22,h,10]);lantern(g,[x,h,z],q<0?glow:ice);
    }
    for(const f of sides)rod(g,brass,[[q*5,.46,f*4.9],[q*5,.46,f*2.95],.058]);
  }
  if([0,1].includes(l.ch))garden(g,l);
  else for(const d of sides)for(let j=-2;j<=2;j++){
    const x=d*5.05,z=j*1.42;
    if(l.ch===2)blob(g,j%2?red:milk,[[x,.14,z],[.38,.44,.71],null,8]);
    if(l.ch===3)box(g,j%2?jade:c,[[x,.18,z],[.54,.45,1.31],.1]);
    if(l.ch===4)star(g,j%2?glow:ice,[[x,.45,z],.31,5]);
  }
}
function shapes(g,p,style){
  const {w,d}=p;
  if(style==='train'){
    box(g,0x1a4d5d,[[0,-2.34,0],[w-.14,3.54,d-.22],.26]);
    for(const q of sides){
      box(g,glow,[[q*.71,-1.82,d*.5-.086],[.99,1.01,.1],.05]);
      box(g,brass,[[q*1.21,-4.21,0],[.19,.21,d+2]]);
      for(let j=-1;j<=1;j++)box(g,glow,[[q*(w*.5-.051),-1.82,j*1.4],[.11,1.02,.87],.05]);
    }return;
  }
  if(['leaf','flower','parasol','cloud','candy','cake','bubble'].includes(style)){
    const color=({leaf:0x65aa79,flower:0xf5919b,parasol:red,candy:0xff8c95,bubble:0x6cddec})[style]||milk;
    radial(10,(u,v,a,i)=>blob(g,i%2&&style==='parasol'?milk:color,[[u*(w/2-.23),-.52,v*(d/2-.23)],[.64,.43,.83],[0,-a,0],9]));
  }
  if(style==='mail'||style==='kite')for(const q of sides)rod(g,red,[[q*(w*.5-.14),.022,-d*.41],[0,.022,.48],.045]);
  if(style==='book'){box(g,milk,[[0,-.53,0],[w+.02,.46,d+.03]]);box(g,red,[[w*.21,-.28,d*.51],[.39,.57,.11]])}
  if(style==='meteor'||style==='gem')drum(g,0x624878,[[0,-1.81,0],1.96,.28,2.07,6]);
  if(style==='star')radial(5,(x,z)=>star(g,glow,[[1.38*x,-.64,1.38*z],.32]));
  if(style==='dock'||style==='wood')for(const q of sides)drum(g,0x723647,[[q*1.32,-1.09,0],.32,.29,d+.12,10,[1.57,0,0]]);
}
function portal(g){
  for(const d of sides){
    box(g,ink,[[d*2.3,1.69,-1.88],[.48,3.48,.52],.12]);
    for(const y of [.24,2.84,3.39])box(g,brass,[[d*2.3,y,-1.88],[.65,.24,.66],.08]);
    lantern(g,[d*2.96,1.34,-1.88]);
  }
  torus(g,ink,[[0,3.41,-1.88],2.3,.26,null,Math.PI]);torus(g,glow,[[0,3.41,-1.88],2.06,.069,null,Math.PI]);
  star(g,brass,[[0,5.75,-1.52],.92,5]);star(g,glow,[[0,5.75,-1.38],.58,5]);
  torus(g,glow,[[0,.081,0],1.82,.064,flat]);
}
function accent(g,p,c){
  torus(g,c,[[0,.046,0],1.11,.056,flat]);
  if(p.kind==='slam')bloom(g,milk,[0,.066,0,.85,-1.57]);
  else if(p.kind==='knock')lantern(g,[1.36,.51,-1.36],c);
  else for(const q of sides)for(const z of [-.21,.27])rod(g,c,[[0,.08,z-.26],[q*.47,.08,z+.12],.075]);
  if(['spring','lift','wind'].includes(p.kind)){
    for(let n=0;n<3;n++)torus(g,c,[[0,-.86-n*.4,0],1.35-n*.23,.072,flat]);
  }
}
function slab(root,l,{n,p,i}){
  const g=group(root,l.deck+'_'+n+(p.split?'_'+i:'')),style=frame(g,p,l),c=p.split?lights[i]:glow;
  g.userData={row:n,kind:p.kind,width:p.w,depth:p.d,channel:p.split?i:'both'};
  if(p.big){plaza(g,l);if(p.kind!=='end')scenery(g,l)}else{shapes(g,p,style);accent(g,p,c)}
  if(p.kind==='end')portal(g);
  bake(g);
  const raise=p.big&&!['start','end','wings'].includes(p.kind)?barrier(g,p):null;
  const pick=star(g,c,[[0,.68,0],.38,5]);
  const ring=p.kind==='rush'?torus(root,c,[[0,0,0],1.64,.132]):null;
  const beacon=p.kind==='knock'?blob(g,c,[[1.36,1.91,-1.36],[.21,.21,.21]]):null;
  return (s,me,t)=>{
    raise?.(s,me,t);
    const a=tile(s,i,n),role=a.split?i:me,cat=s.cats[role];
    const visible=!apart(s)||!p.split||me===i;
    g.visible=visible&&Math.abs(a.z-s.cats[me].z)<57;
    const live=playable(s,role,n);
    g.position.set(a.x,a.y,a.z);
    if(beacon)beacon.visible=s.cats[1-i].hit>=n;
    if(ring){const h=hoop(tile(s,i,n-1),a);ring.position.set(h.x,h.y,h.z);ring.visible=g.visible&&cat.through!==n}
    pick.visible=live&&n>0&&n<last(s)&&!(cat.stars&1<<n);
    pick.position.y=.78+.11*Math.sin(t*3+n);pick.rotation.y=t*2.42;
  };
}
export function decks(root,l){
  const list=[];
  if(l.index===39)track(root,l);
  l.rows.forEach((p,n)=>{for(let i=0;i<=(p.split?1:0);i++)list.push(slab(root,l,{p,n,i}))});
  return (s,me,t)=>list.forEach(draw=>draw(s,me,t));
}
