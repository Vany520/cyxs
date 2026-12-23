import {canvas,mapped} from './textile.js';
import {form,gauss,limit,raised,smooth,tau} from './sculpt.js';

const girl=[[-124,.1,.1,0,2],[-122,43,44,0,4],[-114,86,84,0,4],[-99,121,109,0,2],
  [-78,148,125,0,-1],[-49,162,134,0,-4],[-23,163,139,0,-5],[3,155,142,0,-5],
  [34,145,135,0,-5],[63,127,121,0,-7],[86,104,102,0,-7],[108,70,70,0,-8],[121,37,38,0,-6],[124,.1,.1,0,-6]];
const boy=[[-100,.1,.1,0,-1],[-97,38,48,0,-1],[-90,72,83,0,-1],[-75,102,105,0,-2],
  [-53,126,119,0,-6],[-28,133,128,0,-9],[-6,134,131,0,-9],[25,130,129,0,-9],
  [55,118,117,0,-9],[75,101,98,0,-8],[94,75,75,0,-6],[109,45,46,0,-5],[114,.1,.1,0,-5]];
const table=[girl,boy];
export const peach=0xffa253,plum=0x66507f,cream=0xffeedc;
export const base=b=>b?plum:peach;
const exponent=.83;
function shapeAt(profile){
  const points=[];
  for(let i=0;i<=512;i++)points.push(smooth(profile,i/512));
  return y=>{
    let lo=0,hi=512;
    while(hi>lo+1){
      const mid=(lo+hi)>>1;
      if(points[mid][0]>y)hi=mid;else lo=mid;
    }
    const row=points[lo],f=limit((y-row[0])/(points[hi][0]-row[0]));
    return row.map((value,j)=>value+f*(points[hi][j]-value));
  };
}
const sections=table.map(shapeAt);
const angle=(x,w)=>Math.asin(raised(Math.max(-1,Math.min(x/w,1)),1/exponent));
function contour(b,x,y){
  const dx=Math.abs(x),cy=b?-49:-56,eye=b?54:64;
  const cheek=gauss((dx-17)/22)*gauss((y-cy)/13)*12;
  const muzzle=gauss(x/46)*gauss((y-cy+2)/37)*(b?18:17);
  const nose=gauss(x/14)*gauss((y+33)/36)*6;
  const orbit=gauss((dx-eye)/31)*gauss((y+17)/24)*-4;
  const chin=gauss(x/47)*gauss((y+(b?78:89))/16)*(b?13:12);
  const dimple=gauss((dx-29)/6)*gauss((y+58)/7)*-3;
  return muzzle+cheek+nose+chin+dimple+orbit+gauss((dx-98)/41)*gauss((y+41)/33)*5;
}
export function surface(b,x,y){
  const [,w,d,,z]=sections[+b](y);
  return z+d*Math.cos(angle(x,w))**exponent+contour(b,x,y);
}
function wash(p,at,stops){
  p.save();p.translate(at[0],at[1]);p.scale(at[2],at[3]);
  const g=p.createRadialGradient(0,0,0,0,0,1);
  stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
  p.fillStyle=g;p.fillRect(-1,-1,2,2);p.restore();
}
function markings(p){
  p.fillStyle='#fff3e8';
  p.fill(new Path2D('M0 46 C-20 10 -17 -24 -41 -36 C-74 -45 -98 -34 -145 -77 Q-220 -140 -257 -138 L-257 -150 H257 L257 -138 Q220 -140 145 -77 C98 -34 74 -45 41 -36 C17 -24 20 10 0 46Z'));
  const stripe=p.createLinearGradient(0,44,0,127);
  stripe.addColorStop(0,'#b94c1c');stripe.addColorStop(1,'#ed8136');p.fillStyle=stripe;
  p.fill(new Path2D('M0 48 C-9 65 -15 98 -16 128 L16 128 C15 98 9 68 0 48'));
  for(const d of [-1,1]){
    p.save();p.scale(d,1);
    p.fill(new Path2D('M29 56 Q21 97 54 126 L82 126 Q43 98 29 56'));
    p.fillStyle='#c96229';
    for(let j=0;j<3;j++){
      p.save();p.translate(j*5,5-26*j);
      p.fill(new Path2D('M103 -34 C147 -36 183 -19 209 6 C224 21 230 10 218 -4 C192 -36 131 -49 103 -34'));
      p.restore();
    }
    p.restore();
  }
  for(const center of [-512,512]){
    p.save();p.translate(center,0);p.fillStyle='#ce6024';
    p.fill(new Path2D('M0 28 Q-19 64 -13 130 L13 130 Q21 61 0 28'));
    for(const d of [-1,1]){
      p.save();p.scale(d,1);p.fill(new Path2D('M40 44 Q23 62 42 129 H77 Q41 89 40 44'));p.restore();
    }
    p.restore();
  }
}
function fibers(p,b){
  let seed=439;const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
  for(let j=0;j<39000;j++){
    const x=rand()*1024-512,y=rand()*248-124,h=2.4+rand()*8.1;
    const f=Math.sin(x*.156+y*.08)*.8+Math.sin(y*.22-x*.161)*.7+rand()-.5;
    const direction=Math.sin(x*.012)*.65+f*.77;
    p.strokeStyle=j%3===0?b?'#16082918':'#9d36131a':'#ffefdd13';
    p.lineWidth=rand()*.85+.2;p.beginPath();p.moveTo(x,y);
    p.quadraticCurveTo(x+direction*h*.35+f*3.4,y-h*.64,x+direction*h,y-h);p.stroke();
  }
}
function ruff(x,y,a){
  const near=gauss((Math.abs(a)-1.58)/.27)*gauss((y+26)/52);
  const tip=.5+.5*Math.cos(y*.334+Math.cos(a)*6.1+Math.sin(a*12+y*.085));
  return x+Math.sign(x)*near*(1.45+2.88*tip**5);
}
function blush(p,b){
  const center=b?54:63,eye=angle(center,sections[+b](-17)[1])*1024/tau;
  for(const d of [-1,1]){
    const u=eye*d;
    wash(p,[u,-11,55,41],b?['#684c87','#4832614d','#46315800']:['#f59450','#ca5e243f','#f37d4200']);
    wash(p,[u*1.47,-56,48,21],b?['#c99cdbb8','#966aa000']:['#ff7e75c9','#f892887a','#ff927b00']);
    wash(p,[d*161,65,94,51],b?['#1c0f34ab','#291d4300']:['#a23811ca','#aa330000']);
  }
}
function artwork(b,fine){
  const size=fine?2048:768,p=canvas(size,size/4);
  p.translate(size*.5,size/8);p.scale(size/1024,-size/1024);
  const g=p.createLinearGradient(0,123,0,-124);
  const palette=b?['#594472','#71598b','#644c7d','#432d60']:['#ff913f','#ffa95f','#ff9b52','#e87835'];
  palette.forEach((c,i)=>g.addColorStop(i/3,c));p.fillStyle=g;p.fillRect(-512,-128,1024,256);
  if(!b)markings(p);
  else wash(p,[0,-53,117,55],['#c9a8df','#9276b1','#82619700']);
  blush(p,b);
  if(b)wash(p,[0,86,167,61],['#211034e6','#2d1c4488','#47316100']);
  if(fine)fibers(p,b);return p;
}
export function skull(g,b){
  const style=mapped('fur',{fine:g.fine,name:b?'VioletDown':'ApricotDown'},()=>artwork(b,g.fine));
  const geo=form(g,style,[0xffffff,table[+b],{n:152,rows:92,power:exponent,shape:(p,a)=>{
    const [x,y,z]=p;
    if(!b)p[0]=ruff(x,y,a);
    if(Math.abs(a)<Math.PI/2)p[2]=z+contour(b,x,y);
    p[4]=1-.28*gauss((y+(b?105:125))/19);
    p[5]=a/tau+.5;p[6]=y/256+.5;
    return p;
  }}]);
  return geo;
}
