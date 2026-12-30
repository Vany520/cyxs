import {T,brass,drum,front,group,paint,star,torus,bake} from '../../../lantern100/view/craft.js';
import {el} from '../../../lanternBox/ui/ink.mjs';
import {backdrop,support} from './sleeves.mjs';
import {freeModel} from './press-camera.mjs';
import {stationery} from './stationery.mjs';

const depth=.182,span=4.89,unfoldMs=272,stampMs=237;
const waxes=[0xb63227,0x216f71];
function wax(model,i){
  const piece=group(model,'封蜡');
  drum(piece,waxes[i],[[0,0,0],.95,1,.15,25,front]);
  torus(piece,brass,[[0,0,.081],.821,.032]);
  star(piece,paint(0xffde80,true),[[0,0,.087],.604,5]);bake(piece);
  let previous,since;
  return ({s,calm},{area,scale,now})=>{
    const choice=s.file.signed[i];piece.visible=choice>=0;
    if(previous!==choice){since=previous==null?-Infinity:now;previous=choice}
    if(!piece.visible)return;
    const r=el('postStamp'+i).getBoundingClientRect();
    const x=r.left+r.width/2-area.left-area.width/2,y=r.top+r.height/2-area.top-area.height/2;
    const t=calm?1:T.MathUtils.smoothstep(now-since,0,stampMs);
    const size=r.width*scale*.45;
    piece.position.set(x*scale,-y*scale,size*(.12+.64*(1-t)));
    piece.scale.setScalar(size*(1+.183*Math.sin(t*Math.PI)));
    piece.rotation.z=(i?1:-1)*(.176+choice*.38+.35*(1-t));
  };
}
function make(ctx){
  const model=group(ctx.root.parent,'两个人的回信'),paper=stationery(ctx.level.id===50);
  const hands=group(model,'托信');support(hands,ctx.p.seat);
  const marks=[wax(model,0),wax(model,1)];model.add(paper);
  model.traverse(n=>{n.castShadow=n.receiveShadow=false});
  return {model,paper,hands,marks,seat:ctx.p.seat,root:ctx.root,start:performance.now()};
}
function hold({camera,canvas},book,{area,scale,now,calm}){
  const {model,paper,hands,start}=book,{width,height,left,top}=area;
  const x=(2*left+width)/canvas.clientWidth-1,y=1-(2*top+height)/canvas.clientHeight;
  const line=new T.Vector3(x,y,0).unproject(camera).sub(camera.position);
  const distance=depth/line.dot(camera.getWorldDirection(new T.Vector3()));
  const size=2*depth/(canvas.clientHeight*camera.projectionMatrix.elements[5]*scale);
  const lift=calm?0:1-T.MathUtils.smoothstep(now-start,0,unfoldMs);
  model.position.copy(camera.position).addScaledVector(line,distance);model.quaternion.copy(camera.quaternion);
  model.scale.setScalar(size);model.translateY(-lift*size*.27);model.rotateX(-.018-.173*lift);
  paper.scale.set(span,height*scale,1);
  hands.position.y=.984-height*scale*.269;
  if(!calm)hands.position.y+=.018*Math.sin((now-start)*.0038);
}
export function handLetter(camera,canvas){
  let book,shade;
  function close(){
    if(!book)return;
    freeModel(book.model);shade.detach();book=null;
  }
  return ctx=>{
    const sheet=ctx.firstPerson&&ctx.s.file.ending&&el('popup').open&&el('postSheet');
    if(!sheet)return close();
    if(book&&(ctx.root!==book.root||book.seat!==ctx.p.seat))close();
    const area=sheet.getBoundingClientRect();
    if(!area.width||!area.height)return close();
    if(!book){
      book=make(ctx);shade??=backdrop();shade.attach(ctx.root.parent);
    }
    ctx.readingMail=true;shade.frame(camera);
    const bounds={area,scale:span/area.width,now:performance.now(),calm:ctx.calm};
    hold({camera,canvas},book,bounds);
    for(const update of book.marks)update(ctx,bounds);
  };
}
