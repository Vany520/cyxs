import {advance,halt} from './motion.mjs';
import {gap} from './path.mjs';
import {stageSpot} from './outings.mjs';

const half=Math.PI/2,turnRate=5.4,epsilon=.0001,stride=2.45;
const turns=[0,.25,-.25,.5,-.5,.75,-.75,1].map(t=>t*Math.PI);
const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const mid=(a,b)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
const offset=(a,dir,d)=>({x:a.x+d*Math.sin(dir),z:a.z+d*Math.cos(dir)});
const order=(w,by)=>[w.players[by],w.players[1-by]];
const side=seat=>seat?-1:1;
function preferred(action,by){
  if(action==='back')return Math.PI-.76*side(by);
  if(action==='cradle')return .32*side(by);
  return half*side(by);
}
function routes(area,[a,b],[x,y]){
  if(!area.free(x)||!area.free(y)||!area.clear(x,y))return;
  const first=area.route(a,x),second=area.route(b,y);
  if(first&&second)return [first,second];
}
// 在两人之间、各自脚边寻找一对不隔墙、都可到达的落脚点。
export function rendezvous({area,w},{by,action},distance){
  const actors=order(w,by),[a,b]=actors;
  if(action==='play'){
    const spot=stageSpot(w.current),dir=half*side(by);
    const paths=routes(area,actors,[offset(spot,dir,-distance/2),offset(spot,dir,distance/2)]);
    return paths?{actors,paths,dir}:null;
  }
  const initial=preferred(action,by);
  const facing=angle(a,b);
  const base=Math.cos(facing-initial)<-.4&&!['cradle','back'].includes(action)?facing:initial;
  for(const center of [mid(a,b),a,b]){
    for(const turn of turns){
      const dir=base+turn;
      const goals=[offset(center,dir,-distance/2),offset(center,dir,distance/2)];
      const paths=routes(area,actors,goals);
      if(paths)return {actors,paths,dir};
    }
  }
}
function anchor({action,by}){
  if(action==='back')return Math.PI;
  if(action==='cradle')return .22*side(by);
  return half*side(by);
}
export function poseTogether(w){
  const pair=w.pair,{dir,action,by}=pair,[a,b]=order(w,by);
  if(action==='play'){a.face=side(by)*.48;b.face=-a.face}
  else if(['hand','back','lean'].includes(action))a.face=b.face=dir-anchor(pair);
  else if(action==='cradle'){a.face=dir-anchor(pair);b.face=dir-half*side(by)}
  else if(action==='pat'){a.face=dir;b.face=dir-1.8*side(by)}
  else{a.face=dir;b.face=dir+Math.PI}
}
function rotate(dir,to,dt){
  const d=Math.atan2(Math.sin(to-dir),Math.cos(to-dir));
  return dir+Math.sign(d)*Math.min(turnRate*dt,Math.abs(d));
}
function step(area,[a,b],p){
  return area.free(p)&&area.clear(b,p)&&area.clear(a,p);
}
export function linkedStep(ctx,dt){
  const {w,area}=ctx,pair=w.pair,actors=order(w,pair.by),[a,b]=actors;
  const before={x:a.x,z:a.z,step:a.step},distance=gap(a,b);
  advance(ctx,a,dt);b.walking=false;
  if(gap(a,before)<epsilon)return poseTogether(w);
  const dir=rotate(pair.dir,angle(before,a)+anchor(pair),dt);
  let dest=offset(a,dir,distance);
  if(!step(area,actors,dest))dest=offset(a,pair.dir,distance);
  if(!step(area,actors,dest)){
    Object.assign(a,before);halt(a);return poseTogether(w);
  }
  b.step+=gap(b,dest)*stride;Object.assign(b,dest);b.walking=pair.action==='hand'&&a.walking;
  pair.dir=angle(a,b);poseTogether(w);
}
