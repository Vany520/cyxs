import {el,flash,icon} from '../../lanternBox/ui/ink.mjs';
import {byId,number,roles} from '../core/session.mjs';
import {choice,gold,group,hide,kind,show} from './paper.mjs';

const longest=1120,photoLimit=12,maxSize=156000;
const format='image/webp',prefix=`data:${format};base64,`;
export function download(href,name){
  const a=document.createElement('a');a.href=href;a.download=name;a.click();
}
function expose(canvas){
  const photo=document.createElement('canvas'),scale=Math.min(1,longest/Math.max(canvas.width,canvas.height));
  photo.width=Math.round(canvas.width*scale);photo.height=Math.round(canvas.height*scale);
  const ctx=photo.getContext('2d');ctx.drawImage(canvas,0,0,photo.width,photo.height);
  for(const quality of [.86,.73,.56,.36]){
    const url=photo.toDataURL(format,quality);
    if(url.startsWith(prefix)&&url.length<=maxSize)return url;
  }
  throw Error('无法生成照片');
}
export function readPhotos(raw=[]){
  if(!Array.isArray(raw)||raw.length>photoLimit)throw Error('相册无效');
  return raw.map(({id,seat,url})=>{
    if(!byId(id)||![0,1].includes(seat)||typeof url!=='string'||url.length>maxSize||
      !url.startsWith(prefix)||!/^UklGR[A-Za-z0-9+/]+=*$/.test(url.slice(prefix.length)))throw Error('相片无效');
    return {id,seat,url};
  });
}
function shots({photos}){
  const queue=photos.map(({id},i)=>`<button class="snapshot" data-act="picture" data-index="${i}">
    <img alt="${byId(id).place}"><span>${byId(id).place}</span></button>`).reverse();
  const body=queue.length?`<section class="contactSheet">${queue.join('')}</section>`:'<p class="quiet">还没有合影。</p>';
  show(`同行相册 · ${photos.length} / ${photoLimit}`,body+group(choice('memories','回忆','arrow-left'),gold('takePhoto','拍合照','camera')),'shots');
  for(const btn of el('content').querySelectorAll('.snapshot'))btn.firstElementChild.src=photos[+btn.dataset.index].url;
}
export function photographer(session,io){
  let selected,last=0;
  function picture(d){
    selected=session.photos[+d.index];const {id,seat,url}=selected;
    show(byId(id).place,`<img id="negative" alt="${byId(id).title}"><p class="quiet">${roles[seat]}按下了快门。</p>`+
      group(choice('shots','回到相册','arrow-left'),gold('develop','下载合影','image-down')),'negative');
    el('negative').src=url;
  }
  function frame(){
    const {world:w,photos}=session,shot=w.capture;
    if(el('game').dataset.photos!==String(photos.length))el('game').dataset.photos=photos.length;
    if(!shot||shot.serial===last||shot.epoch!==w.epoch)return;
    last=shot.serial;
    try{
      const url=expose(el('world'));
      photos.push({id:shot.id,seat:shot.seat,url});if(photos.length>photoLimit)photos.shift();
      if(kind()==='shots')shots(session);
      io.audio.play(w,{name:'photo'});flash(`${roles[shot.seat]}按下了快门 · 已收入相册`);
    }catch{flash('这次没能拍下，请再试一次。')}
  }
  function photo(){
    const {world:w}=session;hide();
    if(w.capture&&w.elapsed-w.capture.at<2)return flash('相片还在显影。');
    io.send({type:'photo'});
  }
  const develop=()=>download(selected.url,`成影相随-${number(selected.id)}-${byId(selected.id).place}.webp`);
  return {frame,reset:()=>{last=0;selected=null},actions:{picture,develop,photo,takePhoto:photo,shots:()=>shots(session)}};
}
