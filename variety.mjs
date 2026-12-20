import {clamp,onTop,near,FPS,names} from './physics.mjs';
export const varietyStage=g=>!!g&&'O234567890'.includes(g.type);
const totals={O:5,2:5,3:3,4:6,5:3,6:3,7:2,8:3,9:2,0:3};
const both=mask=>(mask&1)+(mask>>1&1);
const at=(cat,point,r=1)=>onTop(cat,point,r);

// All coordinates are world coordinates. Mutations belong to varietyTick or varietySignal only.
export function varietyView(s,g){
 const k=s.gate,[a,b]=s.cats,x=g.x,t=g.type,total=totals[t],n=Math.min(k.seq,total-1);
 let points=[],obj=null,goal=null,extra={},progress=k.seq;
 switch(t){
 case 'O':{
  const mid=k.tray??x-2.5;
  points=[[mid,-1.35],[mid,1.35]];obj=[mid,0];goal=[x+2.5,0];extra={carry:!!k.carry,tilt:a.x-b.x};progress=clamp(mid-x+2.5,0,5);break
 }
 case '2':{
  const angle=-Math.PI/2+n*Math.PI/2;
  obj=[x,0];points=[1,-1].map(sign=>[x+sign*Math.cos(angle)*2.65,sign*Math.sin(angle)*2.65]);extra={angle};break
 }
 case '3':points=[[x+2.6,-2.3],[x-2.45,2.55],[x+2.25,.4]];obj=[a.x,b.z];goal=points[n];break;
 case '4':{
  points=[[x-2.7,-2.35],[x+2.7,-2.35],[x+2.7,2.35],[x-2.7,2.35]];
  const order=[k.first,k.second,k.third].slice(0,Math.min(3,k.seq));
  extra={order,echo:k.seq>=3,replay:s.t<k.replayUntil};break
 }
 case '5':points=[[x-2.75,-2.25],[x+2.75,2.25],[x-2.8,2.35],[x+2.8,-2.35]];extra={swapped:!!k.swapped,mask:k.mask};progress=Number(extra.swapped)+both(k.mask);break;
 case '6':points=[[x-2.4,-1.1],[x+2.7,-1.6],[x+.4,2.3]];goal=points[n];break;
 case '7':obj=[k.ballX??x-2.1,k.ballZ??0];goal=[x+2.5,0];extra={mask:k.mask};progress=both(k.mask);break;
 case '8':points=[-2.35,2.3,-1.2].flatMap((z,i)=>[[x-2.55,z],[x+.35+1.72*i,z]]);goal=points[2*n+1];extra={shade:a.z};break;
 case '9':extra={beat:k.beat||0,interval:k.interval||0,elapsed:s.t-(k.pulseAt??s.t)};break;
 case '0':points=[[x-2.8,-2.4],[x+2.8,2.4]];goal=[x,0];extra={mask:k.mask,turns:[k.turn0??1,k.turn1??2]};progress=both(k.mask);break;
 }
 return {points,obj,goal,progress:k.fixed?total:progress,total,extra};
}

