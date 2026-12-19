import {clamp,near,onTop,names} from './physics.mjs';
export const bookStage=g=>g?.type==='I'||g?.type==='K';
export const relayStage=g=>g?.type==='Y';
export const leafZ=(g,n)=>g.sign*(n?1.12:-1.12);
export const leafPos=(g,n)=>[g.x+(n===0?7.78:11.22),leafZ(g,n)];
export const lightPos=(g,n)=>[g.x+2.55,leafZ(g,n)*1.85];
export function leafBlocks(s,g){const k=s.gate;return [0,1].map(j=>{const [x,z]=leafPos(g,j),fixed=g.n<s.stage||j<k.seq;return {x,z,w:2.85,d:2.76,h:.25+j*.21,owner:fixed?-1:1-g.lead,down:!fixed&&(j!==k.seq||!(k.glowUntil>=s.t))}})}
export function leafTick(s,g,emit){const k=s.gate;if(k.fixed)return;
 const n=k.seq,a=g.lead,b=1-a,p=s.cats[b],at=lightPos(g,n),target=leafPos(g,n);
 if(onTop(s.cats[a],at,1.07)){
  if(!(k.glowUntil>=s.t))emit('illuminate',a);
  k.glowUntil=s.t+110
 }
 if(k.glowUntil>=s.t&&p.on&&Math.abs(p.y-(.25+n*.21))<.02&&near(p,target,2.1)){
  k.seq++;k.glowUntil=-1;emit('pinPage',b);
  if(k.seq===2){k.fixed=k.open=true;emit('open',a)}
 }
}
export const seat=(g,i)=>[g.x+(i?1.9:-1.9),0];
export const bell=(g,i,dir)=>[seat(g,i)[0],dir*1.55];
export function relayTick(s,g,emit){
 const k=s.gate;if(k.fixed)return;
 const a=k.seq,b=1-a,base=seat(g,a),load=seat(g,b),p=s.cats[a],q=s.cats[b];
 if(!k.flight){
  if(!onTop(p,base,1.22))k.compressed=false;
  if(k.compressed&&onTop(p,base,1.22)&&onTop(q,load,1.22)){
   k.flight=true;k.compressed=false;k.choice=0;k.airStart=s.t;
   Object.assign(q,{on:false,cut:true,vy:17.5,grace:0,buf:0,airDash:true});emit('launchCat',b)
  }
  return
 }
 if(q.y>2.85&&!k.choice){for(const dir of [-1,1])if(near(q,bell(g,b,dir),1.08)){k.choice=dir;k.mask|=1<<(a*2+Number(dir===1));emit('chime',b);break}}
 if(!q.on||s.t-k.airStart<12)return;
 const target=bell(g,b,k.choice||1);
 if(k.choice&&onTop(p,target,1.57)&&near(q,target,1.72)){
  k.seq++;k.flight=false;k.choice=0;emit('catch',a);
  if(k.seq>=2){k.fixed=k.open=true;emit('open',a)}
 }else if(k.choice){
  // A candy cushion keeps the catch available, including while the solo player changes cats.
  Object.assign(q,{x:target[0],z:target[1],dx:0,dz:0,on:false,vy:10.4,cut:true,grace:0});emit('cushion',b)
 }else{k.flight=false;emit('aimAgain',b)}
}
export function duoGuide(s,g,id){
 const k=s.gate;if(!g||k.fixed)return;
 const info=(at,what,place,y=0)=>({at,what,place,y,l:`${String(s.level).padStart(2,'0')}　${bookStage(g)?'借影铺路':'空中接力'} · ${k.seq+1}/2`});
 if(bookStage(g)){
  const n=k.seq,helper=g.lead===id,lit=k.glowUntil>=s.t,spot=leafPos(g,n);
  if(helper)return info(lightPos(g,n),lit?'照亮中':'移灯',lit?`站稳，等${names[1-id]}落在书影上`:`走到第 ${n+1} 盏灯旁，照亮书页`);
  if(!lit)return info(n?leafPos(g,0):[g.x+4.72,spot[1]],'候跳',`等${names[g.lead]}移灯，让书影亮起来`);
  return info(spot,'落在这里',n?'往另一侧斜跳，固定第二页':'走到岸边，长按跳上第一张书影',.5)
 }
 if(relayStage(g)){
  const a=k.seq,b=1-a;
  if(!k.flight){if(id===a)return info(seat(g,a),'压板',!onTop(s.cats[b],seat(g,b),1.22)?(s.trial.solo?`先切到${names[b]}，站上起飞板`:`站上踏板，等${names[b]}就位`):onTop(s.cats[a],seat(g,a),1.22)?'原地跳一下，把搭档弹起来':'站到下箭头处，再原地跳一下');
   return info(seat(g,b),'登板',s.trial.solo&&onTop(s.cats[b],seat(g,b),1.22)?`切换到${names[a]}，跳落压板`:'站稳等起飞，升空后向前或后选铃')}
  if(k.choice)return info(bell(g,b,k.choice),id===a?'接住':'等待',id===a?'跑到亮圈里，接住搭档':'棉花糖会托住你，等搭档接应');
  return info(seat(g,b),id===a?'接应':'选铃',id===a?'跟上搭档，准备接住':'向前或向后推摇杆，碰到任意铃',2.8)
 }
}
