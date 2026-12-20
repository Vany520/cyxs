import assert from 'node:assert/strict';
import {paddle,gates,center,branchX} from '../river.mjs';
import {create,step,action,signal,current,combination,stepsFor,blocks,guide,starsFor,count} from '../adventure.mjs';
import {levels,isHold} from '../levels.mjs';
import {restartRun,tickRun,riddleFor,solve} from '../extreme.mjs';
import {validRule,permutations,paths,flip} from '../riddles.mjs';
import {tossView} from '../toss.mjs';
import {traverse} from './sky.mjs';
const solo=process.env.SOLO==='1';let r;
import {varietyStage,varietyView} from '../variety.mjs';
const specials=[[24,'V'],[27,'O'],[30,'2'],[34,'3'],[38,'4'],[40,'5'],[42,'6'],[45,'7'],[47,'8'],[48,'9'],[50,'0']];
assert.deepEqual(levels.flatMap(l=>l.stations.filter(g=>varietyStage(g)||'VQZ'.includes(g.type)).map(g=>[l.index,g.type])),specials);
for(const [index,type] of specials)assert.equal(levels[index-1].stations[0].type,type);
function unlock(){if(!r.puzzle)return;const q=riddleFor(r,0),w=riddleFor(r,1),list=[q.sides[0],w.sides[1]];let answer;
 if(q.kind===1){const bits=list[0].map((j,i)=>j<0?list[1][i]:j);for(let k=0;k<512;k++){let seq=bits.map((_,i)=>i).filter(j=>k>>j&1);if(seq.reduce(flip,bits).every(v=>v===1)){answer=seq;break}}}
 else if(q.kind===2)answer=paths(q.n,list.flat())[0];else answer=permutations(q.n).find(p=>list.flat().every(c=>validRule(c,p)));
 for(const id of [0,1])solve(r,id,{op:'solve',answer,revision:q.revision,stage:s.stage,round:1});assert(!r.puzzle);run(240)}
