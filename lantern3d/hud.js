import {book,num,last} from './campaign.mjs';
import {score,names} from './game.mjs';
import {$,icon} from './screens.js';
import {viewport} from '../display.js';
const write=(id,s)=>{const el=$(id);if(el.textContent!==s)el.textContent=s};
let notice,lastChat=0;
export function toast(msg){
  write('toast',msg);$('toast').hidden=false;clearTimeout(notice);
  notice=setTimeout(()=>{$('toast').hidden=true},2350);
}
export function clearChat(){
  lastChat=0;$('messages').replaceChildren();$('words').value='';$('conversation').hidden=true;$('chat').classList.remove('unread');$('toast').hidden=true;
}
export function messages(rows,i){
  for(const r of rows||[]){
    if(r.id<=lastChat)continue;lastChat=r.id;
    const p=document.createElement('p'),b=document.createElement('b');b.textContent=names[r.from]+'　';
    if(i!==r.from)b.className='other';p.append(b,r.text);
    const box=$('messages');box.append(p);if(box.childElementCount>60)box.firstElementChild.remove();box.scrollTop=box.scrollHeight;
    if(r.from!==i&&$('conversation').hidden){$('chat').classList.add('unread');toast(`${names[r.from]}　${r.text.slice(0,30)}`)}
  }
}
function arrow(target,view){
  const el=$('targetArrow');
  if(!target){el.hidden=true;return}
  let [x,y,z]=view.project(target);
  if(z<=1&&x>.08&&x<.92&&y>.17&&y<.87){el.hidden=true;return}
  const {width:w,height:h}=viewport;
  x=(x-.5)*(z>1?-1:1);y=(y-.5)*(z>1?-1:1);
  const norm=Math.max(Math.abs(x)/.42,Math.abs(y)/.28,.001);
  el.hidden=false;el.style.left=(.5+x/norm)*w-16+'px';el.style.top=(.5+y/norm)*h-16+'px';
  el.style.transform=`rotate(${Math.atan2(x*w,-y*h)}rad)`;
}
export function identify(v,i){
  const {s,room}=v,solo=s.trial.solo,l=book(s.level),boat=!!s.boat;
  write('level',num(l.index)+'　'+l.name);write('role',boat&&solo?'双桨':names[i]);
  write('room',solo?'单人':room);$('personal').innerHTML=icon(i?'moon':'sun');
  $('hud').dataset.seat=i;$('chat').hidden=solo;$('swap').hidden=!solo||boat;
  $('moves').hidden=$('stick').hidden=boat;$('oars').hidden=!boat;
  $('leftOar').hidden=!solo&&i===1;$('rightOar').hidden=!solo&&i===0;
  $('fork').hidden=true;
}
export function hud(v,i,{job,view}){
  const s=v.s,{trial:h,boat:b}=s,p=s.cats[i];
  write('stars',score(s).join('/'));write('job',job.title);write('hint',job.text);write('action',job.button);
  const frac=b?b.d/118:Math.min(...s.cats.map(c=>c.pad))/last(s);
  $('progress').style.width=100*frac+'%';$('jump').classList.toggle('air',!!p.extra);
  $('dash').classList.toggle('cool',!!p.cool||(!p.on&&!p.airDash));
  $('quest').hidden=h.solved>=h.total;$('offer').hidden=h.offer===null;
  if(h.offer!==null){
    write('invite',h.offer===i?'等搭档回应':`${names[1-i]}想一起解谜`);
    $('offer').querySelector('[data-do=quest]').hidden=h.offer===i;
  }
  if(b){
    $('fork').hidden=b.d<17||b.d>=37;
    write('marks',b.marks.map(m=>m?m<0?'左':'右':'·').join(' / '));
  }
  arrow(job.target,view);
}
const feedback={open:'机关已开启',checkpoint:'灯火已接续',fall:'已回到落脚点',solved:'解开了这封密信',flower:'花开了',prize:'收到了分流礼物',miss:'再试一次',exchange:'交换成功',pull:'拉紧绳索',code:'邮编已送达'};
export function event(e,i,actor){
  if(e==='knock'&&i!==actor)toast('听见了，两下。');
  else if(e==='call'&&i!==actor)toast(names[i]+'在呼唤你');
  else if(feedback[e])toast(feedback[e]);
}
