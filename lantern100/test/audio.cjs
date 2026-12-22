const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {offline,play,home,snap}=require('./browser.cjs');

function probe(){
  const native=window.AudioContext;
  window.notes=[];window.audioCount=0;
  window.AudioContext=class extends native{
    constructor(){
      super();window.audioCount++;
      const meter=this.createAnalyser(),data=new Float32Array(meter.fftSize);
      const send=AudioNode.prototype.connect,output=this.destination;
      AudioNode.prototype.connect=function(target,...args){
        if(target===output)send.call(this,meter);
        return send.call(this,target,...args);
      };
      window.peak=()=>{meter.getFloatTimeDomainData(data);return data.reduce((n,s)=>Math.max(n,Math.abs(s)),0)};
    }
    createOscillator(){
      const o=super.createOscillator(),start=o.start.bind(o);
      o.start=(...args)=>{window.notes.push(o.frequency.value);start(...args)};return o;
    }
  };
}
async function run(){
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    p.setDefaultTimeout(4000);const errors=[];p.check=()=>assert.deepEqual(errors,[]);p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(probe);await p.goto(offline);await play(p,54);await p.tap('#goal');await p.waitForSelector('#choices');
    await p.evaluate(()=>notes.length=0);await p.tap('[data-act=three]');await p.tap('[data-act=one]');
    const tones=await p.evaluate(()=>notes.map(Math.round));
    assert.ok(tones.includes(392)&&tones.includes(262),JSON.stringify(tones));
    await p.waitForFunction(()=>peak()>.0005);await p.tap('[data-act=call]');await p.tap('#swap');await p.tap('#goal');
    await p.waitForFunction(()=>document.getElementById('job').textContent==='踏响高音');await p.tap('#goal');
    await p.waitForSelector('#choices');await snap(p,'piano-answer');
    await p.tap('#audio');await p.waitForTimeout(360);assert.ok(await p.evaluate(()=>peak()<.0001));
    await p.tap('[data-act=one]');await p.tap('#audio');await p.tap('[data-act=three]');
    await p.waitForFunction(()=>peak()>.0005);await p.tap('[data-act=call]');await home(p);await play(p,54);
    assert.equal(await p.evaluate(()=>audioCount),1);assert.deepEqual(errors,[]);
    console.log('Web Audio: two distinct notes, non-silent, master mute, resume and single context');
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
