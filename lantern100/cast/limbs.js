import {ball,bead,block,form,lock,part,patch,pipe,sides,stitch,tau} from './sculpt.js';
import {base,cream} from './coat.js';
import {bronze,gold,ivory,navy,strap,stud} from './notions.js';
import {cuff} from './trousers.js';

const oxblood=0x88411e,cocoa=0x613925,sole=0x442819;
const label=d=>d<0?'R':'L';
function heel(g,b){
  const w=b?38:50,z=b?65:79;
  const shape=([x,y,depth,c,shade])=>{
    const arch=8.9*Math.exp(-(((depth-6)/22)**2))+.58*Math.exp(-(((depth-66)/16)**2));
    const uplift=arch*Math.max(0,1-y/13)+Math.max(0,depth-z)*.186;
    return [x*(1+.074*Math.sin((depth-14)/z*1.72)),y+uplift,depth,c,shade];
  };
  form(g,'hide',[sole,[[1,.1,.1,0,17],[1,w*.76,z*.76,0,17],[1.3,w*.93,z*.93,0,17],
    [2.5,w*.98,z*.98,0,17],[11,w,z,0,17],[16,w*.97,z*.99,0,17],[16.2,w*.72,z*.75,0,17]],{shape,power:.74}]);
  block(g,'hide',[sole,[0,3.57,17-z*.681],[w*1.676,6.86,z*.581],3]);
  form(g,'hide',[b?0x5a3927:0x683b21,[[13,w,z,0,17],[15,w+.43,z+.51,0,17],
    [17,w-1,z-1,0,17]],{shape,power:.74}]);
}
function maryJane(g,d){
  const rows=[[15,45,77,0,17],[25,46,77,0,17],[36,46,74,0,16],[48,43,65,0,12],
    [52,42,51,0,7],[55,37,40,0,-6],[56,33,38,0,-8]];
  form(g,'hide',[oxblood,rows,{power:.77,n:48,tile:[2,1],shape:(p,a,v)=>{
    p[0]*=1.042+.08*Math.cos(a);p[1]-=Math.pow(v,3)*Math.max(0,Math.cos(a))*16;return p;
  }}]);
  ball(g,'fur',[cream,[0,51,4],[36.5,28,47],null,26]);
  const bridge=[[-42,36,31],[-34,59,31],[-17,69,31],[0,73,31],[17,69,31],[34,59,31],[42,36,31]];
  lock(g,'hide',[oxblood,bridge.map(p=>[...p,4.8,9.5]),2,{axis:[0,0,1],n:14,length:27}]);
  stitch(g,0xc17848,[bridge.map(([x,y,z])=>[x*1.076,y+3,z+5.7]),.55,4]);
  const ring=bead(g,'pin',[gold,[d*39,60,36],9.4,2.3,[0,d*.71,0]]);
  ring.rotation.x=-.49;
  ball(g,'brass',[0xffbc42,[d*39.6,60,39],[4,4,3],null,14]);
  for(const s of sides)pipe(g,'hide',[0x682e1d,[[s*38,53,-9],[s*41,37,2],[s*43,17,4]],1]);
}
function laces(g){
  for(const d of sides){
    for(let i=0;i<4;i++){
      const y=44+i*12,z=49.5-i*3.5;
      bead(g,'brass',[0x9a683c,[d*17,y,z],2.45,.9]);
      const path=[[d*17,y,z+1],[0,y+6,z+(d>0?5.1:2.7)],[-d*17,y+12,z-1.6]];
      pipe(g,'hide',[0xbd8554,path,1.82]);
    }
    const arc=[[d*33,18,51],[d*34,30,49],[d*26,53,36],[d*23,84,31],[d*23,99,29]];
    pipe(g,'hide',[0x462318,arc,1.4]);
    stitch(g,0xbe8052,[arc.map(([x,y,z])=>[x*1.06,y,z+.2]),.67,4.8]);
  }
}
function boots(g){
  const rows=[[16,36,63,0,18],[28,36,64,0,17],[40,35,58,0,14],[47,33,47,0,7],
    [68,32,42,0,2],[90,33,39],[110,34,41],[113,28,34]];
  form(g,'hide',[cocoa,rows,{n:44,power:.81,tile:[2,1.3]}]);
  patch(g,'hide',[16,12,(u,v)=>{
    const x=(u-.5)*40;return [x,40+v*60,52-v*16-x*x*.011,0x41231a];
  }]);
  const rim=(u,v)=>{
    const a=tau*(u-.5),h=76+33*v+23*Math.exp(-((a*.9)**2)/.097)*(1-v);
    const r=36+3*v+2.6*Math.sin(Math.PI*v);
    return [r*Math.sin(a),h,(r+4)*Math.cos(a),0x965839];
  };
  patch(g,'hide',[46,8,rim,{wrap:true}]);
  const line=t=>Array.from({length:33},(_,i)=>rim(i/32,t).slice(0,3));
  for(const v of [0,1])pipe(g,'hide',[v?0x955a37:0x6d3e2c,line(v),2.44]);
  for(const d of sides){
    const flap=[[d*4,108,41,1,1],[d*14,100,42,9,2],[d*23,87,39,11,3],[d*31,78,32,3,2]];
    lock(g,'hide',[0x9e6141,flap,2,{axis:[0,0,1],n:14}]);
  }
  laces(g);
  pipe(g,'hide',[0x49251b,[[-32,20,53],[-25,34,59],[0,44,62],[25,34,59],[32,20,53]],1.35]);
}
function leg(body,d,b){
  const hip=b?261:243,x=d*(b?49:62),ankle=52;
  const leg=part(body,'Leg_'+label(d),[x,hip,0]);
  if(!b){
    form(leg,'fur',[cream,[[35,30,32,14],[65,33,34,12],[105,36,37,8],[121,38,40,6]].map(([y,w,z,x])=>[y-hip,w,z,x*d])]);
    cuff(leg,hip,d);
  }
  const foot=part(leg,'Boot_'+label(d),[d*(b?-2:15),ankle-hip,0]);
  const shoe=part(foot,'Shoe_'+label(d),[0,-ankle,0]);shoe.rotation.y=d*(b?.132:.188);
  heel(shoe,b);if(b)boots(shoe);else maryJane(shoe,d);
  return {leg,foot};
}
function shoulder(arm,b,d){
  if(b){
    form(arm,'wool',[navy,[[-99,26,27],[-82,30,31],[-50,30,33],[-20,29,31,-d*7],[5,25,25,-d*10],[17,18,19,-d*12],[20,1,1,-d*13]]]);
    return;
  }
  const rows=[[-62,24,24],[-51,29,32],[-38,35,36],[-15,39,41],[4,39,39],[24,32,33],[37,21,24],[42,.1,.1]];
  form(arm,'wool',[ivory,rows,{n:48,shape:(p,a,v)=>{
    const f=Math.sin(9*a+v*.63)*(.037+.074*Math.sin(v*3.1415)**4);
    p[0]*=1+f;p[2]*=1+f;p[4]*=.96+f;return p;
  }}]);
  form(arm,'wool',[0xffefdf,[[-71,26,26],[-69,33,33],[-57,33,33],[-52,27,27]]]);
  form(arm,'hide',[strap,[[-73,27,27],[-70,33,33],[-63,33.6,33.6],[-62,33,33]]]);
}
function glove(elbow,b,d){
  const c=b?base(true):cream,y=b?-80:-65;
  const palm=[[y-23,1,1],[y-18,15,13],[y-6,23,20],[y+11,22,19],[y+26,17,17],[y+34,15,15]];
  form(elbow,'fur',[c,palm,{n:32}]);
  for(const j of [-1,0,1]){
    const offset=2.8*Math.abs(j),x=j*12.7;
    ball(elbow,'fur',[c,[x,y-10+offset,3.5],[9.87,19.24-offset,14.41],[.132,0,j*.063],20]);
  }
  ball(elbow,'fur',[c,[-d*17.5,y+1,11],[10.4,17.4,11.4],[0,0,-d*.55],22]);
}
function sleeve(elbow,b,d){
  if(!b){
    form(elbow,'fur',[0xffad60,[[-41,20,20],[-29,23,23],[-4,24,23],[20,22,22]]]);
    form(elbow,'wool',[ivory,[[-46,20,20],[-43,25,25],[-34,25,25],[-31,22,22]]]);
    return;
  }
  form(elbow,'wool',[navy,[[-53,24,25],[-32,26,27],[-9,28,29],[18,27,27]]]);
  form(elbow,'wool',[ivory,[[-66,25,26],[-64,31,32],[-37,31,32],[-34,26,27]]]);
  block(elbow,'hide',[bronze,[d*15,-50,26],[22,27,6],3,[0,d*.52,0]]);
  stud(elbow,[d*16,-50,30],6.7);
}
function arm(body,d,b){
  const arm=part(body,'Arm_'+label(d),[d*(b?86:89),b?410:408,-1]);
  const elbow=part(arm,'Elbow_'+label(d),[0,b?-87:-86,0]);
  shoulder(arm,b,d);sleeve(elbow,b,d);glove(elbow,b,d);
  return {arm,elbow};
}
export function limbs(body,b){
  return sides.map(d=>({d,...leg(body,d,b),...arm(body,d,b)}));
}
