import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gainFor,placement,channelFor} from '../ui/audio.mjs';
import {ambience} from '../ui/weather.mjs';
import {levels} from '../core/session.mjs';
import {cue,sample} from '../ui/foley.mjs';

test('音量的中点为四分之一增益，零值真正静音，异常输入不会越界',()=>{
  for(const [slider,expected] of [[-4,0],[0,0],[50,.25],[100,1],[101,1],[NaN,0]]){
    assert.equal(gainFor(slider),expected);
  }
});
test('翻页和同材质的机关分开走界面与动作轨；书铃走实物轨',()=>{
  assert.equal(channelFor('page','paper'),'ui');assert.equal(channelFor('option','paper'),'motion');
  assert.equal(channelFor('page','bell'),'motion');assert.equal(channelFor('toy','cloth'),'motion');
  assert.equal(channelFor('canvas','gear'),'motion');assert.equal(channelFor('menu','tap'),'ui');
});
test('伙伴移到右边能辨方向，距离远时轻一些，转到书架背面左右翻转',()=>{
  const a={x:0,z:1},b={x:4,z:0},near=placement(a,a,0),far=placement(a,b,0);
  assert.equal(near.gain,1);assert.equal(near.pan,0);assert.ok(far.pan>0&&far.gain<1);
  assert.ok(placement(a,b,Math.PI).pan<0);assert.ok(placement(a,{x:20,z:20},0).gain>=.22);
});
test('各幕环境底纹不同，循环首尾回零，保留动作声的余量',()=>{
  const rate=16000,tracks=[];
  for(const {id} of levels){
    const data=ambience(id,rate);let energy=0,peak=0;
    for(const v of data){peak=Math.max(peak,Math.abs(v));energy+=v*v}
    const rms=Math.sqrt(energy/data.length);
    assert.ok(data.length>=rate*6&&data.length<=rate*14);
    assert.ok(peak<.21&&rms>.001&&rms<.033,`${id}: ${rms} / ${peak}`);
    assert.ok(Math.abs(data[0])+Math.abs(data.at(-1))<.0001);
    const track=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
    assert.ok(tracks.every(other=>!other.equals(track)),`${id} 重复环境声`);tracks.push(track);
  }
  assert.equal(tracks.length,levels.length);
});
test('每幕纪念物和实物都有能正常播放的短音效',()=>{
  const rate=16000,heard=new Set();
  for(const {id,sites} of levels){
    const commands=[{name:'toy',gift:id},...sites.map(({key})=>({name:'canvas',data:{type:'act',key}}))];
    for(const cmd of commands){
      const tone=cue({gifts:{},current:id},cmd);
      assert.ok(tone,`缺音效 ${id} ${cmd.name}`);
      if(heard.has(tone))continue;
      const data=sample(tone,rate);heard.add(tone);
      assert.ok(data.length>320&&data.length<=rate&&data.every(Number.isFinite));
    }
  }
  assert.ok(heard.size>=22);
});
test('同名的把手要发出当前材质的声音，安静时仍可重复验证短拟音',()=>{
  const tone=(current,key)=>cue({current,gifts:{}},{name:'canvas',data:{type:'act',key}});
  for(const [id,key,sound] of [[24,'dunes','sand'],[28,'starboard','paddle'],[29,'horn','shell'],
    [34,'bubbles','bubble'],[39,'float','wheel'],[44,'shutter','shutter'],[46,'balance','cloth'],[50,'box','clasp']]){
    assert.equal(tone(id,key),sound);
    const data=sample(sound,48000),peak=data.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
    assert.ok(peak>.015&&peak<.55);assert.ok(Math.abs(data[0])+Math.abs(data.at(-1))<.0002);
  }
});
