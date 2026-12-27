const gatherMs=4500,connectMs=24000;
function candidates(peer){
  if(peer.iceGatheringState==='complete')return;
  return new Promise(resolve=>{
    const finish=()=>{clearTimeout(timer);peer.onicegatheringstatechange=null;resolve()};
    const timer=setTimeout(finish,gatherMs);
    peer.onicegatheringstatechange=()=>{if(peer.iceGatheringState==='complete')finish()};
  });
}
export function supported(){
  return !!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia&&window.RTCPeerConnection);
}
export function voicePeer({caller,emit,state,fail}){
  const peer=new RTCPeerConnection({iceServers:[]}),audio=new Audio();
  const deadline=setTimeout(()=>fail('语音连接超时。'),connectMs);
  let stream,ended=false,mic=false;
  audio.autoplay=true;
  peer.ontrack=e=>{
    if(ended||e.track.kind!=='audio')return;
    audio.srcObject=new MediaStream([e.track]);
    audio.play().catch(()=>{if(!ended)state('blocked')});
  };
  peer.onconnectionstatechange=()=>{
    if(ended)return;
    if(peer.connectionState==='connected'){clearTimeout(deadline);state('live')}
    if(['disconnected','failed','closed'].includes(peer.connectionState))fail('语音已断开。');
  };
  function enable(on){
    mic=!!on&&!ended&&!document.hidden;
    for(const track of stream?.getTracks()||[])track.enabled=mic;
  }
  function close(){
    if(ended)return;
    ended=true;clearTimeout(deadline);enable(false);
    for(const track of stream?.getTracks()||[])track.stop();
    peer.close();audio.pause();audio.srcObject=null;
  }
  async function local(){
    await peer.setLocalDescription();await candidates(peer);
    if(!ended)emit(peer.localDescription.type,peer.localDescription.sdp);
  }
  async function acquire(){
    const audio={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
    stream=await navigator.mediaDevices.getUserMedia({audio,video:false});
    if(ended){stream.getTracks().forEach(t=>t.stop());return}
    enable(mic);
    for(const track of stream.getAudioTracks()){
      peer.addTrack(track,stream);track.onended=()=>{if(!ended)fail('麦克风已停止。')};
    }
    if(caller)await local();
  }
  const ready=acquire().catch(()=>{if(!ended)fail('麦克风不可用或没有获得许可。')});
  async function receive({action,sdp}){
    await ready;
    if(ended||action!==(caller?'answer':'offer'))return;
    try{
      await peer.setRemoteDescription({type:action,sdp});
      if(!caller&&!ended)await local();
    }catch{if(!ended)fail('无法建立语音连接。')}
  }
  return {close,enable,receive,play:()=>audio.play()};
}
