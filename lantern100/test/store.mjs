import assert from 'node:assert/strict';
import {test} from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {appendFileSync,copyFileSync,mkdtempSync,renameSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openStore} from '../server/store.mjs';
import {validCode,version} from '../core/rules.mjs';

function fresh(t){
  const dir=mkdtempSync(join(tmpdir(),'lantern100-test-'));
  const store=openStore(dir,{initialize:true});t.after(()=>store.dispose());
  return {dir,store,db:join(dir,'rooms.sqlite'),log:join(dir,'issued.log')};
}
const entry=(room,ms,extra={})=>({version,room,level:'open-window',round:1,ms,names:['怡怡','月月'],...extra});
test('空目录未明确首次初始化、数据库孤立、日志孤立均拒发号',t=>{
  const blank=mkdtempSync(join(tmpdir(),'lantern100-empty-'));assert.throws(()=>openStore(blank),/storage/);
  for(const file of ['db','log']){
    const f=fresh(t);f.store.issue();f.store.dispose();renameSync(f[file],f[file]+'.held');
    assert.throws(()=>openStore(f.dir,{initialize:true}),/storage/);
  }
});
test('同一数据卷限一个写实例，封存退出和进程中断后的活动号，不能回收',t=>{
  const {store,db,dir}=fresh(t);assert.throws(()=>openStore(dir),/storage/);
  const issued=Array.from({length:24},()=>store.issue());assert.equal(issued[0],'1000000');
  assert.equal(new Set(issued).size,24);store.close(issued[0]);store.dispose();
  const next=openStore(dir);assert.equal(next.issue(),'1000024');next.dispose();
  const inspect=new DatabaseSync(db,{readOnly:true});
  try{assert.equal(inspect.prepare('SELECT COUNT(*) AS n FROM rooms WHERE closed=1').get().n,24)}
  finally{inspect.close()}
});
test('旧库备份配合最新独立日志恢复，下一号高于两边的上界',t=>{
  const {store,dir,db}=fresh(t);store.issue();store.dispose();
  const old=join(dir,'old.sqlite');copyFileSync(db,old);
  const live=openStore(dir);live.issue();live.issue();live.dispose();copyFileSync(old,db);
  const restored=openStore(dir);try{assert.equal(restored.issue(),'1000003')}finally{restored.dispose()}
});
test('日志丢失、运行中改写、日志和库不配套、旧日志截短都不得回退为随机号',t=>{
  const a=fresh(t),b=fresh(t);a.store.issue();b.store.issue();b.store.dispose();
  appendFileSync(a.log,'broken');assert.throws(()=>a.store.issue(),/storage/);a.store.dispose();
  assert.throws(()=>openStore(a.dir),/storage/);copyFileSync(b.log,a.log);assert.throws(()=>openStore(a.dir),/storage/);
  const c=fresh(t);c.store.issue();const earlier=join(c.dir,'early.log');copyFileSync(c.log,earlier);
  c.store.issue();renameSync(c.log,c.log+'.lost');assert.throws(()=>c.store.issue(),/storage/);c.store.dispose();
  copyFileSync(earlier,c.log);assert.throws(()=>openStore(c.dir),/storage/);
});
test('判定 19 位上限不丢精度，超过有符号 64 位停止发号',t=>{
  const {store,db,dir}=fresh(t);store.issue();store.dispose();
  const client=new DatabaseSync(db);
  client.prepare('INSERT INTO rooms(code,closed) VALUES (?,1)').run(9223372036854775806n);client.close();
  const full=openStore(dir);
  try{
    assert.equal(full.issue(),'9223372036854775807');assert.throws(()=>full.issue(),/storage/);
    assert.equal(validCode('9223372036854775808'),false);assert.equal(validCode('0000000'),false);
  }finally{full.dispose()}
});
test('同一轮幂等，同一关与房间只取最快；同昵称另一房保留，同毫秒先到优先',t=>{
  const {dir,store}=fresh(t),a=store.issue(),b=store.issue();
  store.best(entry(a,1201));store.best(entry(a,3));store.best(entry(b,1050,{names:['同名','月月']}));
  store.best(entry(a,1050,{round:2}));store.best(entry(a,1530,{round:3}));
  store.best(entry(b,555,{round:2,level:'pig-quilt'}));
  store.best(entry(a,64,{version:'other'}));store.dispose();
  const next=openStore(dir);
  try{
    assert.deepEqual(next.board('open-window'),[{ms:1050,names:['同名','月月']},{ms:1050,names:['怡怡','月月']}]);
    assert.deepEqual(next.board('pig-quilt'),[{ms:555,names:['怡怡','月月']}]);assert.deepEqual(next.board('tide-shell'),[]);
  }finally{next.dispose()}
});
test('11 房只显示 10 条，房号与内部键不进入榜单，日志仅含发号信息',t=>{
  const {store,log}=fresh(t);
  for(let n=0;n<11;n++)store.best(entry(store.issue(),3000-n,{names:['同名一','同名二']}));
  const rows=store.board('open-window');assert.equal(rows.length,10);assert.equal(rows[0].ms,2990);assert.equal(rows[9].ms,2999);
  assert.ok(rows.every(r=>Object.keys(r).sort().join()==='ms,names'));
  assert.doesNotMatch(readFileSync(log,'utf8'),/同名|open-window/);
  assert.throws(()=>store.best(entry('5000000',6)),/storage/);
});
