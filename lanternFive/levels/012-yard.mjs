import {bake,blob,box,brass,drum,glow,group,honey,lantern,milk,oak,radial,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bedOfFlowers,bush,vine} from './012-garden.mjs';

export const lanes=[1.71,-.32,-2.35];
export const tile=0x256268,cedar=0x98553d,foam=0xb6f9fa,stream=0x59c3cf;

export function hit(g,site,action){
  g.userData.site=site;
  if(action)g.userData.action=action;
  return g;
}

function windows(g,d){
  const x=d*3.9;
  box(g,oak,[[x,2.05,-4.57],[2.66,2.37,.27],.07]);
  box(g,glow,[[x,2.11,-4.414],[2.24,1.95,.08]]);
  for(const dx of [-.43,.43])box(g,cedar,[[x+dx,2.15,-4.35],[.076,2.15,.082]]);
  box(g,cedar,[[x,2.31,-4.34],[2.45,.09,.09]]);
  box(g,tile,[[x,1.06,-4.28],[2.9,.24,.68],.06]);
  for(let j=0;j<3;j++)bush(g,[x+.84*(j-1),1.19,-4.12],{size:.45,tone:j+1});
  lantern(g,[d*1.91,2.43,-4.11]);
  for(const k of [1.48,3.26,5.53])vine(g,[d*k,3.92,-3.81],k%2+.52);
}

function house(g){
  box(g,0xe3a569,[[0,1.86,-4.95],[13,3.92,.61],.1]);
  for(let i=-10;i<=10;i++)box(g,0xb77350,[[i*.6,1.9,-4.63],[.022,3.81,.045]]);
  for(const d of sides){
    for(const k of [1.47,5.99])box(g,oak,[[d*k,1.88,-4.44],[.32,3.89,.4],.051]);
    windows(g,d);
    box(g,tile,[[d*.69,1.68,-4.49],[1.35,3.46,.2],.06]);
    box(g,0x32858a,[[d*.69,1.66,-4.35],[1.19,3.26,.12],.035]);
    blob(g,brass,[[d*.18,1.41,-4.21],[.114,.114,.092]]);
    for(const h of [.46,2.49])box(g,tile,[[d*.7,h,-4.24],[1.36,.15,.18],.025]);
  }
  box(g,oak,[[0,3.77,-4.64],[13.63,.31,1.86],.063]);
  box(g,tile,[[0,4.17,-4.8],[13.76,.19,2.33],.065,[.26,0,0]]);
  for(let i=-17;i<=17;i++){
    const c=[0x398585,0x4d9394,0x3d7b80][Math.abs(i)%3];
    rod(g,c,[[i*.39,3.96,-3.58],[i*.39,4.63,-6.07],.179,10]);
    drum(g,brass,[[i*.39,3.95,-3.57],.068,.068,.061,8,[Math.PI/2,0,0]]);
  }
}

function ground(g){
  box(g,0x2e5b4f,[[0,-.36,0],[13.21,.6,10.2],.22]);
  box(g,0x8cb383,[[0,-.155,0],[13,.21,10.02],.081]);
  const pavers=[0xbaa88e,0xa19583,0xc1b7a1,0xbfc5b1];
  for(const d of sides){
    bedOfFlowers(g,[d*5.77,-.08],8.35);
    for(let i=0;i<10;i++){
      const a=4.47-i;
      box(g,pavers[(i+1)%4],[[d*3.92,-.061,a],[2.58,.128,.948],.061]);
      box(g,pavers[i%4],[[d*2.21,-.067,a],[.76,.14,.94],.061]);
    }
    box(g,0x53826b,[[d*.18,-.113,0],[3.58,.15,10],.05]);
  }
  for(let i=0;i<10;i++){
    const z=4.62-i*1.015;
    box(g,pavers[(i+3)%4],[[0,-.036,z],[2.5,.17,.964],.084,[0,.012*Math.sin(i),0]]);
    for(const d of sides)box(g,0xd6caac,[[d*1.14,.037,z],[.08,.045,.76],.021]);
  }
  box(g,stream,[[1.51,.004,-.07],[.54,.045,10]]);
  for(let j=0;j<24;j++)blob(g,foam,[[1.51+.14*Math.sin(j*4),.026,4.7-j*.401],[.03,.016,.156],null,6]);
}

