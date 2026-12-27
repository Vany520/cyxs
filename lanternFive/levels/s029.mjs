import {blob,box,brass,drum,front,honey,milk,red,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,knob,moving,navy,pearl,rivet,setPiece,wheel} from './studio.mjs';
import {conch,coral,scallop,slate,surf} from './marina.mjs';
import {transfer} from './travel.mjs';
import {quay} from './quay.mjs';

function horn(g){
  bench(g,[2.498,.641,1.651]);
  const shell=handle(g,'right',[0,1.684,-.08]);conch(shell,[0,0,0,1.043]);
  for(const d of sides)torus(shell,green,[[0,-.692,.381],.174+d*.074,.024]);
  const reverse=wheel(g,'left',[-.756,.819,.762,.28]);
  star(g,brass,[[0,2.766,.095],.171,5]);
  return s=>{shell.rotation.z=-Math.PI*.5*s.big;reverse.rotation.z=s.big*.741};
}
function receiver(g){
  bench(g,[2.306,.608,1.635]);
  const shell=handle(g,'turn',[0,1.387,0]);conch(shell,[0,0,0,.811]);
  thread(g,honey,[[[-1.446,.197,-.136],[-.713,.695,-.276],[-.865,1.301,-.261]],.135]);
  const grip=handle(g,'join',[-.86,1.373,.15]);
  for(const r of [.16,.323])torus(grip,brass,[[0,0,.259],r,.056]);
  rivet(grip,green,[0,0,.301,.113]);
  return s=>{shell.rotation.y=s.small*2.343;shell.position.x=s.coupled?-.133:.197;grip.rotation.y=s.coupled?.704:0};
}
function echo(g){
  bench(g,[3.017,.461,1.782]);
  drum(g,navy,[[0,1.673,-.27],1.358,1.36,.627,34,front]);
  torus(g,brass,[[0,1.67,.067],1.306,.077]);
  const coupler=moving(g,'紧扣的同心环');
  for(const d of sides)torus(coupler,surf,[[0,1.67,.153],.287+.126*d,.031]);
  const marks=[.558,.83,1.096].map((r,i)=>{
    torus(g,slate,[[0,1.67,.109],r,i?.042:.093]);
    const mark=moving(g,'录下的一圈',[0,1.67,.169]);
    const waves=[.047,.108].map(t=>{const wave=moving(mark,'宽窄纹');torus(wave,milk,[[0,0,0],r,t]);return wave});
    return (s,f)=>{
      mark.visible=s.waves.length>i;mark.scale.setScalar(s.echoed?1+.057*Math.sin(f.time*4.78-i):1);
      waves.forEach((w,n)=>{w.visible=Number(s.waves[i])===n});
    };
  });
  const send=handle(g,'reply',[0,1.674,.233]);star(send,brass,[[0,0,0],.349,5]);
  for(const d of sides){
    const key=handle(g,d<0?'wide':'short',[d*.68,.608,.558]);
    box(key,d<0?coral:green,[[0,0,0],[d<0?.973:.521,.349,.688],.063]);
    for(let j=0;j<(d<0?2:1);j++)rivet(key,pearl,[d<0?.241*(j?1:-1):0,0,.344,.093]);
  }
  knob(g,'undo',[1.219,.72,.72,red,.188]);
  return (s,f)=>{coupler.visible=s.coupled;marks.forEach(t=>t(s,f));send.rotation.z=s.echoed?f.time:.254};
}
function hatch(g){
  box(g,green,[[0,.976,0],[2.13,1.889,.821],.127]);
  const beam=handle(g,'longBolt',[0,.977,.464]);
  box(beam,honey,[[0,0,0],[2.259,.275,.299],.086]);
  const latch=handle(g,'shortBolt',[0,1.035,.672]);
  box(latch,brass,[[0,0,0],[.298,1.183,.227],.05]);torus(latch,red,[[0,.386,.186],.233,.061]);
  return s=>{beam.position.x=s.done?-.869:0;latch.position.y=s.latch?1.76:1.035};
}
function set(g){
  const doors=sides.map(d=>{
    const gate=moving(g,'船坞水门',[d*1.764,0,-4.812]);
    for(let i=0;i<6;i++)box(gate,i%2?green:0x397c82,[[-d*(.152+i*.292),1.739,0],[.282,3.575,.295],.062]);
    for(const y of [.382,2.909])box(gate,honey,[[-d*.847,y,.192],[1.715,.187,.101],.032]);
    torus(gate,brass,[[-d*1.264,2.215,.241],.225,.062]);
    for(let j=0;j<6;j++){
      const h=1.719+Math.cos(1.81*j)*.53;
      blob(g,j%2?slate:0x728697,[[d*(2.539+j*.807),h-.239,-5.272],[1.473,h+.829,1.361],null,7]);
      if(j%2)scallop(g,[d*(2.537+j*.804),h+1,-4.259,.81,coral]);
    }
    thread(g,brass,[[[d*4.167,.856,-2.62],[d*2.345,1.523,-3.723],[d*1.311,1.711,-3.31]],.091]);return gate;
  });
  for(let i=0;i<=8;i++){
    const a=Math.PI*i/8;
    blob(g,slate,[[2.04*Math.cos(a),3.294+1.222*Math.sin(a),-4.99],[.829,.731,1.034],null,8]);
  }
  const open=transfer(.813);
  return (s,f)=>{const a=open(s.done?1.52:0,f);doors.forEach((door,i)=>{door.rotation.y=-sides[i]*a})};
}
export const build=({level})=>setPiece(level,quay,{parts:{horn,echo,receiver,hatch},set});
