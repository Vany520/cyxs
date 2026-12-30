import {MathUtils} from 'three';
import {el,icon} from '../../../lanternBox/ui/ink.mjs';
import {ready,solved} from '../core/plates.mjs';
import {contactPrint} from './contact-print.mjs';
import {reading,possessions} from './underprint.mjs';
import {clipping,matchingButton} from './matching.mjs';
import {portable} from './portable.mjs';
import {canLift} from './pocket.mjs';
import {palmTools} from '../ui/palm.mjs';

const turnTime=320,rest=-.109,halfTurn=Math.PI;
const inputs=[['previousTrace','chevron-left','上一件'],['flipTrace','rotate-3d','翻看物证'],['handheld','sun','点亮提灯'],
  ['joinTrace','pin','夹住物证'],['passTrace','share-2','给伙伴看'],['nextTrace','chevron-right','下一件'],['lowerTrace','x','放回随身袋']];
export function traceTools(){
  const buttons=inputs.map(([name,shape,title])=>`<button id="${name}" title="${title}" aria-label="${title}">${icon(shape)}</button>`);
  return `<button id="liftTrace" title="举起物证" aria-label="举起物证" hidden>${icon('rotate-3d')}</button>
    <nav id="traceTray" aria-label="手中物证" hidden>${buttons.join('')}<span role="status"></span></nav>${palmTools()}`;
}
function pose(){
  let angle=rest,tilt=.05,scale=1,from,to,since;
  function flip(){
    from=angle;to=rest+halfTurn*(1+Math.round((angle-rest)/halfTurn));since=performance.now();tilt=.035;
  }
  function turn(dx,dy){
    since=null;angle+=dx*.012;tilt=MathUtils.clamp(tilt+dy*.007,-.86,.86);
  }
  function zoom(factor){scale=MathUtils.clamp(scale/factor,.59,1.13)}
  function read(calm){
    if(since!=null){
      const t=calm?1:MathUtils.smoothstep(performance.now()-since,0,turnTime);
      angle=MathUtils.lerp(from,to,t);if(t===1)since=null;
    }
    return {angle,tilt,scale};
  }
  return {flip,turn,zoom,read};
}
function updateBar(item,{lit,reverse},pin){
  const {sheet,name,group,index,ctx}=item,bar=el('traceTray');
  const side=reverse?(lit?'lit':'back'):'front',{file}=ctx;
  const key=[index,side,lit,group.length,pin?.index,file.maker,file.shared,file.stamps].join(':');
  if(bar.dataset.current===key)return;
  Object.assign(bar.dataset,{current:key,side,index});
  if(pin)bar.dataset.pinned=pin.index;else delete bar.dataset.pinned;
  matchingButton(item,pin);
  el('nextTrace').hidden=el('previousTrace').hidden=group.length<2;
  const light=el('handheld'),share=el('passTrace');
  light.setAttribute('aria-pressed',String(lit));light.title=lit?'熄灭提灯':'点亮提灯';
  light.setAttribute('aria-label',light.title);
  const printing=offer(item)&&side==='lit';
  share.title=printing?(ctx.c.field?'递出物证':'递出印样'):'给伙伴看';share.setAttribute('aria-label',share.title);
  share.dataset.mode=printing?'proof':'show';
  bar.querySelector('span').textContent=side==='lit'?`${sheet.title}，${sheet.text}`:reverse?'透光纸':name;
}
function offer({ctx,index}){
  const {file,p}=ctx;
  return index>=2&&ready(file)&&!file.shared[p.seat]&&!solved(file);
}
function mount(ctx,index){
  const sheet=reading(ctx,index),art=contactPrint(ctx,index,sheet);
  ctx.scene.add(art.base);
  el('game').classList.add('examining');el('traceTray').hidden=false;
  const group=possessions(ctx),name=ctx.c.finds[index].name;
  return {art,sheet,ctx,index,group,name,pose:pose(),model:art.base};
}
function adapt(rig,current,clip){
  const {drag,click,zoom}=rig;
  rig.drag=(x,y)=>current()?current().pose.turn(x,y):drag(x,y);
  rig.zoom=factor=>current()?current().pose.zoom(factor):zoom(factor);
  rig.click=(x,y)=>{
    if(!current())return click(x,y);
    if(rig.glass.pressing)return;
    if(clip.touch(x,y))return clip.release();
    if(rig.overLamp(x,y))return rig.handheld();
    current().pose.flip();
  };
}
export function examination(rig,canvas){
  let live,item;
  const clip=clipping({rig,canvas}),bench=portable(rig,canvas);
  adapt(rig,()=>item,clip);
  function lower(){
    clip.release();bench.close();
    if(!item)return;
    item.art.release();item=null;el('game').classList.remove('examining');
    const bar=el('traceTray');bar.hidden=true;delete bar.dataset.current;
  }
  function lift(step=0){
    if(!live)return;
    const list=possessions(live),i=step&&item?list.indexOf(item.index)+step:0;
    if(!list.length)return;
    const next=list[(i+list.length)%list.length];
    if(clip.pin?.index===next)clip.release();
    if(item&&clip.pin!==item)item.art.release();
    item=mount(live,next);
  }
  function join(){
    if(!item||!live||item.group.length<2)return;
    if(canLift(live)){
      bench.open(live);item.model.visible=false;return;
    }
    if(live.file.maker>=0)return;
    const result=clip.action(item);
    if(!result)lift(1);
    return result;
  }
  function prepare(frame){
    const {p,root,level,s}=frame;
    const field=!p.item&&!el('fieldBook').hidden;
    const open=frame.firstPerson&&(field||el('game').classList.contains('clearLens'))&&el('chat').hidden&&!el('popup').open;
    if(item&&(!open||item.ctx.p.seat!==p.seat||item.ctx.site!==p.item||item.ctx.root!==root))lower();
    live=open?{c:level.story,file:s.file,seat:p.seat,other:1-p.seat,scene:root.parent,id:level.id,root,p,site:p.item}:null;
    if(!item)return;
    if(clip.pin&&s.file.maker>=0)return lower();
    if(bench.active&&!canLift(live))return lower();
    const sheet=reading(live,item.index);
    if(!sheet)return lower();
    if(sheet.sample!==item.sheet.sample){const {index}=item;lower();item=mount(live,index)}
    item.ctx=live;item.group=possessions(live);frame.examining=true;frame.pressing=bench.active;
  }
  function draw({calm,lit}){
    if(!item)return;
    if(bench.active)return bench.draw(live);
    const angles=item.pose.read(calm);
    item.art.expose(lit);clip.display({model:item.model,...angles});
    updateBar(item,{lit,reverse:Math.cos(angles.angle)<0},clip.pin);
  }
  rig.glass={lift,lower,join,flip:()=>item?.pose.flip(),get index(){return item?.index},get pressing(){return bench.active}};
  return {prepare,draw};
}
