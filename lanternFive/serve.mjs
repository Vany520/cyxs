import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {assets,serve} from './core/http.mjs';
import {attachRooms} from '../lanternBox/link/server.mjs';
import {simulator} from './core/session.mjs';

const host='127.0.0.1',defaultPort=19642,maxPort=65535;
function launch(){
  const port=Number(process.env.PORT??defaultPort);
  if(!Number.isInteger(port)||port<0||port>maxPort)throw Error('PORT 无效');
  const data=readFileSync(join(dirname(process.argv[1]),'index.html'),'utf8');
  const server=createServer(serve(assets(data)));
  server.once('error',e=>{
    console.error(e.code==='EADDRINUSE'?`本机端口 ${port} 已占用，可以另设 PORT。`:e.message);process.exitCode=1;
  });
  server.listen(port,host,()=>{
    const closeRooms=attachRooms(server,simulator);
    console.log(`成影相随 · 那封来自明天的信 http://${host}:${server.address().port}/`);
    const close=()=>{closeRooms();server.close()};
    process.once('SIGINT',close);process.once('SIGTERM',close);
  });
}
try{launch()}catch(error){console.error(error.message);process.exitCode=1}
