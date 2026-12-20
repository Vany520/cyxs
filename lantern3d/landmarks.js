import {blob,box,drum,rod,torus,star,thread,group,paint,bake,tau,flat,sides} from './mesh.js';

export const brass=0xf4b858,ink=0x343257,milk=0xffefd0,jade=0x27898b,red=0xe65c54;
export const glow=paint(0xffea9e,true),ice=paint(0x96fafa,true);
const azure=0x4576ad,berry=0xa43d6a,grass=0x439c77,blush=0xff9e8b;
const front=[Math.PI/2,0,0];
export function radial(n,fn){for(let j=0;j<n;j++){const a=j*tau/n;fn(Math.cos(a),Math.sin(a),a,j)}}
export function lantern(g,[x,y,z],c=glow){
  drum(g,ink,[[x,y,z],.12,.19,.3,8]);
  drum(g,c,[[x,y+.41,z],.24,.19,.55,8]);
  drum(g,brass,[[x,y+.74,z],.06,.32,.22,8]);
  blob(g,brass,[[x,y+.89,z],[.065,.1,.065],null,8]);
}
export function bloom(g,c,[x,y,z,r,tilt=0]){
  const cos=Math.cos(tilt),sin=Math.sin(tilt);
  radial(8,(u,v,a)=>blob(g,c,[[x+r*u*.65,y+r*v*.65*cos,z+r*v*.65*sin],[r*.52,r*.25,r*.17],[tilt,0,a],8]));
  blob(g,brass,[[x,y-r*.13*sin,z+r*.13*cos],[r*.41,r*.41,r*.27],[tilt,0,0],10]);
}
function dial(g,y,z=0){
  drum(g,milk,[[0,y,z],1.5,1.5,.29,32,front]);
  torus(g,brass,[[0,y,z+.15],1.52,.135]);
  radial(12,(x,h,a)=>box(g,berry,[[x*1.19,y+h*1.19,z+.15],[.26,.11,.1],0,[0,0,a]]));
  rod(g,ink,[[0,y,z+.28],[.01,y+.99,z+.28],.08]);rod(g,ink,[[0,y,z+.28],[-.69,y-.42,z+.28],.1]);
  star(g,brass,[[0,y,z+.32],.31]);
}
function roof(g,c,y){
  drum(g,c,[[0,y,0],.15,2.88,2.66,4,[0,.785,0]]);
  box(g,brass,[[0,y-1.31,0],[4.1,.15,4.1],.07]);
  drum(g,brass,[[0,y+1.65,0],.01,.15,.94,10]);
}
export function cottage(g,c,[h=4,lit=glow]){
  box(g,c,[[0,h/2,0],[3.49,h,3.46],.12]);roof(g,ink,h+1.33);
  for(let y=.99;y<h-.2;y+=1.82)for(const x of [-1,0,1]){
    box(g,ink,[[x,y,1.74],[.74,1.22,.12],.06]);
    box(g,lit,[[x,y,1.82],[.55,1,.08]]);box(g,c,[[x,y+.14,1.88],[.65,.1,.05]]);
    box(g,lit,[[1.75,y,x],[.09,1,.52]]);
  }
}
function wheel(g,c,n=10){
  torus(g,c,[[0,0,0],2.85,.14]);torus(g,glow,[[0,0,0],2.45,.055]);
  radial(n,(u,v,a,i)=>{
    rod(g,brass,[[0,0,0],[u*2.75,v*2.75,0],.07]);
    blob(g,i%2?red:jade,[[u*2.82,v*2.82,.13],[.47,.47,.34],null,9]);
    blob(g,glow,[[u*2.82,v*2.82,.41],[.23,.23,.07],null,8]);
  });star(g,glow,[[0,0,.22],.76,5]);
}
function canopy(g,c){
  drum(g,brass,[[0,2,0],.12,.19,5]);drum(g,c,[[0,4.26,0],.05,3.35,1.86,12]);
  radial(12,(u,v,a,i)=>{
    const p=[3.18*u,3.35,3.18*v];rod(g,milk,[[0,5.22,0],p,.044]);
    blob(g,i%2?milk:c,[p,[.9,.38,.23],[0,-a+Math.PI/2,0],10]);
  });star(g,glow,[[0,5.47,0],.44]);
}
function pie(g,c){
  drum(g,c,[[0,1.2,0],2.35,2.35,2.4]);drum(g,milk,[[0,2.42,0],2.45,2.48,.35]);
  drum(g,berry,[[0,1.18,0],2.42,2.42,.37]);
  radial(10,(x,z)=>{blob(g,milk,[[2.17*x,2.27,2.17*z],[.76,.67,.69],null,9]);blob(g,red,[[1.88*x,2.96,1.88*z],[.39,.57,.39],null,9])});
}
function petals(g,c){
  rod(g,grass,[[0,0,0],[0,3,0],.19]);bloom(g,c,[0,3.55,0,2.25]);
  sides.forEach(d=>blob(g,grass,[[d,1,0],[1.3,.43,.4],[0,0,d*.52]]));
}
function parcel(g,c,[x,y,z]){
  box(g,c,[[x,y,z],[4.59,3,.39],.12]);
  sides.forEach(d=>rod(g,brass,[[x+2.24*d,y+1.41,z+.25],[x,y-.52,z+.25],.095]));
  drum(g,red,[[x,y-.35,z+.32],.5,.5,.27,16,front]);star(g,glow,[[x,y-.35,z+.5],.34]);
}
function wings(g,c){
  sides.forEach(d=>{for(let k=0;k<4;k++)blob(g,c,[[d*(1.86-.21*k),3.7-.61*k,0],[2-k*.29,.5,.45],[0,0,d*.56]])});
  star(g,glow,[[0,2.45,.61],1.24,5]);
}
function mast(g,c){
  drum(g,c,[[0,1.85,0],1.1,1.87,4.4,10]);drum(g,brass,[[0,4.15,0],1.6,1.4,.35]);
  drum(g,glow,[[0,4.95,0],1.1,1.1,1.41,10]);drum(g,red,[[0,6.2,0],0,1.76,1.3,10]);
}
function orbit(g,c){
  blob(g,c,[[0,0,0],[1.88,1.88,1.88]]);
  torus(g,brass,[[0,0,0],3.18,.2]);
  torus(g,ice,[[0,0,0],2.59,.065,[1.12,0,.15]]);star(g,glow,[[3.18,0,.1],.64]);
}
function air(g,wide){
  const sx=wide?3.9:2.22;
  blob(g,wide?jade:red,[[0,4.16,0],[sx,2.44,2.21]]);
  for(const d of sides){
    torus(g,milk,[[d*sx*.43,4.2,0],2.04,.094,[0,1.57,0]]);
    rod(g,brass,[[1.32*d,3,0],[.75*d,.79,0],.09]);
  }
  box(g,brass,[[0,1,0],[2.26,1.18,1.41],.25]);star(g,glow,[[0,4.35,2.2],1,5]);
}
function rail(g,c){
  box(g,c,[[0,1.93,0],[6.6,3.22,2.9],.32]);box(g,ink,[[0,3.48,0],[6.92,.61,3.11],.29]);
  for(let i=-2;i<=2;i++)box(g,glow,[[1.21*i,2.2,1.45],[.84,1.38,.19],.09]);
  box(g,brass,[[0,1.21,1.45],[6.6,.19,.17]]);
  sides.forEach(d=>drum(g,ink,[[2*d,.41,1.22],.59,.59,.5,14,front]));
}
function arch(g,c){
  torus(g,c,[[0,2.76,0],2.62,.32,null,Math.PI]);
  sides.forEach(d=>{drum(g,c,[[d*2.62,1.4,0],.32,.43,2.86]);lantern(g,[d*2.62,3.5,0])});
  star(g,glow,[[0,5.38,.46],.84,5]);
}
function crane(g,c){
  box(g,c,[[-1,2.92,0],[.51,6,.51]]);rod(g,c,[[-1,3.4,0],[2.2,5.6,0],.22]);
  box(g,c,[[0,5.63,0],[5.97,.46,.58]]);rod(g,ink,[[2.54,5.68,0],[2.54,2.34,0],.06]);
  torus(g,brass,[[2.54,2,0],.48,.12,null,5.28]);
}
function cutGlass(g,c){
  for(let j=-1;j<=1;j++){
    const y=j===0?3.61:1.95,x=j*1.83;
    drum(g,j?c:ice,[[x,y/2,0],.93,.68,y,6]);drum(g,c,[[x,y+.87,0],0,.93,1.74,6]);
  }
}
function chimney(g){
  for(const d of sides){drum(g,berry,[[d*1.5,2,0],.83,1,4+d,8]);drum(g,brass,[[d*1.5,4+d*.5,0],1,1,.41,8]);
    for(let k=0;k<3;k++)blob(g,milk,[[d*(1.5+.21*k),5+d*.5+k*.8,0],[.5+.15*k,.7,.7],null,9]);}
}
function kiosk(g){canopy(g,berry);box(g,jade,[[0,.8,0],[5,1.6,3],.12]);for(let i=-2;i<=2;i++)bloom(g,i%2?blush:milk,[i,1.95,1,.42])}
function stack(g){for(let i=0;i<6;i++){
  const rot=[0,i*.44,0],y=.51+.77*i;
  box(g,[berry,jade,red][i%3],[[0,y,0],[4.4,.79,2.7],.12,rot]);box(g,milk,[[0,y,0],[4.46,.49,2.71],0,rot]);
}}
function bell(g){arch(g,jade);drum(g,brass,[[0,3,0],.64,1.42,2.77]);torus(g,glow,[[0,1.72,0],1.39,.13,flat]);blob(g,red,[[0,1.54,0],[.51,.52,.51]])}
function lyre(g){for(let j=-3;j<=3;j++)rod(g,glow,[[.55*j,1,0],[.55*j,5,0],.046]);
  thread(g,brass,[[[-2.1,6,0],[-2.55,3.5,0],[-2,1,0],[0,.32,0],[2,1,0],[2.55,3.5,0],[2.1,6,0]],.28]);
  rod(g,brass,[[-2.3,5,0],[2.3,5,0],.14]);}
