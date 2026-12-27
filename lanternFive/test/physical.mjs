import {Box3,Raycaster,Vector3} from 'three';
import {viewCamera} from '../view/camera.mjs';
import {target,interact} from '../view/pick.mjs';

// 轨道在运动时，从全景接近固定托架的前边缘，不预测箱子什么时候到站。
export const fixedApproach={50:{bend:[0,.431,-1.427],eaves:[-3.906,.647,2.592]}};

// 仅用于测试：用独立相机投影可见实物，然后让游戏原有射线逐点判定遮挡。
function match(m,key,action){
  let move;
  for(let n=m;n;n=n.parent){
    move??=n.userData.action;
    if(n.userData.site)return n.userData.site===key&&(!action||move===action);
  }
  return false;
}
function regions(root,camera,{key,action}){
  const boxes=[];
  root.traverseVisible(m=>{
    if(!m.isMesh||!match(m,key,action))return;
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
    const {min,max}=m.geometry.boundingBox,rect=new Box3();
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      rect.expandByPoint(new Vector3(x,y,z).applyMatrix4(m.matrixWorld).project(camera));
    }
    const size=rect.getSize(new Vector3()),center=rect.getCenter(new Vector3());
    boxes.push({size,center,area:size.x*size.y});
  });
  return boxes.sort((a,b)=>b.area-a.area);
}
function* sample(rects,ctx,{key,action}){
  // 试飞场的旗梢会扫过空隙，选红布靠旗根的一段，避开返程白线。
  if(ctx.level.id===37&&key==='vane'&&action){
    const side=action==='east'?1:-1;
    const angle=side*(ctx.s.wind===side?.122:-.525);
    const origin=ctx.level.sites.find(t=>t.key===key).base;
    const cloth=new Vector3(.35*side,-.15,.03).applyAxisAngle(new Vector3(0,0,1),angle);
    cloth.add(new Vector3(...origin)).add(new Vector3(0,2.28,.136)).project(ctx.camera);
    yield [cloth.x,cloth.y];
  }
  for(const n of [1,3,7,13])for(const {size,center} of rects){
    for(let j=0;j<n*n;j++){
      const a=(j%n+.5)/n-.5,b=(Math.floor(j/n)+.5)/n-.5;
      yield [center.x+size.x*a,center.y+size.y*b];
    }
  }
}
export function pickPoint(ctx,{key,action},[w,h]){
  const landscape=w>h;
  const bounds=ctx.panelBounds||{left:landscape?w-Math.min(374,w*.42):12,top:h*.53};
  const panel={getBoundingClientRect:()=>bounds},rig=viewCamera({clientWidth:w,clientHeight:h},panel);
  rig.resize();rig.track(ctx,1);
  const ray=new Raycaster(),rects=regions(ctx.root,rig.camera,{key,action});
  const xmax=ctx.p.item&&bounds.left>w/3?bounds.left:w,ymax=ctx.p.item&&bounds.left<w/3?bounds.top:h;
  for(const [u,v] of sample(rects,{...ctx,camera:rig.camera},{key,action})){
    const x=Math.round((1+u)*w/2),y=Math.round((1-v)*h/2);
    if(x<5||y<72||x>xmax-5||y>ymax-5)continue;
    ray.setFromCamera({x:x*2/w-1,y:1-y*2/h},rig.camera);
    const part=target(ray,ctx.root);
    if(!part||part.key!==key)continue;
    const cmd=interact(ctx,part);
    if(action?cmd?.type==='act'&&cmd.action===action:cmd?.type==='go')return {x,y};
  }
  return null;
}
