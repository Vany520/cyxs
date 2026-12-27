import {blob,box,brass,drum,flat,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {drip,green,handle,knob,moving,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {coral,flag,pool,post,steps} from './marina.mjs';
import {transfer} from './travel.mjs';
import {quay} from './quay.mjs';

function gauge(g){
  post(g,[0,0,3.413,.526]);flag(g,[0,4.168,0,.841]);
  for(let i=0;i<12;i++){
    const y=.469+i*.243;
    box(g,honey,[[.083,y,.531],[i%2?.33:.65,.039,.081],.01]);
  }
  for(const [name,y] of [['low',1.188],['high',2.642]]){
    const band=handle(g,name,[0,y,0]);
    torus(band,milk,[[0,0,0],.574,.081,flat]);rivet(band,brass,[-.014,.015,.599,.148]);
  }
  for(const x of [-.36,.215])drip(g,[x,.967,.492,.078]);
  const crystals=handle(g,'brush',[.05,2.476,.483]);
  for(let j=-3;j<=3;j++)box(crystals,milk,[[j*.123,.049*Math.sin(j),-.045*j*j],[.183,.167,.172],.046,[0,0,j]]);
  const brush=handle(g,'brush',[-.833,.346,.475]);brush.rotation.z=.176;
  rod(brush,oak,[[0,-.128,0],[0,.733,0],.071]);box(brush,green,[[0,.79,0],[.349,.164,.143],.054]);
  for(let i=-2;i<=2;i++)rod(brush,pearl,[[i*.058,.812,0],[i*.063,1.07,0],.032]);
  const ribbon=moving(g,'验潮的红线');torus(ribbon,red,[[0,0,0],.563,.065,flat]);
  thread(ribbon,red,[[[.331,0,.52],[.71,.079,.482],[.987,-.137,.458]],.074]);
  return s=>{ribbon.position.y=[.476,1.053,2.514][s.ring];crystals.visible=!s.washed;brush.rotation.z=s.washed?.596:.176};
}
function shoal(g){
  pool(g,[3.366,1.83,.47]);
  const posts=[-1,0,1].map(d=>{
    const pin=handle(g,['west','middle','east'][d+1],[d*1.108,0,d?0:-.265]);
    post(pin,[0,0,d?1.689:1.262,.303]);
    if(!d)return null;
    const nail=moving(pin,'白钉');rivet(nail,milk,[0,1.158,.34,.092]);
    const buoy=moving(pin,'木浮球');
    blob(buoy,coral,[[0,0,0],[.285,.325,.273]]);torus(buoy,milk,[[0,0,0],.283,.037,flat]);
    const cord=moving(pin,'浮绳');torus(cord,pearl,[[0,1.167,0],.339,.061,flat]);
    rod(cord,honey,[[0,1.147,.34],[0,1.082,.568],.038]);
    return (s,f)=>{
      const tied=s.buoys&(d<0?1:2);cord.visible=!!tied;nail.visible=s.washed&&s.ring===1;
      buoy.position.set(tied?0:-d*.347,tied?1.015:.673+.062*Math.sin(f.time*3),.563);
    };
  });
  return (s,f)=>posts.forEach(draw=>draw?.(s,f));
}
function pontoon(g){
  for(const d of sides)post(g,[d*.902,-.042,1.694,.211]);
  const roll=handle(g,'turn walk',[0,1.344,.042]);
  drum(roll,honey,[[0,0,0],.601,.601,1.474,16,[0,0,Math.PI/2]]);
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5;
    box(roll,j===2?brass:oak,[[0,.591*Math.cos(a),.591*Math.sin(a)],[1.457,.079,.319],.022,[a,0,0]]);
  }
  const shackle=handle(g,'lower',[0,1.958,.69]);torus(shackle,green,[[0,0,0],.279,.081]);
  const grip=wheel(g,'turn walk',[.748,.823,.673,.36]);knob(g,'back',[-.761,.713,.707,red,.222]);
  return s=>{roll.rotation.x=s.coil*.628;grip.rotation.z=-s.coil;shackle.position.y=s.hook?.528:1.987};
}
function cleat(g){
  for(const x of [-.491,.491])post(g,[x,-.043,1.009,.206]);
  box(g,green,[[0,1,0],[1.841,.273,.594],.082]);
  const arm=handle(g,'fasten',[0,.962,.27]);
  torus(arm,brass,[[0,.32,.152],.404,.087]);rod(arm,oak,[[-.563,0,0],[.563,0,0],.106]);
  const eye=moving(g,'黄线');thread(eye,brass,[[[-.29,.076,.68],[0,.25,.69],[.29,.076,.68]],.052]);
  return s=>{arm.rotation.x=s.lock?2.686:.053;eye.position.x=(s.coil-2)*.378};
}
function set(g){
  const bridge=steps(g,[0,.041,-4.743,2.34,15]);bridge.rotation.y=2.899;
  const drop=transfer(.693);
  for(const d of sides){
    post(g,[d*1.337,-4.659,2.362,.191]);
    thread(g,pearl,[[[d*1.361,1.463,-4.689],[d*3.113,.796,-4.641],[d*6.515,.711,-4.53]],.052]);
  }
  return (s,f)=>{bridge.rotation.x=drop(s.done?0:s.lock?-.14:-1.192+s.coil*.423,f)};
}
export const build=({level})=>setPiece(level,quay,{parts:{gauge,shoal,pontoon,cleat},set});
