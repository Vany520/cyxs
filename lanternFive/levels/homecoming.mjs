import {bake,blob,box,drum,flat,glow,group,honey,jade,milk,oak,red,rod,sides,torus} from '../../lantern100/view/craft.js';
import {envelope,midnight,symbol,teal} from './lettercraft.mjs';

function wornStep(root){
  const ladder=group(root,'屋顶回来的短梯',[-5.861,.074,-1.432]);
  ladder.rotation.z=-.075;ladder.rotation.x=-.177;
  for(const d of sides)rod(ladder,oak,[[d*.32,0,0],[d*.32,2.292,0],.064]);
  for(let j=0;j<6;j++)rod(ladder,honey,[[-.312,.21+j*.371,0],[.312,.21+j*.371,0],.061]);
  return bake(ladder);
}
export function bedroom(root){
  const ladder=wornStep(root);
  const light=group(root,'港灯外圈',[5.461,1.074,3.557]);
  for(const y of [.135,.573])torus(light,glow,[[0,y,0],.281,.039,flat]);
  const print=group(root,'窗前双影',[-.803,2.191,-4.65]);
  for(const d of sides){
    const x=d*.426;
    blob(print,midnight,[[x,0,0],[.294,.274,.041]]);
    for(const k of sides)blob(print,midnight,[[x+k*.166,.241,0],[.088,.175,.046],[0,0,-k*.349]]);
    blob(print,midnight,[[x,-.427,0],[.238,.311,.047]]);
  }
  const seam=group(root,'门下的湿叶',[3.873,.056,-2.631]);
  box(seam,teal,[[0,0,0],[2.145,.034,.177],.016]);
  for(const d of sides)blob(seam,jade,[[d*.296,.027,.154],[.267,.044,.139],[0,d*.638,0]]);
  bake(seam);bake(print);bake(light);
  return ({gifts={},key})=>{
    ladder.visible=!!gifts[3];light.visible=seam.visible=!!gifts[10];
    print.visible=!!gifts[10]&&!key;
  };
}
export function linen(root){
  const sleeve=group(root,'晒在窗边的袖口',[3.054,3.582,-4.315]);
  box(sleeve,honey,[[0,0,0],[.676,1.081,.142],.067,[0,0,.174]]);
  box(sleeve,red,[[0,.572,0],[.137,.356,.241],.044]);
  const wet=group(sleeve,'湿痕');
  box(wet,teal,[[.069,-.334,0],[.687,.437,.158],.039,[0,0,.174]]);bake(sleeve);
  return ({s,gifts={}})=>{
    sleeve.visible=!!gifts[12];wet.visible=!s.done;
    wet.scale.y=s.vented?.256:s.flat?.62:1;
  };
}
export function harborMail(root){
  const post=group(root,'海湾木桩',[-5.36,.07,2.884]);
  drum(post,oak,[[0,.428,0],.306,.367,.847,13]);
  for(const y of [.237,.337])torus(post,milk,[[0,y,0],.344,.026,flat]);
  const mail=envelope(post,[0,1.091,.012],.793);mail.rotation.set(-.52,.27,.042);
  delete mail.userData.action;symbol(mail,'leaf',[.345,.109,.123,.256,jade]);
  bake(post);
  return ({s})=>{post.visible=s.done};
}
