import {MathUtils,PerspectiveCamera,Vector3} from 'three';
import {siteAt} from '../core/motion.mjs';

const fov=40,angle=Math.tan(MathUtils.degToRad(fov/2)),clamp=MathUtils.clamp;
const near=.1,far=140,topSpace=68,edge=.65;
const framing={2:-.117,3:.088,5:.194,6:-.07,7:.059,8:-.175,9:.123,10:-.044,11:.082,13:-.168,14:.105,15:-.188,17:.134,18:-.119,19:.169,
  21:-.145,22:.148,23:.065,24:-.104,25:.084,26:.178,27:-.157,28:.04,29:-.098,30:.145,
  31:-.044,32:.115,33:-.166,34:.096,35:-.094,36:.144,37:-.127,38:.101,39:-.151,40:.047,
  41:.117,42:-.134,43:.047,44:.176,45:-.109,46:-.089,47:.114,48:-.185,49:.145,50:-.076};
const compositions={
  2:[14.6,.5,1.66,-.54],3:[14.94,.59,1.08,-.56],5:[15.2,.53,1.55,-.6],6:[15.5,.46,1.59,-.53],
  7:[15.5,.443,1.88,-.7],8:[14.36,.514,1.48,-.52],9:[15.19,.54,1.66,-.53],10:[14.9,.46,1.74,-.47],
  11:[15.44,.53,1.52,-.48],13:[15.07,.64,.86,-.64],14:[14.93,.49,1.4,-.52],15:[15.7,.49,1.58,-.45],
  17:[14.88,.486,1.45,-.59],18:[15.65,.477,1.86,-.53],19:[15.26,.58,1.14,-.55],
  21:[15.1,.55,1.4,-.57],22:[15.34,.602,.96,-.62],23:[14.93,.462,1.62,-.55],24:[15.06,.685,.71,-.77],
  25:[15.4,.448,1.65,-.59],26:[15.31,.48,1.56,-.49],27:[14.95,.53,1.41,-.61],28:[15.74,.656,.88,-.67],
  29:[15.47,.457,1.56,-.53],30:[15.62,.472,1.53,-.42],
  31:[15.56,.456,1.889,-.624],32:[15.88,.406,1.924,-.588],33:[15.312,.478,1.686,-.641],
  34:[15.688,.544,1.498,-.514],35:[15.67,.433,1.772,-.673],36:[15.186,.61,1.044,-.61],
  37:[15.58,.492,1.69,-.617],38:[15.873,.409,2.024,-.642],39:[15.24,.527,1.589,-.712],40:[16.284,.386,2.243,-.721],
  41:[15.323,.493,1.573,-.518],42:[15.453,.472,1.553,-.643],43:[15.517,.526,1.517,-.558],
  44:[15.155,.414,1.755,-.571],45:[14.886,.693,.736,-.728],46:[15.582,.449,1.759,-.652],
  47:[15.325,.434,1.866,-.732],48:[15.694,.558,1.434,-.541],49:[15.137,.649,.97,-.634],50:[15.648,.491,1.665,-.644],
  1:[12.65,.42,1.39,-.57],4:[14.7,.53,1.28,-.22],12:[14.2,.47,1.59,.35],
  16:[13.35,.5,1.34,-.26],20:[15.6,.424,1.96,-.76]};
const endings={
  1:{focus:[3.38,1.79,-4.48],range:7.7,pitch:.29},
  4:{focus:[-.92,1.64,0],range:11.8,pitch:.32},
  12:{focus:[0,2,-1.86],range:11.7,pitch:.35},
  14:{focus:[-.45,1.53,-.83],range:13.1,pitch:.38},
  15:{focus:[1.22,1.91,-1.85],range:11.2,pitch:.33},
  16:{focus:[0,1.17,.18],range:8.96,pitch:.52},
  21:{focus:[0,1.02,-3.93],range:12.49,pitch:.53},25:{focus:[0,1.73,-3.24],range:9.44,pitch:.32},
  28:{focus:[0,.64,-4.67],range:14.35,pitch:.77},29:{focus:[0,1.8,-3.6],range:11.23,pitch:.36},
  30:{focus:[2.28,1.95,-2.12],range:13.76,pitch:.41},
  31:{focus:[0,2.271,-3.486],range:11.014,pitch:.26},32:{focus:[1.554,1.727,-2.246],range:14.262,pitch:.309},
  33:{focus:[.062,2.11,-.771],range:16.553,pitch:.417},34:{focus:[2.667,2.431,-2.107],range:16.179,pitch:.792},
  35:{focus:[.578,1.587,-1.301],range:14.735,pitch:.369},38:{focus:[-.157,1.856,-2.961],range:16.736,pitch:.379},
  39:{focus:[1,1.73,-2.065],range:13.387,pitch:.373},40:{focus:[.893,3.09,-3.125],range:13.435,pitch:.239},
  41:{focus:[0,2.427,-3.048],range:14.276,pitch:.388},44:{focus:[0,1.587,-2.746],range:7.752,pitch:.267},
  46:{focus:[-3.812,1.524,1.401],range:7.411,pitch:.391},47:{focus:[0,2.178,-3.689],range:9.729,pitch:.289},
  48:{focus:[0,2.406,-2.871],range:10.817,pitch:.437},49:{focus:[0,1.031,-3.206],range:11.872,pitch:.714},
  50:{focus:[-3.867,1.128,2.771],range:8.268,pitch:.564},
  20:{focus:[1.12,3.26,-1.99],range:11.55,pitch:.2}};

