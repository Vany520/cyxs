import {bake,blob,box,brass,drum,flat,front,glow,group,honey,milk,oak,rod,sides,torus} from '../../lantern100/view/craft.js';
import {envelope,hand,lacquer,midnight,paper,symbol,teal,turntable} from './lettercraft.mjs';

const figures=['leaf','moon','star'],positions=[0,-.53,.53],beat=1.14;
function shadows(g){
  const frames=figures.map((shape,i)=>{
    const figure=group(g,'灯纸剪影',[0,1.98,.548]);
    symbol(figure,shape,[0,0,0,.249,midnight]);bake(figure);
    const small=group(g,'留在灯下的影子',[(i-1)*.33,1.416,.496]);
    symbol(small,shape,[0,0,0,.115,lacquer]);bake(small);
    return {figure,small};
  });
  return (n,{age,time,calm})=>{
    const phase=(Number.isFinite(age)?age:time)/beat,show=Math.floor(phase)%4;
    frames.forEach(({figure,small},i)=>{
      figure.visible=n>0&&(n===4||calm||show===i);
      if(calm||n===4){figure.position.x=(i-1)*.324;figure.scale.setScalar(.56)}
      else{figure.position.x=0;figure.scale.setScalar(.82+.19*Math.sin(Math.PI*(phase%1)))}
      small.visible=n>i+1;
    });
  };
}
function keys(g){
  box(g,midnight,[[0,1.019,.528],[1.61,.536,.345],.061]);
  const buttons=figures.map((shape,i)=>{
    const key=hand(g,['木片','shade',`${shape}Key`],[positions[i],1.012,.72]);
    drum(key,brass,[[0,0,0],.231,.231,.099,24,front]);
    drum(key,teal,[[0,0,.065],.199,.199,.064,24,front]);
    symbol(key,shape,[0,0,.113,.137,milk]);return bake(key);
  });
  return (n,kick)=>buttons.forEach((key,i)=>{
    const pressed=n>i+1;
    key.position.z=pressed?.664:.721;key.scale.setScalar(pressed?1-kick*.11:1);
  });
}
export function shadowLamp(root){
  const g=hand(root,['三影走马灯','shade','lightUp'],[-5.41,0,-.942]);
  const cast=shadows(g),type=keys(g);
  box(g,paper,[[0,1.392,.354],[1.19,.34,.278],.031]);
  for(const d of sides){
    rod(g,oak,[[d*.55,1.23,.31],[d*.55,2.61,.31],.042]);
    blob(g,honey,[[d*.55,2.59,.31],[.077,.093,.077]]);
  }
  const light=drum(g,glow,[[0,1.983,0],.474,.523,.782,24]);
  drum(g,0xffb758,[[0,1.983,0],.451,.49,.77,24]);
  for(const y of [1.59,2.366])torus(g,brass,[[0,y,0],y===1.59?.523:.478,.059,flat]);
  drum(g,lacquer,[[0,2.51,0],.144,.68,.244,12]);
  blob(g,brass,[[0,2.68,0],[.112,.121,.112]]);
  const mail=envelope(g,[0,1.742,.718],.825);mail.rotation.x=-.24;
  const shade=group(g,'点亮的纸罩');shade.add(light);bake(g);
  return turntable((n,frame)=>{
    shade.visible=n>0;cast(n,frame);type(n,frame.kick);
    mail.visible=n===4;mail.position.y=1.579+frame.kick*.16;
  });
}
