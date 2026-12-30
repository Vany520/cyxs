import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {assets,serve} from '../core/http.mjs';
import {attachRooms} from '../link/rooms.mjs';
import {bindAddress,webServer} from '../link/network.mjs';
import {simulator} from './core/session.mjs';
import {paced} from './core/pace.mjs';
import {port as fallback,edition,version} from './edition.mjs';

const port=Number(process.env.PORT??fallback),maxPort=65535;
function launch(){
  if(!Number.isInteger(port)||port<0||port>maxPort)throw Error('PORT 无效');
  const args=process.argv.slice(2),host=bindAddress(args);
  const data=readFileSync(join(dirname(process.argv[1]),'index.html'),'utf8');
  const {server,protocol}=webServer(serve(assets(data)),host,args);
  server.once('error',error=>{console.error(error.message);process.exitCode=1});
  server.listen(port,host,()=>{
    const closeRooms=attachRooms(server,paced(simulator),host);
    console.log(`成影相随 ${version} · ${edition} ${protocol}://${host}:${server.address().port}/`);
    const close=()=>{closeRooms();server.close()};
    process.once('SIGINT',close);process.once('SIGTERM',close);
  });
}
try{launch()}catch(error){console.error(error.message);process.exitCode=1}
