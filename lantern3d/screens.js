import QRCode from 'qrcode';
import {chapters,levels,book,num} from './campaign.mjs';
import {story,prologue} from '../story.mjs';
import {score,names} from './game.mjs';
import {labels} from './locks.mjs';
export const $=id=>document.getElementById(id);
const icons=LUCIDE;
export const icon=name=>icons[name]||'';
const button=(id,label,extra='')=>`<button data-do="${id}" ${extra}>${label}</button>`;
const close=button('close',icon('x'),'aria-label="关闭" class="bare close"');
const panel=$('panel'),html=(title,body)=>`<header><h2>${title}</h2>${close}</header>${body}`;
export const src=n=>$('art'+n).src;
const art=n=>`<img alt="" class="photo" src="${src(n)}">`;
const rewrite=s=>s.replaceAll('她们','他们').replace('替她修好了','替他修好了');
const address=document.querySelector('meta[name="mobile-entry"]').content;
export const online=location.protocol!=='file:'&&address!=='offline';
export const store={get(k,def=null){try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const key='lantern-port-3d-v1',data=store.get(key,{}),old=store.get('loft-journey-2',{});
export const profile={selected:book(data.selected||old.selected).index,won:data.won||{},mute:data.mute===true};
export function save(){store.set(key,profile)}
export const clock=t=>`${Math.floor(t/7200)}:${num(Math.floor(t/120)%60)}`;
export function select(n){
  const l=book(n);profile.selected=l.index;save();
  $('selection').innerHTML=`<b>${num(l.index)} / 50</b>${l.name}`;
}
export function finish(s){
  const [stars,total]=score(s),current=profile.won[s.level]||{};
  profile.won[s.level]={time:Math.min(current.time||Infinity,s.t),stars:Math.max(current.stars||0,stars),total,quests:Math.max(current.quests||0,s.trial.solved)};
  select(Math.min(50,s.level+1));
}
export function render(title,body,kind=''){
  panel.className=kind;panel.innerHTML=title?html(title,body):body;
  if(!panel.open)panel.showModal();panel.scrollTop=0;
}
function postcard(l){
  const won=profile.won[l.index];
  return `<button data-level="${l.index}" aria-pressed="${profile.selected===l.index}">
  <img alt="" src="${src('levels/'+l.index)}"><b><em>${num(l.index)}</em>${l.name}</b>
  <small>${won?clock(won.time)+' · '+won.stars+'/'+won.total+' 星屑':l.place}</small>${won?'<i>'+icon('check')+'</i>':''}</button>`;
}
export function atlas(ch=book(profile.selected).ch){
  const tabs=chapters.map((v,j)=>`<button data-ch="${j}" aria-selected="${j===ch}">${num(j+1)} ${v}</button>`).join('');
  const cards=levels.filter(l=>l.ch===ch).map(postcard).join('');
  const l=book(profile.selected);
  render(`灯港航线　<small>${Object.keys(profile.won).length} / 50</small>`,`<div class="tabs">${tabs}</div><div class="postcards">${cards}</div>
  <p class="mapnote"><span>${num(l.index)}　${l.place}</span>　${l.story}</p>`,'map');
  const tab=panel.querySelector('[aria-selected=true]');tab.parentElement.scrollLeft=tab.offsetLeft-48;
}
const pages=[['01','灯港的钟声',prologue[0][1]],['02','怡怡 · 黄昏修灯师','她把螺丝藏在背带裤的小兜里。遇到一盏坏灯，就把手心贴上灯罩，听它还记不记得自己发光的声音。'],
  ['03','月月 · 星夜送信人','大雾会吞掉门牌。他能靠每扇门打开时不同的吱呀声，把信送到该去的那户人家。'],
  ...prologue.slice(1,3).map(([t,s])=>['01',t,s]),
  ...Object.entries(story).map(([n,v])=>[v.art!=null?num(4+v.art):'levels/'+n,num(n)+' · '+v.title,v.text,v.dialogue])];
export function album(j=0){
  const [image,title,text,lines]=pages[j];
  const links=`<div class="row">${button('book'+(j-1),icon('chevron-left'),`title="上一页" ${j?'':'disabled'}`)}<span>${j+1} / ${pages.length}</span>${button('book'+(j+1),icon('chevron-right'),`title="下一页" ${j+1<pages.length?'':'disabled'}`)}</div>`;
  render('灯港手记',`<div class="stack">${art(image)}<h3>${title}</h3><p>${rewrite(text)}</p>${quote(lines)}${links}</div>`,'memory');
}
function quote(lines){return lines?`<div class="quote">${lines.map((t,j)=>`<p>${names[j]}　${rewrite(t)}</p>`).join('')}</div>`:''}
export function join(code=''){
  const l=book(profile.selected);
  render('双人同行',`<div class="stack">${art('levels/'+l.index)}<strong>${num(l.index)} · ${l.name}</strong>
    <p>${l.story}</p>${button('create',icon('users-round')+' 创建房间','class="primary"')}
    <form id="join" class="row"><input inputmode="numeric" pattern="[0-9]{6}" id="code" maxlength="6" autocomplete="off" aria-label="房间号" placeholder="六位房间号" required value="${/^\d{6}$/.test(code)?code:''}"><button type="submit">加入</button></form>
    <div id="error" role="status"></div></div>`);
}
export async function waiting(v){
  const link=new URL(address||location.origin);link.searchParams.set('room',v.room);
  const qr=address||!['localhost','127.0.0.1'].includes(location.hostname);
  render('',`<div class="stack centered"><h2>等一位搭档</h2><p>${book(v.s.level).name} · 房间号</p><div class="code"><span id="roomNumber">${v.room}</span>${button('copy',icon('copy'),'title="复制邀请链接"')}</div>${qr?'<img class="qr" id="qr" alt="房间二维码">':''}<small id="copyState">${qr?'怡怡在站台等月月':'本机房间'}</small>${button('leave','返回大厅')}</div>`);
  if(qr){const data=await QRCode.toDataURL(link.href,{width:256,margin:2});if($('qr'))$('qr').src=data}
}
export async function copyInvite(room){
  const url=new URL(address||location.origin);url.searchParams.set('room',room);
  try{await navigator.clipboard.writeText(url.href);$('copyState').textContent='邀请链接已复制'}catch{if($('copyState'))$('copyState').textContent=url.href}
}
export function paused(v,i){
  const {s}=v,l=book(s.level),own=v.pause[i],solo=s.trial.solo;
  const line=actNames(l);
  render('',`<div class="stack"><h2>${own?'歇一会儿':'搭档暂停了旅程'}</h2>
    <strong>${num(s.level)} · ${l.name}</strong><p>${l.story}</p><small>${line}</small>
    <div class="subtle">${clock(s.t)}　支线 ${s.trial.solved} / ${s.trial.total}　${solo?'单人':v.room}</div>
    ${own?button('continue',icon('play')+' 继续旅程','class="primary"'):''}
    ${own&&!s.boat?button('rescue',icon('rotate-ccw')+' 回到落脚点'):''}
    <div class="row">${solo?button('restart','重新开始'):''}${button('leave',icon('door-open')+' 返回大厅')}</div></div>`);
}
function actNames(l){return l.zones.map(z=>labels[z.key]).join('　·　')}
export function complete(v,i){
  const {s}=v,l=book(s.level),scene=story[s.level],[stars,total]=score(s),img=scene?.art;
  const vote=v.votes[i],their=v.votes[1-i];
  const detail=scene?`<p>${rewrite(scene.text)}</p>${quote(scene.dialogue)}`:'';
  render('',`<div class="stack">${img!=null?art(num(4+img)):''}<h2>${scene?.title||l.name+' · 灯已亮起'}</h2>
    <div class="subtle">${clock(s.t)}　星屑 ${stars} / ${total}　支线 ${s.trial.solved} / ${s.trial.total}</div>${detail}
    ${vote||their?`<p>${their?'搭档选择了'+(their==='again'?'再玩一次':'下一关'):'等搭档一起确认'}</p>`:''}
    ${s.level<50?button('next','下一关 · '+book(s.level+1).name+icon('arrow-right'),'class="primary"'):''}
    <div class="row">${button('again',icon('rotate-ccw')+' 再玩一次')}${button('leave','返回大厅')}</div></div>`,'final');
}