// 站到高处或离开码头后，特写保留起点和角色，不改变自由探索的镜头。
function aboard({level,p,s}){
  if(level.id===2&&p.item==='stool'&&s?.stool===2)return {focus:[-3.55,1.86,-2],range:6.55,pitch:.36};
  if(level.id===13&&p.item==='dock'&&s?.passenger)return {focus:[1.49,1.16,-.37],range:10.87,pitch:.67};
  if(level.id===14&&p.item==='buds'&&s?.stood)return {focus:[.15,2.21,-2.94],range:7.98,pitch:.38};
  if(level.id===15&&p.item==='pegs'&&s?.ready)return {focus:[2.54,2.23,-1.88],range:9.3,pitch:.32};
  if(level.id===32&&p.item==='platform'&&s?.passenger)return {focus:[-3.821,2.537,1.823],range:8.447,pitch:.28};
  if(level.id===33&&p.item==='zip'&&s?.clipped)return endings[33];
  if(level.id===35&&p.item==='jumpboard'&&(s?.flight||s?.ready))return {focus:[.01,2.255,-2.547],range:11.827,pitch:.29};
  if(level.id===38&&p.item==='passenger'&&s?.mode)return {focus:[0,2.183,-2.663],range:15.067,pitch:.342};
  if(level.id===40&&p.item==='mapcase'&&s?.brake)return {focus:[1.878,3.721,-2.098],range:11.718,pitch:.217};
  if(level.id===40&&p.item==='wheel'&&s?.board)return {focus:[0,3.524,-2.694],range:12.519,pitch:.214};
}

