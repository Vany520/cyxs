import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('nearLens','近镜座',[0,-4.17,-2.1,1.64,5.54]),prop('glass','毛玻璃和遮板',[0,0,-3.05,1.77,6.54]),
  prop('farLens','远镜刻槽',[1,4.22,-2.28,1.63,5.6]),prop('slits','三道窄缝',[1,3.78,1.65,1.1,5.36,.63])];
const state={strip:false,near:0,far:0,shut:0,marks:0,screen:0};
const ending='镜轴一顿。屋檐那边的卧室屏风，第一次接住了并排的两道影子。';
const symbols=['点','横','钩'];
export const aligned=s=>s.near===2&&s.far===3;
function grooves(s,key){
  if(!s.strip)return [];
  return symbols.map((symbol,i)=>{
    const patch={[key]:i+1};
    const good=aligned({...s,...patch});
    return [key+i,`对${symbol}槽`,patch,good?'三团窗光从镜底铺开。':key==='near'&&i===1?'一束细光对准了远镜。':'镜面上只剩一片散斑。'];
  });
}
function lock(s){
  if(!aligned(s))return fail('secure','锁镜轴','轴心不稳，光斑还在散开。');
  if(s.marks!==7)return fail('secure','锁镜轴','描痕盘上还有空格，铜舌陷在里面。');
  if(s.shut!==5)return fail('secure','锁镜轴',s.shut&2?'玻璃上看不到月牙窗棂。':'杂光盖住了窗边。');
  return s.screen===2?win('secure','锁镜轴',ending):fail('secure','锁镜轴','像上缺了一小角，铜舌没有落到底。');
}
function farLens(s){
  return page(s.strip?`远镜停在${symbols[s.far-1]||'空'}槽。`:'一条拓纸被风吹得乱翘。',s.strip?'拓条的这一头有个回弯的尾巴。':'铜架上有一长一短两枚纸夹。',[
    !s.strip&&['pin','夹上拓条',{strip:true},'纸条两头各露出一笔墨痕。'],...grooves(s,'far'),s.strip&&lock(s)]);
}
function nearLens(s){
  return page(s.strip?`近镜停在${symbols[s.near-1]||'空'}槽。`:'黄铜刻槽一共三道。',s.strip?'压条左端露出一笔平直的墨线。':'远镜的两只纸夹还空着。',grooves(s,'near'));
}
const names=['烟囱侧','正中','海侧'];
function slits(s){
  const moves=names.map((name,i)=>{
    const bit=1<<i,down=s.shut&bit;
    return ['slit'+i,`${down?'掀开':'遮住'}${name}`,{shut:s.shut^bit},`小铜舌翻了过去，${name}的缝${down?'透出光':'暗了'}。`];
  });
  const marks=names.map((_,i)=>s.marks&(1<<i)?i===1?'月牙':'光点':'空');
  return page(`从烟囱望向海，描痕是${marks.join('、')}。`,'窄缝和玻璃下的三格一一相对，缝外有三扇一样的窗。',moves);
}
function glass(s){
  const single=[1,2,4].includes(s.shut);
  const text=!aligned(s)?'一片散光。':s.shut&2?'月牙窗棂消失了。':s.shut===5?'只剩一扇缺角的窗。':s.shut?'一侧的亮斑消失了。':'三扇窗叠在一起。';
  const draw=single&&aligned(s)?['draw','描下缺影',{marks:s.marks|s.shut},s.shut===2?'中格留下了一弯月牙。':'描痕格里只落下一个点。']:
    fail('draw','描下缺影','影子混在一起，看不出究竟少了哪一笔。');
  return page(text,'左半板是哑铜，右半板背后嵌着反光的小镜。一次缺一束光，描痕才清楚。',[draw,
    ['matte','拉左板',{screen:1},'光一下就哑了。'],['silver','拉右板',{screen:2},s.shut===5&&aligned(s)?'反光补齐了窗角。':'一束细光滑过了窗框。']]);
}
export const level=workshop({id:9,title:'错落的灯芯',place:'屋脊星镜台',sites,ending},state,{nearLens,farLens,glass,slits});
export const route=[[1,'farLens','pin'],[0,'nearLens','near1'],[1,'farLens','far2'],[1,'slits','slit0'],[0,'glass','draw'],[1,'slits','slit0'],
  [1,'slits','slit1'],[0,'glass','draw'],[1,'slits','slit1'],[1,'slits','slit2'],[0,'glass','draw'],[1,'slits','slit0'],[0,'glass','silver'],[1,'farLens','secure']];
