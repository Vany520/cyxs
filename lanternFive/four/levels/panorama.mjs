import {T,bake,box,group,star,rod} from '../../../lantern100/view/craft.js';
import {compass,finish,lit,ice,copper} from './compass.mjs';
import {atticStage} from './clockwork.mjs';
import {rainStage} from './raincourt.mjs';
import {bayStage} from './harbour.mjs';
import {fairStage} from './parade.mjs';
import {rooftopStage} from './gables.mjs';

const subjects=[null,'天窗下的双齿门','悬篮卷扬架','砖砌烟囱群','铜铃回廊','秤井双吊斗','印版格仓','日历擒纵轮','铆炉风口','月相遮片','天文拱顶',
  '倒垂藤廊','屋后红雨布','接驳水车','西杯泉池','肩钩晒衣架','绿帘月窗','折顶花房','绯白四帆','竹管回音墙','风塔引水渠',
  '刻度连桥','渔网悬礁','红帆试航','低滩拦潮网','五塔沙堡','礁上邮灯','绿帆返港','并列水门','鸣潮涡道','双轨吊钩',
  '双星序厅','六舱转车','绞糖穗','泡泡试音场','低飞纸翼','分信五格','纸鸢架','双臂吊轮','低棚车街','星斗轮台',
  '双层晾衣台','织圈窗','齐齿布巷','反向暗箱','乌瓦星轨','玩偶提篮','逆光花布','高架货梯','双环日盘','信件归港'];
const roofed=new Set([2,4,5,6,7,8,10,16,22,29]);
const hues=[['#1c2351','#6281b5','#f9a774','#564267'],['#4a89a6','#addbd4','#ffedb5','#467985'],
  ['#255d94','#70c9e0','#fff0c6','#357c94'],['#313064','#b56d87','#ffd397','#583761'],['#32396c','#c77583','#ffbf81','#503958']];
const skies=new Map();
function dye(hue){
  if(skies.has(hue))return skies.get(hue);
  const paint=new T.MeshBasicMaterial({color:0x79acc5,side:T.BackSide,fog:false});
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
    const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,1024);
    const palette=hues[hue];
    for(const [i,t] of [0,.392,.506,.71].entries())sky.addColorStop(t,palette[i]);
    c.fillStyle=sky;c.fillRect(0,0,2048,1024);
    if([0,3,4].includes(hue))for(let i=0;i<454;i++){
      c.fillStyle=i%2?'#ffe993c9':'#f2feffb2';
      c.fillRect((i*373.3)%2048,(i*71.03)%476,1+i%3,1+i%3);
    }
    c.fillStyle='#fff6cd';c.beginPath();c.arc(520,427,27,0,2*Math.PI);c.fill();
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    paint.map=map;paint.color.setHex(0xffffff);
  }
  skies.set(hue,paint);return paint;
}
function atmosphere(root,hue){
  const sky=new T.Mesh(new T.SphereGeometry(83,56,28),dye(hue));
  sky.name='天际';sky.raycast=()=>{};root.add(sky);
}
function skyline(parent,{north,ceiling},chapter){
  for(let i=-4;i<=4;i++){
    const x=3.66*i,y=1.056+Math.cos(i*1.297)*1.72;
    if(chapter===1||chapter===2)continue;
    box(north,chapter===4?0x534260:0x434f79,[[x,y-4.42,-10.988],[3.594,8.83,3.105]]);
    for(let k=-1;k<=1;k++)box(north,k?lit:ice,[[x+k*.722,y-.946,-9.418],[.315,.624,.083]]);
  }
  if(chapter!==3&&chapter!==4)return;
  for(let k=-3;k<=3;k++){
    const x=3.148*k,y=6.35+.897*Math.sin(k*4.13);
    star(north,k%2?lit:ice,[[x,y,-8.61],k%2?.134:.228]);
  }
}
function weather(root,id){
  const rain=[11,12,15,17,19].includes(id),sunlit=!rain&&id>=11&&id<=28;
  const cloud=group(root,'风中微粒');
  for(let i=0;i<(rain?116:34);i++){
    const x=6.637*Math.sin(i*269.1+id),z=5.111*Math.cos(i*113.7);
    const y=i*7.6673%10-1;
    if(rain)rod(cloud,ice,[[x,y,z],[x-.039,y-.205,z],.008,4]);
    else box(cloud,sunlit?copper:lit,[[x,y,z],[.019,.026,.017]]);
  }
  finish(cloud);
  return t=>{
    cloud.position.y=rain?-(t*4.8%2.6):.41*Math.sin(t*1.37);
    cloud.position.x=.37*Math.cos(t*.88);
  };
}
const artists=[atticStage,rainStage,bayStage,fairStage,rooftopStage];
export function environment(root,level){
  const {id}=level,chapter=Math.floor((id-1)/10);
  if(id===1)return ()=>{};
  const g=group(root,'环景'),walls=compass(g,level);
  g.userData.landmark=subjects[id];
  const assemble=id===16?atticStage:artists[chapter];
  const dynamics=assemble(walls,id),breeze=weather(g,id);
  atmosphere(g,chapter);
  if(!roofed.has(id))skyline(g,walls,chapter);
  for(const side of Object.values(walls))finish(side);
  return ctx=>{
    const t=ctx.calm?0:ctx.time;breeze(t);dynamics?.(t,ctx);
  };
}
