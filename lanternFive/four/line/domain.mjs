import {openFile,deskActions,discover,fieldActions,useDesk} from '../core/folio.mjs';
import {ready,solved} from '../core/plates.mjs';
import {dossiers} from './cases.mjs';
import {survey} from './survey.mjs';
import {station} from './rules/station.mjs';
import {glass} from './rules/glass.mjs';
import {wind} from './rules/wind.mjs';
import {theatre} from './rules/theatre.mjs';
import {town} from './rules/town.mjs';

const machines=[station,glass,wind,theatre,town],roles=['怡怡','月月'];
const empty={text:'',choices:[]};
const sendChoices=[['~send2','递来物证'],['~send3','递来物证']];
const trials=new Set(['turn','prime','drain','gust','slide','flip','pivot']);
function hand(c,s,seat){
  const f=s.file;
  if(f.maker<0||f.ending)return deskActions(c,s,seat);
  return ready(f)&&!f.shared[seat]?sendChoices:[];
}
function communicate(c,file,{seat,action}){
  const {note}=c.jig.rows[1-seat];
  const i=action==='relay'?note.source:Number(action.at(-1)),item=c.finds[i];
  if(note.source!==i)return `${roles[1-seat]}：“这件说不通。${note.ask}”`;
  file.shared[seat]=true;
  file.stamps[seat]=true;
  return `${roles[seat]}递出「${item.name}」：${note.reply}`;
}
function offer(c,f,site,seat){
  if(f.shared[seat]||!ready(f)||site.key!==c.relays[seat].key)return [];
  const source=c.jig.rows[1-seat].note.source;
  return [['relay',`递出${c.finds[source].name}`]];
}
function keepsake(c,s){
  const [,,label,text]=c.keepsake;
  return {text:s.saved?text:'一角信纸从缝里露了出来。',clue:'这是一页留在路边的信。',choices:s.saved?[]:[['souvenir',label]]};
}
function clue(c,s,site){
  const f=s.file;
  if(solved(f))return c.deduction;
  if(ready(f))return c.jig.rows[site.operator].note.ask;
  if(f.maker>=0&&f.used<0)return c.finds[0].aside;
  return c.finds.find(t=>t.key===site.key).fact;
}
function observation(c,s,site,seat){
  const f=s.file;
  if(s.done)return c.truth;
  if(f.ending)return '那封信只差我们两个人的星印了。';
  if(!ready(f)){
    const i=c.finds.findIndex(t=>t.key===site.key);
    if(f.found[i]<0)return `物证夹里还压着一件东西。${c.finds[i].fact}`;
    if(f.maker<0)return f.found[0]>=0&&f.found[1]>=0?'手账里那两件零件，看起来正好能扣在一起。':c.lock.reason;
    return f.used<0?c.finds[0].aside:'我们手上的线索还没收齐。';
  }
  if(!solved(f)){
    const ask=f.shared[seat]?seat:1-seat;
    return `${roles[ask]}：“${c.jig.rows[ask].note.ask}”`;
  }
  return site.operator!==seat?`${roles[site.operator]}：“这边我能接手。”`:'';
}
function controls({c},file,local,who){
  const {site,seat}=who;
  if(site.operator!==seat)return [];
  if(solved(file))return local;
  const index=c.finds.findIndex(t=>t.key===site.key);
  // 调试只需先取走该位置的物证。最终放行、夹灯、应答、曝光、发车仍需双方确认。
  return file.found[index]>=0?local.filter(([a])=>trials.has(a)):[];
}
function page(ctx,s,site,seat){
  const {c,machine,anchors}=ctx;
  if(site.extra)return keepsake(c,s);
  if(s.done)return {text:c.truth,clue:c.after,choices:[]};
  const desk=site.key===anchors[seat]?hand(c,s,seat):[];
  if(s.file.ending)return {text:'信箱里伸出一页纸，等着我们按上两枚星印。',clue:c.question,choices:desk};
  const [text,local]=machine.panel(s,site.key);
  const use=controls(ctx,s.file,local,{site,seat});
  const choices=[...fieldActions(c,s.file,site.key),...offer(c,s.file,site,seat),...use,...desk];
  return {text,clue:clue(c,s,site),choices};
}
function apply(ctx,s,m){
  const {c,machine}=ctx;
  if(m.action==='souvenir'){s.saved=true;return c.keepsake[3]}
  if(m.action==='relay'||m.action.startsWith('~send'))return communicate(c,s.file,m);
  if(m.action==='useKit'||m.action.startsWith('take'))return discover(c,s.file,m);
  if(m.action.startsWith('~')){
    const result=useDesk(c,s,m);
    return m.action==='~post'?'两颗星贴在一起。邮筒响了两下，信已经上车了。':result;
  }
  return machine.apply(s,m.action);
}
function opening(c,i){
  const machine=machines[i],layout=survey(c),index=new Map(layout.sites.map(t=>[t.key,t]));
  const anchors=c.relays.map(t=>t.key),ctx={machine,c,anchors};
  function inspect(s,key,seat){
    if(!index.has(key)||![0,1].includes(seat))return empty;
    return page(ctx,s,index.get(key),seat);
  }
  function initial(){
    const file=openFile(c);file.rows=['',''];
    return {...machine.initial(),file,saved:false,done:false};
  }
  return {...layout,id:c.id,title:c.title,place:c.place,story:c,anchors,letter:c.keepsake[3],stamped:s=>s.saved,
    initial,inspect,observation(s,{key},seat){
      const site=index.get(key);
      if(!site||site.extra)return '';
      return observation(c,s,site,seat)||inspect(s,key,seat).text;
    },apply(s,m){
      if(!inspect(s,m.key,m.seat).choices.some(([a])=>a===m.action))return '';
      return apply(ctx,s,m);
    }};
}
export const openings=dossiers.map(opening);
