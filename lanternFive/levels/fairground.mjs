import {blob,box,brass,drum,group,oak,prism,radial,red,rod,sides,stringLights,thread,torus} from '../../lantern100/view/craft.js';
import {green,navy,pearl,walnut} from './studio.mjs';
import {aqua,basket,canopy,cherry,lemon,plum,spiral,stripe} from './midway.mjs';
import {flag,post} from './marina.mjs';
import {parade} from './parade.mjs';
import {scenery} from './midway-craft.mjs';

function ground(g,level){
  const {id}=level;
  const inner=[31,32,33,36,39].includes(id),roof=[37,38,40].includes(id);
  const tile=inner?[0xf6cf96,0xfad8a5,0xf4bf86]:roof?[0xac6351,0xc27755,0xc47a5f]:[0x6db8be,0x76c7c6,0x7ccac1];
  box(g,roof?plum:green,[[0,-.626,0],[13.981,1.103,10.813],.183]);
  const n=roof?5:12,m=roof?16:9;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=((i+.5)/n-.5)*13.81,z=((j+.5)/m-.5)*10.717;
    box(g,tile[(i*2+j)%3],[[x,-.061,z],[13.816/n-.013,.189,10.723/m-.018],roof?.032:.058]);
  }
  for(const d of sides){
    for(let j=-3;j<=3;j++){
      const x=d*6.746,z=j*1.68;
      post(g,[x,z,.967,.116,roof?navy:green]);
      blob(g,brass,[[x,.994,z],[.146,.148,.141]]);
      if(j>-3)thread(g,roof?pearl:cherry,[[[x,.828,z-1.681],[x,.415,z-.844],[x,.828,z]],.058]);
    }
    for(let i=0;i<22;i++)box(g,i%2?pearl:cherry,[[(i-10.5)*.622,-.143,d*5.349],[.59,.396,.191],.032]);
  }
  if([31,36,38].includes(id))return;
  return parade(g,level,inner);
}
function kiosks(g,id){
  const above=[35,37,38,40].includes(id),drop=above?3.228:0;
  for(const d of sides){
    for(let j=0;j<3;j++){
      const x=(9.653+.621*Math.sin(j+id))*d,z=-7.945+j*5.492;
      const c=[aqua,cherry,lemon,plum][(j+d+id)%4];
      drum(g,c,[[x,-1.831-drop,z],1.673,1.876,4.864,12]);
      for(const side of sides)rod(g,walnut,[[x,-drop,z+side*1.369],[x,2.46-drop,z+side*1.369],.111]);
      canopy(g,[x,2.339-drop,z,2.207,c,1.321]);
    }
    for(let j=0;j<6;j++){
      const x=(1.581+j*3.329)*d,y=.844+Math.sin(id+j)*.734-drop,z=-12+Math.cos(j)*.815;
      box(g,j%2?0xe39772:0xd7a798,[[x,-3.1+y*.5,z],[3.465,6.2+y,3.513],.09]);
      prism(g,j%2?green:plum,[[[-1.84,0],[0,2.22],[1.84,0]],3.751,[x,y,z-1.846]]);
      for(const side of sides)box(g,navy,[[x+side*.76,y-.911,z+1.788],[.608,1.211,.067],.032]);
    }
  }
  for(let j=-3;j<=3;j++){
    const x=j*3.33;
    box(g,0xd79875,[[x,-3.278,9.382],[3.281,3.127,5.917],.113]);
    stripe(g,[x,-1.813,6.9,3.262,j%2?green:cherry]);
  }
  box(g,0x669893,[[0,-4.131,0],[71,.516,57]]);
}
function fairWheel(g,x){
  const stand=group(g,'远处的摩天轮',[x,2.451,-9.532]);
  for(const d of sides)rod(stand,green,[[0,0,0],[d*2.432,-5.412,0],.185]);
  const circle=group(stand,'远轮');
  for(const r of [2.997,3.351])torus(circle,red,[[0,0,0],r,.089]);
  radial(10,(u,v)=>rod(circle,brass,[[0,0,0],[u*3.331,v*3.331,0],.052]));
  const cabins=[];
  radial(10,(u,v)=>cabins.push(basket(circle,[u*3.25,v*3.25,.249,.584,cabins.length%2?green:cherry])));
  return t=>{circle.rotation.z=t*.101;cabins.forEach(n=>{n.rotation.z=-circle.rotation.z})};
}
function aisle(g,id){
  const type=id%3,c=[aqua,lemon,cherry][type];
  for(const d of sides){
    const x=d*6.26;
    post(g,[x,-4.727,4.463,.167,green]);flag(g,[x,5.345,-4.713,1.113,c]);
    if([31,35,36,37,39,40].includes(id))continue;
    for(let j=0;j<3;j++){
      const u=d*(5.892-j*.895),y=1.961+.612*Math.cos(j*2+d),z=-4.492;
      rod(g,pearl,[[u,0,z],[u,y,z],.068]);
      if([32,33].includes(id))spiral(g,[u,y,z,.541,j%2?c:cherry]);
      else {
        thread(g,oak,[[[u,.848,z],[u+.161,1.971,z],[u,2.431+y*.31,z]],.023]);
        blob(g,[cherry,aqua,lemon][j],[[u,2.781+y*.31,z],[.459,.638,.483]]);
      }
    }
  }
  if(![31,32,38,40].includes(id))stringLights(g,[[-6.238,4.471,-4.771],[6.237,4.471,-4.771]],type===1);
}
export function fairground(g,level){
  const {id}=level,play=ground(g,level);kiosks(g,id);aisle(g,id);
  const turn=[31,34,39].includes(id)?fairWheel(g,id%2?-7.243:6.746):null,drift=scenery(g,id);
  return (_,f)=>{turn?.(f.time);play?.(f);drift?.(f.time)};
}
