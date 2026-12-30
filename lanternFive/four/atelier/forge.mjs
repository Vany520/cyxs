import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pack} from './pack.mjs';

const [output,...flags]=process.argv.slice(2);
const workshop=flags.includes('--line')?join(import.meta.dirname,'../line/atelier'):import.meta.dirname;
const directory=join(workshop,'source'),models={},report=[];
if(!output)throw Error('node lanternFive/four/atelier/forge.mjs <母版输出目录> [--preview]');
const target=resolve(output),preview=flags.includes('--preview');
const version=execFileSync('sculta',['--version'],{encoding:'utf8',windowsHide:true}).trim();
mkdirSync(target,{recursive:true});
function evaluate(file,glb){
  const args=['eval','--strict','--no-fs','--scene','--json','--smooth','42','--out',glb];
  if(preview)args.push('--critique','--profile','visual','--render',glb.replace(/\.glb$/,'.png'),'--size','800','--aa');
  const text=execFileSync('sculta',[...args,file],{encoding:'utf8',windowsHide:true,maxBuffer:32*1024*1024});
  const result=JSON.parse(text);
  if(!result.ok||result.boolean_approximate)throw Error(file+': '+result.text);
  for(const [name,part] of Object.entries(result.parts)){
    if(!part.watertight||part.non_manifold_edges||part.degenerate_faces||!part.consistent_winding)
      throw Error(`${file}: ${name}: ${JSON.stringify(part)}`);
  }
  return result;
}
for(const name of readdirSync(directory).filter(f=>f.endsWith('.sculta')).sort()){
  const id=name.slice(0,-7),file=join(directory,name),glb=join(target,id+'.glb');
  const source=createHash('sha256').update(readFileSync(file)).digest('hex');
  const {lint,parts,warnings}=evaluate(file,glb),raw=readFileSync(glb);
  const model=await pack(raw,source);
  models[id]=JSON.stringify(model);
  report.push({id,source,parts:Object.keys(parts).length,triangles:model.triangles,bytes:raw.length,
    packed:models[id].length,warnings,findings:lint?.findings});
  console.log(id,model.pieces.length,model.triangles,raw.length,'->',models[id].length);
}
const table=Object.entries(models).map(([id,data])=>`${JSON.stringify(id)}:${data}`).join(',\n');
writeFileSync(join(workshop,'castings.json'),`{\n${table}\n}\n`);
writeFileSync(join(target,'catalog.json'),JSON.stringify({version,report},null,2));
