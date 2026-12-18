import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../dist/server/index.js';

const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_rooms.sql','utf8'));
const DB={prepare:sql=>({bind:(...args)=>({
 first:()=>db.prepare(sql).get(...args),run:()=>({meta:db.prepare(sql).run(...args)})
})})};
const a=crypto.randomUUID(),b=crypto.randomUUID(),c=crypto.randomUUID();
let code;
async function call(key,action,extra={},expected=200){
 const res=await worker.fetch(new Request('http://localhost/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,action,code,...extra})}),{DB});
 const data=await res.json();
 assert.equal(res.status,expected,JSON.stringify(data));
 for(const seat of [a,b,c])assert(!JSON.stringify(data).includes(seat));
 return data;
}
code=(await call(a,'create')).code;
assert.match(code,/^\d{6}$/);
assert.equal((await call(a,'sync')).ready,false);
const [first]=await Promise.all([call(b,'join'),call(c,'join',{},409)]);
assert.equal(first.color,'b');
await call(c,'join',{},403);
await call(b,'move',{revision:1,move:[12,28,'']},422);
await call(a,'move',{revision:1,move:[53,21,'']},422);
let revision=1;
for(const [from,to] of [[53,45],[12,28],[54,38],[3,39]]){
 const key=revision%2?a:b,move=[from,to,''];
 const result=await call(key,'move',{revision,move});
 await call(key,'move',{revision,move},409);
 assert.equal(result.moves.length,revision++);
 assert.equal((await call(key===a?b:a,'sync')).revision,revision);
}
assert.equal((await call(a,'again',{revision})).moves.length,4);
const replay=await call(b,'again',{revision:revision+1});
assert.equal(replay.round,2);assert.equal(replay.moves.length,0);
code=(await call(a,'create')).code;
db.prepare('UPDATE rooms SET expires=0 WHERE code=?').run(code);
await call(b,'join',{},404);
console.log('OK sala, corrida de entrada, turno, lances, replay, expiração');
if(process.argv.includes('--serve')){
 const {createServer}=await import('node:http');
 createServer(async(req,res)=>{
  let body='';for await(const part of req)body+=part;
  const reply=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,body:body||undefined}),{DB});
  res.writeHead(reply.status,Object.fromEntries(reply.headers));res.end(await reply.text());
 }).listen(8043,'127.0.0.1');
}
