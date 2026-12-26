import * as T from 'three';
import {blob,box,brass,drum,front,glow,group,honey,ink,jade,milk,oak,prism,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {moon,part,stencil} from './004-front.mjs';

const blue=0x25406a,coral=0xd24238;
const center=-1.295;
const rowY=i=>3.27-i*.823;
function halfShape(g,d,row){
  if(row===2){
    // 沿月牙内弯分片，接缝处共用两个顶点。
    const outline=moon(1,.32);
    const points=d<0?outline.slice(0,5):[outline[4],...outline.slice(5),outline[0]];
    prism(g,blue,[points,.024,[0,0,.068],null,0]);
  }else if(row===1){
    const points=Array.from({length:19},(_,i)=>[d*.302*Math.sin(i*Math.PI/18),.302*Math.cos(i*Math.PI/18)]);
    prism(g,blue,[points,.027,[0,0,.068],null,0]);
  }else box(g,blue,[[d*.14,0,.079],[.281,.543,.022]]);
}

function film(parent,d){
  const key=d<0?'left':'right';
  const g=part(parent,'半幅影',[[0,0,0],'screen',key]);
  const masks=[1,2,3].map(row=>{
    const pane=part(g,'投影片',[[0,rowY(row),0],'screen',key]);
    box(pane,glow,[[d*.458,0,.028],[.916,.71,.049]]);
    halfShape(pane,d,row);
    box(pane,honey,[[d*.866,0,.072],[.086,.724,.071]]);
    return pane;
  });
  for(const j of [-2,-1,0,1,2]){
    const x=d*(1.037+j*.136);
    prism(g,brass,[[[x-.068,0],[x+.068,0],[x,.127]],.05,[0,2.945,.06]]);
  }
  box(g,oak,[[d*1.041,1.727,.025],[.186,2.96,.124],.043]);
  torus(g,brass,[[d*1.047,1.709,.165],.122,.038]);
  return (s,dt)=>{
    const n=s[key];
    g.position.x=(!n?.215:n===2?.099:0)*d;
    g.position.y=T.MathUtils.damp(g.position.y,(!n?.157:n===2?-.183:0)*d,16,dt);
    masks.forEach((m,i)=>{
      m.userData.action=s.left===1&&s.right===1&&s.sent?`fit${i+1}`:key;
    });
  };
}

function slides(g){
  const frame=part(g,'幕框',[[center,0,.513],'screen']);
  box(frame,oak,[[0,1.781,0],[2.938,3.076,.157],.083]);
  for(const i of [1,2,3]){
    box(frame,ink,[[0,rowY(i),.083],[2.61,.79,.054]]);
    box(frame,jade,[[0,rowY(i)+.397,.103],[2.65,.055,.074]]);
  }
  const beam=group(frame,'三行投影',[0,0,.139]);
  const left=film(beam,-1),right=film(beam,1);
  const sample=part(g,'送来的纸圈',[[center,.41,.897],'screen']);
  stencil(sample,.316);
  const mark=group(frame,'试牵的框',[0,0,.351]);
  for(const d of sides){
    box(mark,brass,[[0,.359*d,0],[1.73,.063,.038]]);
    box(mark,brass,[[.863*d,0,0],[.061,.721,.038]]);
  }
  const pie=part(g,'半张饼',[[.29,.563,.713],'screen','plate']);
  drum(pie,milk,[[0,0,0],.193,.193,.041,22,front]);
  prism(pie,0xe37822,[[[-.175,0],[-.121,.116],[0,.166],[.125,.118],[.175,0]],.021,[0,0,.038]]);
  return (s,time,dt)=>{
    beam.visible=s.light;left(s,dt);right(s,dt);
    sample.visible=s.sent;
    sample.position.y=s.fit?rowY(s.fit):3.258;
    mark.visible=Boolean(s.probe);
    mark.position.y=rowY(s.probe)+(s.row?0:Math.sin(time*5)*.04);
    pie.visible=s.snack===1;
  };
}

function rope(g,knots,index){
  const x=.732+index*.797;
  const p=part(g,`${knots}道结`,[[x,0,.691],'cord',`test${knots}`]);
  thread(p,coral,[[[0,3.396,0],[0,1.954,0],[0,.961,.078]],.067]);
  torus(p,brass,[[0,.824,.083],.197,.051]);
  for(let i=0;i<knots;i++){
    const y=1.25+.367*i;
    box(p,coral,[[0,y,.03],[.402,.236,.246],.113,[0,0,.196]]);
    box(p,honey,[[0,y,.125],[.271,.113,.107],.041,[0,0,.196]]);
  }
  const clip=part(p,'签夹',[[0,2.551,0],'cord','tag']);
  box(clip,honey,[[0,0,.067],[.426,.194,.152],.034]);
  prism(clip,red,[[[-.113,0],[.113,0],[.113,-.393],[0,-.303],[-.113,-.393]],.027,[0,.017,.16]]);
  thread(g,brass,[[[-.113,rowY(knots),.613],[.224,rowY(knots),.521],[x,3.217,.538],[x,3.351,.689]],.027]);
  return (s,time,dt)=>{
    const selected=s.probe===knots;
    const action=selected?'pull':`test${knots}`;
    p.userData.action=selected&&s.row?'release':action;
    const y=s.row?-.319:-.11+.037*Math.sin(time*5);
    p.position.y=T.MathUtils.damp(p.position.y,selected?y:0,18,dt);
    clip.visible=s.row===knots;
    clip.position.z=s.tag?-.16:.07;
  };
}

export function cabinetBack(g){
  g.rotation.y=Math.PI;
  const draw=slides(g);
  const winch=part(g,'木槽',[[0,0,0],'cord']);
  box(winch,0x245263,[[1.44,1.73,.331],[2.717,3.219,.227],.074]);
  const ropes=[2,1,3].map((n,i)=>rope(winch,n,i));
  const catchBar=group(winch,'绳轴挡片',[1.51,2.976,.774]);
  box(catchBar,oak,[[0,0,0],[2.34,.166,.122],.04]);
  for(const side of sides)drum(catchBar,brass,[[1.064*side,0,.074],.065,.065,.023,12,front]);
  const clapper=part(g,'实心钟舌',[[1.51,2.239,.956],'cord','press']);
  rod(clapper,brass,[[0,.36,0],[0,0,0],.079]);
  blob(clapper,brass,[[0,0,0],[.264,.266,.266]]);
  box(clapper,red,[[0,-.299,0],[.636,.106,.412],.041]);
  return (s,time,dt)=>{
    draw(s,time,dt);
    catchBar.position.y=s.fit===2?3.364:2.976;
    for(const update of ropes)update(s,time,dt);
    clapper.visible=s.book;
    clapper.position.y=s.tongue?1.851:2.278;
  };
}
