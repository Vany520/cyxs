import {bake,blob,bloom,box,brass,flat,group,honey,milk,prism,rod,sides,torus} from '../../lantern100/view/craft.js';
import {envelope,hand,lacquer,paper,teal,turntable} from './lettercraft.mjs';

// 对应两道弯、出水口和两种搁浅位置。水沟的下游朝 +Z。
const channelX=1.51;
const moorings=[[0,2.82,0],[-.173,3.64,-.29],[.08,4.76,.12],[.117,3.08,.29],[-.168,3.92,-.33]];
function craft(parent){
  const hull=group(parent,'信封折的船');
  for(const d of sides){
    prism(hull,d<0?paper:milk,[[[-.39,.197],[.39,.197],[.18,.018],[-.18,.018]],.033,[d*.148,0,0],[0,-Math.PI/2,d*.27]]);
    rod(hull,lacquer,[[d*.136,.091,-.26],[d*.136,.091,.26],.014]);
  }
  prism(hull,0xffc54b,[[[-.207,.097],[0,.493],[.164,.097]],.146,[.073,.009,0],[0,-Math.PI/2,0]]);
  box(hull,paper,[[0,.084,0],[.294,.113,.42],.043]);
  rod(hull,honey,[[0,.156,0],[0,.705,0],.021]);
  prism(hull,lacquer,[[[0,0],[0,-.19],[.251,-.09]],.019,[0,.688,.025]]);
  return bake(hull);
}
function stones(g){
  box(g,0x46b5c9,[[0,.029,3.85],[.531,.017,2.76]]);
  for(let i=0;i<11;i++)blob(g,0xb1f6eb,[[Math.sin(i*7)*.164,.043,2.54+i*.253],[.031,.012,.098],null,6]);
  blob(g,0xd85944,[[.294,.106,3.27],[.221,.149,.176]]);
  blob(g,0xef8751,[[.38,.16,3.187],[.142,.127,.121]]);
  rod(g,0x8b533d,[[-.61,.127,4.23],[-.07,.169,4.16],.038]);
  for(let i=0;i<3;i++)blob(g,i%2?0x61944c:0x2d8054,[[-.145-.137*i,.205,4.135],[.078,.032,.163],[-.24,i%2?.6:-.57,0],8]);
  for(const d of sides){
    const key=d<0?'leftBank':'rightBank';
    const pad=hand(g,['浮叶','boat',key],[d*.65,.094,3.56]);
    blob(pad,teal,[[0,0,0],[.324,.069,.37],null,12]);
    blob(pad,0x78ab48,[[0,.042,.01],[.301,.059,.337],null,12]);
    bloom(pad,d<0?0xffb34c:milk,[0,.121,0,.18,-Math.PI/2]);
    rod(pad,brass,[[0,.099,0],[-d*.259,.061,0],.012]);bake(pad);
  }
  bake(g);
}
export function paperBoat(root){
  const g=hand(root,['纸船水道','boat'],[channelX,0,0]);stones(g);
  const boat=craft(g),mail=envelope(g,[0,.468,4.64],.56);
  mail.rotation.x=-.67;
  const wake=torus(g,0xc7ffff,[[0,.079,3.1],.25,.021,flat]);
  return turntable((n,{skip,dt=.016,kick,time,phase,calm})=>{
    const [x,z,yaw]=moorings[n],blend=skip?1:1-Math.exp(-dt*9);
    const bob=calm?0:Math.sin(time*3.26)*.021;
    boat.position.x+=(x-boat.position.x)*blend;boat.position.z+=(z-boat.position.z)*blend;
    boat.position.y=.064+bob+kick*.089;
    boat.rotation.set(bob*1.69,yaw,5*bob+kick*yaw);
    wake.visible=phase<1;wake.position.z=boat.position.z;
    wake.scale.set(.166+phase*.21,.149+phase*.57,.18);
    mail.visible=n===2;mail.position.y=.584+kick*.28+bob;mail.position.z=boat.position.z;
  });
}
