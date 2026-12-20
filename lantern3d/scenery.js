import {blob,box,rod,torus,star,drum,thread,group,bake,sides,prism,paint} from './mesh.js';
import {bloom,brass,glow,ice,ink,jade,red,milk,radial,lantern} from './landmarks.js';
const pine=0x246965,violet=0x693f8f,rose=0xee8192,lagoon=0x69bbb4;
const palette=[red,jade,brass,rose,milk,lagoon];
const crystal=paint(0x9affe9,true);
function gantry(g,c,d){
  const x=d*5.62;
  for(const z of [-4.97,.46]){
    drum(g,c,[[x,1.92,z],.11,.19,3.96,8]);lantern(g,[x,4,z]);
    rod(g,brass,[[x,3.98,z],[x+d*1.24,5.1,z],.11]);
    rod(g,brass,[[x+d*1.24,5.1,z],[x+d*2,5.15,z],.09]);
  }
  for(let j=0;j<4;j++){
    const dx=x+d*(.01+j*.61);rod(g,c,[[dx,3.94+j*.41,-4.97],[dx,3.94+j*.41,.46],.059]);
  }
}
function shelves(g,c,d){
  const x=d*5.98;
  box(g,c,[[x,1.68,-2.21],[.83,3.8,5.96],.07]);
  for(let j=0;j<4;j++){
    box(g,brass,[[x-d*.22,j*1.11,-2.21],[1.27,.12,5.99]]);
    if(j<3)for(let k=0;k<12;k++){
      const h=.6+Math.abs(Math.sin(j*4+k+d))*.33;
      box(g,palette[(j+k)%6],[[x-d*.49,j*1.11+h*.5+.09,k*.471-4.84],[.51,h,.4]]);
      box(g,milk,[[x-d*.764,j*1.11+h*.5+.07,k*.471-4.84],[.04,.079,.31]]);
    }
  }
}
function pipes(g,c,d){
  for(let j=0;j<7;j++){
    const height=4.8-j*.49,x=d*5.59,z=-4.86+.69*j;
    drum(g,j%2?brass:c,[[x,height/2,z],.248,.29,height,10]);
    drum(g,glow,[[x,height-.29,z],.268,.268,.17,10]);drum(g,ink,[[x,height+.04,z],.208,.19,.056,10]);
  }
}
function vine(g,c,d){
  const x=d*5.42,pts=[];
  for(let j=0;j<10;j++){
    const z=-4.85+j*.64,y=.54+2.49*Math.sin(j*.42+.2),xx=x+d*.24*Math.sin(j*.68);
    pts.push([xx,y,z]);blob(g,pine,[[xx,y,z],[.39,.34,.7],[0,0,d*.41],9]);
    if(j%2===0)bloom(g,c,[xx-d*.24,y+.28,z+.11,.56,-.56]);
  }
  thread(g,jade,[pts,.17]);
}
function fair(g,c,d){
  const x=d*5.66;
  for(const z of [-4.82,1.9]){
    rod(g,brass,[[x,0,z],[x,3.65,z],.071]);star(g,glow,[[x,3.81,z],.45,5]);
  }
  for(let j=0;j<8;j++){
    const z=j*.84-4.45,y=3.46-.91*Math.sin((j+.5)*Math.PI/8);
    prism(g,j%2?c:milk,[[[-.39,0],[.39,0],[0,-.65]],.046,[x,y,z],[0,d*.97,0]]);
    blob(g,glow,[[x,y+.08,z],[.131,.14,.13],null,8]);
  }
  thread(g,ink,[[[x,3.6,-4.82],[x,2.63,-1.46],[x,3.6,1.9]],.058]);
}
function sweet(g,c,d){
  for(let j=0;j<3;j++){
    const x=d*5.63,z=-4.75+j*1.72,h=2.25+Math.sin(j*2.78)*1.43;
    rod(g,milk,[[x,0,z],[x,h,z],.13]);
    drum(g,j%2?rose:c,[[x,h,z],.79,.79,.3,18,[1.57,0,0]]);
    for(const r of [.29,.56])torus(g,milk,[[x,h,z+.15],r,.068]);
  }
}
function station(g,c,d){
  const x=d*6.23;
  box(g,ink,[[x,1.47,-2.96],[1.15,3.82,8],.18]);box(g,c,[[x,3.47,-2.96],[1.45,.47,8.32],.16]);
  for(let j=0;j<5;j++){
    const z=-6+j*1.54;box(g,brass,[[x-d*.55,2.02,z],[.2,1.81,1.23],.1]);
    box(g,glow,[[x-d*.65,2.04,z],[.072,1.54,1.02]]);
  }
  for(const y of [.62,.75])box(g,brass,[[x-d*.59,y,-2.96],[.14,.056,7.9]]);
}
function railing(g,c,d){
  const x=5.31*d;
  for(let j=0;j<4;j++){
    const z=j*2.14-4.8,h=2.69-j*.45;
    drum(g,c,[[x,h/2,z],.094,.16,h]);blob(g,glow,[[x,h,z],[.19,.19,.19],null,8]);
    if(j>0)thread(g,brass,[[[x,h+.45,z-2.14],[x,h-.51,z-1.07],[x,h,z]],.055]);
  }
}
function arc(g,c,d){
  const x=5.83*d;
  for(let j=0;j<2;j++)torus(g,j?c:brass,[[x,1.88,-2],2.51-j*.37,.076,[0,d*1.29,0]]);
  radial(8,(u,v,a,j)=>star(g,j%2?ice:glow,[[x+.69*u,1.88+v*2.51,-2-d*2.39*u],j%2?.2:.35]));
}
function letters(g,c,d){
  for(let j=0;j<5;j++){
    const x=5.31*d,z=j*1.35-4.6,y=1.57+.5*Math.sin(j+1.3);
    rod(g,brass,[[x,0,z],[x,y,z],.062]);
    box(g,j%2?c:jade,[[x,y,z],[.71,1.1,1.19],.22]);
    box(g,ink,[[x-d*.363,y+.11,z],[.041,.19,.96]]);
    box(g,milk,[[x-d*.51,y+.24,z],[.39,.12,.78],.02,[0,0,-d*.61]]);
  }
}
const plans=[
  [gantry,brass],[railing,jade],[fair,jade],[pipes,red],[arc,jade],[shelves,red],[shelves,ink],[pipes,ink],[gantry,ink],[arc,brass],
  [vine,ice],[fair,red],[railing,brass],[vine,milk],[vine,rose],[fair,rose],[gantry,jade],[railing,red],[railing,ink],[vine,0x96a8f1],
  [sweet,red],[fair,jade],[arc,rose],[railing,red],[sweet,lagoon],[pipes,violet],[sweet,red],[sweet,brass],[fair,red],[fair,violet],
  [letters,red],[shelves,jade],[letters,violet],[fair,brass],[arc,jade],[letters,brass],[pipes,jade],[station,jade],[railing,red],[arc,crystal],
  [gantry,ink],[railing,violet],[pipes,lagoon],[gantry,brass],[arc,violet],[fair,ice],[arc,rose],[pipes,ink],[letters,red],[arc,glow]
];
export function scenery(g,l){
  const [build,c]=plans[l.index-1];
  for(const d of sides)build(g,c,d);
}
export function track(root,l){
  const g=group(root,'Rails');
  for(const d of sides){
    for(const q of sides){
      const line=l.rows.map(a=>[a.x+d*2.51+q*1.21,a.y-4.21,a.z]);
      thread(g,brass,[line,.138,64]);
    }
    for(let k=0;k<l.rows.length-1;k++){
      const a=l.rows[k],b=l.rows[k+1];
      for(let j=0;j<6;j++)box(g,ink,[[a.x+d*2.51+(b.x-a.x)*j/6,a.y-4.36+(b.y-a.y)*j/6,a.z+(b.z-a.z)*j/6],[3.41,.21,.32]]);
    }
  }
  bake(g);
}
export function barrier(root,p){
  const g=group(root,'Signal_arm',[0,0,-4.94]);
  for(const d of sides){
    box(g,ink,[[d*3.7,.49,0],[.29,1.29,.36],.1]);
    box(g,brass,[[d*3.7,1.16,0],[.39,.19,.46],.054]);
    blob(g,glow,[[d*3.7,1.37,0],[.14,.18,.14],null,8]);
  }
  box(g,ink,[[0,.76,0],[7.47,.21,.14]]);
  for(let j=-8;j<=8;j++)box(g,j%2?brass:milk,[[j*.42,.76,.09],[.21,.206,.05],0,[0,0,-.49]]);
  bake(g);
  let open=null;
  return (s,role,t)=>{
    const active=s.stage===p.gi;
    if(s.stage<p.gi){g.visible=false;return}
    const raised=active&&!s.gate.fixed&&!(p.kind==='hold'&&s.gate.charge)&&!(p.kind==='toss'&&s.gate.hook);
    if(raised)open=null;else open??=t;
    g.position.y=raised?0:Math.max(-1.76,-(t-open)*4.78);
    g.visible=active&&g.position.y>-1.56;
  };
}