function drumKit(g){for(let j=-1;j<=1;j++){
  const y=2-Math.abs(j);drum(g,berry,[[j*2.1,y,0],1.08,.82,2*y]);drum(g,milk,[[j*2.1,2*y,0],1.13,1.13,.22]);
  rod(g,brass,[[j*2.1,2*y+.28,0],[j*2.1+.55,2*y+1.33,0],.11]);}}
function postbox(g){box(g,red,[[0,2.52,0],[3.95,5.46,2.94],.66]);box(g,ink,[[0,3.66,1.48],[2.83,.39,.12]]);star(g,glow,[[0,2,1.52],.82,5])}
function kite(g){box(g,red,[[0,4,0],[3,3,.12],.06,[0,0,.785]]);sides.forEach(d=>rod(g,brass,[[0,4,.1],[2*d,4,.1],.074]));
  thread(g,glow,[[[0,6,.11],[0,2,.11],[.54,.59,.11],[-1.45,-.55,0]],.054]);}
const designs={
  house:g=>{cottage(g,red,[4]);dial(g,3.25,1.96)},crane:g=>{crane(g,brass);lantern(g,[2.54,.93,0])},chimney,bell,
  prism:g=>cutGlass(g,azure),books:stack,clock:(g,r)=>{mast(g,jade);dial(r,0,.14)},
  stove:g=>{chimney(g);rail(g,berry);star(g,glow,[[0,2,1.67],1])},dial:(g,r)=>{dial(g,3);wheel(r,azure,6)},
  tower:g=>{cottage(g,berry,[6]);dial(g,4,1.92)},dew:g=>{petals(g,ice);blob(g,azure,[[0,3.7,.49],[.66,.88,.44]])},
  parasol:g=>canopy(g,red),canal:g=>{arch(g,brass);parcel(g,milk,[0,2,0])},daisy:g=>petals(g,milk),
  lotus:g=>{bloom(g,blush,[0,1,0,3,-1]);bloom(g,milk,[0,2,0,1.74,-.74])},kiosk,
  mirror:g=>{arch(g,berry);blob(g,ice,[[0,2.71,0],[2.32,2.43,.1]])},
  windmill:(g,r)=>{mast(g,milk);radial(4,(x,y,a)=>box(r,red,[[1.98*x,1.98*y,0],[3.75,.72,.22],.1,[0,0,a]]));star(r,glow,[[0,0,.22],.87])},
  ferry:g=>{rail(g,jade);canopy(g,red)},hydrangea:g=>{mast(g,grass);radial(6,(x,y)=>bloom(g,azure,[2*x,5+2*y,1,1]))},
  arch:g=>{arch(g,blush);bloom(g,milk,[0,5.64,.46,1.11])},carousel:(g,r)=>{canopy(g,red);wheel(r,brass,8);r.rotation.x=1.57;r.position.set(0,1.1,0)},
  wings:g=>wings(g,milk),pulley:(g,r)=>{crane(g,azure);wheel(r,brass,6);r.scale.setScalar(.46)},
  bubble:g=>radial(8,(x,y,a,j)=>blob(g,j%2?jade:blush,[[2*x,3+2*y,0],[1.12,1.12,1.12]])),
  bumper:g=>{rail(g,red);torus(g,ice,[[0,.87,0],3.53,.34,flat])},cake:g=>pie(g,blush),
  volcano:g=>{pie(g,brass);drum(g,red,[[0,4,0],.59,2.13,3,9]);star(g,glow,[[0,6,0],.74])},
  balloon:g=>air(g,false),wheel:(g,r)=>{sides.forEach(d=>rod(g,berry,[[2*d,0,0],[0,3.64,0],.25]));wheel(r,red)},
  stamp:g=>{box(g,berry,[[0,1,0],[4.48,1.1,3.66],.17]);drum(g,brass,[[0,2.6,0],.48,1.56,2.37]);blob(g,red,[[0,4.25,0],[1.3,1.6,1.3]])},
  letter:g=>{parcel(g,milk,[0,3,0]);wings(g,brass)},box:postbox,kite,
  vault:(g,r)=>{box(g,azure,[[0,3,0],[6.12,6,3.55],.46]);wheel(r,brass,5);r.position.y=3},
  sorter:g=>{postbox(g);parcel(g,milk,[0,6,0])},inverse:(g,r)=>{dial(r,0,0);r.scale.setScalar(1.92);wings(g,berry)},
  station:g=>{rail(g,jade);dial(g,5,0)},express:g=>{rail(g,ink);sides.forEach(d=>lantern(g,[d*2,3.93,0]))},
  twin:g=>{arch(g,azure);torus(g,ice,[[0,2.64,0],2.14,.15]);rod(g,brass,[[0,0,0],[0,5,0],.1])},
  airship:g=>air(g,true),spool:g=>{drum(g,berry,[[0,2,0],1.8,1.8,4]);for(let j=0;j<10;j++)torus(g,j%2?glow:brass,[[0,j*.44,0],1.88,.14,flat])},
  lyre,beacon:g=>mast(g,red),planet:(g,r)=>{orbit(r,azure);r.rotation.x=.98},glider:g=>{wings(g,ice);kite(g)},
  eclipse:(g,r)=>{orbit(r,ink);torus(g,glow,[[0,3.55,1.85],1.94,.16])},drums:drumKit,
  quay:g=>{cottage(g,jade,[4]);parcel(g,milk,[0,3,2])},orrery:(g,r)=>{arch(g,jade);orbit(r,berry);star(r,glow,[[0,0,1.93],1.32,5])}
};
export function landmark(parent,l,at){
  const g=group(parent,l.landmark,at),r=group(g,'Motor',[0,3.56,1.94]);
  drum(g,ink,[[0,-.58,0],3.72,2.95,1.22,12]);torus(g,brass,[[0,-.02,0],3.62,.14,flat]);
  drum(g,ink,[[0,-2.8,0],1.58,.87,3.64,8]);
  designs[l.landmark](g,r);bake(r);bake(g);
  g.rotation.y=-.34*Math.sign(at[0]);
  return {g,animate:t=>{r.rotation.z=t*(l.landmark==='inverse'?-.51:.39);g.position.y=at[1]+.18*Math.sin(t*.95)}};
}
