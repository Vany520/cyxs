import {roles} from '../core/session.mjs';
import {solved} from '../core/plates.mjs';
import {diagram,description} from './diagrams.mjs';

// 两面都合上之后才并陈。这里展示玩家真正压过的印样，不重新计算题解。
export function comparison({c,file},soundIcon=''){
  if(!solved(file))return '';
  const {kind,rows}=c.jig;
  const samples=rows.map((row,seat)=>{
    const value=file.rows[seat];
    const heading=`<b>${roles[seat]} · ${row.name}</b>`;
    const caption=['sort','echo'].includes(kind)?'':`<span>${description(kind,row,value)}</span>`;
    return `<div class="matchedSide">${heading}${diagram(kind,row,value)}${caption}</div>`;
  });
  const play=kind==='echo'?`<button class="listen" data-act="listen" data-side="both" aria-pressed="false">
    ${soundIcon}<span>合听两道声纹</span></button>`:'';
  return `<div class="matchedProof" data-method="${kind}">${samples.join('')}${play}</div>`;
}
