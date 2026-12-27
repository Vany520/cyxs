import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('bobbin','空线轴',[1,4.251,-1.73,1.299,5.576]),prop('tiles','两道瓦沟',[0,0,-3.125,1.044,8.461,.762]),
  prop('thread','线头小眼',[1,-4.256,-1.66,1.467,5.83]),prop('cord','布巷侧索',[0,3.91,1.886,1.461,5.79])];
const state={bait:false,pos:0,track:0,snag:false,caught:false,eye:false};
export const turns=[1,0,0,1];
const ending='侧索横在两条瓦沟上。顺着线头走，没几步就回到了那件鼓着风的衬衣旁边。';
function bobbin(s){
  if(!s.bait)return page('线轴上的毛线只剩一个结。','空心轴一头是方的，绒毛都朝着瓦沟那一面。',[
    ['roll','放空轴出去',{bait:true},'空轴在瓦沟尽头停住了，线团探出一截毛茸茸的头。']]);
  const pass=turns[s.pos]===s.track;
  return page(s.snag?'线团蹭上了瓦缝。':`线团滚过了${s.pos}道瓦。`,'空轴每卷一小圈，线团就追过一块瓦，卡在缝里先往回退半圈。',s.caught?[]:[
    !s.snag&&s.pos<4&&['pull','卷一圈',{pos:s.pos+Number(pass),snag:!pass},pass?'线头向空轴挪近了一块瓦。':'有东西把线头勾住了。'],
    (s.snag||s.pos)&&['back','松一圈',{snag:false,pos:s.pos-Number(!s.snag)},s.snag?'毛线从瓦缝里脱开。':'线团退回前一块瓦。']]);
}
function tiles(s){
  return page(s.track?'折角的瓷片指向屋檐。':'折角的瓷片指向屋脊。','头尾两块瓦，屋檐一侧有绒毛。中间两块瓦的磨痕却挨着屋脊。',!s.bait||s.caught||s.snag?[]:[
    ['swap','换一道瓦沟',{track:1-s.track},'折角的小瓷片翻到了另一侧。']]);
}
function thread(s){
  return page('线眼被一圈毛茸茸的旧线包住。','最后一圈线在屋檐下，空轴收足四圈，线头就能穿过小眼。',s.eye?[]:s.caught?[
    ['eye','穿过瓷眼',{eye:true},'线团慢慢松下来，身后绷出一道长线。']]:[
    attempt(['catch','捏住线头'],s.pos===4,[{caught:true},'线头在掌心拐了个弯。','指尖只碰到几根绒毛。'])]);
}
function cord(s){
  return page('小路那一端，绳头正对着晾衣巷。','线眼和滑环中间留了一道反扣。',s.eye?[win('clip','扣好侧索',ending)]:[]);
}
export const level=workshop({id:45,title:'会跑的线团',place:'琉璃瓦沟',sites,ending},state,{bobbin,tiles,thread,cord});
export const route=trip([1,'bobbin','roll'],[0,'tiles','swap'],[1,'bobbin','pull'],[0,'tiles','swap'],[1,'bobbin','pull','pull'],
  [0,'tiles','swap'],[1,'bobbin','pull'],[1,'thread','catch','eye'],[0,'cord','clip']);
