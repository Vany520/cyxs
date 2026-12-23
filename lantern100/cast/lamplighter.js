import {ball,bead,form,gauss,lock,part,patch,pipe,sides,stitch,tau,tint} from './sculpt.js';
import {bronze,daisy,gold,honey,ivory,strap,stud,yellow} from './notions.js';

function rose(lamp,angle){
  const at=part(lamp,'Flame'+Math.round(angle*10),[0,0,0]);at.rotation.y=angle;
  at.position.z=-Math.cos(angle)*54;at.position.x=-Math.sin(angle)*63;
  for(const d of sides){
    ball(at,'glow',[0xff6023,[d*7,1,-1],[10.4,17,5],[0,0,-d*.57]]);
    ball(at,'glint',[0xffdc87,[d*5,1,-5],[6.5,11.6,2],[0,0,-d*.57]]);
  }
  ball(at,'glint',[0xfffce4,[0,-4,-7],[6.4,7.3,2]]);
}
function lantern(body){
  const lamp=part(body,'Lantern',[0,375,-120]);
  for(const d of sides){
    lock(body,'hide',[strap,[[d*54,407,-52,8,5],[d*46,409,-72,8,5],[d*30,415,-98,9,4]],7,{axis:[1,0,0]}]);
  }
  bead(lamp,'brass',[gold,[0,88,0],19.4,4.42,[0,-.58,0]]);
  bead(lamp,'brass',[honey,[0,88,0],15.7,1.26,[0,-.58,0]]);
  for(const d of sides)ball(lamp,'brass',[bronze,[d*9,70,d*6],[5.6,5.9,4.4]]);
  const glass=[[-56,1,1],[-49,40,32],[-32,55,47],[0,62,52],[32,55,47],[49,40,32],[56,1,1]];
  form(lamp,'glow',[0xffdc87,glass,{n:44,shape:(p,a,v)=>{
    const shimmer=gauss((v-.51)/.36)*(.73+.27*Math.cos(a*6));
    p[3]=tint(0xec8425,0xfff9d9,shimmer);return p;
  }}]);
  for(const d of sides){
    const rows=[[47,39,36],[50,42,37],[56,42,37],[58,33,31],[64,24,22],[68,19,17],[69,.01,.01]];
    form(lamp,'brass',[bronze,rows]).rotation.x=d<0?Math.PI:0;
    for(const [y,r,t] of [[50,42,2.2],[56,41,2.2],[65,24,2.55]])bead(lamp,'brass',[gold,[0,y*d,0],r,t,[Math.PI/2,0,0],.92]);
  }
  for(let i=0;i<6;i++){
    const a=(i+.5)*tau/6;
    const pts=glass.slice(1,-1).map(([y,r,z])=>[(r+1)*Math.sin(a),y,(z+1)*Math.cos(a)]);
    pipe(lamp,'brass',[0xea942f,pts,2.36,{length:18}]);
  }
  bead(lamp,'brass',[gold,[0,0,0],62,2.45,[Math.PI/2,0,0],.854]);
  pipe(lamp,'brass',[honey,[[0,-49,-36],[0,-31,-48],[0,-12,-54]],2.3]);
  for(const angle of [0,Math.PI/2,-Math.PI/2])rose(lamp,angle);
  return lamp;
}
function bib(g){
  const front=(u,v,offset)=>{
    const t=u*2-1,y=309+89*v+12*t**4*(1-v);
    return [t*(58+5*v),y,82-t*t*16-9*v+offset];
  };
  patch(g,'cord',[24,18,(u,v)=>[...front(u,v,0),yellow],{tile:[2,.87]}]);
  const outer=[[0,1],[0,.45],[.008,.178],[.06,.079],[.2,.019],[.5,0],[.8,.019],[.94,.079],[.992,.178],[1,.45],[1,1]];
  const line=outer.map(([u,v])=>front(u,v,0));
  pipe(g,'hide',[strap,line,4.5]);
  stitch(g,0xd3995a,[line.map(([x,y,z])=>[x,y,z+4.35]),.83,5.65]);
  const tape=Array.from({length:12},(_,j)=>front(j/11,.963,1));
  lock(g,'cord',[yellow,tape.map(p=>[...p,5.3,3]),2,{axis:[0,0,1]}]);
  stitch(g,0xe59a13,[tape.map(([x,y,z])=>[x,y-5,z+1.32]),.76,4]);
  daisy(g,[0,348,84],21.6);
  for(const d of sides)stud(g,[d*58,383,64],14.3);
}
function suspender(g,d){
  const line=[[59,382,55],[60,404,54],[65,433,43],[67,452,20],[66,456,-8],[62,441,-44],[53,381,-61],[52,333,-56]];
  const path=line.map(([x,y,z])=>[d*x,y,z,4.55,10]);
  lock(g,'hide',[strap,path,2,{n:16,length:38,axis:[1,0,0]}]);
  for(const f of sides){
    const at=line.map(([x,y,z])=>[d*x+f*6.3,y+Math.max(0,4-Math.abs(z)/8),z+Math.sign(z)*3.76]);
    stitch(g,0xcd884d,[at,.68,6]);
  }
}
function bow(g){
  for(const d of sides){
    lock(g,'silk',[0x327450,[[d*4,425,66,11,12],[d*23,426,70,19,11],[d*44,426,62,25,15],
      [d*51,428,57,20,9],[d*53,429,56,.08,.06]],10,{axis:[0,0,1],n:29,length:22,shape:(p,a,v)=>{
      p[4]=.93+.25*Math.sin(4*a+v*1.5)*gauss((v-.42)/.45);return p;
    }}]);
    lock(g,'silk',[0x326641,[[d*5,419,71,9,3],[d*18,406,67,10,3],[d*34,400,64,9,3]],5,{axis:[0,0,1]}]);
  }
  ball(g,'pin',[gold,[0,426,80],[13.5,13.5,11.4]]);
}
export function lamplighter(g){
  const blouse=[[313,80,58],[348,89,64],[386,91,64],[423,78,56],[446,67,48],[457,48,42],[473,43,37]];
  form(g,'wool',[ivory,blouse,{tile:[3,1.2],shape:(p,a,v)=>{
    const rib=Math.sin(a*11+1.15)*gauss((v-.43)/.25);
    p[0]*=1+rib*.027;p[4]=1-.31*v*v+.067*rib;return p;
  }}]);
  form(g,'cord',[yellow,[[312,93,70],[320,94,71],[333,93,70],[354,89,65],[372,83,61]],{tile:[7,.58]}]);
  for(const [y,w] of [[317,93],[336,93]])bead(g,'cord',[0xffc124,[0,y,0],w,2,[Math.PI/2,0,0],.754]);
  for(const d of sides){
    suspender(g,d);
    lock(g,'wool',[0xfff6e8,[[d*6,426,57,9,7],[d*29,444,54,17,9],[d*50,447,31,13,8]],6,{axis:[0,0,1]}]);
  }
  bib(g);bow(g);return {lamp:lantern(g)};
}
