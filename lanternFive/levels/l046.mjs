import {prop,page,workshop,trip} from './relay.mjs';

const sites=[prop('height','晾绳绞轮',[0,-4.195,-1.832,1.356,5.647]),prop('clips','蓝鳍和三只夹',[1,0,-3.018,1.899,8.294,.384]),
  prop('balance','空端移绳环',[1,4.236,-1.759,1.332,5.651]),prop('cradle','低端兜网',[0,-3.847,1.931,1.413,6.661])];
const state={safe:false,height:2,stage:0,net:false,held:false,bag:false};
const ending='晒透的蓝鳍抱起来有一股阳光的味道。月月给它留了一个口袋，另一个口袋正好容得下一只小猪。';
const clips=[['tail','尾夹'],['fin','背夹'],['nose','鼻夹']];
const lifted=[0,2,4];
function height(s){
  return page(`晾绳在${['低','中','高'][s.height]}槽。`,'尾巴到中槽，鼻尖到低槽。夹子全松之前，下面总要留一张网。',s.net||s.stage>=5||!s.safe?[]:[
    s.height>0&&['down','放低一槽',{height:s.height-1},'晾绳降了一截。'],s.height<2&&['up','升高一槽',{height:s.height+1},'绳子升高，玩偶离开了兜网。']]);
}
function hanger(s){
  const release=([id,label],i)=>{
    if(s.stage>lifted[i])return;
    const ok=s.stage===lifted[i]&&s.height===(i===2?0:1);
    return [id,`松${label}`,ok?{stage:s.stage+1}:{net:true},ok?['尾巴垂了下来，绳环跟着斜了。','只剩鼻尖还搭在绳上。','玩偶顺着低端滑下来，落在网角。'][i]:
      '重心一歪，玩偶扑通落进了软网。绳环还记得刚才的位置。'];
  };
  return page(s.net?'玩偶在兜网里。':s.stage===5?'晾绳空了。':'尾巴窄，鼻子沉，背上夹着一块叠起来的布。',
    '最轻的尾夹先离开。每松一夹，绳环就往空处挪一段。鼻尖碰到低端才不怕掉。',!s.safe||s.net?[]:clips.map(release));
}
function balance(s){
  return page('垂下来的细线偏在空端。','每松掉一只夹子，空端就多出一条环缝。第二条缝靠近低槽。',s.net||![1,3].includes(s.stage)?[]:[
    ['shift','环往空端挪',{stage:s.stage+1},s.stage===1?'背鳍那只夹子松了。':'鼻尖往低槽那一边沉下去。']]);
}
function cradle(s){
  if(s.net)return page('蓝鳍从网格里钻了出来。','网角只要一抬，玩偶就能贴回刚才的夹口。',[
    ['raise','托回晾绳',{net:false},'玩偶回到原来那一截，已解开的夹子没有合上。']]);
  return page(s.held?'肚皮还是暖的。':'低处的网袋留了一个浅浅的窝。','绳角一低，空网就能接住玩偶。布口袋和玩偶的鼻尖一样圆。',[
    !s.safe&&['spread','摊开兜网',{safe:true},'两边的网绳都系牢了。'],
    s.stage===5&&!s.held&&['hug','抱住蓝鳍',{held:true},'背鳍在怡怡手里弯成了一个月牙。'],
    s.held&&['pack','轻轻放进侧袋',{done:true,bag:true},ending]]);
}
export const level=workshop({id:46,title:'抱住晒好的鲨鱼',place:'布玩偶绳场',sites,ending},state,{height,clips:hanger,balance,cradle});
export const route=trip([0,'cradle','spread'],[0,'height','down'],[1,'clips','tail'],[1,'balance','shift'],[1,'clips','fin'],
  [1,'balance','shift'],[0,'height','down'],[1,'clips','nose'],[0,'cradle','hug','pack']);
