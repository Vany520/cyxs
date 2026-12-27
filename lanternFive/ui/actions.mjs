import {el,flash} from '../../lanternBox/ui/ink.mjs';
import {byId,game,roles} from '../core/session.mjs';
import {siteAt} from '../core/motion.mjs';
import * as paper from './paper.mjs';
import {album,journal,postmark} from './book.mjs';
import {toy} from './toys.mjs';
import {postcard} from './reply.mjs';
import {conversationDesk} from './talk.mjs';
import {companions} from './companions.mjs';
import {keepsakes} from './memories.mjs';
import {phone} from './voice.mjs';
import {playDesk} from './play.mjs';

function join(enter){
  const input=el('joinCode');
  if(/^\d{6}$/.test(input.value.trim()))return enter(input.value.trim());
  input.value='';input.placeholder='房号要六位数字';input.focus();
}
async function copy(code){
  const button=el('content').querySelector('[data-act="copy"]'),number=el('roomCode');
  try{await navigator.clipboard.writeText(code);button.textContent='已复制'}
  catch{
    if(!number?.isConnected)return;
    window.getSelection()?.selectAllChildren(number);button.textContent='已选中房号';
  }
}
function actions(session,{ui,rig,send,audio}){
  const player=()=>session.world.players[session.seat];
  function swap(){
    if(session.world.online)return send({type:'wave'});
    ui.release();flash('');send({type:'stop'});session.seat=1-session.seat;send({type:'stop'});
  }
  function interact(){
    const p=player();
    if(p.item)return send({type:'close'});
    if(p.path.length)return send({type:'stop'});
    const t=game.closest(session.world,p);
    if(t){ui.release();send({type:'go',key:t.key})}
    else send({type:'wave'});
  }
  function canvas(cmd){
    if(cmd.type!=='partner')return send(cmd);
    if(session.world.online){
      const t=siteAt(byId(session.world.current),cmd.key);
      return flash(`${t.name}在${roles[t.seat]}那一边。`);
    }
    swap();send({type:'go',key:cmd.key});
  }
  const menu=()=>paper.pause(session,audio);
  function sound(){
    audio.toggle();menu();
    paper.popup().querySelector('[data-act="sound"]').focus({preventScroll:true});
  }
  return {swap,interact,canvas,menu,sound,look:()=>{rig.reset();paper.hide()},
    escape:()=>player().item?send({type:'close'}):menu(),shut:()=>send({type:'close'}),
    peek:()=>{if(player().item)send({type:'peek',key:player().item})},
    option:d=>send({type:'act',key:d.key,action:d.option,epoch:+d.epoch,rev:+d.rev})};
}
function movement(send){
  const play=type=>()=>{paper.hide();send({type})};
  return {rest:play('rest'),wave:play('wave'),home:play('home'),jump:play('jump')};
}
function rooms(session,{send,enter,leave}){
  const respond=yes=>send({type:'respond',yes,serial:Number(paper.popup().dataset.serial)});
  function dismiss(){
    if(paper.kind()==='leave')return paper.team(session);
    if(paper.kind()==='consent')return respond(false);
    if(!['playing','solo'].includes(session.mode))return;
    paper.hide();
  }
  return {team:()=>paper.team(session),joinRoom:()=>join(enter),createRoom:()=>enter(''),
    copy:()=>copy(session.code),confirmLeave:leave,leave:paper.confirmLeave,
    accept:()=>respond(true),decline:()=>respond(false),dismiss,resume:paper.hide};
}
export function commandDesk(session,io){
  const {send,ui}=io,world=()=>session.world;
  const chat=conversationDesk(session,io),pair=companions(session,io);
  const memory=keepsakes(session,io),voice=phone(session,io),play=playDesk(session,io);
  paper.popup().addEventListener('input',({target})=>{
    const key=target.dataset.mix;
    if(!key)return;
    io.audio.set(key,key==='calm'?target.checked:target.value);
    if(target.type==='range')target.nextElementSibling.value=`${target.value}%`;
  });
  let page=1,gift=0,last='';
  function read(id){
    page=id;const g=world().gifts[4];
    if(g?.page===id)send({type:'toy',id:4,action:'ring'});
    journal(world(),id);
  }
  function select(id){paper.hide();if(id!==world().current)send({type:'visit',id})}
  function use(id,action){send({type:'toy',id,action})}
  const list={...movement(send),...actions(session,io),...rooms(session,io),...chat.actions,...pair.actions,
    ...memory.actions,...voice.actions,...play.actions,
    roads:()=>postmark(world()),
    postcard:()=>{if(paper.kind()!=='journal')page=world().current;postcard(world(),page)},
    backPage:()=>read(page),
    reset:()=>paper.confirmReplay(world()),replay:()=>{paper.hide();send({type:'replay'})},
    visit:d=>select(+d.id),depart:d=>select(+d.id),album:()=>album(world()),chapter:d=>album(world(),+d.id),
    journal:()=>read(paper.kind()==='toy'?page:world().current),
    page:d=>read(+d.id),pin:d=>use(4,world().gifts[4].page===+d.id?'ring':`pin:${d.id}`),
    gift:d=>{if(paper.kind()!=='journal')page=world().current;gift=+d.id;toy(session,gift)},toy:d=>use(gift,d.option)};
  function run(name,data){
    if(name==='escape'&&!el('chat').hidden)return chat.actions.foldTalk();
    if(name==='escape'&&world().pair)return list.release(world().pair);
    if(name==='escape'&&world().offer)return list.noPair(world().offer);
    if(name==='yesPair')chat.actions.foldTalk();
    if(name==='canvas'&&data.type==='wave')name='bond';
    if(name==='canvas'&&['postcard','gift','roads'].includes(data.type))name=data.type;
    if(!Object.hasOwn(list,name))return;
    if(!['photo','takePhoto','choose'].includes(name))io.audio.play(world(),{name,data,gift});
    list[name](data);
    if(paper.popup().open){ui.release();chat.actions.foldTalk()}
  }
  function redraw(){
    chat.refresh();pair.refresh();memory.refresh();voice.refresh();play.refresh();
    const w=world(),view=paper.kind();
    if(!['journal','toy','postcard'].includes(view)){last='';return}
    const key=[view,gift,page,session.seat,w.notes.length,w.rev,JSON.stringify(w.gifts)].join(':');
    if(key===last)return;
    if(view==='postcard')postcard(w,page);
    else if(view==='journal')journal(w,page);
    else toy(session,gift);
    last=key;
  }
  function place(live){chat.place(live);memory.frame()}
  function reset(){chat.reset();memory.reset();voice.reset()}
  return {run,redraw,place,reset};
}
