import {types,describe,flip,symbols} from './riddles.mjs';
import {book,num} from './levels.mjs';
import {names} from './physics.mjs';
import {placeName} from './places.mjs';
const $=id=>document.getElementById(id);
const explain=[
 '把每个符号用一次，从左到右排成唯一顺序。',
 '点一盏灯会翻转它和上下左右的灯。让九盏灯同时点亮。',
 '从左上角到右下角，只能向右或向下。两张图里的断格都不能走。',
 '把数字各用一次，从左到右填入，满足双方所有条件。'
];
export function trialUi(){
 const start=document.createElement('div');start.id='trialGo';start.hidden=true;document.querySelector('main').append(start);
 return (s,playing)=>{
  const h=s.trial,cue=h?.cue&&h.cue+54>s.t;
  start.hidden=!playing||!h||(!h.buffer&&!cue);
  if(start.hidden)return;
  start.textContent=h.buffer?'一起出发':h.cue>s.t?`合跳　${Math.ceil((h.cue-s.t)/120)}`:'跳！';
  start.classList.toggle('active',!!cue&&s.t>=h.cue)
 }
}
export function puzzleScreen(panel,send,quit){let draft=[],stamp='',ctx,selectedSlot=-1;
 const click=(id,t,attr='')=>`<button type="button" data-riddle="${id}" ${attr}>${t}</button>`;
 function paper(id){const {q,role}=ctx,own=id===role,lines=q.sides[id];return `<section class="clues who${id}"><b>${names[id]}的线索${own?' · 你':''}</b>${!lines?'<p>等搭档分享，或直接询问对方</p>':q.kind===1?`<p>掌握 ${lines.filter(v=>v>=0).length} 盏灯的初始状态</p>`:q.kind===2?`<p>已标出 ${lines.length} 处断格</p>`:`<ul>${lines.map(r=>`<li>${describe(r)}</li>`).join('')}</ul>`}</section>`}
 function paint(){const {q,role,solo,s}=ctx,d=q.kind,partner=1-role,n=q.n,submitted=q.submitted[role],merged=!!q.sides[partner],both=q.shared.every(Boolean),locked=submitted?'disabled':'';
 let display='',valid=false,caption='';
 if(d===1){const initial=q.sides[role].map((v,j)=>v<0?(q.sides[partner]?.[j]??-1):v);let board=draft.reduce(flip,initial.map(v=>Math.max(0,v)));const cnt=board.filter((v,j)=>initial[j]>=0&&v).length;
 display=`<div class="lamps">${board.map((on,j)=>click('n'+j,`<i>${initial[j]===-1?'?':on?'✦':'·'}</i><small>${j+1}</small>`,`class="lamp ${initial[j]===-1?'unk':on?'on':'off'} ${draft.includes(j)?'chosen':''}" aria-label="第 ${j+1} 灯，${initial[j]===-1?'未知':on?'亮':'暗'}" ${locked}`)).join('')}</div>`;
 valid=draft.length>0;caption=`已亮 ${cnt}/9　·　${merged?'再点同一格可撤销':'问号是搭档的灯位'}`
 }else if(d===2){let pos=0,trail=[0];for(let a of draft)trail.push(pos+=a?n:1);const walls=new Set(q.sides.filter(Boolean).flat());const bad=trail.some(v=>walls.has(v));
 display=`<div class="maze" style="--columns:${n}">${Array.from({length:n*n},(_,v)=>`<span class="${walls.has(v)?'wall':trail.includes(v)?'trail':''} ${v===pos?'pin':''}">${walls.has(v)?'×':v===0?'起':v===n*n-1?'终':v===pos?'●':trail.includes(v)?'•':''}</span>`).join('')}</div><div class="walk">${click('n0','→ 右',locked+(pos%n===n-1?' disabled':''))}${click('n1','↓ 下',locked+(pos>=n*(n-1)?' disabled':''))}</div>`;valid=!bad&&pos===n*n-1;caption=bad?'路径撞上断格，撤销到上一步':merged?'已叠加两人的断格':'还有一半断格在搭档手里'
 }else{const token=v=>d===0?symbols[v]:String(v+1);display=`<div class="slots" style="--slots:${n}">${Array.from({length:n},(_,j)=>click('slot'+j,`${j<draft.length?token(draft[j]):'·'}<small>${j+1}</small>`,`class="${j<draft.length?'filled':''}" aria-pressed="${selectedSlot===j}" aria-label="第${j+1}格 ${j<draft.length?token(draft[j]):'待填'}" ${locked||j>=draft.length?'disabled':''}`)).join('')}</div><div class="tiles" style="--slots:${n}">${Array.from({length:n},(_,v)=>click('n'+v,token(v),locked+(draft.includes(v)?' disabled':''))).join('')}</div>`;valid=draft.length===n;caption=selectedSlot>=0?'再点一个已填的格子，交换位置':valid?'点上排任意两格可以交换位置':q.gem?'按两边的线索排列四颗光晶':'点下排填入，从左向右排列'}
 const hint=submitted?'已确认，等搭档一起出发':q.revision&&q.draft&&draft.join()===q.draft.join()&&selectedSlot<0?['换个顺序试试，可以直接交换两格','保留了灯阵，接着点亮剩下的灯','保留了路线，撤销几步试试','试着交换两格，看看能否满足条件'][d]:q.submitted[partner]?'搭档已确认，你可以慢慢想':solo?'点「查看另一半」拼起线索':'各自确认答案，随时可以返回主线';
 const share=solo?merged?'已合并':'查看另一半':q.shared[role]?'已分享':'分享线索';
 const scroll=panel.scrollTop;panel.innerHTML=`<div class="riddle"><header><div><small>${num(s.level)} · 支线解谜 · ${s.trial.solved+1} / ${s.trial.total}</small><h2>${types[d]}</h2></div>${click('quit','返回主线','class="leave"')}</header><div class="rBody"><div class="rLeft"><p class="rule">${explain[d]}</p><div class="papers">${paper(role)}${paper(partner)}</div>${click('share',share,`class="share" ${solo?merged?'disabled':'':q.shared[role]?'disabled':''}`)}${!solo&&!both?'<small>只分享信息，不会替你作答。</small>':''}</div><div class="rRight">${display}<div class="caption">${caption}</div><div class="moves">${click('undo','撤销',locked+(!draft.length?' disabled':''))}${click('clear','重置',locked+(!draft.length?' disabled':''))}${click(submitted?'undoVote':'solve',submitted?'修改答案':'确认答案',`class="gold" ${!submitted&&!valid?'disabled':''}`)}</div><div class="hint" role="status">${hint}</div></div></div></div>`;
 if(!panel.open)panel.showModal();panel.scrollTop=scroll
 }
 panel.addEventListener('click',e=>{const b=e.target.closest('[data-riddle]');if(!b||b.disabled||!ctx)return;const k=b.dataset.riddle,{q,round}=ctx;if(k==='quit'){quit();return}
 if(k.startsWith('slot')){
  const index=Number(k.slice(4));if(index>=draft.length)return;
  if(selectedSlot<0)selectedSlot=index;
  else{[draft[index],draft[selectedSlot]]=[draft[selectedSlot],draft[index]];selectedSlot=-1}
  paint();return
 }
 selectedSlot=-1;
 if(['share','solve','undoVote'].includes(k)){send(k,{stage:q.stage,revision:q.revision,round,answer:draft.slice()});return}
 if(k==='undo')draft.pop();else if(k==='clear')draft=[];else if(k.startsWith('n')){const v=Number(k.slice(1));if(q.kind===1&&draft.includes(v))draft=draft.filter(a=>a!==v);else draft.push(v)}paint()
 });
 return {show(v,role,solo){const q=v.puzzle;const key=[v.room,v.round,v.s.level,q.stage,q.revision,role].join('/');if(stamp!==key){draft=q.draft?.slice()||[];selectedSlot=-1;stamp=key}ctx={q,role,solo,round:v.round,s:v.s};panel.classList.add('caseFile');paint()},clear(){draft=[];stamp='';ctx=null;panel.classList.remove('caseFile')}}
}
