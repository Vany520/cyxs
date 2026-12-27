import {blob,bloom,box,brass,drum,flat,honey,jade,milk,oak,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,drip,green,handle,leafPad,longLeaf,moving,navy,setPiece,tilt,walnut,wheel} from './studio.mjs';
import {garden} from './garden.mjs';

function dripStand(g){
  bench(g,[2.461,.56,1.497]);
  const bladders=sides.map(d=>{
    const h=handle(g,d<0?'root':'tip',[d*.563,.601,0]);
    blob(h,d<0?jade:green,[[0,.526,0],[.507,.565,.418]]);
    torus(h,honey,[[0,.976,0],.241,.045,flat]);
    drip(h,[0,.604,.391,.184]);return h;
  });
  const valve=handle(g,'drain',[0,2.5,-.123]);
  rod(g,oak,[[0,.565,-.396],[0,2.494,-.396],.112]);
  thread(valve,brass,[[[0,0,-.285],[.323,0,0],[.612,-.386,.237]],.123]);
  torus(valve,navy,[[0,0,.097],.238,.064]);
  return s=>{
    bladders[0].scale.y=s.root?1:.568;bladders[1].scale.y=s.tip?1:.568;
    valve.rotation.y=s.root?0:Math.PI;
  };
}
function reed(g){
  const raft=handle(g,'ride push',[-1.231,.501,1.032]);leafPad(raft,0x87b953,[0,0,0,.674]);
  const stem=handle(g,'cross',[0,.427,.023]);
  const leaves=sides.map(d=>{
    const h=moving(stem,'双节长叶',[.086*d,0,.319]);
    const blade=longLeaf(h,d<0?jade:green,[0,0,0,1.443,-d*tilt]);blade.rotation.x=-tilt;
    return h;
  });
  for(let i=0;i<3;i++){
    const x=(i-1)*1.338,z=i===2?-.506:-.176;
    const h=handle(g,i===1?'stand':'',[x,.56,z]);
    drum(h,oak,[[0,0,0],.316,.383,.953,14]);
    drum(h,honey,[[0,.495,0],.317,.308,.059,14]);
    for(const y of [.069,.25])torus(h,brass,[[0,y,0],.334,.043,flat]);
    if(i===1)rod(h,green,[[0,.517,-.207],[0,.822,-.207],.075]);
  }
  const cord=moving(g,'浮索',[0,0,-.538]);
  thread(cord,honey,[[[-1.479,.671,.345],[0,.331,.218],[1.594,.67,.025]],.047]);
  const bridge=moving(g,'漂叶桥');
  for(let j=-2;j<=2;j++){
    leafPad(bridge,j%2?jade:0x76ad49,[j*.715,.813,.477,.466]);
    bloom(bridge,milk,[j*.715,1,.812,.177,-.83]);
  }
  return s=>{
    raft.position.x=s.step&&!s.back?-1.063:-1.349;raft.position.z=s.step&&!s.back?.527:1.293;
    raft.position.y=s.step===1?.339:.518;
    leaves[0].scale.x=s.root&&!s.done?1:.215;leaves[1].scale.x=s.tip&&!s.done?1:.224;
    cord.scale.y=s.taut?1.434:.912;bridge.visible=s.done;
  };
}
function axle(g){
  bench(g,[2.066,.638,1.548,walnut]);
  rod(g,honey,[[-.914,1.583,-.169],[.908,1.583,-.169],.204]);
  for(const d of sides)box(g,oak,[[d*.771,1.146,-.163],[.214,1.196,.442],.062]);
  const crank=wheel(g,'crank',[0,1.489,.367,.718,green]);
  const slack=moving(g,'花梗');
  thread(slack,milk,[[[-.905,1.485,-.085],[-.948,.757,.44],[-.636,.873,.579]],.036]);
  return s=>{crank.rotation.z=s.taut?2.543:0;slack.visible=!s.taut};
}
function railHook(g){
  for(const d of sides)rod(g,oak,[[d*.837,0,-.248],[d*.837,1.952,-.248],.114]);
  rod(g,honey,[[-1.118,1.54,-.184],[1.121,1.54,-.184],.137]);
  const hook=handle(g,'tie',[0,1.288,.094]);
  thread(hook,brass,[[[0,.489,0],[0,0,.128],[-.208,-.119,.186],[-.352,.19,.236]],.077]);
  const board=handle(g,'board back',[0,.595,.311]);leafPad(board,jade,[0,0,0,.748]);
  return s=>{hook.position.x=s.tied?.811:s.weight?.243:-.526;board.position.y=s.weight?.315:.596};
}
function pose(s,p){
  if(p.item==='railHook'&&s.weight)return {x:-3.84,y:.402,z:1.807,face:2.74,motion:'Carry'};
  if(p.item!=='reed'||!s.step)return;
  const [x,y,z]=[null,[-1.063,.423,.527],[-.719,.552,.347],[0,1.081,-.176]][s.step];
  return {x,y,z:z-2.9,face:1.164,motion:'Carry'};
}
export const build=({level})=>setPiece(level,garden,{parts:{drip:dripStand,reed,axle,railHook},pose});
