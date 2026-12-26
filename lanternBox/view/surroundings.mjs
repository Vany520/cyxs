import {bake,box,drum,group,paint,rod,sides,star,torus,front} from '../../lantern100/view/craft.js';
import {layouts} from '../core/layout.mjs';

const wine=0x532b36,timber=0x462635,copper=0xb06537,rim=0xbd8955;
const colors={A:0x315559,B:0x622f36,C:0x233750,D:0x4f3132};

// 舞台下方露出一层承重结构，使窄屏看到的是老屋的剖面。
function under(g,room){
  const {d,w}=layouts[room];
  const edge=d/2-.17;
  box(g,colors[room],[[0,-3.2,0],[w-.42,5.3,d-.42]]);
  for(let i=-2;i<=2;i++){
    const x=i*(w-1)/4;
    box(g,timber,[[x,-3.28,edge],[.38,5.42,.26]]);
    box(g,rim,[[x,-.95,edge],[.54,.14,.41]]);
    for(const s of sides)box(g,timber,[[x+s*.61,-1.45,edge],[.24,1.97,.19],0,[0,0,s*.75]]);
  }
  for(const y of [-.86,-3.78])box(g,timber,[[0,y,edge],[w,.28,.33]]);
}

function dormer(g){
  for(const s of sides){
    rod(g,timber,[[s*6.68,4,-5.11],[0,7.17,-5.11],.245]);
    rod(g,copper,[[s*6.68,4.22,-5.11],[0,7.39,-5.11],.139]);
  }
  for(let i=-7;i<=7;i++){
    const rise=2.04-Math.abs(i)*.255;
    box(g,0x295b58,[[.54*i,4.98+rise/2,-5.19],[.541,rise,.2]]);
  }
}

function glass(g,x,cold){
  const panes=paint(cold?0x66899f:0xf2a864,true),frame=cold?0x26334d:timber;
  drum(g,panes,[[x,4.51,.09],1.22,1.22,.08,32,front]);
  box(g,panes,[[x,3.31,.12],[2.44,2.44,.11]]);
  torus(g,frame,[[x,4.51,.19],1.24,.102,null,Math.PI]);
  for(const s of sides){
    box(g,frame,[[x+s*1.23,3.27,.2],[.2,2.52,.18]]);
    rod(g,frame,[[x,4.5,.22],[x+s*.89,5.37,.22],.043]);
  }
  box(g,frame,[[x,3.93,.21],[.1,3.65,.14]]);
  box(g,frame,[[x,4.5,.21],[2.54,.116,.16]]);
  if(cold)star(g,0xf2cc86,[[x,4.52,.32],.27]);
}

function hall(g){
  box(g,wine,[[0,2,-.35],[52,22,.55]]);
  for(let i=-4;i<=4;i++){
    const x=i*4.45;
    box(g,timber,[[x,2,.08],[.49,16,.4]]);
    for(const s of sides)box(g,timber,[[x+s*.99,5.54,.24],[.32,3.1,.4],0,[0,0,-s*.81]]);
    if(i<4)glass(g,x+2.23,false);
  }
  for(const y of [1,6.74])box(g,copper,[[0,y,.23],[52,.39,.4]]);
}

const bindings=[0x3f4d76,0x522d3a,0x244955,0x865040,0x366158,0x594779];
function library(g){
  box(g,0x212840,[[0,2,-.66],[52,22,.4]]);
  for(let i=-4;i<=4;i++){
    const x=i*3.89;
    box(g,0x3c3245,[[x+1.85,2,.12],[.34,15,.5]]);
    glass(g,x,true);
    for(let j=0;j<4;j++){
      const y=j*1.04-1.95;
      box(g,0x442d39,[[x,y,.49],[3.69,.14,.59]]);
      for(let k=0;k<9;k++){
        const n=k+Math.abs(i)+j*3,h=.62+n%4*.082;
        box(g,bindings[n%6],[[x+(k-4)*.38,y+h/2+.06,.45],[.364,h,.4]]);
      }
    }
    box(g,0x593942,[[x,2.2,.49],[3.69,.26,.69]]);
    box(g,rim,[[x,2.32,.49],[3.69,.043,.76]]);
  }
}

function loft(g){
  box(g,0x392129,[[0,1,-.59],[52,24,.4]]);
  for(let i=-16;i<=16;i++){
    const x=i*.92;
    box(g,i%2?0x5e3837:0x653d39,[[x,2,-.13],[.89,16,.25]]);
    if(i%4===1)box(g,paint(0xf1af5e,true),[[x+.46,3,0],[.055,3.38,.1]]);
  }
  for(const y of [.25,5.13])box(g,timber,[[0,y,.18],[40,.41,.56]]);
  for(let i=-3;i<=3;i++){
    const x=4.65*i;
    box(g,timber,[[x,3,.28],[.49,17,.52]]);
    box(g,0x43202a,[[x+2.33,2.6,.32],[.33,6.4,.39],0,[0,0,i%2?.8:-.8]]);
    for(const y of [.34,4.96])drum(g,copper,[[x,y,.62],.128,.128,.23,8,front]);
  }
}

function joinery(root,room,reverse){
  const z=room==='A'?0:-(layouts[room].d/2+1.9);
  const g=group(root,'屋架',[0,0,reverse?-z:z]);
  if(reverse)g.rotation.y=Math.PI;
  ({A:dormer,B:hall,C:library,D:loft})[room](g);
  bake(g);
  g.traverse(n=>{if(n.isMesh)n.castShadow=false});
  return g;
}

export function surroundings(root,room){
  if(room==='E')return ()=>{};
  const lower=group(root,'承重梁');under(lower,room);bake(lower);
  const rear=joinery(root,room,false);
  if(room!=='C')return ()=>{};
  const opposite=joinery(root,room,true);
  return reverse=>{rear.visible=!reverse;opposite.visible=reverse};
}
