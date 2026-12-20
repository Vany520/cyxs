// Dual trails. All geometry (including the moving roofs) is derived from simulation ticks.
import {moveCat,names} from './physics.mjs';
import {apart,needsKnock} from './story.mjs';
const common=(x,z,y,w,d=w)=>({x,z,y,w,d,shared:true});
// Row format: half spacing, depth, elevation, width, depth of pad, skill, required partner progress.
// A negative spacing crosses the two lanes, a shared stop allows both cats to meet.
export const courses={
 7:{title:'云梯藏书阁',name:'书页绕钟行',about:'沿钟楼两侧攀升。跃到最高点再跳一次，落在发光书页上，为对方铺下一页。',steps:'二段跳 · 绕塔 · 互相翻页',rows:[
  common(0,0,0,8,5),[3.1,-4.7,1.15,4.1,3.6],[6.8,-8.1,3.62,3.9,3.9,'page',1],[7.7,-13.2,5,3.7,3.8],[4.55,-17.3,7.47,4,3.8,'page',3],common(0,-20.9,8.25,6.6,5.2),[3.85,-25.6,10.75,3.9,3.9,'page',5],common(0,-29.9,11.9,7,5)]},
 15:{title:'风铃莲池',name:'双生莲开',about:'跟着漂移的荷叶跳。站上花苞，起跳后按「下砸」，水波会替搭档催开下一朵花。',steps:'漂移落叶 · 下砸开花 · 交叉换岸',rows:[
  common(0,0,0,8,5),[3.2,-5,.5,4.3,4.3,'bud'],[5.6,-10.5,1,3.8,3.8,'drift',1],common(0,-14.1,1.2,6.4,5),[-3.6,-19.35,1.5,4.2,4.2,'bud'],[-7.2,-23.7,1.65,3.9,3.9,'drift',4],[-4.6,-29.1,2.5,3.7,3.7,'drift'],common(0,-33,2.9,7,5)]},
 28:{title:'焦糖火山',name:'冰淇淋蹦床',about:'跳起下砸布丁，给对面蹦床充气。两边充好后，原地跳到高处，在空中改变方向。',steps:'下砸充气 · 超级弹跳 · 跨层落地',rows:[
  common(0,0,0,8,5),[3.25,-4.7,.9,4.35,4.35,'drum'],[6.65,-9.4,6.25,4,4,'high',1],common(0,-12.2,4.6,6,4.9),[-4.35,-16.2,6.9,4.7,4.7,'drum'],[-3,-22.4,12.25,4,4,'high',4],common(0,-28.6,12.8,7,5.5)]},
 39:{title:'流星夜车',name:'越过末班车',about:'两列车被山谷隔开了。冲过光环后站稳，按「敲窗」为对方点亮下一节车厢。听到两声，就知道搭档还在。',steps:'追车 · 空中冲环 · 双轨换乘',rows:[
  common(0,0,0,9,5),[3.6,-5,.65,3.85,5,'train'],[3.6,-12.8,1.05,3.9,5.2,'rush'],[6.7,-18.4,2.9,3.7,5,'train',2],[3.1,-23.6,3.55,3.85,5,'train'],[3.1,-31.5,3.95,3.85,5.4,'rush'],common(0,-36.8,5.15,7,5.6)]},
 46:{title:'极光浮岛',name:'星风滑翔',about:'二段跳后按住跳跃张开翼膜，松手收翼。两人分别着陆，为对方打开逆风航道，绕过星环再汇合。',steps:'二段蓄翼 · 侧风修正 · 滑翔会合',rows:[
  common(0,0,0,8,5),[3.2,-4.9,2.35,4.1,4.1],[7.75,-15.9,1.45,5,5,'wind',1],common(0,-25.9,.55,7,5.6),[-5.5,-30.3,2.85,4.5,4.5],[-9.6,-41.9,1.8,4.65,4.65,'wind',4],[-4.2,-50.9,1.7,4.2,4.2,'wind'],common(0,-61.9,.9,7.2,6)]}
};
export const lastIndex=s=>courses[s.level].rows.length-1;
export const readySky=s=>s.cats.every(c=>c.pad===lastIndex(s));
export const station=(s,i,n,t=s.t)=>{
 const row=courses[s.level].rows[n];
 if(row.shared)return {...row,i:-1,n,enabled:true};
 const [offset,z,y,w,d,kind='',need=0]=row,side=i?1:-1;
 let x=side*offset,depth=z;
 if(kind==='drift')x+=Math.sin(t/95+n*2+i*2.9)*1.03;
 if(kind==='train')depth+=Math.sin(t/108+n*1.3+i*Math.PI)*1.22;
 const buddy=s.cats[1-i];
 const enabled=apart(s)&&n===3?!!buddy.knock:!need||(buddy.pad>=need&&(!['drift','high'].includes(kind)||buddy.watered>=need));
 return {x,z:depth,y,w,d,kind,n,i,enabled,round:s.level!==7&&s.level!==39}
};
export const needsStamp=(s,i)=>{
 const p=s.cats[i],kind=station(s,i,p.pad).kind;
 return (kind==='bud'||kind==='drum')&&p.watered<p.pad
};
export function resetSky(s,i){
 const p=s.cats[i],a=station(s,i,p.pad);
 Object.assign(p,{x:a.x+(a.shared?(i?1:-1):0),z:a.z,y:a.y,on:true,grace:12,buf:0,dx:0,dz:0,vy:0,fx:0,fz:-1,angle:Math.PI,cut:false,queue:false,cool:0,burst:0,extra:false,flipped:false,airDash:true,slam:false,gliding:false,ground:p.pad});
}
export function setupSky(s){
 s.sky=true;
 s.cats.forEach((p,i)=>{Object.assign(p,{pad:0,watered:0,through:-1});resetSky(s,i)})
}
export function skyMotes(id){return courses[id].rows.slice(1,-1).flatMap((r,j)=>[0,1].map(i=>[i,j+1,r.shared?1.34:0]))}
export function moteAt(s,j){
 const i=j%2,a=station(s,i,1+(j>>1));
 return {...a,x:a.x+(a.shared?(i?1.34:-1.34):0),y:a.y+.83}
}
function standing(a,x,z){return a.round?Math.hypot(x-a.x,z-a.z)<a.w*.5+.08:Math.abs(x-a.x)<=a.w*.5+.045&&Math.abs(z-a.z)<=a.d*.5+.045}
export function landOn(s,i,x,z,cap){
 const p=s.cats[i];let best=null;
 for(let n=Math.max(0,p.pad-1);n<=Math.min(lastIndex(s),p.pad+1);n++){
  const a=station(s,i,n);
  if(a.y>cap+.035||!a.enabled||!standing(a,x,z))continue;
  if(n>p.pad&&(needsStamp(s,i)||needsKnock(s,i)||a.kind==='rush'&&p.through!==n))continue;
  if(!best||best.y<a.y)best=a
 }
 return best
}
export const skyFloor=(s,x,z,cap,i)=>landOn(s,i,x,z,cap)?.y??-20;
export function hoopAt(s,i,n){const a=station(s,i,n),b=station(s,i,n-1);return {x:a.x,z:(a.z+b.z)*.5,y:b.y+1.96}}
export function dive(p){
 if(p.on||p.slam||p.y<-.3)return 'keep';
 Object.assign(p,{slam:true,extra:false,gliding:false,burst:0,queue:false,buf:0,grace:0,dx:0,dz:0,vy:-21});return 'plunge'
}
export function skyStep(s,axes,emit){
 s.t++;
 for(let i=0;i<2;i++){
  const p=s.cats[i],here=station(s,i,p.pad),prev=station(s,i,p.ground,s.t-1),foot=station(s,i,p.ground);
  if(p.on){p.x+=foot.x-prev.x;p.z+=foot.z-prev.z}
  const next=p.pad<lastIndex(s)?station(s,i,p.pad+1):null;
  const up=here.kind==='drum'&&p.ground===p.pad&&next?.enabled&&p.watered>=p.pad;
  moveCat(p,axes[i],emit,i,s,{lo:-18,hi:18,back:-70,front:6,height:(x,z,y)=>skyFloor(s,x,z,y,i),springSpeed:up?21.2:undefined,sail:s.level===46});
  if(p.gliding&&!p.on&&next?.kind==='wind')p.x+=Math.sin(s.t/91+i*2.1)*.013;
  if(next?.kind==='rush'&&p.through!==next.n&&p.burst&&!p.on){
   const h=hoopAt(s,i,next.n);
   if(Math.abs(p.z-h.z)<1.15&&Math.hypot(p.x-h.x,p.y+.62-h.y)<1.95){p.through=next.n;emit('thread',i)}
  }
  if(p.on){
   const a=landOn(s,i,p.x,p.z,p.y);
   if(a){p.ground=a.n;if(a.n>p.pad){p.pad=a.n;emit('ascend',i)}
    if(p.slam&&needsStamp(s,i)&&a.n===p.pad){p.watered=p.pad;emit('flower',i)}
   }
   p.slam=p.gliding=false;p.extra=false;
  }
  if(p.y<Math.min(next?.y??here.y,here.y)-2.6||p.on&&p.ground<p.pad){s.falls++;resetSky(s,i);emit('fall',i);continue}
  for(const j of [p.pad-1,p.pad]){
   if(j<0||j>=lastIndex(s)-1)continue;
   const bit=j*2+i;if(s.found&(1<<bit))continue;
   const a=moteAt(s,bit);
   if(a.enabled&&Math.hypot(a.x-p.x,a.y-p.y-.7,a.z-p.z)<1.32){s.found|=1<<bit;emit('pick',i)}
  }
 }
 s.stage=Math.min(...s.cats.map(p=>p.pad));
}
export function skyGuide(s,i){
 const p=s.cats[i],a=station(s,i,p.pad),end=lastIndex(s),next=station(s,i,Math.min(end,p.pad+1));
 const line=(v,what,place)=>({l:`${String(s.level).padStart(2,'0')}　${courses[s.level].name}　${p.pad}/${end}`,place,at:[v.x,v.z],y:v.y+.12,what,who:i});
 if(needsKnock(s,i))return line(a,'敲窗',`站稳按「敲窗」，给${names[1-i]}点灯`);
 if(apart(s)&&p.pad===2&&!next.enabled)return line(a,'等回声',s.trial.solo?'换人去另一列车，回敲两声':`已为${names[1-i]}点灯，等回应`);
 if(apart(s)&&p.pad===end&&!readySky(s))return line(a,'等回声','另一边的车还没到，等一等');
 if(p.pad===end)return line(a,'星环',readySky(s)?(s.trial?.solo?'在光圈里跳，再换人跳':'进光圈，和搭档一起跳'):`等${names[1-i]}也登顶，一起跳`);
 if(needsStamp(s,i))return line(a,'下砸',a.kind==='bud'?'在花苞上跳起，空中按「下砸」开花':'原地起跳，按「下砸」给搭档充气');
 if(!next.enabled)return line(a,'等搭档',`等${names[1-i]}${needsStamp(s,1-i)?'跳起下砸':'跳上发光台'}${s.trial?.solo?' · 换人继续':''}`);
 if(next.kind==='rush'&&p.through!==next.n){
  const hoop=hoopAt(s,i,next.n),inRange=Math.abs(p.z-hoop.z)<3.02&&Math.abs(p.x-hoop.x)<1.9&&!p.on;
  return line(hoop,inRange?'冲刺！':'穿环',inRange?'现在滑向冲刺键，穿过光环':'朝光环起跳，接近时滑向冲刺键')
 }
 if(next.kind==='high')return line(next,'弹射落点','蹦床就绪，起跳后再跳一次');
 if(next.kind==='drift')return line(next,'浮叶','预判浮叶位置，二段跳靠近');
 if(s.level===46&&a.y>next.y-.8)return line(next,'滑翔','空中再跳并按住张翼，松手降落');
 if(p.pad===0)return line(next,'起跳','向'+(i?'蓝':'金')+'圈跳，空中再按一次跳跃');
 return line(next,next.n===end?'会合':'落点',next.y-a.y>2?'跳到高处再跳一次，空中调方向':next.kind==='train'?'朝移动车顶连跳，跟住它的方向':'向光环跳，空中可冲刺或下砸')
}
