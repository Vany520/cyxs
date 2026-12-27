import {blob,box,brass,drum,flat,group,honey,milk,oak,prism,red,rod,sides,star,thread,torus} from '../../lantern100/view/craft.js';
import {green,navy,pearl,walnut} from './studio.mjs';
import {coral,flag,foam,lifebelt,post,sail,sand,scallop,skiff,slate} from './marina.mjs';
import {tide} from './020-tide.mjs';
import {shoreTraces} from './shore-traces.mjs';
import {shoreCraft} from './shore-craft.mjs';

const tidalFlats=[22,24,25,26,29];

function shoals(g,id){
  const rock=id===22||id===29;
  box(g,rock?slate:0xd29968,[[0,-.665,0],[13.77,1.187,10.652],.385]);
  box(g,rock?0x8fa4b0:0xffd799,[[0,-.182,0],[13.791,.419,10.661],.19]);
  for(let i=0;i<36;i++){
    const a=i*.176+id,x=6.732*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.41;
    const z=5.167*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.41,r=.546+.329*Math.sin(i*2.36)**2;
    const c=rock?[0x8799a1,slate,0x97aab2]:[sand,0xe9ad71,0xffd799];
    blob(g,c[i%3],[[x,-.51,z],[r*1.54,.6+r*.37,r],null,8]);
    if(!(i%3))scallop(g,[x,.127,z,.43,i%2?coral:pearl]).rotation.set(-.92,.714*i,0);
  }
  for(let i=0;i<63;i++){
    const x=Math.sin(i*15.358+id)*5.83,z=Math.cos(i*6.984)*4.38;
    blob(g,i%4?rock?0x738b94:sand:pearl,[[x,.032,z],[.125,.017,.07],[0,i,0],6]);
    if(i%12===0)star(g,i%2?milk:coral,[[x,.061,z],.248,5]).rotation.x=-Math.PI/2;
  }
  for(const d of sides){
    const trail=[[-2.562*d,.042,4.722],[-1.75*d,.042,2.43],[-2.15*d,.042,.322],[-.57*d,.042,-1.79]];
    thread(g,rock?0x7896a1:0xf7bf7e,[trail,.088]);
  }
}
function dock(g,id){
  const vessel=id===28;
  const colors=vessel?[0xb66039,0xc77944,0xd47744]:id===30?[0x775367,0x79596b,0x875c60]:[0xc58655,0xe2a568,0xeab678];
  box(g,vessel?red:walnut,[[0,-.621,0],[13.857,1.086,10.593],.311]);
  for(let i=-7;i<=7;i++)for(const x of [-4.536,0,4.536]){
    const z=i*.699,c=colors[(i+9+Math.round(Math.abs(x)))%3];
    box(g,c,[[x,-.076,z],[4.519,.221,.685],.02]);
    for(const d of sides)drum(g,walnut,[[x+d*2,.039,z],.048,.049,.025,7]);
  }
  for(const d of sides){
    for(let i=-3;i<=3;i++){
      const z=i*1.679,x=d*6.693;
      post(g,[x,z,.92,.17,vessel?green:oak]);
      if(i>-3)thread(g,pearl,[[[x,.731,z-1.68],[x,.35,z-.86],[x,.731,z]],.046]);
    }
    lifebelt(g,[d*6.658,.471,1.93,.43]).rotation.y=-d*1.399;
    for(let j=0;j<13;j++)box(g,d<0?green:coral,[[d*6.654,.055,(j-6)*.79],[.311,.095,.718],.018]);
  }
  if(!vessel)return;
  for(const d of sides){
    prism(g,red,[[[0,0],[d*6.82,0],[0,4.237]],.898,[0,-.964,-5.202],flat]);
    rod(g,pearl,[[d*6.774,.071,-5.077],[0,.12,-9.363],.121]);
    for(const z of [-1,1])rod(g,brass,[[d*6.72,-.186,z*5.217],[0,-.189,z*5.217],.092]);
  }
  for(const r of [1.609,1.791])torus(g,honey,[[0,.039,1.867],r,.026,flat]);
  const rose=star(g,0xe89d54,[[0,.043,1.867],1.177,8]);rose.rotation.x=-Math.PI/2;rose.scale.z=.045;
  const compass=star(g,pearl,[[0,.061,1.867],.839,4]);compass.rotation.x=-Math.PI/2;compass.scale.z=.034;
  drum(g,green,[[0,.07,1.867],.181,.186,.015,14]);
}
function beacon(g,[x,z,r]){
  const tower=group(g,'白堤灯塔',[x,-1.12,z]);tower.scale.setScalar(r);
  drum(tower,slate,[[0,.395,0],1.699,2.6,1.56,9]);
  for(let i=0;i<5;i++)drum(tower,i%2?red:pearl,[[0,1.533+i*.911,0],1.06-i*.094,1.154-i*.094,.925,14]);
  drum(tower,navy,[[0,5.754,0],1.03,1.08,.227,14]);
  drum(tower,brass,[[0,6.219,0],.568,.596,.867,12]);
  drum(tower,red,[[0,6.956,0],0,.986,.746,14]);
  for(let j=-1;j<=1;j++)rod(tower,navy,[[j*.467,5.85,.587],[j*.467,6.753,.587],.05]);
  for(const y of [2.978,4.811])box(tower,navy,[[0,y,1.14-y*.069],[.374,.567,.093],.035]);
}
function shallows(g,id){
  if(tidalFlats.includes(id))shoals(g,id);else dock(g,id);
  if(id!==29&&id!==25)beacon(g,[(id%2?1:-1)*10.03,-11.472,id===21?.997:.713]);
  const waves=[];
  for(const d of sides){
    const x=d*(9.485+Math.cos(id)),z=-4.03+Math.sin(id*d)*2.711;
    if([21,23,26,27,30].includes(id)){
      const boat=skiff(g,[x,-.872,z,1.39,d<0?green:red]);
      sail(boat,[0,.3,0,1.123]);boat.rotation.y=d*.543;waves.push(boat);
    }
    for(let j=0;j<7;j++){
      const u=d*(8.353+Math.sin(id+j)*.746),v=j*2.76-6.615;
      if(j%3===1){
        const buoy=group(g,'浮标',[u,-1.036,v]);
        blob(buoy,coral,[[0,.065,0],[.46,.591,.46]]);torus(buoy,pearl,[[0,.21,0],.439,.059,flat]);
        flag(buoy,[0,1.416,0,.553]);waves.push(buoy);
      }else{
        blob(g,slate,[[u,-1.249,v],[1.075,.77,.931],null,8]);
        torus(g,foam,[[u,-1.099,v],1.083,.037,flat]);
      }
    }
  }
  return time=>waves.forEach((n,i)=>{n.rotation.z=.081*Math.sin(time*1.625+i);n.position.y=-.949+.089*Math.cos(time*1.877+2*i)});
}
export function quay(g,{id}){
  const move=shallows(g,id),outside=group(g,'浮光');
  shoreCraft(g,id);
  outside.userData.baked=true;
  const wave=tide(outside),prints=tidalFlats.includes(id)?shoreTraces(g,id):null;
  return (s,f)=>{move(f.time);wave(f.time);prints?.(s,f)};
}
