import dijkstra from 'dijkstrajs';

const radius=.42,detour=.105,reach=1.05,epsilon=1e-8;
export const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const point=([x,z])=>({x,z});
export const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);

function rect([x,z,w,d]){
  return {x1:x-w/2-radius,x2:x+w/2+radius,z1:z-d/2-radius,z2:z+d/2+radius};
}
function corners({x1,x2,z1,z2}){
  const xs=[x1-detour,x2+detour],zs=[z1-detour,z2+detour];
  return xs.flatMap(x=>zs.map(z=>({x,z})));
}

// 连续检查整条线段；再长的一步也不能直接穿过薄隔板。
function intersects(a,b,wall){
  let start=0,end=1;
  for(const axis of ['x','z']){
    const delta=b[axis]-a[axis],near=wall[axis+'1']-a[axis],far=wall[axis+'2']-a[axis];
    if(Math.abs(delta)<epsilon){
      if(near>=0||far<=0)return false;
      continue;
    }
    start=Math.max(start,Math.min(near/delta,far/delta));
    end=Math.min(end,Math.max(near/delta,far/delta));
  }
  return start<end;
}

function shortest(points,clear){
  const graph=points.map(()=>({}));
  for(const [i,a] of points.entries()){
    for(let j=0;j<i;j++){
      if(clear(a,points[j]))graph[i][j]=graph[j][i]=gap(a,points[j]);
    }
  }
  try{return dijkstra.find_path(graph,'0','1').slice(1).map(i=>points[i])}
  catch{return null}
}

export function space({size:[width,depth],blocks}){
  const walls=blocks.map(rect);
  const clear=(a,b)=>!walls.some(w=>intersects(a,b,w));
  const free=p=>finite(p)&&Math.abs(p.x)<=width/2-radius&&Math.abs(p.z)<=depth/2-radius&&clear(p,p);
  const nodes=walls.flatMap(corners).filter(free);
  function route(from,to){
    if(!free(from)||!free(to))return null;
    if(clear(from,to))return [to];
    return shortest([from,to,...nodes],clear);
  }
  function slide(p,delta){
    if(!finite(delta))return;
    for(const axis of ['x','z']){
      const next={x:p.x,z:p.z};next[axis]+=delta[axis];
      if(free(next)&&clear(p,next))p[axis]=next[axis];
    }
  }
  function near(p,site){
    const target=point(site.at);
    return gap(p,target)<=reach&&clear(p,target);
  }
  return {free,route,slide,near,clear};
}
