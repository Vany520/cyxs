import {bake,blob,box,brass,drum,flat,front,group,ice,leaf,milk,radial,rod,sides,torus} from '../../lantern100/view/craft.js';
import {berry,part,pool,rope,sea,trim} from './020-coast.mjs';

const heights={low:.67,middle:1.28,high:1.94};
function windRack(root){
  const rack=part(root,'运苗架',[[-4.4,0,-2],'rack','test']);
  box(rack,trim,[[0,.24,-.22],[2.21,.48,.78],.11]);
  box(rack,milk,[[0,.37,.22],[1.86,.13,.08],.04]);
  for(const x of [-1.04,.96]){
    rod(rack,rope,[[x,0,0],[x,2.37,0],.096]);
    blob(rack,brass,[[x,2.37,0],[.13,.15,.13]]);
  }
  const tiers=Object.entries(heights).map(([id,y])=>{
    const knob=part(rack,id,[[-1.04,y,.17],'rack',id]);
    drum(knob,trim,[[0,0,.02],.209,.205,.36,12,front]);
    drum(knob,brass,[[0,0,.24],.157,.157,.14,12,front]);
    return bake(knob);
  });
  const fork=part(rack,'木叉',[[0,0,.28],'rack','push']);
  box(fork,brass,[[0,0,0],[1.78,.105,.89],.04]);
  box(fork,berry,[[-.76,.05,.45],[.28,.25,.17],.051]);
  box(rack,0x93acbb,[[1,.38,.3],[.4,.76,.86],.075]);
  const grass=group(rack,'风口');
  for(let i=0;i<5;i++){
    blob(grass,i%2?leaf:brass,[[.89+i*.13,2.25+.09*Math.sin(i*4),.22],[.23,.027,.057],[0,.28,.13],7]);
    rod(rack,leaf,[[.96+i*.045,1.72,.12],[.97+i*.045,1.43,.13],.018]);
  }
  bake(rack);bake(fork);bake(grass);
  return (s,t)=>{
    fork.position.y=heights[s.height]-.1;
    fork.position.x=s.tray==='through'?1.16:0;
    fork.userData.action=s.tray==='through'?'back':'push';
    grass.position.x=Math.sin(t*5)*(s.tested?.29:.11);
    for(const knob of tiers)knob.position.z=knob.name===s.height?.39:.18;
  };
}

function sapling(root){
  const g=part(root,'苗盘',[[-4.4,0,-1.74],'rack','push']);
  drum(g,0xe17951,[[0,.19,0],.64,.52,.34,20]);
  drum(g,rope,[[0,.36,0],.58,.58,.05,20]);
  torus(g,milk,[[0,.33,0],.62,.047,flat]);
  drum(g,sea,[[-.35,-.14,0],.11,.11,.27,12]);
  box(g,pool,[[.35,-.14,0],[.27,.26,.1]]);
  const stem=group(g,'嫩叶',[0,.36,0]);
  rod(stem,leaf,[[0,0,0],[0,.63,0],.044]);
  radial(5,(x,z,a,i)=>blob(stem,i%2?0x78c73e:0x33954d,[[x*.25,.26+i*.075,z*.22],[.4,.087,.19],[0,-a,.58],10]));
  blob(stem,ice,[[.43,.48,.02],[.078,.103,.078]]);
  bake(g);bake(stem);
  return (s,t)=>{
    const onRack=s.tray==='rack',held=s.tray==='through';
    g.position.x=onRack?-4.4:held?-3.21:-2.25;
    g.position.y=onRack?heights[s.height]:s.tray==='planted'?1.07:1.49;
    g.rotation.y=s.roundSea?0:Math.PI;
    stem.rotation.z=s.bruise==='wind'?-.84:Math.sin(t*3)*.055;
    g.userData.site=onRack||held?'rack':'socket';
    g.userData.action=s.open?undefined:{rack:'push',through:'release',teeth:'turn',planted:'lift'}[s.tray];
  };
}

function cradle(root){
  const g=part(root,'苗座',[[-2.25,0,-1.85],'socket','plant']);
  drum(g,trim,[[0,.48,0],.67,.8,.91,16]);
  drum(g,milk,[[0,.95,0],.76,.76,.13,20]);
  for(const y of [.15,.77])torus(g,brass,[[0,y,0],.717,.038,flat]);
  torus(g,sea,[[-.35,1.03,.11],.126,.046,flat]);
  box(g,pool,[[.35,1.03,.11],[.36,.04,.135]]);
  const brake=part(g,'绳闸',[[.67,.57,.26],'socket','brake']);
  rod(brake,brass,[[0,0,0],[.24,.71,0],.065]);
  blob(brake,berry,[[.24,.71,0],[.18,.18,.18]]);
  const teeth=group(g,'托齿');
  for(const x of sides)box(teeth,brass,[[x*.59,1.15,.09],[.13,.67,.29],.039]);
  bake(g);bake(teeth);bake(brake);
  return s=>{
    brake.rotation.z=s.open?-1.36:0;
    teeth.position.y=s.tray==='teeth'||s.tray==='through'?0:-.43;
  };
}

export function nursery(root){
  const rack=windRack(root),pot=sapling(root),receive=cradle(root);
  return (s,time)=>{rack(s,time);pot(s,time);receive(s)};
}
