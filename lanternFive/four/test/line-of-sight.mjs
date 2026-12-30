import {Box3,Vector3,Raycaster,PerspectiveCamera} from 'three';
import {target,interact} from '../../view/pick.mjs';
import {game,number,byId} from '../core/session.mjs';
import {scenes} from '../view/traces.mjs';
import {placeSample} from '../view/samples.mjs';
import {vantage,aim} from '../view/eyes.mjs';
import {sideBySide} from '../view/stance.mjs';
import {build as bedroom} from '../levels/s001.mjs';

export async function studio(id,evidence){
  const level=byId(id),w=game.create();
  if(id!==1)game.input(w,0,{type:'visit',id,epoch:w.epoch});
  const s=w.states[id],players=w.players;
  const build=id===1?bedroom:(await import(`../../levels/s${number(id)}.mjs`)).build;
  const sites=level.sites.map(t=>({...t,seat:t.operator??t.seat}));
  const {root,update,pose}=build({level:{...level,sites}});
  const scene=scenes[id]?.(root),pickup=placeSample(root,level);
  const check=evidence?.(root,level);
  const draw=(seat,key,clock)=>{
    const p=players[seat];
    const ctx={id,level,root,players,p,s,key,seat,time:clock??10,dt:1,epoch:1,calm:clock==null,firstPerson:true,gifts:w.gifts};
    update(ctx);scene?.(ctx,1);pickup?.(ctx);check?.(ctx);
    ctx.base=sideBySide(ctx,seat,pose)||pose?.(s,p)||p;
    root.updateMatrixWorld(true);return ctx;
  };
  function go(seat,key){
    const p=players[seat];
    if(p.item!==key){
      game.input(w,seat,{type:'go',key,epoch:w.epoch});
      for(let i=0;i<140&&p.path.length;i++)game.tick(w,.05);
      if(p.item!==key)throw Error(`${id} ${seat} 未到达 ${key}`);
    }
    return draw(seat,key);
  }
  return {root,level,w,s,go,draw};
}
export function sources(root,tag){
  const nodes=[];
  root.traverseVisible(n=>{
    if(n.userData.action!==tag.action)return;
    let host=n;
    while(host&&!host.userData.site)host=host.parent;
    if(host?.userData.site===tag.key)nodes.push(n);
  });
  return nodes;
}
export function eyeCamera(ctx,[w,h],focus){
  const at=vantage(ctx.p,ctx.base,ctx),camera=new PerspectiveCamera(w/h<.92?86:69,w/h,.022,140);
  const sight=aim(at,focus);
  camera.position.copy(at);camera.rotation.set(-sight.pitch,sight.yaw,0,'YXZ');camera.updateMatrixWorld();
  return camera;
}
function projections(nodes,camera){
  const spots=[];
  for(const node of nodes)node.traverseVisible(n=>{
    if(!n.isMesh)return;
    const bounds=new Box3().setFromObject(n,true),middle=bounds.getCenter(new Vector3());
    const center=middle.clone().project(camera);
    const width=bounds.getSize(new Vector3()).length()/middle.distanceTo(camera.position);
    if(center.z>1||center.z<0)return;
    spots.push({center,width});
  });
  return spots.sort((a,b)=>b.width-a.width);
}
export function pickEye(ctx,goal,{size,camera,nodes}){
  const [w,h]=size,ray=new Raycaster(),spots=projections(nodes,camera);
  function inspect(px,py){
    const x=Math.round(px),y=Math.round(py);
    const margin=goal.action.startsWith('take')?12:30;
    if(x<margin||y<80||x>w-margin||y>h-65)return;
    if(w<530&&(y>h-217||x<170&&y<129))return;
    if(y>h-248&&x>w-311&&w>900)return;
    if(x<194&&y>h-168)return;
    ray.setFromCamera({x:x*2/w-1,y:1-y*2/h},camera);
    const part=target(ray,ctx.root);
    if(!part||part.key!==goal.key||interact(ctx,part)?.action!==goal.action)return;
    return {x,y};
  }
  for(const scale of [0,.056,.155,.25,.33])for(const {center,width} of spots){
    for(let i=0;i<(scale?12:1);i++){
      const a=i*Math.PI/6,r=width*scale*h;
      const spot=inspect((1+center.x)*w/2+Math.cos(a)*r,(1-center.y)*h/2+Math.sin(a)*r);
      if(spot)return spot;
    }
  }
}