const sandstone=[0xc69e79,0xd7b18b,0xd8bf98,0xbda185,0xcdb38a];
const wallDepth=6.4,wallFace=5.12;

function stonework(g){
  box(g,0x7e7863,[[0,-wallDepth/2-.13,0],[13.08,wallDepth,10.08]]);
  for(let row=0;row<10;row++){
    const shift=row%2*.5;
    for(let i=0;i<9+shift;i++){
      const left=Math.max(0,i-shift),right=Math.min(9,i+1-shift);
      const width=13.22/9,x=(left+right-9)*width/2;
      const depth=.224+.035*Math.sin(2*row+i);
      box(g,sandstone[(row*3+i*7)%5],[[x,-.62-row*.62,4.997],[width*(right-left)-.034,.59,depth]]);
    }
  }
  for(const side of sides){
    for(let j=0;j<10;j++){
      const z=j-4.5;
      box(g,sandstone[j%5],[[6.525*side,-.143,z],[.38,.443,.98]]);
      box(g,0x9d846a,[[6.547*side,-3.19,z],[.103,5.78,.963]]);
    }
    box(g,0x75866a,[[6.54*side,-.46,0],[.362,.273,10.12]]);
  }
  for(const [start,end,n] of [[-6.72,1.195,7],[1.826,6.72,4]]){
    const unit=(end-start)/n;
    for(let i=0;i<n;i++){
      box(g,sandstone[(i+1)%3],[[start+unit*(i+.5),-.143,5.071],[unit-.017,.424,.397],.068]);
    }
  }
}

function spillway(g){
  const x=1.51;
  box(g,tile,[[x,-.137,5.313],[.842,.293,.751],.069]);
  box(g,stream,[[x,.004,5.307],[.566,.06,.762]]);
  for(const d of sides){
    box(g,0x52938b,[[x+d*.353,-.021,5.317],[.154,.276,.773],.05]);
    box(g,brass,[[x+d*.35,.112,5.314],[.148,.042,.789],.021]);
    rod(g,0x798475,[[x+d*.232,-.822,5.01],[x+d*.232,-.21,5.478],.086]);
  }
  const path=[[x,.002,5.533],[x,-.067,5.796],[x,-.327,5.931],[x,-1.42,6.116],[x,-5.93,6.234]];
  for(let i=-2;i<=2;i++){
    const water=path.map(([u,v,w])=>[u+i*.098,v,w-.012*i*i]);
    thread(g,i%2?0x7bdae0:stream,[water,.086,15]);
  }
  for(let i=0;i<12;i++){
    const y=-.343-.263*i,z=5.993+Math.min(i*.055,.255);
    blob(g,foam,[[x+.181*Math.sin(i*17),y,z],[.016,.071+i%3*.034,.021],null,6]);
  }
}

function smallBloom(g,[x,y,z],tone){
  radial(5,(u,v,a)=>blob(g,tone,[[x+u*.114,y+v*.094,z-v*.06],[.092,.057,.048],[-.56,0,a],5]));
  blob(g,brass,[[x,y+.032,z+.045],[.077,.075,.059],null,6]);
}

function hangingBeds(g){
  stonework(g);spillway(g);
  const tones=[milk,0xf89283,0xc49fda,0xffc568,0xf792a9];
  for(const [i,x] of [-5.97,-3.29,-.85,3.24,5.93].entries()){
    box(g,0x436858,[[x,-3.053,wallFace],[.527,5.893,.311]]);
    box(g,0x729475,[[x,-.504,5.22],[.79,.271,.423],.075]);
    box(g,tile,[[x,-.203,5.266],[1.226,.353,.474],.085]);
    box(g,0x89b585,[[x,-.051,5.266],[1.296,.098,.526],.043]);
    for(const d of sides){
      vine(g,[x+d*.254,-.017,5.517],1.53+.551*Math.sin(i*8+d));
      smallBloom(g,[x+d*.377,-.202,5.724],d<0?milk:tones[(i+2)%5]);
    }
    smallBloom(g,[x,-.017,5.594],tones[i]);
  }
  for(const d of sides)bush(g,[d*6.273,.05,4.366],{size:.69,tone:1});
}

