const path=require('node:path');
// 只在四版装配时替换游戏入口。扩展模块自身仍能导入三版的原始房间和控件。
function sessionBinding(entries=['core/session.mjs'],line=false){
  const aliases=new Map(entries.map(name=>[path.resolve(__dirname,'..',name),path.resolve(__dirname,name)]));
  aliases.set(path.resolve(__dirname,'../link/network.mjs'),path.resolve(__dirname,'android/guard.mjs'));
  aliases.set(path.resolve(__dirname,'../../lanternBox/view/surroundings.mjs'),path.resolve(__dirname,'view/surroundings.mjs'));
  if(line){
    const replace=(src,dest)=>aliases.set(path.resolve(__dirname,src),path.resolve(__dirname,'line',dest));
    replace('edition.mjs','edition.mjs');
    replace('../core/gifts.mjs','gifts.mjs');
    replace('../core/voyage.mjs','voyage.mjs');
    replace('../levels/letters.mjs','letters.mjs');
    replace('../ui/toys.mjs','toys.mjs');
    replace('../ui/weather.mjs','weather.mjs');
    replace('view/specimens.mjs','specimens.mjs');
    replace('view/instruments.mjs','instruments.mjs');
    for(let n=1;n<=5;n++)replace(`../levels/s00${n}.mjs`,`scenes/s00${n}.mjs`);
  }
  return {name:'casebook',setup(build){
    build.onResolve({filter:/\.mjs$/},args=>{
      const next=aliases.get(path.resolve(args.resolveDir,args.path));
      if(next&&args.importer!==next)return {path:next};
    });
  }};
}
exports.sessionBinding=sessionBinding;
