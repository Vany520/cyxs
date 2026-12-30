import {calls,pulse} from './rules/wind.mjs';
import {stops,secondsPerStreet} from './rules/town.mjs';

const common={relay:'paper',useKit:'clasp',souvenir:'paper'};
const cues=[null,
  {west:'gear',middle:'ratchet',east:'gear',turn:'spool',depart:'bell',unseal:'seal'},
  {ab:'splash',bc:'bubble',ca:'splash',drain:'rain',adjust:'tap',clamp:'clasp',prime:'dull',haul:'rope'},
  {gust:'sail',listen:'',soft:'rimSoft',firm:'rimFirm',rest:'',erase:'cloth',answer:'clasp',release:'paper'},
  {slide:'cloth',flip:'paper',pan:'spool',depth:'lens',fix:'clasp',filter:'wick',expose:'shutter'},
  {left:'tap',right:'tap',up:'tap',down:'tap',back:'wood',clear:'paper',pivot:'rope',wind:'ratchet',run:'wheel',
    retrieve:'seal',postStamp:'clasp',arrivalBell:'bell'}
];
export function fieldCue(id,action){
  if(!cues[id]||!action)return;
  if(action.startsWith('take'))return 'paper';
  return cues[id][action]??common[action];
}
const sound=(audio,w,option)=>audio.play(w,{name:'option',data:{option}});
function traffic(){
  let epoch,runs,departure,street,stamps;
  return (w,audio,notify)=>{
    const s=w.states[5];
    if(epoch!==w.epoch){epoch=w.epoch;runs=s.runs;departure=null;return}
    if(runs!==s.runs){runs=s.runs;departure=w.elapsed;street=0;stamps=0}
    if(departure==null||s.done||!s.attempt)return;
    const route=s.attempt.trail,last=route.length-1;
    const passed=audio.calm?last:Math.min(last,Math.floor((w.elapsed-departure)/secondsPerStreet));
    while(street<passed){
      if(route[++street]!==stops[stamps])continue;
      stamps++;if(!audio.calm)sound(audio,w,'postStamp');
    }
    if(street<last)return;
    departure=null;
    if(!s.delivered)return;
    sound(audio,w,'arrivalBell');notify?.('四枚邮戳盖齐了。月牙邮局的铜抽屉弹开了。');
  };
}
// 使用房间时间追随卷纸与邮车，不留跨幕定时器。
export function windPlayer(){
  const monitor=traffic();
  let heard=0,epoch=0,at=-Infinity,index=-1,seat;
  return (session,audio,notify)=>{
    const {world:w}=session;
    if(w?.current===5)return monitor(w,audio,notify);
    if(!w||w.current!==3||!w.states[3]?.file)return;
    const {chime,phase}=w.states[3],source=Number(phase===3);
    if(w.epoch!==epoch){epoch=w.epoch;heard=chime;at=-Infinity;return}
    if(heard!==chime){heard=chime;at=w.elapsed;index=-1;seat=source}
    const i=Math.floor((w.elapsed-at)/pulse);
    if(i>=calls[source].length||i<=index||seat!==source||phase%2===0)return;
    index=i;
    if(seat!==session.seat||w.players[seat].item!==['west','east'][seat])return;
    const beat=calls[source][i];
    if(beat!=='歇')sound(audio,w,beat==='轻'?'rimSoft':'rimFirm');
  };
}
