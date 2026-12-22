import {$,src,panel,icon} from './common.js';

function retryPhoto(image){
  if(image.dataset.missing)return;
  image.dataset.missing='1';
  const card=image.closest('article'),b=document.createElement('button');
  b.type='button';b.className='retryPic';b.title='重试图片';b.setAttribute('aria-label',b.title);
  b.innerHTML=icon('rotate-ccw');
  b.onclick=()=>{b.remove();delete image.dataset.missing;image.src=image.src};
  if(card)card.append(b);else image.after(b);
}
function cover(){
  const scene=document.querySelector('.skyline'),retry=$('retryCover');
  const image=new Image();retry.hidden=true;
  image.onload=()=>scene.style.backgroundImage=`url("${image.src}")`;
  image.onerror=()=>retry.hidden=false;image.src=src('01');
}
export function pictures(){
  $('retryCover').onclick=cover;cover();
  panel.addEventListener('error',e=>{
    const image=e.target;
    if(image.matches('img.photo,.postcards img'))retryPhoto(image);
  },true);
}
export function sky(retry){
  const b=$('retrySky');b.hidden=!retry;
  b.onclick=retry?()=>{b.hidden=true;retry()}:null;
}
