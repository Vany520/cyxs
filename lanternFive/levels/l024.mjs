import {prop,page,win,workshop,attempt,trip,lit} from './relay.mjs';

const sites=[prop('dunes','三岔沙沟',[0,0,-2.92,1,8,.86]),prop('shellbed','贝床和砾石',[1,4.54,-.83,1.04,5.77,.63]),
  prop('dam','潮口短堤',[1,-4.41,-2.52,1.22,5.43]),prop('weir','潮水木闸',[0,-4.08,2.01,1.36,5.7])];
const state={sand:0,tide:0,pearl:false,stones:0,bank:false};
const ending='海从刚挖出的沟里穿过去，干沙绕过那枚白贝，连到了沙堡门下。';
function dunes(s){
  const dig=(n,title)=>['cut'+n,`${lit(s.sand,n)?'填回':'挖开'}${title}`,{sand:s.sand^n},lit(s.sand,n)?'细沙把缺口补满。':'沟底慢慢渗出水。'];
  return page(s.tide?'白沫在沟里转着弯。':'潮沟中间横着三截干沙。','西沟越往里越低，东沟通向脚下，北边的白沫一直在往海里跑。',
    s.tide||s.bank?[]:[dig(1,'西沟'),dig(2,'东沟'),dig(4,'北口')]);
}
function weir(s){
  const path=s.sand===5;
  if(s.bank)return page('堤顶只露出两粒青石。','堤外的湿沙比堤里暗了一层。',s.tide===3?[win('walk','踏上沙脊',ending)]:[
    ['flood','开潮闸',{tide:3},'海水进了沟，绕开堤后的脚印。']]);
  return page(s.tide?'木闸浮了起来。':'潮水抵在闸门后。','沙铲搁在岸上时，两条沟才能进水，水退后才能再下铲。',s.tide?[
    ['drain','收潮闸',{tide:0},'水退回去，沟的形状还在。']]:[
    ['flood','开潮闸',{tide:path?1:2},path?'西面的积水从北口退掉，露出半片白贝。':lit(s.sand,2)?'白沫沿着东沟漫到鞋上。':'积水绕了一圈，又淹回贝床。']]);
}
function shellbed(s){
  return page(s.pearl?'贝壳底下两道蓝痕指向海堤的两端。':'湿沙封住了贝床。','白贝浮在最西边的低处，边上两块青石分列两头。',
    s.pearl?[]:[attempt(['take','挖出白贝'],s.tide===1,[{pearl:true},'贝壳背面印着两粒小石，中间刚好有个空隙。','沙子太软，手指只捞到一捧水。'])]);
}
function dam(s){
  const piece=(bit,name)=>['wall'+bit,`${lit(s.stones,bit)?'取走':'垒上'}${name}`,{stones:s.stones^bit},'一块青石转了个面。'];
  return page(s.tide?'堤脚还有水。':'三处缺口，只有两头的沙被冲走了。','白贝背后有两枚石印。中间缺口下面，一条细沟通往海里。',
    !s.pearl||s.tide||s.bank?[]:[piece(1,'左石'),piece(2,'中石'),piece(4,'右石'),
    attempt(['press','夯实堤顶'],s.stones===5&&s.sand===5,[{bank:true},'左、右两处堤脚都稳了。',s.sand!==5?'西沟下面传来闷响，退水沟被改动了。':'细沙还在往两边漏。'])]);
}
export const level=workshop({id:24,title:'一起挖到海',place:'泡沫低滩',sites,ending,spawn:[[-1.15,3.58],[1.31,2.06]]},state,{dunes,shellbed,dam,weir});
export const route=trip([0,'dunes','cut1','cut4'],[0,'weir','flood'],[1,'shellbed','take'],[0,'weir','drain'],[1,'dam','wall1','wall4','press'],[0,'weir','flood','walk']);
