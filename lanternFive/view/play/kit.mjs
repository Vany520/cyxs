import {T,group,box,blob,rod,drum,torus,star,brass,red,milk,ink,jade,honey,oak,flat} from '../../../lantern100/view/craft.js';
export * from '../../../lantern100/view/craft.js';
export const pink=0xf57891,blue=0x5085c8,cream=0xffeaab,grape=0x9f67bb;
export const hues=[red,jade,brass],ease=t=>T.MathUtils.smoothstep(t,0,1);
export const trio=[-1,0,1],side=seat=>seat?1:-1;
export function hit(parent,slot,at){
  const node=group(parent,'可触部件',at);node.userData.slot=slot;return node;
}
export function disc(g,c,[x,y,z,r]){
  drum(g,c,[[x,y,z],r,r*.97,.16,28]);torus(g,brass,[[x,y+.061,z],r,.025,flat]);
}
export function flag(g,c,[x,y,z]){
  rod(g,oak,[[x,y,z],[x,y+.58,z],.021]);
  box(g,c,[[x+.129,y+.45,z],[.27,.19,.029],.022]);
  star(g,milk,[[x+.127,y+.45,z+.02],.067,5]);
}
export function cloth(g,c,[x,y,z,r=1]){
  const p=group(g,'软枕',[x,y,z]);p.scale.setScalar(r);
  box(p,c,[[0,0,0],[.76,.56,.32],.15]);
  for(const d of [-1,1])for(const v of [-1,1])blob(p,c,[[d*.325,v*.233,0],[.113,.106,.074]]);
  box(p,milk,[[0,0,.146],[.62,.43,.055],.04]);star(p,brass,[[0,0,.18],.174,5]);return p;
}
export function shell(g,c,[x,y,z,r]){
  const o=group(g,'扇贝',[x,y,z]);o.scale.setScalar(r);
  for(let i=-3;i<=3;i++){
    const a=i*.347;
    blob(o,i%2?milk:c,[[Math.sin(a)*.317,Math.cos(a)*.317,0],[.113,.357,.211],[0,0,-a]]);
  }
  box(o,brass,[[0,.044,.117],[.35,.109,.18],.041]);return o;
}
export function cap(g,c,at){
  const hat=group(g,'高帽',at);
  drum(hat,c,[[0,.12,0],.39,.36,.13,24]);drum(hat,c,[[0,.41,0],.304,.273,.52,24]);
  drum(hat,milk,[[0,.274,0],.285,.286,.16,24]);star(hat,brass,[[0,.28,.294],.084,5]);return hat;
}
export function boxGift(g,c,at){
  const o=group(g,'礼物盒',at);box(o,c,[[0,0,0],[.515,.492,.444],.047]);
  box(o,honey,[[0,.197,0],[.57,.124,.499],.029]);
  box(o,milk,[[0,0,0],[.091,.541,.512],.018]);
  for(const d of [-1,1])torus(o,red,[[d*.087,.32,0],.099,.022,[0,0,d*.459]]);
  return o;
}
export function burst(g,color){
  const chips=Array.from({length:14},(_,n)=>{
    const a=n*2.4,c=n%3?color:milk;
    const chip=blob(g,c,[[0,0,0],[.032,.073,.027],[0,a,a],7]);
    return {chip,x:Math.cos(a),z:Math.sin(a),h:.83+n%5*.11};
  });
  return (t,[x,y,z])=>{
    for(const {chip,x:u,z:v,h} of chips){
      chip.visible=t>=0&&t<1;
      if(!chip.visible)continue;
      chip.position.set(x+u*t*.76,y+4*t*(1-t)*h,z+v*t*.55);
      chip.rotation.x=t*9;
    }
  };
}
export function button(g,slot,at){
  const c=slot?jade:red,node=hit(g,slot,at);
  disc(node,ink,[0,0,0,.335]);drum(node,c,[[0,.116,0],.275,.31,.12,24]);
  for(let i=0;i<=slot;i++)star(node,milk,[[(i-slot/2)*.224,.18,.061],.106,5]).rotation.x=-1.18;
  return node;
}
