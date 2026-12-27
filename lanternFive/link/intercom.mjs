const ringMs=25000,setupMs=30000,maxSdp=10240;
function audioOnly(sdp){
  return typeof sdp==='string'&&sdp.length<=maxSdp&&sdp.startsWith('v=0')&&
    (sdp.match(/^m=/gm)||[]).length===1&&/^m=audio /m.test(sdp);
}
// 呼叫只在本房间内存里存在，协商数据不进入共享世界、历史或存档。
export function intercom(emit){
  let id=0,call=null;
  function both(action){
    for(const seat of [0,1])emit(seat,{id,action,by:call.by});
  }
  function end(){if(call){both('ended');call=null}}
  function input(seat,packet){
    const {action,sdp}=packet;
    if(!call&&action==='ask'){
      id++;call={by:seat,phase:'ring',until:Date.now()+ringMs};both('ring');return;
    }
    if(!call||id!==packet.id)return;
    if(action==='bye')return end();
    const caller=seat===call.by;
    if(call.phase==='ring'&&action==='accept'&&!caller){
      call.phase='offer';call.until=Date.now()+setupMs;both('joined');return;
    }
    if(!['offer','answer'].includes(action)||call.phase!==action)return;
    if(caller!==(action==='offer')||!audioOnly(sdp))return;
    call.phase=caller?'answer':'live';
    if(!caller)call.until=Infinity;
    emit(1-seat,{id,action,sdp});
  }
  function tick(now){if(call&&now>=call.until)end()}
  return {input,end,tick};
}
