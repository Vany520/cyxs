const {spawnSync}=require('node:child_process');
const {mkdirSync,writeFileSync,readFileSync}=require('node:fs');
const {join,resolve}=require('node:path');
const {createHash}=require('node:crypto');
const {version}=require('../core/rules.mjs');
const root=resolve(__dirname,'../..'),out=join(root,'dist/check100');
const suite=['campaign','decisions','echo','lobby','memory','samples','solo','store','story','timing'];
const browsers=['actors','portrait','launch','board','gallery','browser','assets','journey','finale','postcard','audio','double','fit','mobile','online'];
const logs={version,node:process.version,started:new Date(),tests:[]};
const env={...process.env};delete env.SCENES;
const testFile=name=>'lantern100/test/'+name+'.cjs';
const manifest=join(out,'verification.json');
const save=()=>writeFileSync(manifest,JSON.stringify(logs,null,2));
function execute(label,args){
  const start=Date.now();
  const result=spawnSync(process.execPath,args,{env,cwd:root,encoding:'utf8',windowsHide:true,timeout:420000});
  const log={name:label,status:result.status,ms:Date.now()-start};
  logs.tests.push(log);
  if(result.status!==0){
    save();console.error(result.stdout,result.stderr||result.error);throw Error('未通过：'+label);
  }
  if(label==='rules'){
    log.count=Number(result.stdout.match(/^# pass (\d+)$/m)?.[1]);
    if(!log.count)throw Error('未找到测试用例数');
  }
  console.log(label,'OK',log.ms+'ms',log.count||'');save();
}
function verify(){
  mkdirSync(out,{recursive:true});
  execute('build',['lantern100/build.cjs']);
  execute('rules',['--test','--test-reporter=tap',...suite.map(name=>'lantern100/test/'+name+'.mjs')]);
  for(const name of browsers)execute(name,[testFile(name)]);
  if(process.argv.includes('--visual')){
    for(const name of ['stills','sequence','sheets'])execute(name,[testFile(name)]);
    execute('end-sheets',[testFile('sheets'),'--end']);
  }
  if(process.argv.includes('--speed')){
    env.LANTERN_BASELINE=join(root,'dist/lantern100-legacy-baseline');
    execute('legacy',['lantern3d/build.cjs',env.LANTERN_BASELINE]);
    execute('speed',[testFile('speed')]);
  }
  logs.files={};
  for(const name of ['index.html','offline.html','launch.cjs']){
    const bytes=readFileSync(join(root,'dist/lantern100',name));
    logs.files[name]={bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
  }
  logs.finished=new Date();save();console.log(version,'OK',logs.tests.length,'checks');
}
verify();