function flowerpots(g){
  for(const z of lanes.slice(0,2)){
    drum(g,0xb85a42,[[-1.61,.42,z],.533,.381,.91,14]);
    torus(g,0xf38c57,[[-1.61,.85,z],.529,.079,[-Math.PI/2,0,-.27]]);
    drum(g,0x633825,[[-1.61,.805,z],.479,.479,.064,14]);
    bush(g,[-1.82,.86,z-.058],{size:.5,tone:0});
    box(g,0xe77c4b,[[-1.165,.8,z],[.492,.086,.385],.041,[0,0,-.39]]);
  }
}

function gutters(g){
  // 架空檐槽只在左侧延长，视野中央留给伞面和三道落水。
  for(const z of lanes){
    box(g,tile,[[-.69,3.96,z],[2.33,.13,.34],.036]);
    box(g,brass,[[-.68,4.03,z+.13],[2.27,.06,.085],.023]);
    for(let j=-2;j<=2;j++)drum(g,brass,[[j*.21,3.86,z],.066,.082,.13,8]);
  }
  box(g,tile,[[-1.72,4,-1.07],[.4,.26,6.04],.086]);
  for(const [x,z] of [[-3.52,2.12],[-2.26,-3.45]]){
    rod(g,oak,[[x,0,z],[x,3.9,z],.11]);
    rod(g,cedar,[[x,3.23,z],[-1.68,4,z],.075]);
    rod(g,oak,[[x,3.95,z],[-1.68,4,z],.114]);
    vine(g,[x+.04,3.88,z],.88);
  }
}

function rack(root){
  const g=group(root,'翻出的晒架',[0,2.81,-4.16]);
  for(const d of sides)rod(g,oak,[[d*1.23,0,0],[d*1.23,0,1.05],.046]);
  rod(g,honey,[[-1.33,0,1.05],[1.33,0,1.05],.064]);
  for(const d of sides){
    box(g,d>0?0xe36e70:milk,[[d*.51,-.46,1.06],[.81,.96,.105],.045]);
    box(g,d>0?milk:0x8ec3ae,[[d*.51,-.79,1.06],[.817,.074,.116]]);
    for(const j of sides)box(g,honey,[[d*.51+j*.26,.013,1.12],[.08,.24,.091],.025]);
  }
  return bake(g);
}

export function yard(root){
  const g=group(root,'檐下水院');
  ground(g);hangingBeds(g);house(g);flowerpots(g);gutters(g);bake(g);
  const dry=rack(root);
  const step=hit(group(root,'过水石'),'path','step');
  for(const z of lanes)box(step,0xe0d3ab,[[0,.047,z-.11],[1.91,.078,.67],.039]);
  bake(step);
  const plate=hit(group(root,'铜踏板',[0,0,.71]),'path','press');
  box(plate,cedar,[[0,.083,0],[1.64,.112,.666],.042]);
  box(plate,brass,[[0,.14,0],[1.49,.07,.54],.03]);
  for(const x of sides)drum(plate,oak,[[x*.65,.184,0],.048,.048,.026,8]);
  bake(plate);
  const wet=blob(root,stream,[[0,.082,.72],[1.02,.043,.46]]);
  const gate=hit(box(root,brass,[[1.68,.71,.74],[.183,.162,.77],.037]),'rail','next');
  return (s,lerp)=>{
    wet.visible=s.wet;
    plate.position.y=lerp(plate.position.y,s.wet?-.14:s.latched?-.064:0);
    gate.position.y=lerp(gate.position.y,s.latched?.71:.16);
    dry.rotation.x=lerp(dry.rotation.x,s.done?0:1.43);
    dry.visible=s.done;
  };
}
