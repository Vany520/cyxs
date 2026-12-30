const portraitRatio=.95,minimumRatio=.44,followEdge=3.34;

// 竖屏远景保留对侧的物件。仅限制镜头目标，不改人物位置和两人共享的行走状态。
export function fieldFocus(ctx,aspect){
  const {p}=ctx;
  if(aspect>=portraitRatio||p.item||ctx.pair||ctx.arrangement||Math.abs(p.x)<=followEdge)return ctx;
  return {...ctx,p:{...p,x:Math.sign(p.x)*followEdge}};
}
export function keepField(rig,canvas,panel){
  const {track,reset,zoom,camera}=rig;
  let manual=false;
  rig.reset=()=>{manual=false;reset()};
  rig.zoom=factor=>{
    if(panel.hidden)manual=true;
    zoom(factor);
  };
  rig.track=(ctx,dt)=>{
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    const wide=!manual&&!ctx.p.item&&!ctx.pair&&!ctx.arrangement;
    const lens=wide?Math.min(1,aspect/minimumRatio):1;
    if(lens>0&&camera.zoom!==lens){camera.zoom=lens;camera.updateProjectionMatrix()}
    track(wide?fieldFocus(ctx,aspect):ctx,dt);
  };
}
