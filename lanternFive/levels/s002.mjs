import {box,brass,drum,front,honey,milk,oak,red,rod,sides,thread,torus} from '../../lantern100/view/craft.js';
import {bench,green,handle,moving,rivet,setPiece,walnut} from './studio.mjs';
import {attic} from './attic.mjs';

function stool(g){
  for(const d of sides)box(g,walnut,[[.48,.117,d*.554],[3.23,.17,.156],.032]);
  const axle=handle(g,'push back');
  for(const d of sides)for(const k of sides){
    const x=d*.55,z=k*.556;
    drum(axle,walnut,[[x,.458,z],.254,.254,.167,16,front]);
    rivet(axle,brass,[x,.458,z+.089,.151]);
    rod(axle,green,[[x,.646,z],[x*.81,1.35,z*.77],.113]);
  }
  for(const d of sides)rod(axle,honey,[[d*.446,.96,-.456],[d*.446,.96,.456],.054]);
  const seat=handle(axle,'climb',[0,1.307,0]);
  box(seat,oak,[[0,0,0],[1.64,.196,1.317],.054]);
  box(seat,red,[[0,.158,0],[1.534,.224,1.181],.111]);
  for(const d of sides)for(const k of sides)rivet(seat,brass,[.532*d,.074*k,.62]);
  const step=moving(axle,'踏台');
  box(step,honey,[[0,.795,.868],[1.18,.15,.49],.045]);
  return s=>{axle.position.x=s.stool?.834:-.343;step.visible=s.stool===2};
}
function ladder(g){
  for(const d of sides)box(g,oak,[[1.42*d,1.931,-.33],[.214,3.862,.235],.047]);
  const ledge=moving(g,'支脚踏台',[-1.483,1.023,.564]);
  box(ledge,honey,[[0,0,0],[1.198,.17,.942],.058]);
  for(const d of sides)rod(ledge,walnut,[[d*.329,-.063,.364],[0,-.794,-.797],.059]);
  box(g,walnut,[[0,3.754,-.199],[3.407,.337,.558],.06]);
  const heads=[],straight=moving(g,'平行边绳'),cross=moving(g,'交叉边绳');
  for(const d of sides){
    const r=d<0?.084:.053,c=d<0?honey:milk,x=.686*d;
    const h=handle(g,d<0?'unhook pickFront tie lower':'pickBack',[x,3.22,.276]);heads.push(h);
    rod(h,brass,[[0,.596,0],[0,.168,0],.061]);torus(h,c,[[0,0,0],.27,r]);
    rod(straight,c,[[x,0,.252],[x,-2.933,.252],r]);
    thread(cross,c,[[[x,0,.252],[0,-.739,.21-d*.15],[-x,-1.49,.26]],r]);
  }
  const steps=moving(g,'横档',[0,3.036,.16]);
  for(let i=0;i<6;i++){
    const y=-.286-i*.473;
    box(steps,honey,[[0,y,.093],[1.624,.134,.262],.038]);
    for(const d of sides)rivet(steps,walnut,[d*.674,y,.245,.048]);
  }
  return s=>{
    ledge.visible=s.stool===2;
    const even=s.tied||s.fork&&s.home;
    straight.visible=even;cross.visible=!even;straight.position.y=cross.position.y=3.037;
    steps.scale.y=straight.scale.y=s.drop?1:.505;steps.rotation.z=even?0:.156;
    heads[0].rotation.z=s.fork&&!s.tied?-.94:s.tug?.17:0;
    heads[1].position.y=s.loose?3.05:3.235;
  };
}
function rings(g){
  bench(g,[2.627,.664,1.527]);
  const hooks=[],loops=[];
  for(const d of sides){
    const x=d*.619,r=d<0?.36:.239;
    box(g,walnut,[[x,1.656,-.35],[.353,2.509,.264],.051]);
    const h=handle(g,d<0?'hearth wrong':'wall',[x,2.39,.05]);hooks.push(h);
    thread(h,brass,[[[0,.236,-.299],[0,0,0],[0,-.11,.267],[0,.18,.428]],r*.29]);
    const l=handle(g,d<0?'tug big':'small',[x,1.659,.356]);loops.push(l);
    torus(l,d<0?brass:milk,[[0,0,0],r,.076]);
    rod(l,d<0?honey:milk,[[0,r,0],[0,1.021,0],d<0?.083:.045]);
  }
  const bar=handle(g,'flip',[0,1.033,.636]);
  box(bar,honey,[[0,0,0],[1.943,.227,.332],.051]);
  for(let i=-3;i<=3;i++)drum(bar,walnut,[[.239*i,.161,0],.016,.073,.169,6]);
  return s=>{
    bar.visible=s.drop;bar.rotation.x=s.smooth?Math.PI:0;
    loops[0].position.y=s.big?2.059:s.tug?1.543:1.795;
    loops[1].position.y=s.done?2.148:1.742;
    loops[0].rotation.z=s.fork&&!s.tied?(s.home?.287:-.285):0;
    for(const h of loops)h.visible=s.loose;
  };
}
function brake(g){
  bench(g,[1.924,.478,1.357,walnut]);
  const foot=handle(g,'stopper freeWheel',[0,.894,0]);
  box(foot,red,[[0,0,0],[1.387,.214,.877],.074]);
  for(const d of [-1,0,1])box(foot,brass,[[0,.11,d*.22],[1.204,.066,.077],.029]);
  torus(foot,green,[[0,.004,-.502],.431,.087,null,Math.PI]);
  for(const d of sides)rod(g,brass,[[d*.52,.458,0],[d*.52,.917,-.25],.068]);
  return s=>{foot.rotation.x=s.brake?.461:-.22;foot.position.y=s.brake?.67:.911};
}
function pose(s,p){
  if(p.item==='stool'&&s.stool===2)return {x:-3.275,z:-2,y:1.55,face:1.06,motion:'Carry'};
  if(p.item==='ladder'&&s.stool===2)return {x:-1.49,z:-2.43,y:1.12,face:1.72,motion:'Knock'};
}
export const build=({level})=>setPiece(level,attic,{parts:{stool,ladder,rings,brake},pose});
