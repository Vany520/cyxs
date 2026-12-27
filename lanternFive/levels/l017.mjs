import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('mirrors','雾下双镜页',[1,-4.03,-1.9,1.64,5.78]),prop('nursery','育苗双窗',[0,0,-3.01,1.76,6.72]),
  prop('handles','两只窗柄',[1,4.23,-2.23,1.34,5.25]),prop('tray','斜轨托架',[0,3.85,1.64,1.19,5.1,.58])];
const state={west:false,east:false,slit:false,card:false,cover:0,rise:0,flat:false};
const ending='苗盘沿斜轨滑向水塔。玻璃上只留下一个小小的湿土印子。';
export const focused=s=>s.west&&s.east&&s.cover===1;
function mirrors(s){
  const spread=(key,name)=>[key,`${s[key]?'合回':'分开'}${name}镜`,{[key]:!s[key],cover:0},s[key]?'光又落到窗缝里。':`一束光落在${name}窗。`];
  return page(s.west&&s.east?'两条光带各进一扇窗。':'两扇窗之间是一道白线。','每片镜页都有一道单独的转轴。两光交错处，顶叶只能看见一半。',s.rise?[]:[spread('west','西'),spread('east','东')]);
}
function nursery(s){
  const trim=s.slit?'横缝里的顶叶缺了右角。':'两道苗影像是从同一盆长出来的。';
  const caption=s.west&&s.east?'西窗的叶子缺左角，东窗的缺右角。':'只看见半片叶子。';
  const compare=['card','举起缺角纸',{card:true},'西窗里的纸缺了左角，手里这张缺的却是右角。'];
  const fold=(name,k)=>['fold'+k,`合上${name}窗`,{cover:k},k===1?'东边的嫩叶舒展，盘底一排齿咬住了连杆。':'西窗亮了，花盆下面却没有连杆。'];
  return page(s.cover?'合上的窗背把两束光送到了另一边。':caption,trim+'面朝北，西在左，东在右。',s.rise?[]:[
    !s.slit&&['slit','蹲看横缝',{slit:true},'不隔玻璃看，真苗缺了右边的角。'],
    s.slit&&!s.card&&compare,s.west&&s.east&&!s.cover&&fold('西',1),s.west&&s.east&&!s.cover&&fold('东',2),
    s.cover&&['reopen','重新分光',{cover:0},'两扇窗又各有一道苗影。']]);
}
function handles(s){
  const east=focused(s)&&s.slit&&s.card?['eastCrank','转东柄',{rise:s.rise+1},s.rise?'盘沿和托架齐平了。':'盘齿咬住，苗盘升到半空。']:
    fail('eastCrank','转东柄',!s.card?'缺角纸的压片还悬在齿口。':'光没照到盘齿，杆子在空转。');
  return page(s.rise?'棘齿正托住苗盘。':'两根连杆都没入雾中。','摇柄一圈升一齿，轨道上有两处湿土痕。',s.rise===2?[]:[fail('westCrank','转西柄','一只空盆的倒影抖了两下。'),east]);
}
function tray(s){
  return page(s.flat?'托架接住了苗盘。':'托架一端指向海堤。','架沿两道水迹都是平的，朝塔那一边的轨道低了一寸。',[
    !s.flat&&['level','扳平托架',{flat:true},'两边一样高了。'],s.flat&&(s.rise===2?win('send','朝水塔倾斜',ending):['send','朝水塔倾斜',{flat:false},'只有半滴水顺着空轨滑了下去。'])]);
}
export const level=workshop({id:17,title:'花房的镜子',place:'玻璃温室',sites,ending},state,{mirrors,nursery,handles,tray});
export const route=[[1,'mirrors','west'],[1,'mirrors','east'],[0,'nursery','slit'],[0,'nursery','card'],[0,'nursery','fold1'],
  [1,'handles','eastCrank'],[1,'handles','eastCrank'],[0,'tray','level'],[0,'tray','send']];
