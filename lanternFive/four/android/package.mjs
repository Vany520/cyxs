import * as fs from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {randomBytes,createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {appOrigin} from './addresses.mjs';

// 独立的 Android SDK 构建，不需要 IDE、调试设备或在线依赖。
const [game,output,keyFolder]=process.argv.slice(2);
const line=process.argv.includes('--line');
if(!game||!output||!keyFolder)throw Error('node package.mjs <游戏目录> <APK 输出文件> <私人测试签名目录>');
const {JAVA_HOME,ANDROID_HOME,ANDROID_BUILD_TOOLS}=process.env;
if(!JAVA_HOME||!ANDROID_HOME)throw Error('JAVA_HOME and ANDROID_HOME required');
const src=import.meta.dirname,apk=resolve(output),keys=resolve(keyFolder);
const tools=ANDROID_BUILD_TOOLS||join(ANDROID_HOME,'build-tools','35.0.0');
const jar=join(ANDROID_HOME,'platforms','android-35','android.jar');
const temp=fs.mkdtempSync(join(tmpdir(),'cyxs4-')),classes=join(temp,'classes');
const assets=join(temp,'assets'),dex=join(temp,'dex'),verify=join(temp,'verified');
const exe=process.platform==='win32'?'.exe':'';
const jdk=name=>join(JAVA_HOME,'bin',name+exe),tool=name=>join(tools,name+exe);
const env={...process.env};
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const run=(cmd,args,cwd=temp)=>execFileSync(cmd,args,{env,cwd,windowsHide:true,encoding:'utf8'});
const java=(name,args)=>run(jdk('java'),['-jar',join(tools,'lib',name+'.jar'),...args]);
const res=join(temp,'resources.zip'),base=join(temp,'letters.apk'),aligned=join(temp,'aligned.apk');
const key=join(keys,'letters.p12'),password=join(keys,'pass.txt');

function resources(){
  for(const path of [classes,assets,dex,verify,dirname(apk)])fs.mkdirSync(path,{recursive:true});
  if(!fs.readFileSync(join(src,'src','Letters.java'),'utf8').includes(`"${appOrigin}"`))throw Error('APK origin mismatch');
  const page=resolve(game,'index.html');
  if(fs.readFileSync(page,'utf8').includes('成影相随 4.1 · 末班邮车')!==line)throw Error('APK 版本与游戏内页不符，请检查 --line');
  fs.copyFileSync(page,join(assets,'index.html'));
  run(tool('aapt2'),['compile','--dir',join(src,'res'),'-o',res]);
  const version=line?['--replace-version','--version-code','40100','--version-name','4.1.0']:[];
  run(tool('aapt2'),['link','-o',base,'-I',jar,'--manifest',join(src,'AndroidManifest.xml'),...version,'-A',assets,res]);
}
function compile(){
  const folder=join(src,'src');
  const files=fs.readdirSync(folder).filter(n=>n.endsWith('.java')).map(n=>join(folder,n));
  run(jdk('javac'),['-J-Duser.language=en','-encoding','UTF-8','--release','8','-proc:none','-classpath',jar,'-d',classes,...files]);
  const code=join(temp,'app.jar');
  run(jdk('jar'),['cf',code,'-C',classes,'.']);
  run(jdk('java'),['-cp',join(tools,'lib','d8.jar'),'com.android.tools.r8.D8',
    '--min-api','26','--release','--lib',jar,'--output',dex,code]);
  run(tool('aapt'),['add',base,'classes.dex'],dex);
  run(tool('zipalign'),['-p','4',base,aligned]);
}
function sign(){
  fs.mkdirSync(keys,{recursive:true,mode:0o700});
  if(!fs.existsSync(password))fs.writeFileSync(password,randomBytes(32).toString('hex'),{mode:0o600,flag:'wx'});
  env.LETTERS_PASS=fs.readFileSync(password,'utf8').trim();
  if(!fs.existsSync(key))run(jdk('keytool'),['-genkeypair','-alias','letters','-keyalg','RSA','-keysize','3072',
    '-storetype','PKCS12','-validity','7500','-keystore',key,'-storepass:env','LETTERS_PASS','-dname','CN=Lantern Local Preview']);
  java('apksigner',['sign','--ks',key,'--ks-pass','env:LETTERS_PASS','--v4-signing-enabled','false','--out',apk,aligned]);
  delete env.LETTERS_PASS;
}
function inspect(){
  const signature=java('apksigner',['verify','--verbose','--print-certs',apk]);
  run(tool('zipalign'),['-c','-p','4',apk]);
  const manifest=run(tool('aapt2'),['dump','badging',apk]);
  run(jdk('jar'),['xf',apk,'assets/index.html','classes.dex'],verify);
  const inside=join(verify,'assets','index.html');
  if(digest(inside)!==digest(resolve(game,'index.html')))throw Error('Game bytes differ');
  if(digest(join(verify,'classes.dex'))!==digest(join(dex,'classes.dex')))throw Error('DEX bytes differ');
  if(!manifest.includes("launchable-activity: name='studio.lantern.letters.Letters'"))throw Error('No Android launcher');
  if(line&&!manifest.includes("versionCode='40100' versionName='4.1.0'"))throw Error('APK 版本未更新');
  const report={apk,bytes:fs.statSync(apk).size,sha256:digest(apk),html:digest(inside),inside,signature,manifest};
  fs.writeFileSync(join(temp,'result.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({result:join(temp,'result.json'),inside,bytes:report.bytes,sha256:report.sha256}));
}
resources();compile();sign();inspect();
