import {FPS,clamp} from './physics.mjs';
export const length=118, bank=6.4, strokeGap=33;
const bends=[[0,0],[12,0],[25,2.15],[41,2.15],[59,-2.5],[76,4],[97,-4.7],[115,0]];
export function center(d){const j=bends.findIndex(a=>a[0]>d);if(j<=0)return 0;const [a,x]=bends[j-1],[b,y]=bends[j],u=(d-a)/(b-a);return x+(y-x)*u*u*(3-2*u)}
export const gates=[12,31,53,75,96,113].map((d,i)=>({d,x:center(d)+[0,.65,-.65,.65,-.65,0][i]}));
export const splitWidth=d=>d<36||d>68?0:Math.min(1,(d-36)/8,(68-d)/8)*4.15;
export const branchX=(d,side)=>center(d)+splitWidth(d)*side;
export const currentAt=d=>d>=22&&d<45?1:d>=45&&d<65?-1:0;
export function markFork(s,i,dir){const b=s.boat;if(!b||b.d<17||b.d>=37||![-1,1].includes(dir))return;b.marks[i]=dir}
export function newBoat(){return {fork:0,prize:false,marks:[0,0],d:0,x:0,angle:0,turn:0,speed:0,last:[-900,-900],power:[0,0],strokes:[0,0],paired:-999,sync:0,visit:0,bankAt:-999,foam:0}}
export function paddle(s,id,emit=()=>{}){
 const b=s.boat;if(!b||s.won||(id!==0&&id!==1)||s.t-b.last[id]<strokeGap)return;
 b.last[id]=s.t;b.strokes[id]++;b.power[id]+=1;
 b.speed=Math.min(6.8,b.speed+1.14);b.turn+=id===0?.72:-.72;
 if(Math.abs(b.last[0]-b.last[1])<=24&&Math.min(...b.last)>b.paired){
  b.paired=s.t;b.sync++;b.speed=Math.min(7.7,b.speed+1.05);b.turn*=.25;b.foam=1;emit('duet',id)
 }
}
export function sail(s,emit){
 const b=s.boat,t=++s.t,dt=1/FPS;
 b.speed*=1-1.03*dt;b.turn*=1-3.05*dt;b.foam=Math.max(0,b.foam-dt*1.35);
 for(let i=0;i<2;i++)b.power[i]*=1-1.9*dt;
 const paired=t-Math.min(...b.last)<2.1*FPS;
 b.angle=clamp(b.angle*(1-.73*dt)+b.turn*dt,-1.09,1.09);
 const advance=b.speed*dt*(paired?1:.23);
 // A single paddle can aim the bow, but needs its partner to keep travelling.
 b.d=Math.min(length,b.d+advance*Math.cos(b.angle)*(paired?1:Math.max(0,1-(t-Math.min(...b.last))/355)));
 b.x+=b.speed*dt*Math.sin(b.angle);
 b.x+=currentAt(b.d)*advance*.065;
 if(!b.fork&&b.d>=37){b.fork=Math.sign(b.x-center(b.d))||1;emit('forked',0)}
 if(b.fork&&b.d<68){
  const offset=splitWidth(b.d),side=b.fork;
  if((b.x-center(b.d))*side<offset*.68){b.x=center(b.d)+side*offset*.68;b.angle=side*.12}
 }
 const dx=b.x-center(b.d),side=Math.sign(dx),limit=bank-1.42+splitWidth(b.d)*.45;
 if(Math.abs(dx)>limit){
  b.x=center(b.d)+side*limit;b.turn=-side*.43;b.angle=-side*.32;
  if(t-b.bankAt>85)b.speed*=.58;
  if(t-b.bankAt>85){b.bankAt=t;emit('bank',0)}
 }
 const gate=gates[b.visit];if(gate&&b.d>=gate.d){const target=b.visit===2?branchX(gate.d,b.fork):gate.x;
  if(Math.abs(b.x-target)<2.12){s.found|=1<<b.visit;b.speed=7.7;emit('lantern',b.visit)}
  if(b.visit===2){b.prize=true;emit('prize',0)}b.visit++}
 if(b.d>=length){s.won=true;emit('win',0)}
}
export function navigation(s,role=2){
 const b=s.boat,g=gates[b.visit];
 if(b.d>=17&&b.d<37){if(role===0)return '左捞荷灯，右遇星鱼 · 标记想去的方向';if(role===1)return '水流向右 · 左转多划右桨，右转多划左桨';return '左荷灯 · 右星鱼，右桨加快向左转'}
 if(b.d>=37&&b.d<64)return b.fork<0?'沿荷花灯穿过水道':'跟着金色小鱼划向灯门';
 if(!b.strokes[0]||!b.strokes[1])return b.strokes[0]||b.strokes[1]?`等${b.strokes[0]?'月月划右桨':'怡怡划左桨'}，一起出发`:'一人一桨，试试同时点一下';
 if(s.t-b.bankAt<90)return '岸边轻轻推了你们一把';
 if(s.t-Math.min(...b.last)>2.1*FPS)return '两边一起划，让小船继续前进';
 const ahead=Math.min(g?.d??length,b.d+8),target=(g&&g.d-b.d<9?g.x:center(ahead)),delta=target-b.x-Math.sin(b.angle)*Math.min(5,ahead-b.d);
 if(Math.abs(delta)>1.12)return delta>0?'向右转 · 怡怡多划一下':'向左转 · 月月多划一下';
 return !g?'前面就是水上邮局！':b.foam>.22?'好默契！同拍加速中':'两边同拍，穿过灯门'
}
