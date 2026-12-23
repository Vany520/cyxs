import {ball,form,gauss,lock,mix,part,patch,pipe,sides,tint} from './sculpt.js';
import {surface} from './coat.js';
import {canvas,mapped} from './textile.js';

const ink=0x3e201e,plum=0x291833;
function paintIris(b,d){
  const p=canvas(512);p.scale(8,-8);p.translate(32,-32);
  const ellipse=(sizes,c)=>{p.fillStyle=c;p.beginPath();p.ellipse(...sizes,0,0,Math.PI*2);p.fill()};
  const ramp=(start,end,stops)=>{
    const g=p.createLinearGradient(0,start,0,end);
    stops.forEach(([at,c])=>g.addColorStop(at,c));return g;
  };
  p.fillStyle=ramp(21,-19,[[0,'#85452a'],[.31,'#ffe3c5'],[.72,'#fff3e8'],[1,'#fff7eb']]);
  p.fillRect(-32,-32,64,64);
  const x=b?-8.6:-10.2,r=b?17.3:19.5;
  p.translate(0,b?-2.5:-2.04);
  ellipse([x,.4,r+1.32,24.6],b?'#613424':'#6c3215');
  ellipse([x,.8,r,23.4],ramp(21,-22,[[0,'#38190f'],[.34,'#75320d'],[.62,'#a34a09'],[.84,'#ff9300'],[1,'#ffdb5b']]));
  for(let i=0;i<104;i++){
    const a=i*2.4,k=.74+Math.sin(i*7.17)*.14;
    p.strokeStyle=i%2?'#ffe98744':'#5d170936';p.lineWidth=.27;p.beginPath();
    p.moveTo(x+Math.cos(a)*r*k,1+Math.sin(a)*22*k);p.lineTo(x+Math.cos(a)*r*.98,1+Math.sin(a)*22);p.stroke();
  }
  ellipse([x-.9,.1,r*.53,13.1],ramp(15,-17,[[0,'#1f0f13'],[.48,'#1a0907'],[1,'#571f08']]));
  const flare=p.createRadialGradient(x,-20,0,x,-20,15);
  flare.addColorStop(0,'#fff6bfdf');flare.addColorStop(1,'#ffd54300');
  ellipse([x,-18,r*.74,4.8],flare);
  p.beginPath();p.ellipse(x,-6,r*.72,12.9,0,Math.PI*1.175,Math.PI*1.925);
  p.lineWidth=1.08;p.lineCap='round';p.strokeStyle='#fff5c3dc';p.stroke();
  ellipse([x-4,8,12,7],'#ffdfbf25');
  const light=b?5:6.4;
  ellipse([x-light,8,3.36,3.82],'#fffefa');ellipse([x+light*1.94,7,1.58,1.71],'#fff8db');
  ellipse([x+11*d,-13,1.06,1.38],'#fff3bb');
  return p;
}
export function boundary(u,b){
  const a=u*Math.PI,k=Math.sin(a),x=-Math.cos(a),w=b?27:31;
  const mid=-7+(b?8:6)*x;
  const top=mid+(b?29.5:36.8)*k**.88,base=-24.5+(mid+24.5)*(1-k**.976)**1.23;
  return [x*w,top,base];
}
function lashes(g,b,point){
  const dark=b?plum:ink;
  const edge=(upper,n)=>Array.from({length:n+1},(_,j)=>{
    const t=j/n,[x,top,base]=boundary(t,b),k=Math.sin(Math.PI*t)**.65;
    const outside=gauss((t-1)/.157);
    const r=upper?.52+3.48*k+1.97*outside:.19+.19*k+2.29*outside;
    return [...point(x,upper?top:base,1.85),r,r*.84];
  });
  const top=lock(g,'matte',[dark,edge(true,14),1,{n:10,length:34,axis:[0,0,1]}]);
  const rim=lock(g,'matte',[dark,edge(false,12),1,{n:8,length:24,axis:[0,0,1],shape:(p,a,v)=>{
    p[3]=tint(dark,b?0x824765:0xa55033,1-gauss((1-v)/.26));return p;
  }}]);
  g.upper=top.geometry.attributes.position.count;g.rim=g.upper+rim.geometry.attributes.position.count;
  const frame=b?[[10,23,.1],[19,20,3.9],[29,18,3.5],[38,24,.1]]:[[10,28,.1],[21,26,4.2],[32,24,3.7],[42,34,.11]];
  const strand=pts=>lock(g,'matte',[dark,pts.map(([x,y,r])=>[...point(x,y,2.6),r]),1,{axis:[0,0,1]}]);
  strand(frame);if(!b)strand([[24,17,.2],[29,12,3.4],[39,11,3.1],[47,17,.1]]);
}
function brow(head,b,d){
  const path=b?[[29,17,1],[40,23,4.93],[58,30,5.23],[74,32,2],[81,30,.1]]:
    [[48,44,.4],[59,51,2.9],[71,52,3.3],[83,46,1.6],[88,41,.1]];
  lock(head,b?'fur':'matte',[b?0x3d264c:0xb34e20,path.map(([x,y,r])=>[d*x,y,surface(b,x,y)+2,r,r*.68]),1,
    {n:12,axis:[0,0,1]}]);
}
export function eye(head,b,d){
  const cx=b?55:64,cy=b?-15.5:-19,cz=surface(b,cx,cy);
  const g=part(head,'Eye'+(d<0?'R':'L'),[d*cx,cy,cz]);
  const point=(x,y,h)=>[d*x,y,surface(b,cx+x,cy+y)-cz+1.74+h];
  const style=mapped('iris',{name:'Honey'+(+b)+(d<0?'R':'L'),fine:g.fine},()=>paintIris(b,d));
  patch(g,style,[42,20,(u,v)=>{
    const [x,top,base]=boundary(.001+u*.998,b),y=mix(base,top,v);
    const lift=9*Math.sin(u*Math.PI)*Math.sin(v*Math.PI);
    return [...point(x,y,lift),0xffffff,1-.22*v**5,x/64+.5,y/64+.5];
  },{flip:d<0}]);
  lashes(g,b,point);brow(head,b,d);
  return g;
}
function nose(head,b){
  const y=b?-43:-42,z=surface(b,0,y)+3;
  const rows=[[-9,.1,.1],[-7,4,3],[-2,9,6],[2,11,6.5],[5,9,4.5],[6,.1,.1]];
  const n=form(head,'lacquer',[b?0x85485c:0xeb6d69,rows,{n:34,shape:(p,a,v)=>{
    p[1]-=gauss(p[0]/3)*v*v*1.6;
    p[3]=tint(b?0x412039:0xbc3442,b?0xfaaf9b:0xffb09c,v);return p;
  }}]);n.position.set(0,y,z);
  ball(head,'glint',[0xffdcc9,[-3.7,y+2.2,z+5.94],[2.5,.94,.56],[0,.25,.17],14]);
}
function smile(head,b){
  const y=b?-62.6:-63.6,tip=b?-6.7:-20;
  patch(head,'matte',[42,13,(u,v)=>{
    const k=(u-.5)*2,x=(b?20:19)*k;
    const dy=y+mix(tip*Math.sqrt(Math.max(.001,1-k*k)),6*gauss(k/.26)-.7,v);
    const blush=b?0xb47fa1:0xff887f,c=tint(blush,0x8a1e29,Math.min(1,(v*1.03)**1.75));
    const h=Math.sin(Math.PI*v)*Math.cos(k*Math.PI*.5);
    return [x,dy,surface(b,x,dy)+1.24+h*2.6,c,1.33-.5*v];
  }]);
  const line=b?0x32182d:0x6d2820;
  if(!b){
    const chin=Array.from({length:13},(_,i)=>{
      const t=(i/12-.5)*Math.PI*.977,x=Math.sin(t)*19,h=y+tip*Math.cos(t);
      return [x,h,surface(false,x,h)+1.37,.38+.77*Math.cos(t)];
    });
    lock(head,'fur',[0xffdbc5,chin,1,{n:8,length:28}]);
  }
  for(const d of sides){
    const points=b?[[0,-48],[0,-56],[6,-62],[16,-64],[24,-62],[28,-57]]:
      [[0,-49],[0,-56],[6,-62],[15,-65],[24,-64],[30,-58]];
    lock(head,'matte',[line,points.map(([x,dy],i)=>[d*x,dy,surface(b,x,dy)+1.35,i===5?.43:1.25]),1,{length:29}]);
    ball(head,'matte',[line,[d*points.at(-1)[0],points.at(-1)[1],surface(b,...points.at(-1))+.94],[1.4,1.5,1.6],null,10]);
  }
}
function whiskers(head,b,d){
  const [start,outer,base,arch,tip,drop]=b?[68,165,-47,10,2,21]:[79,201,-51,16,24,40];
  for(let j=0;j<2;j++){
    const y=base-j*10,z=surface(b,start,y);
    const path=[[d*start,y,z,.9],[d*(start+35),y+7-j*7,z+3,.83],
      [d*(outer-36),y+arch-j*20,z-1,.63],[d*(outer-7*j),y+tip-j*drop,z-6,.08]];
    pipe(head,'satin',[b?0xfbd398:0xffedcf,path,.8,{length:22}]);
  }
  if(!head.fine)return;
  for(const [x,y] of [[21,-51],[27,-47],[30,-53]]){
    ball(head,'matte',[b?0x8f75a7:0xeac1ae,[d*x,y,surface(b,x,y)],[.63,.68,.67],null,8]);
  }
}
export function features(head,b){
  nose(head,b);smile(head,b);
  for(const d of sides)whiskers(head,b,d);
  return sides.map(d=>eye(head,b,d));
}
