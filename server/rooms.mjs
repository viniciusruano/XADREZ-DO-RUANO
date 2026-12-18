// The build prepends the same chess engine as the browser and the self-contained HTML.
const response = (data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}});
const fail=(error,status=400)=>response({error},status);
function fresh(round=1){
 const board=initialState();
 return {board,keys:[posKey(board)],moves:[],round,again:[],over:false};
}
async function room(db,input){
 const {action,code,key,revision,move}=input||{};
 if(typeof key!=='string'||!/^[a-f0-9-]{36}$/.test(key))return fail('Sessão inválida.');
 const now=Date.now(),end=now+7200000;
 if(action==='create'){
  await db.prepare('DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE expires<=? LIMIT 100)').bind(now).run();
  for(let i=0;i<6;i++){
   const id=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
   const created=await db.prepare('INSERT OR IGNORE INTO rooms(code,host,expires,game) VALUES(?,?,?,?)')
    .bind(id,key,now+300000,JSON.stringify(fresh())).run();
   if(created.meta.changes)return response({code:id,ttl:300});
  }
  return fail('Tente criar a sala novamente.',503);
 }
 if(typeof code!=='string'||!/^\d{6}$/.test(code))return fail('Digite os seis números.');
 const row=await db.prepare('SELECT * FROM rooms WHERE code=? AND expires>?').bind(code,now).first();
 if(!row)return fail('Código inexistente ou expirado.',404);
 let color=row.host===key?'w':row.guest===key?'b':null;
 const update=async (sql,...args)=>(await db.prepare('UPDATE rooms SET revision=revision+1, expires=?, '+sql+' WHERE code=? AND revision=? AND host=?')
  .bind(end,...args,code,row.revision,row.host).run()).meta.changes;
 const conflict=()=>fail('A sala mudou. Atualizando o tabuleiro…',409);
 if(action==='join'&&!color&&!row.guest){
  if(!await update('guest=?',key))return conflict();
  row.revision++;row.guest=key;color='b';
 }
 if(!color)return fail('Esta sala já está ocupada ou a sessão mudou.',403);
 if(action==='cancel'&&color==='w'&&!row.guest){
  await db.prepare('DELETE FROM rooms WHERE code=? AND host=? AND guest IS NULL').bind(code,key).run();
  return response({closed:true});
 }
 if(!row.guest)return response({code,ready:false,ttl:Math.ceil((row.expires-now)/1000)});
 let game=JSON.parse(row.game);
 if(action==='sync'&&revision===row.revision)return response({unchanged:true});
 if(action==='move'||action==='again'){
  if(revision!==row.revision)return conflict();
  if(action==='move'){
   if(game.over||game.board.turn!==color||!Array.isArray(move)||move.length!==3)return fail('Fora de turno.',422);
   const legal=legalMoves(game.board).find(m=>m.from===move[0]&&m.to===move[1]&&(m.promo||'')===move[2]);
   if(!legal)return fail('Lance inválido.',422);
   const next=applyMove(game.board,legal),k=posKey(next);
   game.board=next;game.moves.push(move);
   if(!next.half)game.keys=[];
   game.keys.push(k);
   game.over=next.half>=100||game.keys.filter(x=>x===k).length>=3||insufficient(next.bd)||!legalMoves(next).length;
  }else{
   if(!game.over)return fail('Partida em andamento.',422);
   if(!game.again.includes(color))game.again.push(color);
   if(game.again.length===2)game=fresh(game.round+1);
  }
  if(!await update('game=?',JSON.stringify(game)))return conflict();
  row.revision++;
 }else if(action!=='sync'&&action!=='join')return fail('Operação inválida.');
 return response({code,ready:true,color,revision:row.revision,moves:game.moves,round:game.round,again:game.again});
}
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path==='/'||path==='/index.html')return new Response(GAME,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','referrer-policy':'no-referrer'}});
  if(path!=='/api/room')return fail('Não encontrado.',404);
  if(request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json'))return fail('Envie JSON.',405);
  if(Number(request.headers.get('content-length'))>1024)return fail('Pedido longo demais.',413);
  const input=await request.json().catch(()=>null);
  try{return await room(env.DB,input)}
  catch{return fail('Salas indisponíveis. Tente de novo em instantes.',503)}
 }
};
