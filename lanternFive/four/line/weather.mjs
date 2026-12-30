import {atmosphere as base} from '../../ui/weather.mjs';
import {texture} from '../../ui/shoes.mjs';

const batch=4096,tau=Math.PI*2;
const sweep=(t,at,span)=>Math.max(0,1-Math.abs(t-at)/span)**2;
const roofs=[null,
  [13,125,1330,(t,a,b)=>a*(.38+sweep(t,.39,.34))+b*(.24+sweep(t*21%1,.16,.23))*.375],
  [11,407,2540,(t,a,b)=>a*.38+b*(.33+.17*Math.sin(t*tau*2))],
  [15,327,2136,(t,a,b)=>a*(.417+.312*Math.cos(t*tau*3))+b*(.1+.53*sweep(t,.323,.231)+.44*sweep(t,.724,.179))],
  [14,215,978,(t,a,b)=>a*.266+b*(sweep(t,.38,.111)+sweep(t,.794,.081))*.511],
  [12,143,1087,(t,a,b)=>a*.374+b*(sweep(t*12%1,.164,.052)+sweep(t*12%1,.62,.083)*.68)]
];
function glassDrop(t){
  const cycle=t*17,age=cycle%1;
  const p=309+Math.sin(Math.floor(cycle)*71)*125;
  return Math.sin((p+age*479)*age*tau)*Math.exp(-37*age)*Math.min(1,age*254);
}
export function* atmosphere(id,rate){
  if(!roofs[id])return yield* base(id,rate);
  const [seconds,wind,detail,mix]=roofs[id];
  const a=texture(rate,wind,id*217),b=texture(rate,detail,id*109),data=new Float32Array(seconds*rate);
  for(let i=0;i<data.length;i++){
    const t=i/(data.length-1),gain=.022*Math.min(1,t*32,(1-t)*32);
    data[i]=gain*(mix(t,a(),b())+(id===2?glassDrop(t):0));
    if((i+1)%batch===0)yield;
  }
  return data;
}
export function ambience(id,rate){
  const stream=atmosphere(id,rate);let result;
  do{result=stream.next()}while(!result.done);
  return result.value;
}
