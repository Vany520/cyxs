import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {assets,serve} from './core/http.mjs';
import {attachRooms} from './link/rooms.mjs';
import {bindAddress,webServer} from './link/network.mjs';
import {simulator} from './core/session.mjs';

const defaultPort=19643,maxPort=65535;
function launch(){
  const args=process.argv.slice(2),host=bindAddress(args);
  const port=Number(process.env.PORT??defaultPort);
  if(!Number.isInteger(port)||port<0||port>maxPort)throw Error('PORT 无效');
  const data=readFileSync(join(dirname(process.argv[1]),'index.html'),'utf8');
  const {server,protocol}=webServer(serve(assets(data)),host,args);
  server.once('error',e=>{
    console.error(e.code==='EADDRINUSE'?`本机端口 ${port} 已占用，可以另设 PORT。`:e.message);process.exitCode=1;
  });
  server.listen(port,host,()=>{
    const closeRooms=attachRooms(server,simulator,host);
    console.log(`成影相随 · 同行 ${protocol}://${host}:${server.address().port}/`);
    const close=()=>{closeRooms();server.close()};
    process.once('SIGINT',close);process.once('SIGTERM',close);
  });
}
try{launch()}catch(error){console.error(error.message);process.exitCode=1}