export function compose(camera,{w,h},panel){
  const side=panel&&panel.left>w/3,top=panel&&!side?topSpace:0;
  const width=side?panel.left:w,height=panel&&!side?Math.max(1,panel.top-top):h;
  if(panel)camera.setViewOffset(w,h,(w-width)/2,(h-height)/2-top,w,h);
  else if(camera.view?.enabled)camera.clearViewOffset();
  return {width,height,top};
}
export function overview({level,p},{w,h},ratio=1){
  const [base,pitch,y,z]=compositions[level.id],aspect=w/h;
  const narrow=aspect<.95,rear=level.id===4&&p.seat===1;
  const span={1:13.56,4:14.95,12:10.92,16:15.62,20:16.54}[level.id]??15.7;
  const initial=Math.max(base,Math.min(36,span/aspect));
  const fit=(level.size[0]/2+1)/(angle*aspect)+3.2;
  const limit=Math.max(1.42,fit/initial),zoom=clamp(ratio,.56,limit);
  const weight=1-MathUtils.smoothstep(zoom,1,limit);
  const follow=clamp(1-aspect*.49,.14,.82)*weight;
  const x=narrow?mobileCenter(level.id,p,zoom)*weight:p.x*follow;
  const depth=narrow?(rear?.35:z)+p.z*.21*weight:z+p.z*follow*.79;
  const focus=new Vector3(x,y,depth);
  const viewAngle=(framing[level.id]||0)*(narrow?.42:1);
  return {focus,pitch,radius:zoom*initial,limit,zoom,yaw:rear?Math.PI:viewAngle};
}
function mobileCenter(id,p,zoom){
  const start={1:-.09,12:.19,16:-.13}[id]??0;
  const edge=Math.max(0,Math.abs(p.x)-3.12)*Math.sign(p.x);
  const x=id===4?p.x*.09:id===20?p.x*.14:start+edge;
  return MathUtils.lerp(p.x,x,MathUtils.smoothstep(zoom,.57,1));
}
function closeup(t,ratio,{width,height,h}){
  const scale=Math.max(h/height,h/width);
  return {focus:new Vector3(...t.focus),pitch:t.pitch??.46,yaw:t.yaw||0,
    radius:scale*ratio*(t.range||6.2)};
}
function portrait(view,ctx,size){
  if(ctx.pair?.phase!=='active')return view;
  if(ctx.arrangement){
    const narrow=size.w<size.h,radius=Math.max(6.994,6.79*size.h/size.w)*clamp(view.zoom,.93,1.31);
    const offset=narrow?0:ctx.level.id===40?.032:.08;
    const focus=new Vector3(...ctx.arrangement.focus);focus.y-=offset;
    return {...view,focus,radius,pitch:ctx.level.id===40?.163:.315,yaw:0};
  }
  const [a,b]=ctx.players,{action,start}=ctx.pair;
  const weight=ctx.calm?1:MathUtils.smoothstep(ctx.time-start,0,.58);
  const lifted=['back','cradle'].includes(action),height=lifted?1.36:action==='lean'?.83:1.01;
  const focus=new Vector3((a.x+b.x)/2,height,(a.z+b.z)/2);
  const base=lifted?6.17:5.61,fit=Math.max(base,3.62*size.h/size.w);
  const range=fit*clamp(view.zoom,.78,1.54);
  return {...view,focus:view.focus.lerp(focus,weight),radius:MathUtils.lerp(view.radius,range,weight),
    pitch:MathUtils.lerp(view.pitch,.251,weight)};
}
export function locate(cam,view,angles={}){
  const pitch=clamp(view.pitch+(angles.pitch||0),.09,1.19),yaw=(view.yaw||0)+(angles.yaw||0);
  const flat=view.radius*Math.cos(pitch);
  cam.position.set(flat*Math.sin(yaw),view.radius*Math.sin(pitch),flat*Math.cos(yaw)).add(view.focus);
  cam.lookAt(view.focus);cam.updateMatrixWorld();
}
export function viewCamera(canvas,panel){
  const camera=new PerspectiveCamera(fov,1,near,far),focus=new Vector3();
  const size={w:1,h:1},angles={yaw:0,pitch:0};
  let zoom=1,detail=1,last='',limit=1.42,yaw=0,previous=0,angle=0,completed=false,reveal=false;
  let portraitEnd=-Infinity;
  function resize(){
    size.w=canvas.clientWidth;size.h=canvas.clientHeight;
    camera.aspect=size.w/size.h;camera.updateProjectionMatrix();
  }
  function align(){angles.yaw=0;angles.pitch=0;detail=1}
  function reset(){align();last='';zoom=1;portraitEnd=-Infinity}
  function track(ctx,dt){
    const {level,p}=ctx,ride=aboard(ctx),site=ride||siteAt(level,p.item);
    const key=[level.id,p.seat,p.item,!!ride,!!ctx.arrangement].join(':'),snap=key!==last;
    if(snap){align();reveal=false}
    if(!snap&&!completed&&ctx.s?.done&&site){align();reveal=true}
    completed=ctx.s?.done;
    const frame=compose(camera,size,site?panel.getBoundingClientRect():null);
    const finish=endings[level.id]||level.finish||{focus:[0,1.67,-1.5],range:12.55,pitch:.4};
    const t=reveal?{...finish,yaw:level.id===4?site.yaw:0}:site;
    const view=t?closeup(t,detail,{...frame,h:size.h}):portrait(overview(ctx,size,zoom),ctx,size);
    if(!site){zoom=view.zoom;limit=view.limit}
    if(ctx.pair?.phase==='active')portraitEnd=ctx.time+.8;
    const leaving=!ctx.pair&&!site&&ctx.time<portraitEnd&&!snap;
    const mix=(reveal||leaving)&&!ctx.calm?1-Math.exp(-dt*(leaving?7:4.2)):1;
    previous=MathUtils.lerp(previous,view.radius,mix);angle=MathUtils.lerp(angle,view.pitch,mix);
    focus.lerp(view.focus,snap||ctx.calm?1:1-Math.exp(-dt*(reveal?4.2:8)));last=key;
    locate(camera,{...view,focus,radius:previous,pitch:angle},angles);yaw=(view.yaw||0)+angles.yaw;
  }
  function drag(dx,dy){
    angles.yaw=clamp(angles.yaw-dx*.005,-edge,edge);
    angles.pitch=clamp(angles.pitch+dy*.004,-.29,.62);
  }
  function magnify(factor){
    if(panel.hidden)zoom=clamp(zoom*factor,.56,limit);
    else detail=clamp(detail*factor,.59,1.51);
  }
  return {camera,resize,track,reset,drag,zoom:magnify,get yaw(){return yaw}};
}
