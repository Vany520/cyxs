import {prop,page,win,workshop,attempt,trip,wrap} from './relay.mjs';

const sites=[prop('awning','挡影三角帆',[0,-4.22,-1.92,1.82,6.85]),prop('postbox','礁石信箱',[1,-.55,-.93,1.65,6.75]),
  prop('canopy','折叠纸棚',[1,3.43,-2.98,1.54,6.26]),prop('chart','透光海图',[0,-4.36,2.19,1.29,5.52,.67])];
const state={angle:0,sail:false,lid:false,map:0,canopy:0,turned:false};
const ending='海鸟在帆尖歇下。旧图上三处暗礁露出来，最外面一道弯绕到六灯水道去了。';
function awning(s){
  return page(s.sail?['影子落在信箱里。','翼影卡在桅杆上。','影子从箱沿掠过。'][s.angle]:'帆布正贴着桅杆。',
    '礁顶的桅钉在左手边，鸟影每次碰到它，箱盖就会亮一小会儿。',s.canopy===2?[
    s.sail&&['reef','卷帆',{sail:false},'阳光穿过小棚照在了图上。']]:[
    !s.sail&&['spread','举帆',{sail:true},'一大片阴影投到了礁石上。'],
    s.sail&&!s.lid&&['trim','转动帆脚',{angle:wrap(s.angle,1,3)},'翼影挪过一个钉位。']]);
}
function postbox(s){
  const safe=s.sail&&s.angle===1;
  if(s.map===2)return page('图纸落在接盘里。','接盘有一道弯边，纸掉下去也吹不走。',[
    ['rescue','捞回海图',{map:0,lid:false},'旧图滑回了箱里，盖子合上了。']]);
  return page(s.lid?'箱口正对着风。':'盖缝里露着半张旧图。','图背面只盖着旧渡船的戳。翼影扫到箱口，纸页就会跟着飞。',[
    !s.lid&&!s.map&&['open','抬起箱盖',{lid:true},'海风钻进箱盖下面。'],
    s.lid&&!s.map&&['take','抽出旧图',{map:safe?1:2},safe?'旧图平稳地滑到了手边。':'纸页打了个转，掉进接盘。'],
    s.lid&&s.map===1&&['close','扣上箱盖',{lid:false},'箱盖上有一道能插棚脚的窄槽。']]);
}
function canopy(s){
  return page(s.canopy?'两根棚杆支了起来。':'棚布卷成了细细的一条。','横杆的两端有两颗绷帆钉，窄脚在下面。',s.map===1&&!s.lid?[
    !s.canopy&&['prop','立棚脚',{canopy:1},'窄脚落进了盖槽。'],s.canopy===1&&['canopy','拉开棚布',{canopy:2},'棚里可以摊一张图。']]:[]);
}
function chart(s){
  return page(s.turned?'三个小孔连成一道弯。':'木盘上嵌着一层薄玻璃。','海图背面有细小的针孔，见了光才读得出。',s.canopy===2?[
    !s.turned&&attempt(['turn','翻到图背'],!s.sail,[{turned:true},'三点光从礁线背面透出来。','帆挡住了光。']),s.turned&&win('trace','拓下礁线',ending)]:[]);
}
export const level=workshop({id:26,title:'海鸟来取信',place:'信箱礁',sites,ending,spawn:[[-1.99,2.82],[1.78,1.51]]},state,{awning,postbox,canopy,chart});
export const route=trip([0,'awning','spread','trim'],[1,'postbox','open','take','close'],[1,'canopy','prop','canopy'],[0,'awning','reef'],[0,'chart','turn','trace']);
