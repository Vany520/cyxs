import {ball,bead,block,form,gauss,lock,mix,part,patch,pipe,sides,smooth,stitch} from './sculpt.js';
import {badge,bronze,emerald,gold,ink,ivory,navy,piping,strap,stud,trim} from './notions.js';

const back=[[0,332,-98],[39,270,-114],[83,296,-121],[120,319,-114],[144,342,-71],
  [157,353,-30],[155,355,8],[134,359,42],[94,361,62],[57,376,74],[0,428,76]];
const neck=[[0,453,-61],[17,455,-58],[32,455,-51],[49,454,-40],[56,451,-28],
  [61,448,-10],[62,444,4],[59,445,24],[51,445,41],[33,439,60],[0,433,71]];
const pivot=[0,439,-38];
function drape(d,u,v){
  const a=smooth(neck,u),b=smooth(back,u),amount=Math.sin(v*Math.PI);
  const x=mix(a[0],b[0],v)+2.3*amount*gauss((u-.52)/.14);
  const f=Math.sin(u*33+.51)*v*2.6;
  const y=mix(a[1],b[1],v)+amount*(11+4*gauss((u-.55)/.22));
  const z=mix(a[2],b[2],v)+(amount*10+f)*Math.tanh((u-.584)*9.7);
  return [x*d,y-pivot[1],z-pivot[2]];
}
function hem(g,d){
  const edge=v=>Array.from({length:42},(_,j)=>drape(d,j/41,v));
  pipe(g,'hide',[trim,edge(1),2.7]);
  pipe(g,'wool',[0x424262,edge(.966),1.72]);
  stitch(g,0xb97d4f,[edge(.941).map(([x,y,z],i)=>[x*1.006,y+.95,z+(i<24?-1:1)]),.83,5.7]);
}
function cloak(body){
  const g=part(body,'Swallowtail',pivot);
  for(const d of sides){
    patch(g,'lining',[68,28,(u,v)=>{
      const [x,y,z]=drape(d,u,v),pleats=Math.sin(u*36+.18)*Math.pow(v,2);
      return [x,y,z,0x3d395d,.76+.21*v+.076*pleats];
    },{tile:[3,1.35],flip:d<0}]);
    hem(g,d);
    const ribbon=[[66,376,-66],[104,341,-91],[126,300,-101],[103,216,-105]];
    patch(g,'lining',[14,25,(u,v)=>{
      const [x,y,z]=smooth(ribbon,v),span=(1-v**4)*(68+v*17);
      const fold=Math.sin(Math.PI*u)*Math.sin(Math.PI*v)*13;
      return [d*(x+(u-.5)*span+fold),y-pivot[1]+u*(1-v)*32,z-pivot[2]+u*81*(1-v)+11*(1-v)+fold,0x233672,.75+fold*.024];
    },{flip:d>0}]);
  }
  const over=(u,v,delta)=>{
    const [x,y,z]=drape(Math.sign(u),Math.abs(u),v);return [x,y,z-delta];
  };
  badge(g,over(-.146,.74,5.4),[14,15,7,-1]);
  for(const j of [0,1]){
    const trail=Array.from({length:12},(_,k)=>over(-.184-k*.01,.70-k*.007+j*.056,1.12));
    stitch(g,gold,[trail,1.21,5.1]);
  }
  const band=[[-73,445,-52],[-61,430,-71],[-49,418,-82],[-33,403,-92],[-12,383,-99],
    [6,365,-105],[21,350,-111],[41,331,-119],[62,311,-125],[81,292,-128],[98,281,-111],[108,278,-95]];
  belt(g,band.map(([x,y,z])=>[x,y-pivot[1],z-pivot[2]]),-1);
  sling(g);
  return g;
}
function sling(cape){
  const hinge=part(cape,'Sling',[108,278-pivot[1],-95-pivot[2]]);
  const joint=[[-8,4,-13],[0,0,0],[7,-2,39],[11,-1,71],[14,5,108],[10,15,142],[4,26,157]];
  lock(hinge,'hide',[0x9b5833,joint.map(v=>[...v,12,4.9]),2,{axis:[1,0,0],n:14}]);
  for(const s of sides)stitch(hinge,0xdd9356,[joint.map(([x,y,z])=>[x+4.5,y+s*7,z]),.76,5.3]);
  stud(hinge,[0,0,-4],5.7);
}
function belt(g,pts,d){
  lock(g,'hide',[0xac663f,pts.map(p=>[...p,12,4.8]),5,{axis:[0,0,1],n:14}]);
  for(const s of sides){
    const seam=pts.map(([x,y,z])=>[x+s*5.7,y+s*5.6,z+d*3.58]);
    pipe(g,'hide',[strap,seam,.92]);stitch(g,0xcf8951,[seam,.74,5.7]);
  }
}
function mailbag(body){
  const strapLine=[[-52,416,48],[-37,396,65],[-16,369,71],[3,347,70],[24,312,69],[51,274,81],[88,250,68]];
  belt(body,strapLine,1);
  for(const [x,y,z] of [[-2,355,75],[47,279,86]]){
    const buckle=part(body,'Hasp'+y,[x,y,z]);buckle.rotation.z=.59;
    piping(buckle,[gold,[0,0,0]],[25,28,4,2.24]);
    pipe(buckle,'brass',[gold,[[0,14,0],[0,2,2]],1.41]);
  }
  const bag=part(body,'Postbag',[93,275,64]);bag.rotation.set(-.065,.61,.182);
  block(bag,'hide',[0xa15a32,[0,-2,0],[91,97,48],14]);
  block(bag,'hide',[0xb36738,[0,-10,15],[85,79,24],9]);
  piping(bag,[0x84411f,[0,-9,25]],[81,74,11,1.8]);
  stitch(bag,0xecad69,[[[-35,9,27],[-35,-35,27],[-30,-40,27],[30,-40,27],[35,-35,27],[35,8,27]],.81,5]);
  block(bag,'hide',[0x693318,[0,41,11],[78,13,28],5]);
  const note=part(bag,'Letter',[1,31,25]);note.rotation.set(.19,0,.033);
  block(note,'matte',[ivory,[0,0,0],[57,39,3],1.48]);
  pipe(note,'matte',[0xc4764c,[[ -28,19,1.6],[0,-3,1.8],[28,19,1.6]],.85,{length:2}]);
  block(bag,'hide',[0x90421e,[0,-6,30],[15,42,8],4]);
  block(bag,'hide',[0xbe7040,[0,11,30],[91,25,11],5.5]);
  stitch(bag,0xf2af64,[[[-41,3,35.7],[0,3,35.7],[41,3,35.7]],.73,5]);
  stud(bag,[0,10,36],5.7);
}
function kerchief(body){
  const g=part(body,'Scarf',[-72,454,-35]);
  ball(g,'silk',[emerald,[0,0,0],[17,17,21]]);
  for(const d of sides){
    const ends=d>0?[[-6,1,-5,9],[-35,8,-34,15],[-62,3,-77,16.7],[-82,-1,-108,10],[-105,8,-143,.32]]:
      [[-3,-5,-6,6],[-31,-11,-47,15],[-56,-30,-91,10],[-78,-36,-131,.24]];
    lock(g,'silk',[d>0?0x13b08c:0x098969,ends,8,{axis:[.8,0,-.6],n:16,length:20,
      shape:(p,a,v)=>{p[4]=.79+v*.2-.15*Math.sin(3*a-v*6);return p}}]);
  }
  for(const x of [-7,4])bead(g,'silk',[0x0a886b,[x,0,-1],16,3.5,[0,Math.PI/2,0]]);
  return g;
}
function tunic(body){
  const rows=[[254,76,56],[263,86,62],[284,84,60],[323,80,61],[383,84,64],[422,79,60],[444,55,46]];
  form(body,'wool',[navy,rows,{n:48,power:.87,tile:[3,1.6]}]);
  form(body,'wool',[ink,[[411,54,54],[442,58,60],[467,66,58],[482,63,52]]]);
  form(body,'silk',[emerald,[[448,62,61],[454,64,63],[462,66,58]],{shape:(p,a)=>{
    const tucked=gauss(a/1.66);p[0]*=1-.195*tucked;p[1]-=tucked*8;p[2]*=1-.19*tucked;return p;
  }}]);
  form(body,'hide',[trim,[[260,85,62],[262,87,63],[265,86,63],[266,83,61]],{power:.87}]);
  bead(body,'hide',[bronze,[0,476,0],66,2.6,[Math.PI/2,0,0],.914]);
  for(const d of sides){
    const edge=[[0,431,71],[d*19,448,62],[d*31,470,53],[d*59,475,25]];
    pipe(body,'hide',[bronze,edge,3]);
    const lapel=[[0,385,66],[d*14,404,66],[d*35,422,55],[d*49,425,47]];
    lock(body,'wool',[0x585172,lapel.map(([x,y,z])=>[x,y,z,6,3]),4,{axis:[0,0,1]}]);
    pipe(body,'hide',[trim,lapel.map(([x,y,z])=>[x,y-5,z+2]),1.24]);
    for(const y of [297,328])stud(body,[d*18,y,61.4],8.16);
    block(body,'wool',[0x444260,[d*62,303,42],[33,14,6],2.8,[0,d*.51,0]]);
  }
  patch(body,'silk',[9,10,(u,v)=>[(2*u-1)*(2+25*v),389+44*v,72+2*v-3*(u-.5)**2,0x9682b8]]);
  pipe(body,'hide',[trim,[[3,381,64],[3,330,63],[4,283,63],[10,267,63],[24,265,61]],2.1]);
  badge(body,[0,431,84],[26,30,12]);
}
export function postman(body){
  tunic(body);mailbag(body);
  return {scarf:kerchief(body),cape:cloak(body)};
}