assert.deepEqual(levels.map(l=>l.index),Array.from({length:50},(_,i)=>i+1));
const quiet=()=>({x:0,z:0,held:false});let s,axes,events,g;let failed=[],laps=[];const p=i=>s.cats[i];
function run(t){for(let j=0;j<t&&!s.won;j++){tickRun(r,axes,(ev,i)=>events.push(ev+':'+i));if(s.t>45000)throw Error('too long')}}
function release(i){axes[i]=quiet()}
function move(i,x,z,speed=1){const a=p(i),dx=x-a.x,dz=z-a.z,n=Math.hypot(dx,dz);const ticks=Math.max(2,Math.round(n/6.5*120/speed));if(n>.035){axes[i]={x:dx/n*speed,z:dz/n*speed,held:false};run(ticks);release(i);run(19)}}
function go(i,[x,z]){move(i,x,z);if(!r.puzzle&&!s.won&&Math.hypot(p(i).x-x,p(i).z-z)>.43)throw Error('miss '+[x,z])}
function jump(i,x=0,z=0,n=0,held=30,boost=false){action(p(i),'jump');axes[i]={x,z,held:true};for(let j=0;j<143;j++){if(j===held)axes[i].held=false;if(j===n){axes[i].x=0;axes[i].z=0}if(boost&&j===28)action(p(i),'dash');run(1);if(j>30&&p(i).on)break}release(i);run(20)}
function arrive(i,x,z){const a=p(i),dx=x-a.x,dz=z-a.z,n=Math.hypot(dx,dz);jump(i,dx/n,dz/n,Math.round(n*120/6.5),34);if(!a.on||(!r.puzzle&&Math.hypot(a.x-x,a.z-z)>.86))throw Error('miss jump '+[x,z]+' to '+[a.x,a.z,a.y])}
function cross(i){const {x,route:r,sign,lane}=g;const z=r==='x'?(i?1:-1)*sign*2:r==='m'?lane*.61:lane;
 go(i,[x+4.84,z]);
 if(r==='b'&&s.gate.crack.some(Boolean))run(335);
 if(r==='f'){for(let a=0;a<700&&blocks(s)[0].x>x+6.86;a++)run(1);move(i,x+6.65,z);for(let j=0;j<710&&p(i).x<x+12;j++)run(1);if(p(i).x<x+11.2)throw Error('miss ferry');}
 if(r==='p'||r==='z'||r==='m'||r==='v'){
  if('vz'.includes(r))go(i,[x+4.85,blocks(s)[0].z]);for(const b of blocks(s)){if(r==='z'&&b.x>x+9)go(i,[x+8.2,sign*.51]);arrive(i,b.x,r==='m'?z:b.z)}arrive(i,x+14.73,'vz'.includes(r)?p(i).z:lane)
 }
 if(r==='d'){go(i,[x+6.39,z]);jump(i,1,0,91,48,true);if(p(i).x<x+12.1)throw Error('dash short')}
 if('r=x'.includes(r)){go(i,[x+7.47,z]);arrive(i,x+11.38,z)}
 if(r.puzzle){assert(p(i).on&&p(i).x>=x+13.8);return}if(r==='f'){move(i,x+15.65,z);assert(p(i).on&&p(i).x>x+13.8&&p(i).x<x+18,'miss landing')}else go(i,[x+15.65,r==='v'?p(i).z:z]);
}
function variety(){
 const view=()=>varietyView(s,g),{points,goal}=view(),pair=pts=>{go(0,pts[0]);go(1,pts[1]);run(25)};
 switch(g.type){
 case 'O':
  pair(points);assert(view().extra.carry);
  for(let i=1;i<=8;i++)for(const id of [0,1])move(id,points[id][0]+i*.625,points[id][1],.55);
  break;
 case '2':
  for(let n=0;n<5;n++){pair(view().points);assert.equal(view().progress,n+1)}break;
 case '3':
  for(const [x,z] of points)pair([[x,-2.6],[g.x+1,z]]);break;
 case '4':{
  const order=[3,0,1];for(const j of order)go(0,points[j]);
  assert.deepEqual(view().extra.order,order);assert(view().extra.echo);
  go(1,points[2]);assert(!s.gate.fixed);signal(s,1);assert(view().extra.replay);
  for(const j of order)go(1,points[j]);break
 }
 case '5':
  go(0,points[0]);move(1,...points[1]);assert(view().extra.swapped);
  for(const i of [0,1]){assert(Math.hypot(p(i).x-points[1-i][0],p(i).z-points[1-i][1])<1);go(i,points[2+i])}break;
 case '6':
  for(const [x,z] of points)pair([[x,z-1.6],[x,z+1.6]]);break;
 case '7':{
  const [x,z]=view().obj;go(0,[x-1.3,z]);go(1,[g.x+3,z]);
  assert.equal(signal(s,1),'call');assert.equal(signal(s,0),'note');run(100);assert(!s.gate.fixed);
  assert.equal(signal(s,1),'note');run(100);break
 }
 case '8':
  for(let n=0;n<3;n++)pair(points.slice(n*2,n*2+2));break;
 case '9':
  for(let n=0;n<2;n++){
   const beat=145+n*20;
   for(const id of [0,0]){action(p(id),'jump');run(beat)}
   if(!n){action(p(1),'jump');run(beat+60);action(p(1),'jump');run(beat);assert.equal(view().extra.beat,2);assert.equal(view().progress,0)}
   for(const id of [1,1]){action(p(id),'jump');run(beat)}
   assert.equal(view().progress,n+1)
  }break;
 case '0':
  pair(points);assert.equal(view().extra.mask,3);
  for(const id of [0,1])for(let n=view().extra.turns[id];n>0;n--){signal(s,id);run(90)}
  assert.deepEqual(view().extra.turns,[0,0]);pair([goal,goal]);break;
 }
 assert(s.gate.open&&s.gate.fixed,JSON.stringify(view()));
}
function encounter(){unlock();const {type:t,lead:a,pads}=g,b=1-a,seq=s.stage;
 if(varietyStage(g))variety();
 if(t==='V'){
  const view=()=>tossView(s,g), phase=expected=>assert.equal(view().phase,expected);
  phase('pickup');go(b,view().item);phase('ready');
  go(a,view().start);go(b,view().start);
  signal(s,b);phase('ready');assert.equal(signal(s,a),'toss');phase('flight');
  axes[b].z=t==='Q'?g.sign:-g.sign;run(216);release(b);
  phase('ready');assert(s.gate.miss);assert.equal(s.stage,seq);
  assert.equal(signal(s,a),'toss');phase('flight');
  for(let j=0;j<216;j++){
   if(t==='Q')axes[b].z=j<80?-g.sign:0;
   if(t==='Z')axes[b].z=Math.max(-1,Math.min(1,4*(view().target[1]-p(b).z)));
   run(1);
  }
  release(b);phase('landed');assert.equal(s.stage,seq);
  go(a,view().anchor);go(b,view().socket);
  signal(s,a);phase('landed');signal(s,b);phase('pull');run(120);
  if(s.stage===seq){phase('done');for(const i of [a,b])if(p(i).x<g.x+13.8)go(i,[g.x+15,p(i).z])}
  assert.equal(s.stage,seq+1);assert(s.cats.every(cat=>cat.on&&cat.x>=g.x+13.8));return
 }
 if('IK'.includes(t)){
  const {sign,x}=g;for(let n=0;n<2;n++){const z=sign*(n?1.12:-1.12);go(a,[x+2.55,z*1.85]);if(!n)go(b,[x+4.83,z]);else go(b,[x+8.46,sign*-.52]);arrive(b,x+(n?11.22:7.78),z);assert.equal(s.gate.seq,n+1)}
  const z=sign*1.12;arrive(b,x+14.5,z);go(a,[x+4.85,-z]);arrive(a,x+7.78,-z);go(a,[x+8.46,sign*-.52]);arrive(a,x+11.22,z);arrive(a,x+14.5,z);assert.equal(s.stage,seq+1);return
 }
 if(t==='Y'){
  for(let n=0;n<2;n++){let j=1-n,px=j?1.9:-1.9;go(j,[px,0]);go(n,[-px,0]);jump(n);assert(s.gate.flight);axes[j].z=n?-1:1;run(28);release(j);run(99);assert(s.gate.choice);go(n,[px,n?-1.55:1.55]);run(75);assert.equal(s.gate.seq,n+1)}
 }
 if(isHold(g)){go(a,g.anchor);cross(b);go(b,g.far);assert(s.gate.fixed);cross(a);return}
 if(t==='P'){go(0,pads[0]);go(1,pads[1]);run(105)}
 if(t==='J'||t==='D'){go(0,pads[0]);go(1,pads[1]);action(p(0),'jump');action(p(1),'jump');run(90)}
 if(t==='L')for(const i of [0,1]){go(i,[pads[i][0]-1.38,pads[i][1]]);axes[i].x=1;action(p(i),'dash');run(20);release(i);run(36)}
 if(t==='C'){if(s.trial.order){for(let j of s.trial.order){go(j%2,g.gems[j]);jump(j%2)}}else g.gems.forEach((pt,j)=>go(j%2,pt))}
 if('FG'.includes(t)){go(a,pads[a]);go(b,[g.x,0]);go(a,[g.x,0]);run(30);go(b,pads[b]);run(30)}
 if(t==='H'||t==='E')for(let n=0;n<3;n++){const pts=t==='H'?[g.pairs[n],g.pairs[n]]:combination(g,n);go(0,pts[0]);go(1,pts[1]);run(25)}
 if(t==='W')stepsFor(g).forEach((pt,j)=>go(j%2,pt));
 if('TU'.includes(t)){go(0,pads[0]);go(1,pads[1]);for(let n=0;n<4;n++)jump((a+n)%2)}
 if('SR'.includes(t)){go(a,pads[a]);go(b,pads[b]);action(p(a),'jump');run(80);action(p(b),'jump');run(136)}
 if('MN'.includes(t)){assert.equal(signal(s,a),'code');assert(s.gate.signaled);for(const d of g.notes){go(b,g.digits[d-1]);jump(b)}}
 if(!s.gate.fixed)throw Error('not unlocked '+JSON.stringify(s.gate));cross(0);cross(1);if(s.stage!==seq+1)throw Error('no checkpoint')
}
function first(){go(0,[3,-2]);go(1,[16.65,1.2]);go(0,[3,1.2]);for(let i=0;i<2;i++){go(i,[18+i*4,1.2]);go(i,[18+i*4,-.46]);arrive(i,18+i*4,-2.65);jump(i)}for(let i=0;i<2;i++){go(i,[23.1,-2.4]);arrive(i,26,-2.4);go(i,[26,-1]);arrive(i,30,-1);arrive(i,33.5,-1);go(i,[37.4,-1])}}
for(const l of levels){r={round:1};restartRun(r,l.index,solo,159);s=r.s;axes=[quiet(),quiet()];events=[];
 try{assert(!r.puzzle);if(s.sky){const v=traverse(r,solo?90:0);laps.push([l.index,s.t,count(s)]);console.log('3D',v.level,v.stars,'stars',v.flip,'air jumps');continue}if(s.boat){for(let j=0;j<120&&!s.won;j++){const b=s.boat,target=gates[b.visit],d=b.d;let dest=target&&target.d-d<9?target.x:center(d+7);if(d>=26&&d<37)dest=center(37)+(solo?-3:3);if(d>=37&&d<66)dest=branchX(d+6,b.fork);const e=dest-b.x-b.angle*4;if(e>-.8||s.t-b.last[0]>139)paddle(s,0);if(e<.8||s.t-b.last[1]>139)paddle(s,1);run(54)}assert(s.won);console.log('river',count(s),'of 6',s.boat.sync,'paired',s.boat.fork,'route');assert.equal(s.boat.fork,solo?-1:1);laps.push([13,s.t,count(s)]);continue}if(l.index===1)first();else{for(g of l.stations){assert.equal(current(s).n,g.n);for(let i=0;i<2;i++)assert(guide(s,i).place);encounter()}go(0,l.end);assert(!s.won);go(1,l.end)}
 action(p(0),'jump');action(p(1),'jump');run(20);assert(s.won);assert.equal(s.falls,0);assert(!('lives' in s.trial||'clock' in s.trial||'penalty' in s.trial));laps.push([l.index,s.t,count(s)]);
 }catch(e){failed.push(l.index);console.log('FAIL',l.index,l.name,g?.type,g?.route,s.stage,e.message,'pos',s.cats.map(v=>[v.x,v.y,v.z].map(v=>+v.toFixed(2))),'falls',s.falls,'tail',events.slice(-3))}}
console.log('Win count',laps.length,'/',levels.length,'Failed:',failed,'segments',levels.slice(1).reduce((a,v)=>a+v.stations.length,0));if(failed.length)process.exitCode=1;