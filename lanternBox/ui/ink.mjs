export const el=id=>document.getElementById(id);
export const icon=name=>LUCIDE[name]||LUCIDE.star;
export function button(action,label,symbol){
  const {name,cls}=typeof symbol==='string'?{name:symbol,cls:'choice'}:symbol;
  return `<button class="${cls}" data-act="${action}">${icon(name)}${label}</button>`;
}
export function setup(){
  document.querySelectorAll('[data-icon]').forEach(node=>{node.innerHTML=icon(node.dataset.icon)});
  document.querySelectorAll('button[title]').forEach(b=>b.setAttribute('aria-label',b.title));
}
let timer;
export function flash(text){
  clearTimeout(timer);
  const banner=el('feedback');banner.hidden=!text;banner.textContent=text;
  timer=setTimeout(()=>banner.hidden=true,3100);
}
