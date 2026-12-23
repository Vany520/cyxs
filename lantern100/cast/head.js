import {ball,bead,block,form,gauss,lock,part,patch,pipe,sides,smooth,stitch,tau,tint} from './sculpt.js';
import {base,skull,surface} from './coat.js';
import {features} from './expression.js';
import {badge,daisy,honey,ink,stud,trim} from './notions.js';

const peachEar=[[-56,-24],[-29,-48],[9,-65],[33,-67],[50,-12],[45,34],[35,58],[23,61],[-8,53],[-44,30],[-56,7]];
const violetEar=[[-51,-29],[-26,-63],[5,-76],[27,-67],[39,-18],[35,25],[24,54],[19,61],[12,63],[-18,44],[-38,18],[-48,-6]];
function cup(g,b,d){
  const path=b?violetEar:peachEar,closed=[...path,path[0]],n=closed.length;
  const arc=[path.at(-1),...closed,path[1]];
  const outer=base(b),inside=b?0xdf778f:0xff8477;
  const profile=[[.002,0],[.42,4],[.68,13],[.77,24],[.89,25],[.986,9],[1,-11],[.79,-30],[.4,-41],[.002,-45]];
  patch(g,'fur',[60,36,(u,v)=>{
    const [x,y]=smooth(arc,(1+u*(n-1))/(n+1)),[k,z]=smooth(profile,v);
    let color=outer;
    if(v<.364)color=tint(inside,b?0x79354e:0xd64c3a,.35*gauss((v-.25)/.07)+.56*Math.max(0,-y/65));
    else color=tint(outer,b?0x997aab:0xffcb8e,.48*gauss((v-.428)/.078));
    return [x*d*k,y*k,z-x*k*.78-y*k*.39,color,1-.17*gauss((v-.293)/.067)];
  },{wrap:true,flip:d>0}]);
}
function ear(head,b,d){
  const g=part(head,'Ear'+(d<0?'R':'L'),[d*(b?106:114),b?98:99,b?39:24]);
  cup(g,b,d);
  const tufts=[[-35,-46,7],[-24,-36,8],[-8,-32,7],[5,-26,4.4],[13,-15,.22]];
  for(let j=0;j<3;j++){
    const points=tufts.map(([x,y,r],i)=>[(x-j*6)*d,y+j*9,11+j*6-x*.72+Math.sin(i)*4,r,r*.7]);
    lock(g,'fur',[b?0xf4a1b7:0xffaea0,points,3,{axis:[0,0,1],shape:(p,a,v)=>{
      p[4]=.83+.27*v+.12*Math.sin(a*4+v*2);return p;
    }}]);
  }
  return g;
}
function locks(head,d){
  const hue=base(true);
  const paths=[
    [[84,19,48,9,16],[113,5,37,21,41],[132,0,-1,16,35],[150,2,-31,10,18],[168,17,-51,.24,.46]],
    [[79,-21,41,12,19],[107,-31,24,19,39],[127,-38,-6,14,33],[145,-36,-34,8,12],[157,-26,-51,.12,.37]],
    [[72,-41,17,7,12],[97,-51,6,13,28],[111,-59,-1,10,26],[125,-59,-24,5,14],[134,-54,-43,.14,.28]]
  ];
  for(const path of paths){
    const row=path.map(([x,y,z,w,r])=>[d*x,y,z,w,r]);
    lock(head,'fur',[hue,row,21,{axis:[0,0,1],length:25,n:26,tile:[2,1],shape:(p,a,v)=>{
      p[1]+=Math.sin(7*a-3*v)*1.61*Math.sin(v*Math.PI);
      p[4]=.88+.14*v+.138*Math.sin(7*a-v*3);return p;
    }}]);
  }
}
function bangs(head){
  const parts=[[[49,101,62,7],[3,89,95,19],[-39,74,108,21],[-77,64,103,14],[-113,72,85,.35]],
    [[21,90,88,14],[-25,84,110,15],[-63,58,109,13],[-91,49,102,8],[-111,55,88,.25]],
    [[46,96,81,9],[15,92,108,17],[-5,69,121,11],[-24,52,128,.38]],
    [[14,96,105,7],[-10,87,116,14],[-30,68,127,10],[-51,54,121,.38]],
    [[-13,86,110,6],[-36,75,122,12],[-53,60,124,8],[-76,53,112,.38]],
    [[-32,80,115,6],[-54,70,120,10],[-73,54,117,6],[-91,54,108,.35]]];
  for(const [j,pts] of parts.entries()){
    lock(head,'fur',[j===1?0x56386e:0x60437e,pts,9,{axis:[0,0,1],length:26,n:22,shape:(p,a,v)=>{
      p[1]-=6*(1-v);
      p[4]=.79+.18*v+.08*Math.sin(6*a-v*4);return p;
    }}]);
  }
}
function visor(cap){
  const bill=(u,v)=>{
    const w=(u-.5)*2,x=w*(65+4*v);
    return [x,-2+9*(1-w*w)-31*v+6*Math.sin(v*2.9),77+v*78-w*w*(19+v*49)];
  };
  patch(cap,'lining',[48,12,(u,v)=>[...bill(u,v),ink],{flip:true}]);
  const rim=depth=>Array.from({length:21},(_,j)=>bill(j/20,depth));
  pipe(cap,'wool',[0x302845,rim(1),3.4]);
  stitch(cap,0x956045,[rim(.95).map(([x,y,z])=>[x,y+2.2,z]),.62,5]);
}
function postCap(head){
  const cap=part(head,'Post_cap',[0,71,-4]);cap.rotation.x=-.352;
  const rings=[[-15,68,79],[-2,76,94],[15,85,104],[35,98,111],[57,96,111],[84,77,91],[101,42,46],[107,.1,.1]];
  form(cap,'wool',[ink,rings,{n:68,rows:40,tile:[3,1]}]);
  form(cap,'hide',[trim,[[3,80,100],[6,83,102],[23,93,109],[27,92,108]],{n:60}]);
  for(const [y,w,r] of [[3,81,101],[26,93,108],[38,98,111]]){
    bead(cap,'hide',[y===3?0x643326:0xa7623e,[0,y,0],w,1.85,[Math.PI/2,0,0],r/w]);
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    const points=rings.slice(3).map(([y,w,r])=>[(w+.3)*Math.sin(a),y+.52,(r+.3)*Math.cos(a)]);
    pipe(cap,'wool',[0x302841,points,1.5]);
    stitch(cap,0x8d6651,[points.map(([x,y,z])=>[x+2.4*Math.cos(a),y+.77,z-2.4*Math.sin(a)]),.59,6]);
  }
  visor(cap);
  for(const d of sides)stud(cap,[d*65,11,90],7.5);
  emblem(cap);
}
function emblem(cap){
  const plaque=part(cap,'Insignia',[0,36,111]);plaque.rotation.x=.236;
  block(plaque,'brass',[honey,[0,0,-.9],[68,44,8],3.8]);
  block(plaque,'brass',[0xffc260,[0,0,1],[66,42,7.2],3.5]);
  patch(plaque,'pin',[22,12,(u,v)=>{
    const x=(u-.5)*2,edge=18*Math.abs(x)**1.43-3;
    return [31*x,edge+(19-edge)*v,4.45+3.69*(1-v)*(1-x*x),tint(0xffae43,0xffe093,1-v)];
  }]);
  for(const d of sides){
    const crease=[[31*d,18,4.7],[16*d,4,5.3],[3*d,-4,6.2],[0,-4,6.3]];
    pipe(plaque,'brass',[0x9b4e17,crease,1.21]);
    pipe(plaque,'pin',[0xffdc92,[[30*d,-18,4.62],[9*d,-1,4.6]],.83]);
  }
  ball(plaque,'glint',[0xfff4ce,[-1,-1,8.16],[3.7,.88,.46],null,14]);
}
function accents(head,b){
  if(b){
    bangs(head);postCap(head);badge(head,[0,34,surface(true,0,34)+2.5],[18,21,8]);
  }else{
    for(const [x,y,z,r] of [[-92,87,92,41],[-136,43,75,20]]){
      const patch=part(head,'Daisy'+r,[x,y,z]);patch.rotation.set(-.24,-.35,0);daisy(patch,[0,0,0],r);
    }
  }
}
export function face(body,b){
  const head=part(body,'Head',[0,b?576:585,8]);
  skull(head,b);const ears=sides.map(d=>ear(head,b,d));
  if(b)for(const d of sides)locks(head,d);
  accents(head,b);
  return {head,ears,eyes:features(head,b)};
}
