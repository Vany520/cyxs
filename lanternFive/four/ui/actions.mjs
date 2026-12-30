import {commandDesk as previous} from '../../ui/actions.mjs';
import {el,flash} from '../../../lanternBox/ui/ink.mjs';
import {show,hide,kind,popup} from '../../ui/paper.mjs';
import {number} from '../core/session.mjs';
import {solved} from '../core/plates.mjs';
import {insight} from '../story/insights.mjs';
import {context,keepFocus,notebookTab} from './pieces.mjs';
import {notebook} from './pages.mjs';
import {folded} from './book.mjs';
import {listening,strike} from './beats.mjs';
import {correspondence,delivered,shareFinding} from './discussion.mjs';
import {loupe} from '../view/loupe.mjs';
import {pressStudio} from '../view/press-camera.mjs';
import {chooseHost} from './paper.mjs';
import {windPlayer} from '../edition.mjs';

const waitForExit=1050;
const inEyes=()=>el('game').classList.contains('firstPerson');
const endingTab=({s,file})=>s.done?'story':file.ending?'letter':'';
function reactions(session,ui,open){
  let previous='',phase='',until=0,lastNotice=0,received=false,matched=false;
  return ()=>{
    const ctx=context(session),{open:playing,file,w,seat}=ctx;
    const tag=`${session.mode}:${w.epoch}:${w.current}`;
    const stage=endingTab(ctx);
    if(previous!==tag){
      previous=tag;phase=stage;until=0;lastNotice=w.notice.index;received=file.shared[ctx.other];
      matched=solved(file);
      Object.assign(ui,{selection:[],hint:0,result:'',tab:'story',last:'',readEnding:''});
    }
    if(!playing)return;
    if(!received&&file.shared[ctx.other]){received=true;delivered(ctx)}
    if(!matched&&solved(file)){
      matched=true;
      if(!kind()&&el('chat').hidden&&!stage&&!w.request)flash(insight(ctx.id));
    }
    if(w.notice.index!==lastNotice){
      lastNotice=w.notice.index;
      if(kind()==='casebook'&&(w.notice.seat==null||w.notice.seat===seat))ui.result=w.notice.text;
    }
    if(phase!==stage){phase=stage;until=performance.now()+waitForExit;ui.result=''}
    // 第一人称留在开门现场，只有亲自取信才展开。已经读过的结尾不重复弹出。
    if(ui.readEnding===phase||phase==='letter'&&inEyes())until=0;
    if(!until||performance.now()<until||!phase||w.request||!el('chat').hidden)return;
    if(kind()&&kind()!=='casebook')return;
    until=0;open(phase);
  };
}
function sounds(io,w,name,action){
  const beat={'~soft':'轻','~hard':'重','~rest':'歇'}[action];
  if(beat)return strike(io,w,beat);
  const option={'~press':'palm','~spin':'flip','~post':'receive','~send2':'receive','~send3':'receive'}[action];
  io.audio.play(w,option?{name:'option',data:{option}}:{name});
}
function handleTrace({rig,ui},tools){
  const {glass}=rig,opened=()=>glass.index!=null;
  function pass(){
    if(!opened())return;
    if(el('passTrace').dataset.mode==='proof')glass.strike(`~send${glass.index}`);
    else tools.giveClue({item:glass.index});
  }
  return {
    liftTrace:()=>{ui.release();if(opened())glass.lower();else glass.lift()},
    lowerTrace:glass.lower,previousTrace:()=>glass.lift(-1),nextTrace:()=>glass.lift(1),
    joinTrace:()=>{const move=glass.join();if(move)glass.strike(move.record)},
    passTrace:pass,flipTrace:glass.flip
  };
}
function writing(session,io,ui){
  const lens=loupe(()=>io.audio.calm),press=pressStudio();
  const refresh=()=>{
    if(kind()!=='casebook')return;
    const ctx=context(session),{w,seat,c,id,s,file}=ctx;
    ui.inEyes=inEyes();
    if(ui.tab==='letter'&&!file.ending){
      ui.tab=notebookTab(ctx);
      if(s.done&&inEyes())return hide();
    }
    // 对面移动印片不改变这一侧的题面，避免打断声纹播放或让已读内容跳回顶部。
    const progress=ui.tab==='press'?[file.maker,file.used,file.found,file.shared,file.stamps,file.rows[seat]]:w.rev;
    const current=[w.epoch,id,seat,progress,ui.tab,ui.hint,ui.selection.join(':'),ui.result].join('/');
    if(ui.last===current)return;
    const top=ui.shown!==ui.tab;ui.last=current;ui.shown=ui.tab;
    const title=`${number(id)} · ${c.title}`;
    keepFocus(popup(),()=>show(title,notebook(ctx,ui),'casebook'));
    if(ui.tab===endingTab(ctx))ui.readEnding=ui.tab;
    if(top)popup().scrollTop=0;
    const result=el('deskResult');result.hidden=!ui.result;result.textContent=ui.result;
    popup().dataset.tab=ui.tab;
    lens.mount(popup(),c);
    press(popup(),ctx);
  };
  function open(tab){
    io.ui.release();el('arrival').hidden=true;
    if(kind()!=='casebook'){
      ui.selection=[];ui.hint=0;ui.shown='';ui.last='';
      show('调查手账','','casebook');
    }
    ui.tab=tab;ui.result='';refresh();
  }
  return {open,refresh,flipKit:lens.flip};
}
function actions(session,io,{base,ui,open}){
  function go(key){
    const {level,p,s}=context(session);
    if(s.aboard&&p.seat===0&&!s.done&&key!=='basket'){
      ui.result='吊篮还在高处，先回到石堤。';return;
    }
    const target=level.sites.find(t=>t.key===key);if(!target)return;
    if(target.seat!=null&&target.seat!==p.seat){
      if(session.world.online){io.send({type:'mark',key});ui.result='已招呼伙伴过去。';return}
      base.run('swap');
    }
    hide();io.send({type:'go',key});
  }
  function pick(i){
    const {file}=context(session);
    if(file.found[i]<0)return;
    if(ui.selection.includes(i))ui.selection=ui.selection.filter(n=>n!==i);
    else ui.selection=[...ui.selection,i].slice(file.maker>=0?-1:-2);
    ui.result='';
  }
  function sendItem(i){
    const text=shareFinding(context(session),io.send,i);
    if(kind()==='casebook')ui.result=text;else flash(text);
  }
  function record({record:action}){
    const {w,seat,level,s}=context(session);
    if(w.pair){ui.result='先结束正在进行的同行动作。';return}
    if(s.aboard&&seat===0&&!s.done){ui.result='先从吊篮回到石堤。';return}
    ui.result='';
    io.send({type:'act',key:level.anchors[seat],action});
    if(action==='~make01')ui.selection=[];
  }
  return {
    look:()=>{io.rig.recenter(session.seat);hide()},
    embark:()=>{el('arrival').hidden=true;hide()},folio:()=>open(notebookTab(context(session))),
    caseStory:()=>open('story'),caseHelp:()=>open('help'),moreHint:()=>{ui.hint=Math.min(3,ui.hint+1)},
    bag:()=>open('bag'),tab:d=>open(d.tab),toPress:()=>open('press'),oldBook:()=>base.run('journal'),
    readFold:d=>folded(session.world,d),
    viewKit:()=>{ui.selection=[];ui.result=''},
    pickFind:d=>pick(+d.find),inspectFind:d=>{ui.selection=[+d.item];open('bag')},giveClue:d=>sendItem(+d.item),
    walk:d=>go(d.walk),record,turnOver:()=>{base.run('swap');ui.result=''},
    changeHere:()=>{const key=context(session).p.item;base.run('swap');go(key)}
  };
}
function investigate(session,io,{base,run}){
  if(!el('arrival').hidden){el('arrival').hidden=true;return}
  if(!el('puzzle').hidden&&!el('game').classList.contains('clearLens'))return base.run('shut');
  const action=io.rig.inspect();
  if(action){io.ui.release();return run('canvas',action)}
  // undefined 是全景，null 是准心没有命中；自动行走途中仍可按键停下。
  if(action===undefined||session.world.players[session.seat].path.length)base.run('interact');
}
function keyTools(session,io,commands){
  return {
    interact:()=>investigate(session,io,commands),
    perspective:()=>{
      if(session.world.pair)return;
      el('arrival').hidden=true;
      flash(io.rig.toggle()?'第一人称':'第三人称');
    }
  };
}
export function commandDesk(session,io){
  const base=previous(session,io),ui={selection:[],tab:'story',hint:0,result:''};
  const beats=listening(session,io),wind=windPlayer();
  const {open,refresh,flipKit}=writing(session,io,ui),tick=reactions(session,ui,open),chat=correspondence(session,io.send);
  const keys=keyTools(session,io,{base,run}),tools={...actions(session,io,{base,ui,open}),...chat.commands,flipKit};
  Object.assign(tools,handleTrace(io,tools));
  io.rig.glass.strike=record=>run('record',{record});
  function run(name,data={}){
    if(!chooseHost(name))return;
    if(io.rig.glass.index!=null){
      if(name==='escape')return tools.lowerTrace();
      if(name==='interact')return io.rig.glass.pressing?io.rig.glass.strike('~press'):tools.flipTrace();
    }
    if(name==='viewAs')return io.rig.toggle(data.view==='eye');
    if(name==='mouseLook')return io.rig.mouseLook();
    if(name==='handheld'){
      if(!el('arrival').hidden)return;
      const command=io.rig.handheld();
      if(command)run('canvas',command);
      return;
    }
    if(name==='canvas'&&data.type==='lantern')return io.audio.play(session.world,{name:'lantern',data});
    if(name==='canvas'&&data.type==='fieldNote')return flash(data.text);
    if(name==='canvas'&&data.type==='held'){ui.selection=[];return open('bag')}
    if((name==='canvas'&&data.type==='letter'||name==='liftTrace')&&inEyes()&&context(session).file.ending)name='folio';
    if(Object.hasOwn(keys,name))return keys[name]();
    if(name==='showKeys'){
      const active=popup().classList.toggle('assisted');
      popup().querySelector('[data-act=showKeys]')?.setAttribute('aria-pressed',String(active));return;
    }
    if(name==='clearLens')return io.rig.fold();
    if(name==='escape'&&el('game').classList.contains('clearLens')&&el('chat').hidden)return base.run('shut');
    if(name==='listen'||name==='listenPalm')return beats.play(data);
    beats.stop();
    if(name==='journal'&&!data.act)name='folio';
    if(name==='escape'&&!el('arrival').hidden)name='embark';
    if(!Object.hasOwn(tools,name)){
      if(['canvas','swap','jump','talk','compose','bond'].includes(name))el('arrival').hidden=true;
      return base.run(name,data);
    }
    if(name!=='deskSay')sounds(io,session.world,name==='folio'?'journal':name,data.record);
    tools[name](data);
    refresh();chat.refresh();
  }
  function redraw(){
    base.redraw();tick();wind(session,io.audio,flash);refresh();chat.refresh();
  }
  return {...base,run,redraw,reset(){ui.last='';base.reset();chat.reset()}};
}
