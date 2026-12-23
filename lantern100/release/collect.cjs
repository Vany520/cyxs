const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {levels,chapters,num}=require('../core/book.mjs');
const {items}=require('../core/format.mjs');
const {version}=require('../core/rules.mjs');

if(!process.argv[2])throw Error('请指定已导出模型与章节原图的目录');
const base=path.resolve(process.argv[2]),local=(...suffix)=>path.join(base,...suffix);
const evidence=path.resolve(__dirname,'../../dist/check100');
const read=file=>fs.readFileSync(file,'utf8');
const parsed=file=>JSON.parse(read(file));
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const inventory=parsed(local('场景与道具建模','inventory.json'));
const split=fs.readdirSync(path.join(evidence,'sequence')).filter(f=>/^\d{3}-\d+-\w+\.webp$/.test(f));
const frames={hug:'牵手',spin:'转圈',toss:'抛接',land:'落地',pull:'拉回',together:'汇合'};
const icons=Object.fromEntries(['play','orbit','x'].map(k=>[k,read(path.join(__dirname,'../../lantern3d/lucide/icons/'+k+'.svg'))]));
const manifest=parsed(path.join(evidence,'verification.json'));
function validate(){
  assert.equal(manifest.version,version);assert.ok(manifest.finished&&manifest.tests.every(t=>t.status===0));
  assert.ok(['portrait','speed','sequence','stills','end-sheets'].every(name=>manifest.tests.some(t=>t.name===name)));
  for(const [name,info] of Object.entries(manifest.files))assert.equal(digest(local('游戏',name)),info.sha256,name);
  assert.equal(inventory.length,levels.length+Object.keys(items).length);
  for(const record of inventory)assert.equal(digest(local('场景与道具建模',record.file)),record.hash,record.name);
  const actors=parsed(local('角色建模','stats.json'));
  assert.equal(actors.length,2);
  for(const {name,tail,clips} of actors){
    assert.equal(tail[0],0);assert.equal(clips.length,8);
    const file=name+'.glb';
    assert.equal(digest(local('角色建模',file)),digest(path.join(evidence,'portrait',file)),name);
  }
  const shots=parsed(path.join(evidence,'render.json'));assert.deepEqual(shots.map(s=>s.id),levels.map(l=>l.id));
}
function copy(file,folder){
  const name=path.basename(file);fs.mkdirSync(local(folder),{recursive:true});
  fs.copyFileSync(path.join(evidence,file),local(folder,name));return folder+'/'+name;
}
function steps(l){
  if(l.event==='boat')return ['怡怡 · 左桨　月月 · 右桨。合划穿过六道灯门，分岔时可选荷灯湾或星鱼湾。'];
  if(l.event==='spin')return ['月月取绳钩，两人牵手入环。怡怡抱转后放手，月月在星台上抛钩接回怡怡。'];
  const rows=l.rounds.map((r,k)=>{
    const action=i=>{
      const task=r.tasks[i],pickup=task.item?'拿起'+items[task.item]+'，':'';
      return (i?'月月':'怡怡')+' · '+pickup+task.title;
    };
    const first=r.lead===2?0:r.lead;
    return `<b>第 ${k+1} 段</b>　${action(first)}${r.lead===2?'　↔　':'　→　'}${action(1-first)}`;
  });
  if(l.event==='quilt')rows.push('枕头接住被角，怡怡把小猪抱回床中央。');
  if(l.event==='farewell')rows.push('双方都收好信物，列车才出发。');
  rows.push('终点 · '+l.goal);return rows;
}
function record(l){
  const n=num(l.index),model=inventory.find(x=>x.type==='场景'&&x.id===l.id).file;
  const open=copy('stills/'+n+'.webp','关卡实拍'),end=copy('stills/'+n+'-end.webp','关卡实拍');
  const stills=split.filter(f=>f.startsWith(n+'-')).flatMap(f=>{
    const key=f.split('-')[2].split('.')[0],file=copy('sequence/'+f,'关键分镜');
    if(key==='open'||key==='end')return [];
    return [[frames[key]||'动作 '+key.slice(6),file]];
  });
  const {name,kind,rank,ch,index,line}=l;
  return {name,kind,rank,ch,index,line,n,model,open,end,stills,sequence:steps(l)};
}
function collect(){
  validate();
  const originals=fs.readdirSync(local('章节效果图'));
  const parts=chapters.map(c=>{
    const source=originals.find(f=>f.startsWith(c.art+'-'));assert.ok(source,c.art);
    for(const suffix of ['','-end']){
      if(c.ch%2===0)copy(`sheet-${num(10*c.ch+1)}${suffix}.jpg`,'实拍总览');
    }
    return {...c,source:'章节效果图/'+source};
  });
  const data=JSON.stringify({chapters:parts,levels:levels.map(record),icons}).replace(/<\/script/gi,'<\\/script');
  const page=read(path.join(__dirname,'catalog.html')).replace('/*manifest*/',()=>data);
  fs.writeFileSync(local('百关图鉴.html'),page);
  const studio='游戏/offline.html#studio';
  fs.writeFileSync(local('角色展台.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <title>成影相随 · 角色展台</title><meta http-equiv="refresh" content="0;url=${studio}">
    <a href="${studio}">打开角色展台</a></html>`);
  const samples=['touch-spin','touch-toss','touch-relay','touch-home','piano-answer','window-open','sea-win','pair-notes',
    'studio-yiyi-face-1280','studio-yueyue-face-1280','studio-yiyi-face-320','studio-yueyue-face-390','studio-orbit-844',
    'puzzle-390','studio-1280','studio-back-1280','studio-1280-38','board-390','fit-chat-844','fit-invite-320',
    '1366-home','390-home','atlas-1280','844-46','390-100','thumbs-chat','rotated-landscape'];
  for(const name of samples)copy(name+'.png','界面实测');
  for(const name of ['render','speed','verification'])copy(name+'.json','验证记录');
  fs.copyFileSync(path.join(__dirname,'../README.md'),local('试玩说明.md'));
  console.log('Catalog and verified materials',levels.length,'levels',split.length,'keyframes',samples.length,'screenshots');
}
collect();
