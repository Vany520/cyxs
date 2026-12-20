import assert from 'node:assert/strict';
import {station,needsStamp,lastIndex,hoopAt,readySky} from '../sky.mjs';
import {signal,action,guide,count} from '../adventure.mjs';
import {tickRun} from '../extreme.mjs';

export function traverse(room,offset=0){
 const s=room.s, cs=s.cats, idle=()=>({x:0,z:0,held:false}),u=[idle(),idle()],stats={};
 const tick=(n=1)=>{for(let j=0;j<n;j++)tickRun(room,u,(ev,i)=>stats[ev]=(stats[ev]||0)+1)};
 const aim=(i,a,held=false)=>{const c=cs[i],x=a.x-c.x,z=a.z-c.z,len=Math.max(.76,Math.hypot(x,z));u[i]={x:x/len,z:z/len,held}};
 tick(offset);
 for(let n=1;n<=lastIndex(s);n++){
  if(s.level===39&&n===3){
   assert(!station(s,0,3).enabled&&!station(s,1,3).enabled);
   assert.equal(signal(s,0),'knock');tick(5);assert(!station(s,0,3).enabled&&station(s,1,3).enabled);
   assert.equal(signal(s,1),'knock');tick(5);assert(station(s,0,3).enabled)
  }
  for(const i of [0,1]){
   if(!needsStamp(s,i))continue;
   assert(!station(s,1-i,n).enabled);action(cs[i],'jump');u[i].held=true;tick(23);assert.equal(signal(s,i),'plunge');tick(42);u[i]=idle();assert.equal(cs[i].watered,n-1)
  }
  for(const i of [0,1]){
   const p=cs[i],dest=station(s,i,n);assert(dest.enabled);assert(guide(s,i).place);
   const rush=dest.kind==='rush',far=Math.hypot(p.x-dest.x,p.z-dest.z)>6.4;
   const start=s.t;
   action(p,'jump');let dashed=false;
   for(let f=0;f<420;f++){
    const a=station(s,i,n,s.t+Math.max(0,104-f));
    if(a.shared)a.x+=i?1:-1;
    if(rush&&!dashed&&Math.abs(p.z-hoopAt(s,i,n).z)<1.94){dashed=true;action(p,'dash')}
    if(!rush&&f===(dest.kind==='high'?61:37))action(p,'jump');
    if(!rush&&far&&f===69&&s.level!==46)action(p,'dash');
    aim(i,a,true);tick();if(f>12&&p.on)break
   }
   u[i]=idle();tick(16);
   assert.equal(p.pad,n,JSON.stringify({level:s.level,n,i,from:start,arrive:s.t,dest,p,stats}));
  }
 }
 assert(readySky(s));assert(!s.won);for(const p of cs)action(p,'jump');tick(20);assert(s.won);assert.equal(s.falls,0);
 assert(stats.flip>=2);if(s.level===39)assert.equal(stats.thread,4);if(s.level===28||s.level===15)assert.equal(stats.flower,4);
 return {level:s.level,seconds:s.t/120,stars:count(s),...stats}
}
