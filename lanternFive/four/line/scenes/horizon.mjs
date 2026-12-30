import {T,bake,blob,box,brass,drum,group,hot,paint,rod,star,tau,white} from './parts.mjs';

const palettes=[null,[0x0e203e,0x294b82,0xe69982,0x152544],[0x38a4b8,0x91e9e5,0xfff2c2,0x2b8177],
  [0x1464be,0x61c9f7,0xffebc0,0x2f89b2],[0x141131,0x504062,0xeb976e,0x2b142a],[0x396187,0xe19d87,0xffddb8,0x47314a]];
const variation=n=>Math.sin(n*71.219)*.5+.5;
function dome(root,id){
  const [zenith,middle,horizon,below]=palettes[id].map(x=>new T.Color(x));
  const shape=new T.SphereGeometry(78,48,52),p=shape.attributes.position,tints=[];
  for(let i=0;i<p.count;i++){
    const h=p.getY(i)/78;
    const c=h>0?horizon.clone().lerp(middle,Math.min(h*4,1)).lerp(zenith,Math.min(h*1.48,1)):
      horizon.clone().lerp(below,Math.min(-h*4.24,1));
    tints.push(c.r,c.g,c.b);
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  const m=new T.Mesh(shape,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,depthWrite:false}));
  group(root,'外景天幕').add(m);m.name='天际';m.renderOrder=-9;
}
function skyline(g,i){
  const a=i*tau/58,r=22+variation(i)*14,h=3+variation(i+8)*11;
  const x=r*Math.sin(a),z=-r*Math.cos(a),dark=paint([0x273657,0x324366,0x364578,0x285170][i%4],true);
  box(g,dark,[[x,h/2-7,z],[3.3,h,3],0,[0,-a,0]]);
  for(let k=0;k<4;k++){
    const rad=r-1.53,w=.26+variation(i-k)*1.17;
    box(g,k%3?hot:white,[[rad*Math.sin(a),h-8-k*.89,-rad*Math.cos(a)],[w,.23,.04],0,[0,-a,0]]);
  }
  if(i%5===0){
    drum(g,dark,[[x,h-6.14,z],.1,1.63,2.04,6]);
    rod(g,hot,[[x,h-5.35,z],[x,h-3.5,z],.056]);
  }
}
function night(g){
  const x=-18,y=16,z=-34;
  blob(g,white,[[x,y,z],[4.7,4.7,4.7],null,28]);
  for(let i=0;i<169;i++){
    const a=i*2.399,h=2+variation(i)*35;
    star(g,i%3?white:hot,[[48*Math.sin(a),h,-48*Math.cos(a)],.044+.177*variation(i*3)]).rotation.y=-a;
  }
  for(let i=0;i<58;i++)skyline(g,i);
}
function distant(g,id){
  const coast=id===3,ranges=coast?[0x5a9eb7,0x67a7bb,0x8cc0c4]:[0x50ada0,0x67ad8e,0x66c6ad];
  for(let i=0;i<24;i++){
    const a=i*tau/24,r=23+variation(i+22)*18;
    if(coast&&i%7<3)continue;
    const size=coast?4:8;
    blob(g,paint(ranges[i%3],true),[[r*Math.sin(a),-6,-r*Math.cos(a)],[6,6+variation(i)*size,7],null,10]);
  }
  for(let i=0;i<20;i++){
    const a=i*tau/20,r=43,h=4+variation(i)*12;
    for(const d of [-1,0,1]){
      const x=r*Math.sin(a)+d*3,z=-r*Math.cos(a)+d*1.7;
      blob(g,paint(i%2?0xfff8df:0xf7fcf3,true),[[x,h-Math.abs(d),z],[3.7,d?1.3:2.4,2.5],null,10]);
    }
  }
}
export function horizon(root,id){
  dome(root,id);
  const g=group(root,'远景');
  if(id===1||id===4)night(g);else distant(g,id);
  bake(g);g.traverse(n=>{n.castShadow=n.receiveShadow=false});
}
export function floor(root,size,colors){
  const [w,d]=size,[primary,secondary,edge]=colors;
  const board=group(root,'基座');
  box(board,edge,[[0,-.39,0],[w+.1,.61,d+.1],.094]);
  box(board,brass,[[0,-.313,0],[w+.13,.068,d+.13],.028]);
  for(let j=0;j<d*2;j++){
    const z=(j+.5)*.5-d/2;
    box(board,j%3?primary:secondary,[[0,-.082,z],[w,.164,.495],.018]);
  }
  bake(board);
}
