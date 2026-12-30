import {T,bake,blob,brass,drum,group,sides} from '../../../lantern100/view/craft.js';

const fabric=[0xf6b226,0x413862],fur=[0xffe3c2,0x968ab2],edge=[0x7c4a24,0x221e3a];
function glove(g,d,seat){
  const color=fur[seat];
  blob(g,color,[[0,0,-.096],[.311,.357,.256],[0,0,d*.18],20]);
  for(let i=-1;i<=1;i++){
    blob(g,color,[[d*.105,.145+i*.141,-.03],[.176,.135,.168],[0,0,-d*.372],18]);
  }
  blob(g,color,[[-d*.076,.047,.164],[.127,.243,.143],[0,0,d*.631],20]);
  blob(g,color,[[d*.061,-.168,.048],[.196,.196,.159],null,18]);
}
function sleeve(model,d,seat){
  const hand=group(model,'托住铜印的手',[2.459*d,-.984,-.018]);
  glove(hand,d,seat);bake(hand);
  const arm=group(hand,'袖口',[.139*d,-.297,-.091]);
  arm.rotation.set(-.13,0,d*.368);
  drum(arm,fabric[seat],[[0,-1.6,0],.276,.396,3.138,22]);
  drum(arm,edge[seat],[[0,-.133,0],.295,.303,.29,22]);
  for(const y of [-.011,-.254])drum(arm,brass,[[0,y,0],.304,.305,.044,22]);
  blob(arm,brass,[[0,-.135,.301],[.063,.062,.028],null,12]);bake(arm);
}
export function support(model,seat){
  for(const side of sides)sleeve(model,side,seat);
}
export function backdrop(){
  const material=new T.MeshBasicMaterial({color:0x0d1022,opacity:.36,transparent:true,depthWrite:false,fog:false});
  const veil=new T.Mesh(new T.PlaneGeometry(1,1),material);
  veil.name='合印时的暗场';veil.raycast=()=>{};
  function frame(camera){
    const range=.315;
    veil.quaternion.copy(camera.quaternion);
    veil.position.copy(camera.position);veil.translateZ(-range);
    veil.scale.set(2.1*range/camera.projectionMatrix.elements[0],2.1*range/camera.projectionMatrix.elements[5],1);
  }
  return {attach:scene=>scene.add(veil),detach:()=>veil.removeFromParent(),frame};
}
