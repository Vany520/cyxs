import * as T from 'three';

const palettes=new Map(),tau=Math.PI*2;
function art(name,draw,light=false){
  if(palettes.has(name))return palettes.get(name);
  if(typeof document==='undefined')return new T.MeshStandardMaterial({color:0x60484d});
  const paper=document.createElement('canvas');paper.width=paper.height=1024;
  const c=paper.getContext('2d');let seed=5683;
  const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
  draw(c,rand);
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const result=light?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.87});
  result.name=name;palettes.set(name,result);return result;
}
function stitches(c,n){
  for(let i=0;i<n;i++){
    c.fillStyle=i%2?'#fdc96c':'#ffe9b7';
    c.beginPath();c.moveTo(0,399);c.lineTo(5,409);c.lineTo(0,436);c.lineTo(-5,409);c.fill();
    c.rotate(tau/n);
  }
}
function rosette(c,points,r,thin){
  c.beginPath();
  for(let i=0;i<points*2;i++){
    const a=i*Math.PI/points,s=i%2?thin:r;
    c.lineTo(Math.sin(a)*s,Math.cos(a)*s);
  }
  c.closePath();c.fill();c.stroke();
}
export function rug(colors=['#213951','#a94343','#31778a']){
  return art('rose-'+colors.join(),(c,rand)=>{
    c.translate(512,512);c.fillStyle=colors[0];c.fillRect(-512,-512,1024,1024);
    function ring(r,w,dye){c.strokeStyle=dye;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
    for(const row of [[486,52,colors[1]],[501,4,'#ffc06c'],[472,3,'#f2a65c'],[453,12,colors[2]],
      [443,4,'#ffdb91'],[388,5,'#da984b'],[371,2,'#ffc16a'],[332,7,colors[2]],[318,3,'#e59f61']])ring(...row);
    stitches(c,96);c.lineWidth=3;c.strokeStyle='#d5935a';
    for(let i=0;i<12;i++){
      c.save();c.translate(0,350);c.fillStyle='#ffd386';rosette(c,4,23,6);c.restore();
      c.beginPath();c.moveTo(0,185);c.bezierCurveTo(66,242,62,276,0,311);c.bezierCurveTo(-62,276,-66,242,0,185);
      c.fillStyle=i%2?colors[1]:colors[2];c.fill();c.stroke();c.rotate(tau/12);
    }
    c.fillStyle=colors[0];rosette(c,12,264,137);c.fillStyle='#e3a056';rosette(c,8,209,94);
    ring(99,12,colors[1]);ring(78,14,colors[0]);
    for(let i=0;i<60000;i++){
      c.fillStyle=i%2?'#ffe3ab28':'#12062121';c.fillRect(rand()*1024-512,rand()*1024-512,1,4);
    }
  });
}
export function parquet(){
  return art('polished-oak',(c,rand)=>{
    c.fillStyle='#4c2c2e';c.fillRect(0,0,1024,1024);
    for(let j=0;j<20;j++)for(let i=-1;i<5;i++){
      const x=i*240+(j*157)%240,y=j*52;
      c.fillStyle=['#A76645','#b67550','#9c5a40','#ab6744','#b6754d'][Math.floor(rand()*5)];
      c.fillRect(x,y,239,51);c.fillStyle='#e997696b';c.fillRect(x,y,239,1.4);
      for(let k=0;k<50;k++){
        c.lineWidth=.39+rand();c.strokeStyle=k%3?'#491e1818':'#fdd78d20';
        const v=y+rand()*48;c.beginPath();c.moveTo(x,v);c.bezierCurveTo(x+73,v-3,x+133,v+rand()*7,x+239,v+2);c.stroke();
      }
    }
  });
}
export function skyDome(){
  return art('midnight',(c,rand)=>{
    const sky=c.createLinearGradient(0,0,0,1024);
    for(const [s,col] of [[0,'#101634'],[.28,'#243266'],[.52,'#337bab'],[.7,'#f58d73'],[1,'#322a49']])sky.addColorStop(s,col);
    c.fillStyle=sky;c.fillRect(0,0,1024,1024);
    for(let i=0;i<540;i++){
      const d=rand()**4*2.7+.7;c.fillStyle=i%3?'#f9ecc7':'#95efff';
      c.fillRect(rand()*1024,rand()*628,d,d);
    }
    c.fillStyle='#fff4cc';c.beginPath();c.arc(413,401,51,0,tau);c.fill();
    for(let j=0;j<3;j++)for(let x=-15;x<1024;x+=27){
      const y=652+j*77-Math.sin(x*.017)*27-rand()*104,w=28+rand()*22;
      c.fillStyle=['#465088','#283766','#182948'][j];
      c.fillRect(x,y,w,1024-y);c.beginPath();c.moveTo(x-4,y);c.lineTo(x+w*.5,y-w*rand()*1.9);c.lineTo(x+w+5,y);c.fill();
      for(let i=0;i<9;i++){
        c.fillStyle=rand()<.5?'#ffb85d':'#ffedac';
        if(rand()>.46)c.fillRect(x+4+(i%3)*8,y+8+Math.floor(i/3)*12,4,6);
      }
    }
  },true);
}
