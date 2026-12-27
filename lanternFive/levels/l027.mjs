import {prop,page,win,workshop,attempt,trip} from './relay.mjs';

const sites=[prop('drum','外索棘轮',[1,-4.5,-3.14,1.32,5.68]),prop('bollards','内索三桩',[0,-.24,-1.22,1.14,7.61,.72]),
  prop('stern','船尾回环',[0,4.41,-3.05,1.41,5.75]),prop('gangway','折起的舷梯',[1,3.79,.62,1.18,5.62])];
const course='132',state={brake:true,slack:0,line:'',eye:false,tight:false,step:false};
const ending='船头轻轻碰了两下码头，舷梯躺平了，船尾的两支桨都伸到了手边。';
function drum(s){
  return page(s.brake?'棘爪还咬着外索。':`外索放开了${s.slack}圈。`,'露出两圈浅色麻线时，桩间刚好能过人。尾环扣住后，空出的麻线只够收回一圈。',
    s.brake?[['release','拨开棘爪',{brake:false},'轮盘松了。']]:s.tight?[]:s.eye?[
      ['tighten','收紧一圈',{tight:true,slack:1},'船尾靠回码头，梯脚不再乱晃。']]:s.line?[]:[
      s.slack<3&&['slack','放一圈',{slack:s.slack+1},'白麻线从轮子下面滑了出来。'],
      s.slack>0&&['wind','收一圈',{slack:s.slack-1},'外索收紧了。']]);
}
function bollards(s){
  const pin=(key,name)=>!s.line.includes(key)&&attempt(['tie'+key,`绕${name}`],s.slack===2,[{line:s.line+key},'麻绳搭上了木桩。',s.slack>2?'松绳团在了脚下。':'桩间的绳子还贴得太紧。']);
  return page(s.line?`绳子搭过了${s.line.length}根桩。`:'三只绳桩上各有一段磨痕。','麻线从内桩伸向船舷，又从船舷折回船尾。船尾的压痕在最上面。',s.eye?[]:[
    pin('1','内桩'),pin('2','尾桩'),pin('3','舷桩'),s.line&&['undo','退一桩',{line:s.line.slice(0,-1)},'最后一个绳圈松开了。']]);
}
function stern(s){
  return page(s.eye?'尾环贴住了船帮。':'船尾的黄铜环下面有两道擦痕。','里侧的麻绳穿不过交叉的外索，尾端必须压在最上面。',s.eye?[
    s.step&&win('board','扶住舷梯登船',ending)]:[attempt(['catch','扣回尾环'],s.line===course,[{eye:true},'绳子一拉，船头转向内侧。','尾环旁边的绳圈拧在了一起。'])]);
}
function gangway(s){
  return page('舷梯的铰链一侧还沾着潮水。','靠稳的船与岸边齐高，短梯搭下去不会碰到尾环。',s.tight&&!s.step?[
    ['drop','放下舷梯',{step:true},'一头搭上岸，另一头差一只手的重量。']]:[]);
}
export const level=workshop({id:27,title:'码头解缆',place:'船尾栈桥',sites,ending},state,{drum,bollards,stern,gangway});
export const route=trip([1,'drum','release','slack','slack'],[0,'bollards','tie1','tie3','tie2'],[0,'stern','catch'],[1,'drum','tighten'],[1,'gangway','drop'],[0,'stern','board']);
