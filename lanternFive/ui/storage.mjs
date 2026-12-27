import {el,icon} from '../../lanternBox/ui/ink.mjs';
import {byId,number,roles} from '../core/session.mjs';
import {readTrip} from '../core/checkpoint.mjs';
import {plates} from './images.mjs';
import {download,readPhotos} from './photos.mjs';
import {choice,gold,group,hide,kind,red,show} from './paper.mjs';

const maxBytes=2400000,slot=duo=>`cyxs.3.1.${duo?'duet':'solo'}`;
const label=duo=>duo?'双人':'单人';
function parse(text){
  if(!text||text.length>maxBytes)throw Error('记录大小无效');
  const {trip,photos}=JSON.parse(text);
  readTrip(trip,trip.online);
  return {trip,photos:readPhotos(photos)};
}
function describe({trip,photos}){
  const {current:id,seat,online,visited,mail}=trip,l=byId(id);
  return `<div class="tripCard"><img alt="${l.place}" src="${plates[id]}">
    <div><b>${label(online)} · ${number(id)} ${l.title}</b><div>${roles[seat]} · 足迹 ${visited.length} · 信 ${mail.length} · 合影 ${photos.length}</div></div></div>`;
}
function saved(online,available){
  let data;
  try{
    const text=localStorage.getItem(slot(online));if(!text)return '';
    data=parse(text);if(data.trip.online!==online)throw Error('存档类型错误');
  }catch{return `<p class="quiet">无法读取本机${label(online)}存档。</p>`}
  const enabled=available&&(!online||location.protocol!=='file:');
  const more=enabled?`<button class="choice" data-act="continueTrip" data-duo="${online}">${icon('play')}继续${label(online)}旅程</button>`:'';
  return `<section class="slot">${describe(data)}${more}</section>`;
}
function storage(session,message=''){
  const {world:w,mode}=session,canLoad=mode==='solo';
  const notice=message?`<p role="status" id="savedSlot">${message}</p>`:'';
  const verb=`保存${label(w.online)}旅程`;
  const buttons=group(gold('saveHere',verb,'save'),choice('exportTrip','导出文件','download'),
    canLoad?choice('importTrip','打开文件','folder-open'):'',choice('memories','同行回忆','message-circle-heart'));
  const note=`<p class="quiet">${label(w.online)}进度、留信和合影 · 本机存档</p>`;
  show('旅程存档',notice+note+buttons+saved(false,canLoad)+saved(true,canLoad),'storage');
}
function chooseFile(load){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.addEventListener('change',async()=>{
    const file=input.files?.[0];if(!file||kind()!=='storage')return;
    try{load(file.size<=maxBytes?await file.text():'')}catch{load('')}
  });
  input.click();
}
export function locker(session,io){
  let pending=null;
  function load(text){
    if(kind()!=='storage'||session.mode!=='solo')return;
    try{pending=parse(text)}catch{return storage(session,'无法识别这份存档，当前旅程未变。')}
    const online=pending.trip.online;
    if(online&&location.protocol==='file:')return storage(session,'双人旅程需要联机版。');
    const note=online?'新房间的同行者也能读到存档里的信。':'尚未保存的当前单人进度会被替换。';
    show(online?'重开双人房？':'回到这段旅程？',describe(pending)+`<p>${note}</p>`+
      group(choice('storage','返回','arrow-left'),gold('takeTrip',online?'创建房间':'继续旅程','play')),'restore');
  }
  async function store(file){
    const mode=session.mode;
    try{
      const trip=await io.snapshot();
      if(mode!==session.mode)return;
      const text=JSON.stringify({trip,photos:session.photos});
      if(file){
        const href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
        download(href,`成影相随-${label(trip.online)}-${number(trip.current)}.json`);
        setTimeout(()=>URL.revokeObjectURL(href),30000);return;
      }
      localStorage.setItem(slot(trip.online),text);
      if(['storage','overwrite'].includes(kind()))storage(session,'已保存在本机。');
    }catch{
      if(['storage','overwrite'].includes(kind()))storage(session,'未能保存，请检查连接、存储空间或导出文件。');
    }
  }
  function saveHere(){
    let occupied=false;try{occupied=!!localStorage.getItem(slot(session.world.online))}catch{}
    if(!occupied)return store(false);
    show(`替换本机${label(session.world.online)}记录？`,'<p>先前记录的进度、留信与合影会被替换。</p>'+
      group(choice('storage','返回','arrow-left'),red('overwrite','替换存档','save')),'overwrite');
  }
  function takeTrip(){
    if(!pending||kind()!=='restore')return;
    const {trip,photos}=pending;pending=null;hide();io.restore(trip,photos);
  }
  function continueTrip({duo}){
    try{load(localStorage.getItem(slot(duo==='true')))}catch{storage(session,'无法读取本机记录。')}
  }
  return {storage:()=>storage(session),saveHere,overwrite:()=>store(false),exportTrip:()=>store(true),
    importTrip:()=>chooseFile(load),takeTrip,continueTrip};
}