export function varietyLabel(s,g,i){
 const k=s.gate;
 if(g.type==='4'&&k.seq>=3)return '回看';
 if(g.type==='7')return i?'吸引':'推球';
 if(g.type==='0'&&(k.mask&1<<i))return '旋转';
 return '呼唤';
}
export function varietySignal(s,g,i){
 const k=s.gate,p=s.cats[i];
 if(g.type==='4'&&k.seq>=3){k.replayUntil=s.t+360;return 'note'}
 if(g.type==='0'&&(k.mask&1<<i)){
  const key=i?'turn1':'turn0';k[key]=Math.max(0,(k[key]??i+1)-1);return 'note'
 }
 if(g.type==='7'&&p.on&&!k.rolling&&k.mask!==(1<<i)){
  const {obj,goal}=varietyView(s,g),dx=p.x-obj[0],dz=p.z-obj[1],d=Math.hypot(dx,dz);
  if(d<.35||d>(i?4.2:2.15)||i&&Math.hypot(p.x-goal[0],p.z-goal[1])>1.9)return 'call';
  const gx=goal[0]-obj[0],gz=goal[1]-obj[1],dist=Math.hypot(gx,gz),sign=i?1:-1;
  if(sign*(dx*gx+dz*gz)<.52*d*dist)return 'call';
  const force=sign*Math.min(2.3,dist)/d;
  Object.assign(k,{ballX:obj[0],ballZ:obj[1],vx:dx*force/44,vz:dz*force/44,rolling:44,mask:k.mask|1<<i});return 'note'
 }
 return 'call';
}
function lineHit(a,b,goal){
 const dx=b.x-a.x,dz=b.z-a.z,span=dx*dx+dz*dz;
 if(span<4||span>29)return false;
 const f=((goal[0]-a.x)*dx+(goal[1]-a.z)*dz)/span;
 return f>.22&&f<.78&&Math.hypot(a.x+dx*f-goal[0],a.z+dz*f-goal[1])<.58
}
function carryCake(s,g,v,emit){
 const k=s.gate,[a,b]=s.cats;
 if(!k.carry){if(s.cats.every((p,i)=>at(p,v.points[i],1))){k.carry=true;emit('note',0)}return false}
 // A tilted tray checks the leading carrier. Dropping it preserves the last balanced position.
 if(!s.cats.every((p,i)=>p.on&&Math.abs(p.z-v.points[i][1])<1.1&&p.x>=v.obj[0]-1.2)){
  k.carry=false;return false
 }
 const lead=a.x>b.x?a:b,lag=lead===a?b:a;
 if(lead.x>lag.x+1.5){lead.x=lag.x+1.5;lead.dx=0}
 k.tray=Math.max(v.obj[0],Math.min(a.x,b.x));
 return k.tray>=v.goal[0]-.38
}
function footprints(s,v,emit){
 const k=s.gate,i=Number(v.extra.echo),p=s.cats[i],index=v.points.findIndex(pt=>at(p,pt,.9));
 if(index<0){k.tile=-1;return false}
 if(k.tile===index)return false;
 k.tile=index;
 if(!i){
  if(v.extra.order.includes(index))return false;
  k[['first','second','third'][k.seq]]=index;
  if(k.seq===2){k.tile=-1;k.replayUntil=s.t+170}
 }else if(index!==v.extra.order[k.seq-3]){k.wrongUntil=s.t+100;return false}
 k.seq++;emit('note',i);return k.seq===v.total
}
function rhythm(s,v,emit){
 const k=s.gate,{beat,elapsed,interval}=v.extra,i=beat<2?0:1;
 // Detect the take-off edge, not airborne duration or a held jump button.
 const airborne=s.cats.reduce((bits,p,j)=>bits|(!p.on?1<<j:0),0),rising=airborne&~(k.airborne||0);k.airborne=airborne;
 if(!(rising&1<<i)||s.cats[i].vy<=0)return false;
 if(beat===1)k.interval=clamp(elapsed,80,360);
 if(beat===3){
  if(Math.abs(elapsed-interval)>36){k.beat=2;k.wrongUntil=s.t+120;return false}
  k.seq++
 }
 k.beat=(beat+1)%4;k.pulseAt=s.t;emit('note',i);return k.seq===v.total
}
export function varietyTick(s,g,emit){
 const k=s.gate,[a,b]=s.cats,v=varietyView(s,g),{points,obj,goal,total}=v;
 const advance=i=>{k.seq++;emit('note',i);return k.seq===total};
 let done=false;
 switch(g.type){
 case 'O':done=carryCake(s,g,v,emit);break;
 case '2':if(at(a,points[0],1.05)&&at(b,points[1],1.05))done=advance(0);break;
 case '3':if(a.on&&b.on&&Math.hypot(obj[0]-goal[0],obj[1]-goal[1])<.85)done=advance(1);break;
 case '4':done=footprints(s,v,emit);break;
 case '5':
  if(!k.swapped){
   if(at(a,points[0])&&at(b,points[1])){
    s.cats.forEach((p,i)=>Object.assign(p,{x:points[1-i][0],z:points[1-i][1],dx:0,dz:0,burst:0}));k.swapped=true;emit('exchange',0)
   }break
  }
  for(let i=0;i<2;i++)if(!(k.mask&1<<i)&&at(s.cats[i],points[2+i])){k.mask|=1<<i;emit('note',i)}
  done=k.mask===3;break;
 case '6':{
  // Each player must help position the line before the first star lights up.
  if(Math.hypot(a.dx,a.dz)>.1)k.mask|=1;
  if(Math.hypot(b.dx,b.dz)>.1)k.mask|=2;
  if(k.mask===3&&a.on&&b.on&&lineHit(a,b,goal))done=advance(0);break
 }
 case '7':
  if(k.rolling){k.ballX=clamp(k.ballX+k.vx,g.x-3.35,g.x+3.35);k.ballZ=clamp(k.ballZ+k.vz,-3.1,3.1);k.rolling--}
  done=!k.rolling&&k.mask===3&&Math.hypot(k.ballX-goal[0],k.ballZ-goal[1])<.85;break;
 case '8':{
  const covered=a.on&&a.x<g.x-.85&&Math.abs(a.z-b.z)<1.16;
  if(covered&&at(b,goal,1.05))done=advance(1);
  break
 }
 case '9':done=rhythm(s,v,emit);break;
 case '0':
  for(let i=0;i<2;i++)if(!(k.mask&1<<i)&&at(s.cats[i],points[i])){k.mask|=1<<i;emit('note',i)}
  done=k.mask===3&&!v.extra.turns.some(Boolean)&&at(a,goal,1.15)&&at(b,goal,1.15)&&near(a,[b.x,b.z],1.65);break;
 }
 if(done){k.fixed=k.open=true;emit('open',0)}
}

