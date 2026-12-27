import assert from 'node:assert/strict';
import test from 'node:test';
import {levels,number} from '../core/session.mjs';
import {available,chapter,chapters,optional,paths} from '../core/voyage.mjs';
import {names,newGift,play} from '../core/gifts.mjs';
import {trinket} from '../ui/trinkets.mjs';
const original=('退潮的木桩 螃蟹借道 瓶子里的风 一起挖到海 沙堡的门 海鸟来取信 码头解缆 水上邮差 贝壳留声机 灯船进坞 '+
  '云糖检票口 转起来的木马 糖丝拦路 泡泡会飞走 借你一双翅膀 分信台大冒险 纸飞机试飞 空中接力棒 草莓巡游 摩天轮顶的约定 '+
  '晾衣架开张 风从袖口钻进来 衣夹排排站 屋顶照相馆 会跑的线团 抱住晒好的鲨鱼 床单里的巷子 窗外收衣篮 跟着日影走 灯箱过屋脊').split(' ');

const places=['灯港阁楼','雨后花园','贝壳浅湾','发条游园会','风吹晒台'];
const prizes=('盐圈浮标 横行小夹 风瓶坠 小潮池 沙堡印模 羽毛书签 回旋缆盘 六灯小船 回声螺 吃水天平 '+
  '双星票夹 木马转盘 糖丝线轮 泡泡透镜 弹簧纸翅 回信邮戳 返航纸机 双座吊臂 草莓花车 轮顶观景盒 '+
  '伸缩衣架 鼓风袖章 咬合双夹 取景小窗 绕指线团 蓝鳍抱枕 折叠帐篷 提篮滑轮 日影表 屋脊灯匣').split(' ');
const sides=[2,3,15,19,22,26,33,34,44,45];
const joins={21:[20],22:[21],23:[21],24:[21],25:[24],26:[21],27:[23],28:[25,27],29:[21],30:[28,29],
  31:[30],32:[31],33:[31],34:[31],35:[31],36:[32],37:[35],38:[36,37],39:[36],40:[38,39],
  41:[40],42:[41],43:[41],44:[41],45:[41],46:[43],47:[42],48:[46],49:[47],50:[48,49]};
test('五章关号、题名和每一幕独有的回信与可玩纪念物',()=>{
  assert.equal(levels.length,50);
  assert.deepEqual(chapters,places);assert.deepEqual(optional,sides);
  assert.equal(new Set(levels.map(l=>l.letter)).size,50);
  assert.equal(new Set(levels.map(l=>names[l.id])).size,50);
  for(const [i,l] of levels.entries()){
    assert.equal(l.id,i+1);assert.equal(chapter(l.id),Math.floor(i/10));
    if(l.id>20)assert.equal(l.title,original[l.id-21]);
  }
});
test('第三至五章前置以百事索引为准；任缺一支不能提前开汇合处',()=>{
  for(const [key,req] of Object.entries(joins)){
    const id=Number(key);
    assert.ok(available(id,n=>req.includes(n)),key);
    for(const item of req)assert.equal(available(id,n=>n!==item),false,`${id} 缺 ${item}`);
  }
  assert.equal(available(51,()=>true),false);
});
test('三章奖励各有自己的图案；两位玩家任意一个先拿起都能留下可见变化',()=>{
  const initial=new Set();
  for(const {id} of levels.slice(20)){
    assert.equal(names[id],prizes[id-21]);
    const blank=trinket(newGift(id),0)[0];initial.add(blank);
    for(const seat of [0,1]){
      const g=newGift(id);let prev=blank;
      for(const actor of [seat,1-seat,0,0,1]){
        const [[key]]=trinket(g,actor)[2];assert.ok(play(g,actor,key));
        const [current,caption]=trinket(g,actor);assert.ok(caption);
        assert.doesNotMatch(current,/NaN|undefined|Infinity/);assert.notEqual(current,prev,names[id]);prev=current;
      }
    }
  }
  assert.equal(initial.size,prizes.length);
});
test('书铃可以夹最后一页，拒绝越界页码和变形字符串',()=>{
  const bell=newGift(4);assert.ok(play(bell,0,'pin:50'));
  for(const id of ['0','01','51','500','-1','x'])assert.equal(play(bell,1,`pin:${id}`),false);
  assert.equal(bell.page,50);
});
test('只走主线抵达檐梯，再沿信补完十条小径',()=>{
  const w={gifts:{}};
  for(let id=1;id<=50;id++){
    if(sides.includes(id))continue;
    assert.ok(paths(w).includes(id),number(id));w.gifts[id]={id};
  }
  assert.deepEqual(paths(w),sides);
  for(const id of sides)w.gifts[id]={id};
  assert.deepEqual(paths(w),[]);
});
