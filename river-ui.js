import {length,navigation,gates,strokeGap} from './river.mjs';
const by=id=>document.getElementById(id);
export function riverUI({allowed,solo,stroke,tone,role,state,mark}){
 const hud=document.createElement('div');hud.id='oars';hud.hidden=true;
 const oar=`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 23L12 14Q13 13 15 14L25 4L24 3Q24 1 26 1L31 6Q31 8 29 8L28 7L18 17Q19 19 18 20L9 29Q7 31 5 29L3 27Q1 25 3 23Z"/></svg>`;
 hud.innerHTML=`${['左桨','右桨'].map((label,i)=>`<button class="blade" type="button" data-oar="${i}" aria-label="${label}">${oar}<b>${label}</b><small></small></button>`).join('')}<div id="boatCall" hidden><button data-fork="-1">左边</button><span>标记</span><button data-fork="1">右边</button></div>`;
 document.querySelector('main').append(hud);
 const buttons=[...hud.querySelectorAll('.blade')],fired=[-1e3,-1e3];
 const choice=by('boatCall');choice.onclick=e=>{if(e.target.dataset.fork&&allowed())mark(+e.target.dataset.fork)};
 function row(id){
  if(!state().boat||!allowed()||(!solo()&&id!==role()))return;
  const t=performance.now();if(t-fired[id]<(strokeGap-2)*1000/120)return;fired[id]=t;
  buttons[id].classList.add('hit');tone(id?440:330,.13);stroke(id)
 }
 buttons.forEach((el,i)=>{el.onpointerdown=e=>{e.preventDefault();row(i)};el.onclick=e=>{if(e.detail===0)row(i)}});
 window.addEventListener('keydown',e=>{
  if(!state().boat||!allowed())return;
  if(['KeyA','ArrowLeft','KeyD','ArrowRight','Space','Enter'].includes(e.code)){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)row(solo()?Number(['KeyD','ArrowRight','Enter'].includes(e.code)):role())
  }
 },true);
 function enable(active){document.body.classList.toggle('sailing',active);hud.hidden=!active;if(!active)return;
  buttons.forEach((el,i)=>{el.disabled=!solo()&&role()!==i;el.querySelector('small').textContent=(i?'月月':'怡怡')+(solo()?i?' · D':' · A':el.disabled?' · 搭档':' · 我')})
 }
 const set=(id,value)=>{const el=by(id);if(el.textContent!==value)el.textContent=value};
 function update(s){const b=s.boat,dist=Math.min(100,Math.floor(100*b.d/length));
  set('seatPill',solo()?'双桨':role()?'月月':'怡怡');set('chapter',`13　${b.d>65?'汇流码头':b.fork?(b.fork<0?'荷花湾':'星鱼溪'):'水上邮差'} · ${dist}%`);set('tip',navigation(s,solo()?2:role()));set('score',s.found.toString(2).replaceAll('0','').length+' / '+gates.length);
  choice.hidden=b.d<17||b.d>=37;
  if(!choice.hidden){const other=b.marks[1-role()];choice.querySelector('span').textContent=other?'搭档选'+(other<0?'左':'右'):'标记';choice.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.fork===b.marks[role()])))}
  buttons.forEach((el,i)=>{el.classList.toggle('hit',performance.now()-fired[i]<110||s.t-b.last[i]<13);el.classList.toggle('inSync',b.foam>.35)})
 }
 return {enable,update}
}
