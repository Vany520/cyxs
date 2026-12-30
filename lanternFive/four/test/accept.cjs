const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {mkdirSync,readFileSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const {join,resolve}=require('node:path');
const {levels}=require('../core/session.mjs');

const ids=levels.map(l=>l.id).join(',');
const [app,logs,...groups]=process.argv.slice(2);
const apkPage=process.env.LETTERS_APK_PAGE;
const methods='1,2,3,5,7',samples=methods+',12,19,27,44,46,50';
const stamp=()=>['index.html','launch.cjs'].map(name=>createHash('sha256').update(readFileSync(join(app,name))).digest('hex'));
const checks={
  desktop:['rooms',ids],mobile:['rooms',ids,'touch'],duo:['duo',ids,...(apkPage?[apkPage]:[])],
  android:['android',apkPage],immersive:['immersive'],intent:['intent'],roam:['roam'],free:['unassisted'],trail:['trail'],closing:['close-book'],
  look:['look'],touchLook:['look','touch'],bearing:['bearing'],tour:['tour','all'],touchTour:['tour','all','mobile'],
  hands:['hands',methods],touchHands:['hands',methods,'touch'],
  palm:['palm','all'],touchPalm:['palm','all','touch'],
  trace:['trace',samples],touchTrace:['trace',samples,'touch'],
  evidence:['tactile','all'],touchEvidence:['tactile','all','touch'],
  first:['first-trip','all','desktop','quiet'],touchFirst:['first-trip','all','touch','quiet'],
  mouse:['on-site',ids],finger:['on-site',ids,'touch'],
  handle:['handle'],post:['post'],postSmall:['post','small'],
  layout:['layout'],field:['field'],branches:['branches'],desk:['desk'],beats:['duet-beats'],lens:['lens'],
  talk:['talk'],chatNotice:['chat-notice'],call:['call'],voiceView:['voice-view'],compact:['compact'],invitations:['invitations'],keepsake:['keepsake'],
  companions:['companions'],playtime:['playtime','duo'],network:['bandwidth']
};
const legacy=new Set(['talk','call','compact','invitations','keepsake','companions','playtime']);
const cutoff=45*60*1000;
function run(item){
  assert.ok(Object.hasOwn(checks,item),item);
  if(item==='android')assert.ok(apkPage,'缺少 APK 解包页 LETTERS_APK_PAGE');
  if(apkPage&&['android','duo'].includes(item)){
    assert.ok(readFileSync(apkPage).equals(readFileSync(join(app,'index.html'))),'APK 与网页不是同一版');
  }
  const [name,...extra]=checks[item],folder=resolve(logs,item);
  const borrowed=legacy.has(item),original=borrowed||item==='network';
  const script=resolve(__dirname,original?'../../test':'.',`${name}.cjs`);
  const args=borrowed?['-r',join(__dirname,'legacy.cjs')]:[];
  mkdirSync(folder,{recursive:true});
  const before=stamp(),start=Date.now();
  const child=spawnSync(process.execPath,[...args,script,resolve(app),folder,...extra],{
    windowsHide:true,timeout:cutoff,encoding:'utf8'
  });
  const info={item,stable:stamp().join()===before.join(),files:before,status:child.status,seconds:(Date.now()-start)/1000};
  if(apkPage&&['android','duo'].includes(item))info.fromApk=true;
  writeFileSync(join(folder,'result.json'),JSON.stringify(info,null,2));
  writeFileSync(join(folder,'console.log'),`${child.stdout}\n${child.stderr}`);
  console.log(item,info.status,info.seconds,'s');
  if(child.error||child.status!==0||!info.stable){
    console.error(child.error||child.stderr.slice(-1200));process.exitCode=1;
  }
}
assert.ok(app&&logs&&groups.length,'需提供游戏目录、验证目录、测试组');
for(const item of groups)run(item);
