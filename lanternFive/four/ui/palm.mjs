import {el,icon} from '../../../lanternBox/ui/ink.mjs';
import {roles} from '../core/session.mjs';
import {plateNote} from '../view/pocket.mjs';
import {description} from './diagrams.mjs';

const control=(act,shape,title,opts='')=>`<button data-act="${act}" title="${title}" aria-label="${title}" ${opts}>${icon(shape)}</button>`;
export function palmTools(){
  return `<section id="palm" hidden aria-label="手中合印台">
    <div id="inkSlip"><div><b></b><strong></strong></div><p></p></div>
    <div id="handSpace" role="group"></div>
    <nav id="palmRail" aria-label="合印操作">
      ${control('listenPalm','audio-lines','听旧痕','id="palmSound" data-side="mine" aria-pressed="false"')}
      ${control('record','arrow-left','撤回一笔','id="palmUndo" data-record="~back"')}
      ${control('record','rotate-ccw','重摆这一面','data-record="~clear"')}
      ${control('record','check','压印核对','data-record="~press"')}
      ${control('lowerTrace','x','收起合印台')}
    </nav><span id="palmNow" role="status"></span></section>`;
}
export function palmText(ctx){
  const {seat,c,file}=ctx,{kind,rows}=c.jig,value=file.rows[seat];
  const note=plateNote(ctx),slip=el('inkSlip');
  slip.querySelector('b').textContent=`${roles[1-seat]}递来 · ${note.name}`;
  slip.querySelector('strong').textContent=note.text;
  const rule=slip.querySelector('p');rule.textContent=note.rule;rule.hidden=!note.rule;
  el('palmSound').hidden=kind!=='echo';
  el('palmUndo').hidden=['print','load'].includes(kind);el('palmUndo').disabled=!value;
  el('handSpace').setAttribute('aria-label',`${roles[seat]} · ${c.jig.title}`);
  const tokens=kind==='sort'?[...value].map(i=>rows[seat].trace[+i]).join(' · '):value;
  el('palmNow').textContent=['echo','sort'].includes(kind)?tokens:description(kind,rows[seat],value);
}
