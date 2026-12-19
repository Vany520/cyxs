// Keep all input and projection coordinates in game pixels, including manual rotation.
export const viewport={width:innerWidth,height:innerHeight,turn:0,mode:'auto'};
const storage='chengying-screen-1', labels={auto:'自动',landscape:'横屏',portrait:'竖屏'};
export function localPoint(e){const x=e.clientX,y=e.clientY,v=viewport;return v.turn===1?[y,v.height-x]:v.turn===-1?[v.width-y,x]:[x,y]}
export function screenOptions(){return `<div class="screenChoice" role="group" aria-label="屏幕方向">${Object.entries(labels).map(([v,name])=>`<button data-screen="${v}" aria-pressed="${viewport.mode===v}">${name}</button>`).join('')}</div>`}
function rotatedStyles(raw,dir){
 const map=dir>0?{left:'top',top:'right',right:'bottom',bottom:'left'}:{left:'bottom',bottom:'right',right:'top',top:'left'};
 const css=raw.replace(/@media[^{}]+/g,m=>m.replace(/width|height|portrait|landscape/g,v=>({width:'height',height:'width',portrait:'landscape',landscape:'portrait'})[v]))
  .replace(/(\d)([dsl]?v)([wh])\b/g,(_,n,p,d)=>n+p+(d==='w'?'h':'w')).replace(/safe-area-inset-(top|right|bottom|left)/g,(_,side)=>'safe-area-inset-'+map[side]);
 return css+`html{overflow:hidden}body{position:fixed;width:100dvh;height:100dvw;inset:0 auto auto 0;transform-origin:0 0;transform:${dir>0?'translateX(100dvw) rotate(90deg)':'translateY(100dvh) rotate(-90deg)'}}body>dialog[open]{position:fixed;inset:50% auto auto 50%;margin:0;transform:translate(-50%,-50%) rotate(${dir*90}deg);max-width:96dvh;max-height:95dvw}body>dialog::backdrop{transform:none}#home,dialog,dialog *{touch-action:pan-x pan-y}`
}
export function setupDisplay(cancel,resize){
 const css=document.head.querySelector('style'),raw=css.textContent,previous={};let request=0,requestedFS=false,job=0;
 const btn=document.createElement('button');btn.id='displayMode';btn.className='round';btn.setAttribute('aria-label','横竖屏切换');btn.innerHTML='<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2" transform="rotate(38 12 12)"/><path d="M2 10V4h6m8 16h6v-6"/></svg>';
 document.querySelector('#audio').before(btn);
 const pop=document.createElement('dialog');pop.id='viewPicker';document.body.append(pop);
 btn.onclick=()=>{cancel();pop.innerHTML=`<h2>屏幕方向</h2>${screenOptions()}<p>只调整你的画面，搭档可以继续玩。</p><button data-close-view>返回游戏</button>`;pop.showModal()};
 function refresh(){
  const v=viewport,w=innerWidth,h=innerHeight;if(!w||!h)return;
  if(document.activeElement?.tagName==='INPUT'&&w===previous.w&&h<previous.h*.82)return;
  const turn=v.mode==='landscape'&&w<h?1:v.mode==='portrait'&&w>h?-1:0;
  const changed=turn!==v.turn||previous.w!==w||previous.h!==h;
  if(changed){cancel();if(turn!==v.turn)css.textContent=turn?rotatedStyles(raw,turn):raw;
   Object.assign(v,{width:turn?h:w,height:turn?w:h,turn});Object.assign(previous,{w,h});resize()}
  document.querySelectorAll('[data-screen]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.screen===v.mode)));
  btn.title='屏幕方向 · '+labels[v.mode];btn.setAttribute('data-active',v.mode);
 }
 function schedule(){cancelAnimationFrame(job);job=requestAnimationFrame(refresh)}
 async function select(mode){const id=++request;viewport.mode=mode;cancel();if(pop.open)pop.close();try{localStorage.setItem(storage,mode)}catch{}refresh();
  const axis=screen.orientation;
  try{if(mode==='auto'){try{axis?.unlock?.()}catch{}if(requestedFS&&document.fullscreenElement)await document.exitFullscreen();requestedFS=false}
   else if(axis?.lock&&matchMedia('(pointer:coarse)').matches){
    if(!document.fullscreenElement&&document.fullscreenEnabled&&document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();requestedFS=true}
    if(id===request)await axis.lock(mode)
   }
  }catch{}finally{schedule()}
 }
 document.addEventListener('click',e=>{const el=e.target.closest('[data-screen]');if(el)select(el.dataset.screen);if(e.target.closest('[data-close-view]'))pop.close()});
 for(const name of ['resize','orientationchange','pageshow','focusout'])window.addEventListener(name,schedule);
 window.visualViewport?.addEventListener('resize',schedule);document.addEventListener('fullscreenchange',schedule);
 try{const saved=localStorage.getItem(storage);if(Object.hasOwn(labels,saved))viewport.mode=saved}catch{}refresh();return pop
}
