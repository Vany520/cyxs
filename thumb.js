import {localPoint,screenOptions} from './display.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const $=name=>document.getElementById(name);
const defaults={side:'right',size:'normal',stick:'float',feel:'balanced',axis:true,slide:true,landing:true};
const options=[
 ['side','跳跃键位置',[['right','右手'],['left','左手']]],
 ['size','按键大小',[['normal','标准'],['large','加大']]],
 ['stick','移动方式',[['float','跟手摇杆'],['fixed','固定摇杆']]],
 ['feel','移动灵敏度',[['fine','精细'],['balanced','均衡'],['fast','灵敏']]],
 ['axis','直线辅助',[['on','开启'],['off','关闭']]],
 ['slide','滑动接冲刺',[['on','开启'],['off','关闭']]],
 ['landing','空中落点提示',[['on','开启'],['off','关闭']]]
];
const storage='star-loft-touch-2';
const prefs={...defaults};
try{const saved=JSON.parse(localStorage.getItem(storage));for(const [k,,pairs] of options){const v=saved?.[k];if(typeof v===typeof defaults[k]&&(typeof v==='boolean'||pairs.some(([key])=>v===key)))prefs[k]=v}}catch{}
function apply(){const b=document.body;b.dataset.hand=prefs.side;b.dataset.size=prefs.size;b.dataset.stick=prefs.stick;try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{}}
const icons={jump:'<path d="M4 15Q7 11 12 5Q17 11 20 15M12 6v12M7 21h10"/>',dash:'<path d="M4 6l7 6-7 6M12 6l8 6-8 6M2 12h3"/>',settings:'<path d="M4 7h5m5 0h6M4 17h10m5 0h1"/><circle cx="11.5" cy="7" r="2.5"/><circle cx="16.5" cy="17" r="2.5"/>',paw:'<ellipse cx="12" cy="15.5" rx="6.3" ry="5" fill="currentColor" stroke="none"/><g fill="currentColor" stroke="none"><circle cx="4.5" cy="10.5" r="2.4"/><circle cx="9" cy="5.8" r="2.5"/><circle cx="15.5" cy="5.8" r="2.5"/><circle cx="20" cy="10.5" r="2.4"/></g>'};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>`;
export function vector(px,pz,radius,config=prefs){
 let x=px,z=pz;const dist=Math.hypot(x,z),range=radius*({fine:1.13,balanced:1,fast:.85}[config.feel]);
 const dead=Math.max(5,range*.12);if(dist<=dead)return [0,0];
 if(config.axis){const side=Math.min(Math.abs(x),Math.abs(z))/dist;const fade=clamp((side-.13)/.145,0,1);if(Math.abs(x)>Math.abs(z))z*=fade;else x*=fade}
 const amount=Math.pow(clamp((dist-dead)/(range-dead),0,1),{fine:1.48,balanced:1.15,fast:.94}[config.feel]);const n=Math.hypot(x,z)||1;
 return [x/n*amount,z/n*amount]
}
export function thumbControls({allowed,input,sound,resetKeys}){
 const pad=$('pad'),knob=$('knob'),jump=$('jump'),dash=$('dash'),area=document.createElement('div');area.id='steer';pad.before(area);
 pad.insertAdjacentHTML('beforeend','<span class="dpad" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span id="dialNeedle"></span>');
 jump.innerHTML=icon('jump')+'<span>跳跃</span>';dash.innerHTML=icon('dash')+'<span>冲刺</span><i class="timer"></i>';
 const dlg=document.createElement('dialog');dlg.id='tuning';document.body.append(dlg);
 const axes={x:0,z:0,held:false};let joy=null,jumpId=null,dashId=null,combo=false,anchorX=0,anchorY=0,range=0,lastDx=0,lastDz=0,lastAngle='',clearFlash;
 const set=(x,z)=>{axes.x=x;axes.z=z};
 function updateStick(x,y){const d=Math.hypot(x,y);let [nx,nz]=vector(x,y,range);set(nx,nz);const f=Math.min(range,d)/(d||1);knob.style.transform=`translate3d(${x*f}px,${y*f}px,0)`;pad.classList.toggle('pushing',!!nx||!!nz);pad.style.setProperty('--dir',`${Math.atan2(y,x)}rad`);if((!nx&&!nz)||!lastDx&&!lastDz)input();lastDx=nx;lastDz=nz}
 function rest(){joy=null;lastDx=lastDz=0;set(0,0);pad.classList.remove('pushing','using');pad.style.removeProperty('transform');knob.style.transform='';pad.style.removeProperty('--dir')}
 function stickStart(e){if(!allowed()||joy!==null||e.button!==0||e.target===area&&prefs.stick==='fixed')return;
  e.preventDefault();sound();joy=e.pointerId;const [px,py]=localPoint(e),cx=pad.offsetLeft+pad.offsetWidth/2,cy=pad.offsetTop+pad.offsetHeight/2;range=pad.offsetWidth*.36;
  anchorX=cx;anchorY=cy;
  // Direct taps on the dial keep the directional shortcut. Other touches begin in neutral.
  if(prefs.stick==='float'&&(e.target===area||Math.hypot(px-cx,py-cy)<Math.max(6,range*.12))){
   anchorX=px;anchorY=py;pad.style.transform=`translate3d(${anchorX-cx}px,${anchorY-cy}px,0)`
  }
  e.currentTarget.setPointerCapture(joy);pad.classList.add('using');updateStick(px-anchorX,py-anchorY)
 }
 function stickMove(e){if(e.pointerId!==joy)return;const [px,py]=localPoint(e);let x=px-anchorX,y=py-anchorY;
  if(prefs.stick==='float'){
   const len=Math.hypot(x,y),limit=range*1.28;if(len>limit){const dd=(len-limit)/len,xx=x*dd,yy=y*dd;anchorX+=xx;anchorY+=yy;pad.style.transform=`translate3d(${anchorX-pad.offsetLeft-pad.offsetWidth/2}px,${anchorY-pad.offsetTop-pad.offsetHeight/2}px,0)`;x-=xx;y-=yy}
  }
  updateStick(x,y)
 }
 for(const el of [area,pad]){el.addEventListener('pointerdown',stickStart);el.addEventListener('pointermove',stickMove)}
 function flash(){dash.classList.add('fired');clearTimeout(clearFlash);clearFlash=setTimeout(()=>dash.classList.remove('fired'),155)}
 function actionStart(e){if(!allowed()||e.button!==0)return;const el=e.currentTarget,isJump=el===jump;if(isJump?jumpId!==null:dashId!==null)return;
  e.preventDefault();sound();el.setPointerCapture(e.pointerId);el.classList.add('pressed');
  if(isJump){jumpId=e.pointerId;axes.held=true;combo=false;input('jump')}else{dashId=e.pointerId;flash();input('dash')}
 }
 for(const el of [jump,dash])el.addEventListener('pointerdown',actionStart);
 jump.addEventListener('pointermove',e=>{if(!allowed()||jumpId!==e.pointerId||dashId!==null||combo||!prefs.slide)return;
  const r=dash.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-r.width*.5,e.clientY-r.top-r.height*.5)<r.width*.63){combo=true;flash();input('dash')}
 });
 function up(e){if(e.pointerId===joy)rest();else if(e.pointerId===jumpId){jumpId=null;axes.held=false;combo=false;jump.classList.remove('pressed')}else if(e.pointerId===dashId){dashId=null;dash.classList.remove('pressed')}else return;input()}
 for(const ev of ['pointercancel','pointerup','lostpointercapture'])window.addEventListener(ev,up);
 for(const el of [jump,dash,pad,area])el.addEventListener('contextmenu',e=>e.preventDefault());
 function clear(){for(const [el,id] of [[area,joy],[pad,joy],[jump,jumpId],[dash,dashId]])if(id!==null&&el.hasPointerCapture(id))el.releasePointerCapture(id);rest();jumpId=dashId=null;axes.held=false;combo=false;jump.classList.remove('pressed');dash.classList.remove('pressed','fired')}
 function show(){if(allowed()){resetKeys()}const last=dlg.scrollTop;dlg.innerHTML=`<div class="tuneHead"><h2>${icon('settings')} 操作设置</h2><button id="finishTuning" aria-label="保存并关闭">完成</button></div><p>设置只保存在这台设备上，切换后立即生效。</p>${screenOptions()}<div class="preferences">${options.map(([key,title,choices])=>`<div class="pref"><span>${title}</span><div role="group" aria-label="${title}">${choices.map(([v,txt])=>`<button type="button" data-pref="${key}" data-value="${v}" aria-pressed="${typeof prefs[key]==='boolean'?prefs[key]===(v==='on'):prefs[key]===v}">${txt}</button>`).join('')}</div></div>`).join('')}</div><p class="instructions">${prefs.stick==='float'?'摇杆一侧下半屏可直接拖动，轻推慢走。':'从摇杆中心向外拖，轻推慢走。'}${prefs.slide?'从跳跃滑向冲刺，可以连着完成两个动作。':''}</p><button id="resetTuning">恢复默认</button>`;
  if(!dlg.open)dlg.showModal();dlg.scrollTop=last
 }
 dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='finishTuning'){dlg.close();return}if(b.id==='resetTuning')Object.assign(prefs,defaults);else if(b.dataset.pref){const k=b.dataset.pref;prefs[k]=typeof defaults[k]==='boolean'?b.dataset.value==='on':b.dataset.value}else return;clear();apply();show()});
 function update(p){const angle=Math.round(360*(1-p.cool/76));if(lastAngle!==angle){lastAngle=angle;dash.style.setProperty('--progress',angle+'deg')}
  dash.classList.toggle('spent',p.cool>0||!p.airDash&&!p.on);dash.classList.toggle('inAir',!p.on&&!p.cool&&p.airDash)
 }
 apply();window.addEventListener('resize',()=>{if(joy!==null||jumpId!==null||dashId!==null)resetKeys()});
 return {axes,clear,show,update,prefs,opened:()=>dlg.open};
}