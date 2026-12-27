import {prop,page,win,workshop,trip,wrap,attempt} from './relay.mjs';

const sites=[prop('sleeve','转袖口',[1,-4.233,-1.752,1.549,5.84]),prop('clips','远端双夹',[0,0,-2.986,1.858,7.315]),
  prop('seam','背风布缝',[1,4.295,-1.981,1.735,6.32]),prop('loop','垂绳勾环',[0,-3.766,1.83,1.295,5.434])];
const state={wind:0,clips:0,reverse:false,returning:false,loop:false,steady:false};
const ending='风从袖子里转了一圈，原本贴在一起的床单慢慢张开。布的背面也有一条巷子。';
const places=['栏外','指尖','双夹'];
function sleeve(s){
  return page(`袖口正对着${places[s.wind]}。`,'布筒有三处折痕，最深的那一道正朝两只远夹。只要松一只，袖口就能再转。',s.steady?[
    win('release','松开袖口',ending)]:s.returning||s.clips===3?[]:[
    ['turn','转到下一道折痕',{wind:wrap(s.wind,1,3)},'袖口鼓起一截，布尾指向了另一边。']]);
}
function clips(s){
  const clip=(bit,label)=>['peg'+bit,`${s.clips&bit?'松开':'扣住'}${label}夹`,{clips:s.clips^bit},s.clips&bit?'布尾又松了一点。':'啪，袖筒的一边停住了。'];
  return page(s.clips===3?'两只夹子把一段风锁在袖子里。':'长尾和短尾在绳端各抖各的。','长尾一旦飘起来，短尾才肯靠近绳子。风卷进远夹下面时，两边会一齐鼓起。',s.returning?[]:[
    clip(1,'长'),s.clips&&clip(2,'短')]);
}
function seam(s){
  const enough=s.wind===2&&s.clips===3;
  return page(s.reverse?'袖筒的暗线转到了外边。':'一条凸起的接缝把风送出了墙外。','袖口朝着双夹时，翻过背风缝，风就会贴着巷子回来。',s.returning?[]:[
    ['reverse','翻布缝',{reverse:!s.reverse},s.reverse?'凸线在外边了。':'指尖摸到了一条藏起来的细线。'],
    attempt(['return','把风折回去'],s.reverse&&enough,[{returning:true},'风跑到另一头，绳子竖了起来。',!s.reverse?'凸起的缝把风送远了。':'夹子底下还扁着，袖口没兜到风。'])]);
}
function loop(s){
  return page('绳端的钩子刚好够到一只小铜环。','铜环背面有第二道反扣。',!s.returning||s.steady?[]:s.loop?[
    ['latch','合上反扣',{steady:true},'竖绳拉紧，袖口可以放下了。']]:[['catch','穿进铜环',{loop:true},'钩子滑到了铜环后边。']]);
}
export const level=workshop({id:42,title:'风从袖口钻进来',place:'袖口布巷',sites,ending},state,{sleeve,clips,seam,loop});
export const route=trip([1,'sleeve','turn','turn'],[0,'clips','peg1','peg2'],[1,'seam','reverse','return'],[0,'loop','catch','latch'],[1,'sleeve','release']);
