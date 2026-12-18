// One in-flight operation per seat. Re-send the same revision on a lost acknowledgement.
let lobbyTicket=0, pendingRoom, countdown;
function ticketKey(code,key){
 try{
  if(key)sessionStorage.setItem('xz.'+code,key);
  return sessionStorage.getItem('xz.'+code);
 }catch{return null}
}
async function callRoom(action,seat,extra={}){
 const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),8000);
 try{
  const res=await fetch('/api/room',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...seat,...extra})});
  const reply=await res.json();
  if(!res.ok)throw Object.assign(new Error(reply.error),{status:res.status});
  return reply;
 }catch(e){
  if(e.status)throw e;
  throw new Error('Sem conexão. Abra a versão online e confira sua rede.');
 }finally{clearTimeout(deadline)}
}
function stopLobby(){
 ++lobbyTicket;
 if(countdown)clearInterval(countdown);
 if(pendingRoom)callRoom('cancel',pendingRoom).catch(()=>{});
 pendingRoom=null;
 $('mp1Go').disabled=$('mp2Go').disabled=false;
 $('mp1Box').textContent=$('mp2Box').textContent='';
}
async function hostGame(){
 stopLobby();
 const ticket=lobbyTicket,box=$('mp1Box');
 $('mp1Go').disabled=true;
 box.textContent='Criando sala…';
 try{
  const key=crypto.randomUUID(),{code,ttl}=await callRoom('create',{key});
  const seat={code,key};
  if(ticket!==lobbyTicket){callRoom('cancel',seat).catch(()=>{});return}
  ticketKey(code,key);
  pendingRoom=seat;
  box.innerHTML='<strong class="inviteCode">'+code.slice(0,3)+' '+code.slice(3)+'</strong><div id="timeLeft"></div><button class="btn" id="mp1Copy">Copiar link</button>';
  $('mp1Copy').onclick=()=>shareLink(linkFor(code),$('mp1Copy'));
  let end=Date.now()+ttl*1000,offline=false;
  const update=()=>{
   const n=Math.max(0,Math.ceil((end-Date.now())/1000));
   $('timeLeft').textContent=offline?'Reconectando…':'Novo código em '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  };
  update();countdown=setInterval(update,1000);
  async function poll(){
   if(ticket!==lobbyTicket)return;
   try{
    const state=await callRoom('sync',seat);
    if(ticket!==lobbyTicket)return;
    if(state.ready)return playRoom(seat,state);
    offline=false;end=Date.now()+state.ttl*1000;
   }catch(e){
    if(ticket!==lobbyTicket)return;
    if(e.status===404||e.status===403)return hostGame();
    offline=true;
   }
   setTimeout(poll,1500);
  }
  poll();
 }catch(e){if(ticket===lobbyTicket){stopLobby();box.textContent=e.message}}
}
async function joinGame(code){
 if(!/^\d{6}$/.test(code)){$('mp2Box').textContent='Digite os seis números da sala.';return}
 if(pendingRoom?.code===code){$('mp2Box').textContent='Use outro aparelho para o jogador 2.';return}
 stopLobby();
 const ticket=lobbyTicket,box=$('mp2Box');
 box.textContent='Entrando…';$('mp2Go').disabled=true;
 try{
  const seat={code,key:ticketKey(code)||crypto.randomUUID()};
  const state=await callRoom('join',seat);
  if(ticket!==lobbyTicket)return;
  if(!state.ready)throw new Error('Você criou essa sala. Aguarde o outro jogador.');
  ticketKey(code,seat.key);playRoom(seat,state);
 }catch(e){if(ticket===lobbyTicket){stopLobby();box.textContent=e.message}}
}
$('mp2Code').onkeydown=e=>{if(e.key==='Enter')$('mp2Go').click()};
function playRoom(seat,first){
 pendingRoom=null;stopLobby();leaveRoom();
 let rev=-1,round=0,queued=null,busy=false,timer,ended=false;
 const conn={
  open:true,
  close(){ended=true;clearTimeout(timer)},
  send(packet){
   queued={action:packet.t==='again'?'again':'move',revision:rev,move:packet.mv?.at(-1)};
   pump();
  }
 };
 Object.assign(G,{mode:'online',human:first.color,flipped:first.color==='b',room:seat.code,conn});
 $('startModal').classList.remove('on');
 function receive(data){
  if(data.unchanged)return;
  rev=data.revision;
  const reset=round!==data.round;
  if(reset){round=data.round;newGame()}
  if(data.moves.length!==G.moves.length||!G.moves.every((m,i)=>m.from===data.moves[i][0]&&m.to===data.moves[i][1]&&(m.promo||'')===data.moves[i][2])){
   if(!applyRemote(data.moves)){
    newGame();waitingSync=true;applyRemote(data.moves);
   }
  }
  rematchMine=data.again.includes(G.human);rematchTheirs=data.again.includes(opp(G.human));
  renderSide();
  if(G.over&&$('endModal').classList.contains('on'))showEnd();
 }
 async function pump(){
  if(busy||ended)return;
  clearTimeout(timer);busy=true;
  const op=queued;
  let delay=document.hidden?4500:1350;
  try{
   const data=await callRoom(op?.action||'sync',seat,op||{revision:rev});
   if(ended)return;
   if(op)queued=null;
   const reconnect=!conn.open;conn.open=true;
   receive(data);
   if(reconnect)renderSide();
   if(queued)delay=0;
  }catch(e){
   if(ended)return;
   if(e.status===409||e.status===422){queued=null;rev=-1;delay=100}
   else if(e.status===404||e.status===403){conn.close();G.conn=null}
   else delay=3000;
   conn.open=false;renderSide();
  }finally{
   busy=false;if(!ended)timer=setTimeout(pump,delay);
  }
 }
 receive(first);pump();
}
