import {DatabaseSync} from 'node:sqlite';
import {existsSync,mkdirSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {validCode,version} from '../core/rules.mjs';
import {createLedger,ledger} from './ledger.mjs';

const invalid=()=>{throw Error('storage')};
const schema=`
  CREATE TABLE authority(domain TEXT PRIMARY KEY,high TEXT NOT NULL) STRICT;
  CREATE TABLE rooms(code INTEGER PRIMARY KEY CHECK(code>=1000000),closed INTEGER NOT NULL DEFAULT 0) STRICT;
  CREATE TABLE settled(
    seq INTEGER PRIMARY KEY,version TEXT NOT NULL,room INTEGER NOT NULL REFERENCES rooms(code),
    level TEXT NOT NULL,round INTEGER NOT NULL CHECK(round>0),UNIQUE(version,room,level,round)
  ) STRICT;
  CREATE TABLE best(
    version TEXT NOT NULL,room INTEGER NOT NULL REFERENCES rooms(code),level TEXT NOT NULL,
    ms INTEGER NOT NULL CHECK(ms>0),a TEXT NOT NULL,b TEXT NOT NULL,
    seq INTEGER NOT NULL REFERENCES settled(seq),PRIMARY KEY(version,room,level)
  ) STRICT;
  CREATE INDEX ranking ON best(version,level,ms,seq);`;
function transaction(db,change){
  db.exec('BEGIN IMMEDIATE');
  try{const out=change();db.exec('COMMIT');return out}
  catch{if(db.isTransaction)db.exec('ROLLBACK');invalid()}
}
function ranks(db){
  const insert=db.prepare(`INSERT INTO settled(version,room,level,round) VALUES(?,?,?,?)
    ON CONFLICT(version,room,level,round) DO NOTHING`);
  const replace=db.prepare(`INSERT INTO best(version,room,level,ms,a,b,seq) VALUES(?,?,?,?,?,?,?)
    ON CONFLICT(version,room,level) DO UPDATE SET ms=excluded.ms,a=excluded.a,b=excluded.b,seq=excluded.seq
    WHERE excluded.ms<best.ms`);
  const read=db.prepare('SELECT ms,a,b FROM best WHERE version=? AND level=? ORDER BY ms,seq LIMIT 10');
  function best({version:rule,room,level,round,ms,names}){
    if(!validCode(room)||!Number.isSafeInteger(ms)||!Number.isSafeInteger(round))invalid();
    return transaction(db,()=>{
      const key=[rule,BigInt(room),level],{changes,lastInsertRowid}=insert.run(...key,round);
      if(changes)replace.run(...key,ms,names[0],names[1],lastInsertRowid);
    });
  }
  const board=id=>read.all(version,id).map(({ms,a,b})=>({ms,names:[a,b]}));
  return {best,board};
}
function initializeDb(db,log,first){
  db.exec('PRAGMA locking_mode=EXCLUSIVE;PRAGMA synchronous=FULL;PRAGMA foreign_keys=ON;BEGIN EXCLUSIVE;');
  if(first){
    const {domain,high}=createLedger(log);db.exec(schema);
    db.prepare('INSERT INTO authority(domain,high) VALUES (?,?)').run(domain,high);
  }
  if(db.prepare('PRAGMA quick_check').get().quick_check!=='ok')invalid();
  const rows=db.prepare('SELECT domain,high FROM authority').all();if(rows.length!==1)invalid();
  const book=ledger(log,rows[0]);
  db.exec('UPDATE rooms SET closed=1 WHERE closed=0;COMMIT');return book;
}
const inode=file=>{const s=statSync(file,{bigint:true});return s.dev+':'+s.ino};
function issuer(db,book,file){
  const {top}=db.prepare('SELECT CAST(MAX(code) AS TEXT) AS top FROM rooms').get();
  let ceiling=BigInt(top??0),halted=false;
  if(BigInt(book.upper)>ceiling)ceiling=BigInt(book.upper);
  const id=inode(file),allocate=db.prepare('INSERT INTO rooms(code) VALUES(?)');
  const seal=db.prepare('UPDATE rooms SET closed=1 WHERE code=?'),record=db.prepare('UPDATE authority SET high=?');
  function issue(){
    try{
      if(halted||inode(file)!==id)invalid();book.verify();
      const code=String(ceiling+1n);if(!validCode(code))invalid();
      // 先占号，再同步独立日志。任一步中断只允许跳号，绝不向用户返回未经确认的号。
      transaction(db,()=>allocate.run(BigInt(code)));
      book.append(code);record.run(code);ceiling=BigInt(code);return code;
    }catch{halted=true;invalid()}
  }
  function close(code){
    try{if(!validCode(code))invalid();seal.run(BigInt(code))}catch{halted=true;invalid()}
  }
  return {issue,close};
}
export function openStore(dir,{initialize=false}={}){
  let db;
  try{
    if(initialize)mkdirSync(dir,{recursive:true,mode:0o700});
    const file=join(dir,'rooms.sqlite'),log=join(dir,'issued.log'),first=readdirSync(dir).length===0;
    if(first?!initialize:!existsSync(file)||!existsSync(log))invalid();
    db=new DatabaseSync(file,{timeout:0});
    const book=initializeDb(db,log,first);
    return {...ranks(db),...issuer(db,book,file),dispose(){if(db.isOpen)db.close()}};
  }catch{if(db?.isOpen)db.close();invalid()}
}