export function varietyGuide(s,g,i,info){
 const k=s.gate,v=varietyView(s,g),{points,obj,goal,extra:e}=v,p=s.cats[i],pair=s.cats[1-i];
 const count=`${k.seq+1}/${v.total}`,here=[p.x,p.z],other=names[1-i];
 switch(g.type){
 case 'O':{
  if(!e.carry)return info(points[i],'把手',at(p,points[i])?`等${other}握住另一边`:'走到自己的把手，两人抬起蛋糕');
  const wait=p.x-pair.x>1.18;
  return info([goal[0],points[i][1]],'送达线',wait?(s.trial?.solo?'换人，跟上另一边':'放慢脚步，等搭档跟上'):'保持上下间距，一起慢慢向右走')
 }
 case '2':return info(points[i],`转轮 ${count}`,at(p,points[i],1.05)?`稳住手柄，等${other}`:'沿顺时针转到下一根手柄');
 case '3':return info(i?[p.x,goal[1]]:[goal[0],p.z],`风筝 ${count}`,i?'你上下移动，怡怡管左右，穿过风环':'你左右移动，月月管上下，穿过风环');
 case '4':{
  const code=e.order.map(j=>j+1).join(' → ');
  if(!e.echo)return info(i?here:points.find((_,j)=>!e.order.includes(j)),`脚印 ${k.seq}/3`,i?`记住怡怡的顺序 ${code}`:'任选三块不同的砖，留下脚印');
  const tip=e.replay?`顺序 ${code}`:s.t<k.wrongUntil?'踩错了，前面还在，按「回看」':i?'按相同顺序踩砖，忘了按「回看」':`等月月复现 ${code}`;
  return info(here,`复现 ${k.seq-3}/3`,tip)
 }
 case '5':return !e.swapped?info(points[i],'换位门','两人各进一扇门，交换位置'):info(points[i+2],k.mask&1<<i?'已拿钥匙':'钥匙',k.mask&1<<i?`等${other}拿钥匙`:'沿交换后的路线走到另一头拿钥匙');
 case '6':return info([goal[0],goal[1]+(i?1.6:-1.6)],`牵线 ${count}`,i?'站到星星下方，让绳子扫过星星':'站到星星上方，让绳子扫过星星');
 case '7':{
  const dx=goal[0]-obj[0],dz=goal[1]-obj[1],d=Math.hypot(dx,dz),factor=(i?Math.min(3.95,d+.5):-1.3)/Math.max(.01,d);
  const target=[clamp(obj[0]+dx*factor,g.x-4.7,g.x+4.7),clamp(obj[1]+dz*factor,-4.3,4.3)];
  if(k.rolling)return info(goal,'球洞','等球停稳再施力');
  if(k.mask===(1<<i))return info(goal,'球洞',`轮到${other}${i?'推球':'吸引'}，两人都要出力`);
  return info(target,i?'吸引位':'推球位',i?'到球洞那一侧，按「吸引」E 拉球':'站在球后方，按「推球」E 推向洞口')
 }
 case '8':return info(points[k.seq*2+i],`光带 ${count}`,i?'跟着影子过光带，走到下一处':'在左侧移动遮光板，给月月留出阴影');
 case '9':{
  const player=e.beat<2?0:1,interval=(e.interval/FPS).toFixed(1),elapsed=(e.elapsed/FPS).toFixed(1);
  const prompt=['跳两次出拍，间隔约一到两秒',`已过 ${elapsed} 秒，再跳一下定拍`,`跳两次跟拍，间隔 ${interval} 秒`,`${elapsed} / ${interval} 秒，到点再跳`][e.beat];
  const retry=i===1&&e.beat===2&&s.t<k.wrongUntil;
  return info(here,`节拍 ${count}`,retry?`再试一次，间隔 ${interval} 秒`:i===player?prompt:`听${names[player]}的两次跳跃`)
 }
 case '0':{
  if(!(k.mask&1<<i))return info(points[i],'半块拼图','捡起属于自己的半块拼图');
  if(e.turns[i])return info(here,'转正',`按「旋转」E 还需 ${e.turns[i]} 次${e.turns[i]>1?'，间隔一秒':''}`);
  return info(goal,'拼合','拼图已转正，靠在一起合成星图')
 }
 }
}
