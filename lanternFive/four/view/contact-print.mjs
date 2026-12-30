import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {route,totals} from '../core/plates.mjs';
import {discard} from '../../../lantern3d/mesh.js';
import {specimen} from './specimens.mjs';
import {noteLines} from './underprint.mjs';

const width=1024,height=654,mid=width/2;
const gold='#ffcd7e',ink='#183949',red='#913c2d',ivory='#ffefc5',jade='#176765';
function type(ctx,text,[x,y,size,dye=ink]){
  ctx.fillStyle=dye;ctx.font=`bold ${size}px STSong,SimSun,serif`;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y,width-118);
}
function disk(ctx,[x,y,r],dye){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=dye;ctx.fill();
}
function lines(ctx,coords,[dye,weight]){
  ctx.lineWidth=weight;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=dye;
  ctx.beginPath();ctx.moveTo(...coords[0]);
  for(const point of coords.slice(1))ctx.lineTo(...point);
  ctx.stroke();
}
function paper(ctx,lit){
  const wash=ctx.createLinearGradient(0,0,width,height);
  wash.addColorStop(0,lit?'#f7d797':'#172938');wash.addColorStop(.58,lit?'#ffefbd':'#234759');
  wash.addColorStop(1,lit?'#eeb477':'#0b2635');ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
  ctx.fillStyle=lit?'#9a623917':'#e8f8e710';
  for(let i=0;i<8100;i++)ctx.fillRect((i*173.9)%width,(i*119.31)%height,1+i%5,1.8);
  ctx.strokeStyle=lit?'#82431b99':'#ffd984aa';
  for(const [d,t] of [[19,5],[31,2]]){ctx.lineWidth=t;ctx.strokeRect(d,d,width-2*d,height-2*d)}
  for(const x of [39,width-39])for(const y of [39,height-39]){
    disk(ctx,[x,y,16],lit?red:gold);disk(ctx,[x,y,6],lit?ivory:ink);
  }
}
function print(ctx,view){
  const [r,x,y]=[...view].map(Number);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)disk(ctx,[mid+i*127,325+j*106,10],jade);
  ctx.save();ctx.translate(mid+(x-1)*127,325+(y-1)*106);ctx.rotate(r*Math.PI/2);
  lines(ctx,[[-54,-20],[-19,-55],[54,-55],[54,55],[-54,55],[-54,-20]],[red,11]);
  lines(ctx,[[-52,-20],[-19,-20],[-19,-53]],[red,7]);disk(ctx,[24,-23,13],red);ctx.restore();
}
function path(ctx,view){
  const points=route(view).map(([x,y])=>[mid+(x-1)*158,322+(y-1)*131]);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)disk(ctx,[mid+i*158,322+j*131,9],jade);
  lines(ctx,points,[jade,18]);
  points.forEach(([x,y],i)=>{disk(ctx,[x,y,31],i?ink:red);type(ctx,i||'起',[x,y,40,ivory])});
}
function load(ctx,view){
  const [a,b]=totals(view),slope=T.MathUtils.clamp(a-b,-5,5)*8;
  lines(ctx,[[mid,264],[mid,464]],[ink,26]);lines(ctx,[[441,464],[583,464]],[ink,18]);
  lines(ctx,[[241,254+slope],[783,254-slope]],[jade,20]);disk(ctx,[mid,254,31],red);
  for(const [x,y,v] of [[241,254+slope,a],[783,254-slope,b]]){
    lines(ctx,[[x-117,y+148],[x,y],[x+117,y+148]],[ink,7]);
    lines(ctx,[[x-117,y+148],[x+117,y+148]],[red,17]);type(ctx,v,[x,y+101,60]);
  }
}
function echo(ctx,view){
  const gap=736/view.length;
  for(const [i,beat] of [...view].entries()){
    const x=mid+(i-(view.length-1)/2)*gap,r=beat==='重'?49:29;
    if(beat==='歇')lines(ctx,[[x-25,329],[x+25,329]],[ink,9]);
    else disk(ctx,[x,329,r],beat==='重'?red:jade);
  }
}
function sort(ctx,text){
  const labels=text.split(' · '),gap=831/labels.length;
  for(const [i,label] of labels.entries()){
    const x=mid+(i-(labels.length-1)/2)*gap;
    ctx.fillStyle=i%2?ink:jade;ctx.fillRect(x-gap*.48,244,gap*.96,169);
    type(ctx,label,[x,324,54,ivory]);
  }
}
function reverse(ctx,sheet){
  type(ctx,sheet.title,[mid,109,62,red]);
  if(sheet.sample){
    const {kind,view,text}=sheet;
    ({print,path,echo,load,sort})[kind](ctx,kind==='sort'?text:view);
    if(kind!=='sort')type(ctx,text,[mid,551,54]);
    return;
  }
  const rows=noteLines(sheet.text);
  for(const [i,line] of rows.entries())type(ctx,line,[mid,358+91*(i-(rows.length-1)/2),65]);
  lines(ctx,[[389,551],[635,551]],[jade,4]);disk(ctx,[mid,551,15],red);
}
function surface(label,sheet,lit){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');paper(ctx,lit);
  if(!sheet){
    type(ctx,label,[mid,553,64,ivory]);
    for(const r of [194,209]){
      ctx.beginPath();ctx.arc(mid,267,r,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle='#ffdd984e';ctx.stroke();
    }
  }else if(lit)reverse(ctx,sheet);
  else{
    disk(ctx,[mid,286,131],gold);disk(ctx,[mid+62,236,133],ink);
    for(let i=0;i<10;i++)disk(ctx,[566+72*Math.cos(3.76*i),227+74*Math.sin(3.76*i),4+i%3],ivory);
    type(ctx,'透光纸',[mid,527,55,gold]);
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;return texture;
}
function plate(base,texture,side){
  const mat=new T.MeshBasicMaterial({map:texture});
  const sheet=new T.Mesh(new T.PlaneGeometry(2.61,1.667),mat);
  sheet.position.z=side*.059;if(side<0)sheet.rotation.y=Math.PI;base.add(sheet);
  return sheet;
}
export function contactPrint({id,c},index,sheet){
  const base=new T.Group(),name=c.finds[index].name;
  const frame=new T.MeshStandardMaterial({color:0xc18445,metalness:.47,roughness:.45});
  base.add(new T.Mesh(new RoundedBoxGeometry(2.71,1.763,.114,3,.051),frame));
  const front=plate(base,surface(name),1),back=plate(base,surface(name,sheet,false),-1);
  const dark=back.material.map,glow=surface(name,sheet,true);
  const part=specimen(id,index),[x,y,z]=part.userData.dimensions;
  const scale=Math.min(1.59/x,.906/y,.591/z);
  part.position.set(0,.161,.067+z*scale/2);part.scale.setScalar(scale);base.add(part);
  part.traverse(n=>{n.castShadow=n.receiveShadow=false});
  function expose(lit){back.material.map=lit?glow:dark}
  function release(){
    base.removeFromParent();discard(base);
    for(const item of [frame,front.material,front.material.map,back.material,dark,glow])item.dispose();
  }
  return {base,expose,release};
}
