import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('fork','糖丝长叉',[0,-4.214,-1.869,1.581,6.125]),prop('loom','十字糖网',[1,0,-3.141,1.85,7.831]),
  prop('spool','双股糖筒',[1,4.271,-1.815,1.316,5.975]),prop('zip','糖棚滑索',[0,3.864,1.841,1.598,6.339])];
const state={level:0,picked:false,split:false,strand:'',jam:false,held:false,clipped:false};
const ending='横杆绷成一根亮丝。内圈传来的风有草莓的味道，篷顶和木马之间多了一条抄近的路。';
function fork(s){
  return page(`叉头挑到了第${s.level+1}层。`,'最上层一碰就断，最下面黏在一起，中间那股能从头拉到尾。',s.picked?[]:[
    ['up','换一层',{level:(s.level+1)%3},'糖叉从两股细丝之间探了过去。'],
    attempt(['pick','挑横丝'],s.level===1,[{picked:true},'卷筒前面空出一条缝。','一小片糖粘到了叉头上，横丝还在原处。'])]);
}
function loom(s){
  return page(s.split?'竖丝分成了两股，红股从筒背绕回来。':'两股糖丝交叉处压着一枚小铜片。','铜片下，红糖后绕，白糖前绕，末端还有一圈红糖。',!s.picked||s.held?[]:s.split?[
    attempt(['tension','放下压片'],s.strand==='rwr'&&!s.jam,[{held:true},'铜片把竖丝压牢，长叉松下来了。','竖丝还没绷紧。'])]:[
    ['split','从铜片处分股',{split:true},'两股竖丝分别落进了前后两条槽。']]);
}
function spool(s){
  const wind=(key,sign,label)=>{
    const jam='rwr'[s.strand.length]!==sign;
    return [key,label,{jam,strand:s.strand+sign},jam?'糖丝绕回自己身上，卷筒黏住了。':'一股糖落进了螺纹。'];
  };
  const open=!s.jam&&s.strand.length<3;
  return page(s.jam?'滚筒只能往回退。':`筒上绕了${s.strand.length}圈。`,'背面的凹槽有红糖渣，正面的也有一点白霜。',!s.split||s.held?[]:[
    open&&wind('back','r','往后卷红股'),open&&wind('front','w','往前卷白股'),
    s.strand&&['undo','退一圈',{strand:s.strand.slice(0,-1),jam:false},'叉尖把那一圈揭了下来。']]);
}
function zip(s){
  return page('滑索另一端挂着篷顶的彩带。','滑钩开口朝下，横杆紧了才咬得住。',!s.held?[]:s.clipped?[
    win('fly','沿横杆滑过',ending)]:[['clip','扣上滑钩',{clipped:true},'滑钩试着滚出了一小段。']]);
}
export const level=workshop({id:33,title:'糖丝拦路',place:'卷糖窄街',sites,ending},state,{fork,loom,spool,zip});
export const route=trip([0,'fork','up','pick'],[1,'loom','split'],[1,'spool','back','front','back'],[1,'loom','tension'],[0,'zip','clip','fly']);
