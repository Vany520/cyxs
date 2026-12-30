import {bake,box,brass,deep,drum,front,group,hot,layer,milk,navy,place,plaque,
  rod,scarlet,sides,teal,torus} from './parts.mjs';

const pine=0x793b28,cedar=0xc36a37;
export function slots(g,n){
  const width=n*.668;
  box(g,pine,[[0,0,-.227],[width+.177,2.228,.502],.067]);
  for(let i=0;i<=n;i++)box(g,cedar,[[i*.668-width/2,0,.113],[.059,2.161,.319]]);
  for(let j=-2;j<=2;j++)box(g,cedar,[[0,j*.527,.126],[width+.15,.048,.348]]);
  for(let i=0;i<n;i++)for(let j=-2;j<2;j++){
    const x=(i+.5)*.668-width/2,y=(j+.5)*.527;
    if((i*3+j+8)%4===0)continue;
    const drawer=(i+j)%3?teal:scarlet;
    box(g,drawer,[[x,y,.162],[.577,.398,.217],.041]);
    box(g,brass,[[x,y,.276],[.223,.109,.032],.015]);
    box(g,milk,[[x,y,.298],[.15,.057,.02]]);
  }
  bake(g);
}
function beams(g){
  for(let i=-3;i<=3;i++){
    const x=i*2.239;
    rod(g,navy,[[x,0,0],[x,5.993,0],.143]);
    rod(g,brass,[[x,4.01,.24],[x,5.689,.24],.025]);
    place(g,'globe',{at:[x,3.703,.286],size:.0045});
  }
  box(g,deep,[[0,5.183,.048],[16.349,.373,.35]]);
  box(g,brass,[[0,4.971,.072],[16.307,.036,.351]]);
}
function walls(root,d){
  const g=layer(root,d===1?'south':'north');
  g.position.z=6.642*d;g.rotation.y=d===1?Math.PI:0;
  box(g,0x24605e,[[0,3.045,-.227],[16.481,6.428,.183]]);
  for(const x of sides){
    const chest=group(g,'分拣墙',[x*5.264,1.384,.117]);slots(chest,7);
    for(let j=-1;j<=1;j++){
      const w=x*4.469+j*2.239+1.085;
      box(g,hot,[[w,3.491,-.094],[1.699,2.392,.108],.051]);
      box(g,navy,[[w,3.49,.022],[.108,2.504,.163]]);
      box(g,navy,[[w,3.883,.037],[1.803,.093,.126]]);
    }
  }
  beams(g);bake(g);
  const side=layer(root,d>0?'east':'west');side.position.x=d*8.103;side.rotation.y=-d*Math.PI/2;
  box(side,0x224552,[[0,3.072,-.137],[13.531,6.358,.227]]);
  for(let j=-2;j<=2;j++){
    const x=j*2.437;
    const shelf=group(side,'分信架',[x,1.648,.037]);slots(shelf,3);
    place(side,'cog',{at:[x,4.203,.348],size:.01826});
    torus(side,brass,[[x,4.202,.38],1.074,.037]);
  }
  bake(side);return g;
}
function engine(g){
  place(g,'porthole',{size:.0342,at:[0,3.267,.399]});
  drum(g,hot,[[0,3.27,.634],1.053,1.053,.062,34,front]);
  const wheels=[];
  for(let i=-2;i<=2;i++){
    const wheel=place(g,'cog',{at:[i*.986,3.544-Math.abs(i)*.53,.742],size:i%2?.00931:.0143});
    wheels.push(wheel);
  }
  plaque(g,'灯 港 邮 政',[[0,5.041,.53],3.081,.53]);
  return ({time,calm})=>wheels.forEach((w,i)=>{w.rotation.z=(calm?0:time)*(i%2?-.285:.195)});
}
export function depot(root){
  const clock=engine(walls(root,-1));walls(root,1);
  const top=layer(root,'ceiling');
  box(top,pine,[[0,6.229,0],[16.238,.256,13.213]]);
  for(let j=-2;j<=2;j++)box(top,deep,[[0,5.872,j*2.66],[16.347,.379,.254]]);
  for(const x of [-5.533,0,5.533]){
    rod(top,brass,[[x,5.873,2.651],[x,4.896,2.651],.043]);
    drum(top,teal,[[x,4.643,2.651],.218,.854,.513,24]);
    drum(top,hot,[[x,4.398,2.651],.776,.776,.066,24]);
  }
  bake(top);top.traverse(n=>{n.castShadow=false});
  for(const d of sides){
    box(root,navy,[[d*3.569,.008,0],[.529,.017,12.946]]);
    for(let j=-12;j<=12;j++)box(root,brass,[[d*3.57,.021,j*.513],[.338,.023,.103]]);
  }
  return clock;
}
