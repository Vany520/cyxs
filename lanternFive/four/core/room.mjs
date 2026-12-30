import {caseAt} from '../story/index.mjs';
import {deskActions,discover,fieldActions,hasCoda,obstacle,openFile,useDesk} from './folio.mjs';
import {solved} from './plates.mjs';

const empty=()=>({text:'',choices:[]});
const allowed=(page,action)=>page.choices.some(([tag])=>tag===action);
export const isDesk=action=>typeof action==='string'&&action.startsWith('~');
export const isFind=action=>typeof action==='string'&&/^take[0-3]$/.test(action);
export const isField=action=>isFind(action)||action==='useKit';
function physicalPage(level,s,site,seat){
  const owner=site.operator??seat;
  const page=level.inspect(s,site.key,owner);
  if(site.extra||owner===seat)return page;
  return {...page,choices:[]};
}
function braceChoices(s,site,seat){
  if(seat!==1||site.key!=='paper'||!s.open||s.climb||s.file.brace)return [];
  return [['brace','扶稳两扇百叶']];
}
function inspect(ctx,s,key,seat){
  const {c,level,anchors,index}=ctx,site=index.get(key);
  if(!site||![0,1].includes(seat))return empty();
  if(site.seat!=null&&site.seat!==seat)return empty();
  const page=physicalPage(level,s,site,seat);
  if(s.done)return site.extra?page:{text:c.truth,clue:c.after,choices:[]};
  const desk=anchors[seat]===key?deskActions(c,s,seat):[];
  if(s.file.ending&&!site.extra)return {text:endingLine(c.id),clue:c.question,choices:desk};
  const brace=c.id===1?braceChoices(s,site,seat):[];
  const findings=fieldActions(c,s.file,key);
  const choices=[...findings,...brace,...page.choices,...desk];
  return {...page,choices};
}
function endingLine(id){
  return id===1?'木销松开了。门背有个小信箱，收件的时间写着“昨天”。':'檐梯落地。小信箱里，有一张还没落笔的信。';
}
function windowAction(s,action){
  if(action==='chalk'&&s.file.found[0]<0)return '木缝里只剩一点白粉。和灯案抽屉的拉手上沾的一样。';
  if(action==='brace'){
    if(s.lower!==1||s.upper!==2)return '两道影子还没对准粉线，一扶就滑开了。';
    s.file.brace=true;
    return '月月扣住百叶。两级台阶稳稳托住了门下的粉线。';
  }
  if(action==='short'&&!s.file.brace)return '台阶往回缩了一寸。窗边的两扇百叶还在晃，需要另一双手扶稳。';
  if(['lower','upper'].includes(action))s.file.brace=false;
  return '';
}
function operate({level,c},s,move){
  const {key,action}=move;
  if(c.lock.key===key&&c.lock.action===action&&!solved(s.file))return obstacle(c,s.file);
  const response=c.id===1&&windowAction(s,action);
  if(response)return response;
  // 有些机关有多条路通向终点。未验证时先在副本上试，不能从替代路径绕过取证。
  if(!solved(s.file)){
    const draft={...s,file:s.file};
    const result=level.apply(draft,move);
    if(draft.done)return obstacle(c,s.file);
    Object.assign(s,draft);return result;
  }
  const result=level.apply(s,move);
  if(!s.done)return result;
  if(!hasCoda(c.id))return c.truth;
  s.file.ending=true;s.done=false;
  return endingLine(c.id);
}
function apply(ctx,s,move){
  const {key,seat,action}=move;
  if(!allowed(inspect(ctx,s,key,seat),action))return '';
  if(isDesk(action))return useDesk(ctx.c,s,move);
  if(isField(action))return discover(ctx.c,s.file,move);
  if(ctx.index.get(key).extra)return ctx.level.apply(s,move);
  return operate(ctx,s,move);
}
export function investigate(level){
  const c=caseAt(level.id);
  const anchors=[0,1].map(seat=>level.sites.find(t=>t.seat===seat&&!t.extra).key);
  const sites=level.sites.map(site=>site.extra?site:{...site,operator:site.seat,seat:undefined});
  const ctx={level,c,anchors,index:new Map(sites.map(t=>[t.key,t]))};
  return {...level,sites,anchors,title:c.title,story:c,
    initial:()=>({...level.initial(),file:openFile(c)}),
    inspect:(s,key,seat)=>inspect(ctx,s,key,seat),apply:(s,move)=>apply(ctx,s,move)};
}
