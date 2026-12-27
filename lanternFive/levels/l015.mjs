import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('pocket','雨衣双兜',[0,-4.13,-1.83,1.49,5.6]),prop('coat','肩钩和袖筒',[1,0,-2.97,2.02,7.36]),
  prop('pegs','池边圆榫',[0,4.22,-1.63,1.21,5.16,.56])];
const ending='蓝天顺着袖子铺到莲池边，檐下多了一条单向滑道。';
const state={pocket:0,strap:false,hung:false,cuff:false,elbow:false,studs:0,flat:false,ready:false};
function pocket(s){
  return page(s.strap?'宽带摊在衣摆下，袋底兜成软踏脚。':'鼓鼓的兜里藏着一小片晴天。',
    '左边缝线裂开，右边是双排包边。透过内衬能看到一条宽带。',s.strap?[]:[
    ['crack','翻左兜',{pocket:1},'脚从袋底漏出来，鞋尖露在外头。'],['seam','翻右兜',{pocket:2},'双排缝线托住了脚，里衬露出一条带子。'],
    s.pocket===2&&['belt','抽出宽带',{strap:true},'带子铺开了，两个圆眼沾着水。']]);
}
function coat(s){
  const climb=s.strap?['climb','攀住衣架',{hung:true},'肩钩搭住袖子，能松开手了。']:fail('climb','够衣架','还差一只脚的高度。');
  const elbow=s.cuff?['elbow','松肘扣',{elbow:true},'袖子从头顶一直垂到池边。']:fail('elbow','松肘扣','扣子只转了半圈，外层还勒在上面。');
  const pull=s.studs===3?['smooth','抻平袖缝',{flat:true},'蓝色的袖缝拉成一条直线。']:fail('smooth','抻平袖缝','宽带那头打滑，袖缝又拧了回去。');
  return page(s.hung?'手臂搭在了衣架上。':'衣架挂在高高的木檐下。','袖口扣带压在肘扣上面。袖缝翻到里侧时会把布筒拧紧。',s.hung?[
    !s.cuff&&['cuff','挑开袖口带',{cuff:true},'压在外面的扣带松开了。'],!s.elbow&&elbow,s.elbow&&!s.flat&&pull]:[climb]);
}
function pegs(s){
  const fix=(name,bit)=>!(s.studs&bit)&&['peg'+bit,`扣${name}榫`,{studs:s.studs|bit},`宽带套紧了${name}边的圆榫。`];
  return page(s.flat?'袖口铺成了一条蓝路。':'两枚圆榫露在栏杆外面。','带上两个圆眼的间距，刚刚好够到两枚榫。',s.elbow?[
    fix('左',1),fix('右',2),s.flat&&!s.ready&&['sit','坐到肩头',{ready:true},'袖子受住重量，底下就是莲池。'],s.ready&&win('slide','滑出袖口',ending)]:[]);
}
export const level=workshop({id:15,title:'雨衣口袋',place:'雨衣外廊',sites,ending},state,{pocket,coat,pegs});
export const route=[[0,'pocket','seam'],[0,'pocket','belt'],[1,'coat','climb'],[1,'coat','cuff'],[1,'coat','elbow'],[0,'pegs','peg1'],
  [0,'pegs','peg2'],[1,'coat','smooth'],[0,'pegs','sit'],[0,'pegs','slide']];
