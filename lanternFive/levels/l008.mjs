import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('stove','挡热片与背灯',[0,-4.09,-1.77,1.44,5.65]),prop('crease','窗画和折痕',[1,0,-2.92,1.39,6.2,.65]),
  prop('roller','宽压辊',[1,4.03,-1.92,1.41,5.3]),prop('seal','小掌印与纸条',[0,-3.78,1.63,1.03,5.1,.71])];
const state={cover:true,line:0,lamp:false,dot:0,warm:false,hand:false,ink:false,strip:false};
const ending='回信另装一封，窗下留着一红一黑两道掌印。来时那封还在手账里。';
const sentence='“要是天黑得太快，就敲两下。我把窗给你留着。”';
function warm(s){
  if(s.line!==1)return fail('heat','夹稳温烘','铜板上只印出半扇歪窗。');
  if(s.dot!==2)return fail('heat','夹稳温烘',s.dot?'两段闩一高一低，薄纸没有贴平。':'折页翘起，字迹一闪就没了。');
  return ['heat','夹稳温烘',{warm:true},sentence];
}
function stove(s){
  return page(s.warm?sentence:s.cover?'半扇蜡笔窗从铜片下露出来。':'有个孩子把窗画歪了。','炉边那幅旧画，窗闩横过两扇窗，和下面的窗框齐平。',[
    s.cover&&['shield','挪开挡热片',{cover:false},'月牙纸模压在铜板上，下面有两只掌印。'],
    !s.cover&&!s.lamp&&['light','贴近背灯',{lamp:true},'墨线透过纸背，能看清两层窗闩。'],s.lamp&&!s.warm&&warm(s)]);
}
function crease(s){
  const text=s.line!==1?'右半扇藏在折层里。':!s.lamp?'窗框合在一起，看不清里面。':s.dot===1?'一截闩在上，一截在下。':s.dot?'闩沿下框接成一线。':'点线两边各画了一截窗闩。';
  return page(text,'浅沟是实线，另一道是断续的点。点线两面都画有完整的窗框。',s.warm||s.cover?[]:[
    ['inside','实线内折',{line:1},'右半扇窗露出来了，两枚掌印碰在一起。'],['outside','实线外折',{line:2,dot:0},'只剩左半窗，右边一片白。'],
    s.line===1&&['under','点线内翻',{dot:1},s.lamp?'闩的两半分居上下。':'窗格完整了。'],
    s.line===1&&['over','点线外翻',{dot:2},s.lamp?'下框多出一根完整的闩。':'窗格完整了。']]);
}
function roller(s){
  const roll=s.hand?['wideInk','沿大印滚辊',{ink:true},'黑掌印落在红掌印旁，窄条上多了两笔。']:fail('wideInk','沿大印滚辊','纸页没被小印压住，滚到一半歪了。');
  return page(s.ink?'弹簧压着信封口。':'一只宽辊悬在两枚旧印前。','辊宽正好对上大印，封口压着一截窄纸。',[
    s.warm&&!s.ink&&roll,s.warm&&!s.ink&&fail('slimInk','贴窄边滚','辊面一半悬空，印出一道浅边。'),
    s.ink&&(s.strip?win('closeMail','合起信封',ending):fail('closeMail','合起信封','窄纸还露在外面，封口没有合拢。'))]);
}
function seal(s){
  return page(s.hand?'红印压牢了纸角。':'铜座上有一枚小手印。','窄条从掌根下穿过，末端钻进压辊。',[
    s.warm&&!s.hand&&['palm','按下小印',{hand:true},'一枚红印按住了纸角。'],
    s.ink&&!s.strip&&['slip','抽出窄纸',{strip:true},'平直的一笔，回弯的一笔，一起夹进手账。']]);
}
export const level=workshop({id:8,title:'一封暖信',place:'火炉印台',sites,ending},state,{stove,crease,roller,seal});
export const route=[[0,'stove','shield'],[1,'crease','inside'],[0,'stove','light'],[1,'crease','over'],[0,'stove','heat'],
  [0,'seal','palm'],[1,'roller','wideInk'],[0,'seal','slip'],[1,'roller','closeMail']];
