const {build}=require('esbuild');
const {createRequire}=require('node:module');
const {resolve}=require('node:path');
const {sessionBinding}=require('../../binding.cjs');
async function runtime(remake=true){
  const resolveDir=resolve(__dirname,'../..');
  const src=`export * from './core/session.mjs';export * from '../core/checkpoint.mjs';
    export * from './story/letters.mjs';export * from './story/index.mjs';
    export * from './edition.mjs';export * from './story/margins.mjs';
    export * from './story/voices.mjs';export * from './story/tools.mjs';
    export * from '../core/voyage.mjs';export * from '../core/gifts.mjs';
    export {isLetter,story as letterInfo} from '../levels/letters.mjs';`;
  const result=await build({stdin:{contents:src,resolveDir},platform:'node',format:'cjs',bundle:true,write:false,
    plugins:[sessionBinding(['core/session.mjs','core/souvenirs.mjs'],remake)]});
  const mod={exports:{}};
  // 与交付时相同的装配和 Node 目标，不向实际游戏暴露测试入口。
  const run=require('node:vm').compileFunction(result.outputFiles[0].text,['module','exports','require']);
  run(mod,mod.exports,createRequire(__filename));return mod.exports;
}
module.exports={runtime};
