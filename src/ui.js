let clock={w:0,b:0},bank=[],pauseUntil=0,stamp=performance.now(),timer,prior;
const steps=m=>!m?null:[[m.from,m.to],...(m.castle==='K'?[[m.to+1,m.to-1]]:m.castle==='Q'?[[m.to-2,m.to+1]]:[])];
function resetClock(){
 const n=G.mode==='cpu'?+$('limit').value:0;
 bank=[];clock={w:n,b:n};stamp=performance.now();pauseUntil=0
}
function tick(){
 const now=performance.now(),dt=Math.max(0,now-Math.max(stamp,pauseUntil))/1000;stamp=now;
 if(G.mode!=='cpu'||G.over||Clay.lab||$('startModal').classList.contains('on')||!clock.w&&!clock.b)return;
 const c=cur().turn;
 clock[c]=Math.max(0,clock[c]-dt);
 if(!clock[c]){
   ++cpuToken;G.thinking=false;
   const win=opp(c),bare=!cur().bd.some(p=>p&&p[0]===win&&p[1]!=='k');
   G.over=bare?{title:'Empate',sub:'Tempo esgotado e rei adversário sozinho.'}:{title:TEAM_NAME[win]+' venceu',sub:'Tempo esgotado',win};
   $('promoModal').classList.remove('on');renderSide();showEnd();save()
 }
 clocks()
}
function clocks(){
 for(const c of ['w','b']){
  const v=Math.ceil(clock[c]),el=$('time'+c);
  if(el)el.textContent=G.mode!=='cpu'||!clock.w&&!clock.b?'∞':Math.floor(v/60)+':'+String(v%60).padStart(2,'0')
 }
}
function hud(){
 for(const id of ['upper','lower']){
  const c=id==='upper'?opp(G.human):G.human;
  const name=c===G.human?'Você':G.mode==='cpu'?'Computador':'Visitante';
  const caps=G.moves.filter(m=>m.cap&&m.piece[0]===c).map(m=>useSvg(m.cap)).join('');
  $(id).innerHTML=useSvg(c+'k')+'<div><strong>'+name+'</strong> · '+TEAM_NAME[c]+'<section>'+caps+'</section></div><b id="time'+c+'"></b>';
  $(id).classList.toggle('active',cur().turn===c&&!G.over)
 }
 clocks();$('tip').disabled=Clay.mode==='competitive'||G.mode!=='cpu'||!canHumanMove();
 $('directLab').disabled=$('labOpen').disabled=Clay.lab||G.thinking||G.mode==='online';
 $('replay').disabled=Clay.lab||!G.moves.length||G.thinking||G.mode==='online'||Clay.mode==='competitive';
}
function tone(notes,d,type){
 if(!G.sound||!Clay.audio||!notes)return;
 try{
  AC ||= new (window.AudioContext||window.webkitAudioContext)();
  notes.forEach((f,i)=>{
   const osc=AC.createOscillator(),amp=AC.createGain(),t=AC.currentTime+i*d;
   osc.type=type;osc.frequency.value=f*(.99+.02*Math.random());amp.gain.setValueAtTime(.001,t);
   amp.gain.linearRampToValueAtTime(.052,t+.008);amp.gain.exponentialRampToValueAtTime(.001,t+d*.94);
   osc.connect(amp).connect(AC.destination);osc.start(t);osc.stop(t+d)
  })
 }catch{}
}
const names={n:'Motoboy',p:'Caramelo',b:'Planta',r:'Filtro',q:'Onça',k:'Arara'};
const examples={n:'b1c3',p:'e2e4',b:'c1g5',r:'a1a6',q:'d1h5',k:'e1e2',K:'e1g1',Q:'e1c1',ep:'e5d6',promo:'e7e8'};
const square=s=>/^[a-h][1-8]$/.test(s)?(8-Number(s[1]))*8+'abcdefgh'.indexOf(s[0]):-1;
function openLab(){
 if(G.mode==='online'||G.thinking||Clay.lab)return;
 prior=$('startModal').classList.contains('on');
 $('startModal').classList.remove('on');$('settings').close();
 Clay.lab=true;hud();document.body.classList.add('lab');$('studio').hidden=false;preview()
}
function preview(){
 clearTimeout(timer);
 const type=$('special').value,from=square($('origin').value),to=square($('dest').value),p=$('actor').value,c=$('victim').value;
 const s=initialState();s.bd.fill(null);
 if(from<0||to<0||from===to){$('note').textContent='Confira as casas.';return}
 s.bd[from]='w'+p;if(c)s.bd[to]='b'+c;
 if(type==='K'||type==='Q')s.bd[type==='K'?63:56]='wr';
 if(type==='ep'){s.ep=to;s.bd[to+8]='bp'}
 const m=pseudoMoves(s).find(m=>m.from===from&&m.to===to&&(!m.promo||m.promo===$('promote').value));
 if(!m||type==='ep'&&!m.ep||type==='promo'&&!m.promo||['K','Q'].includes(type)&&m.castle!==type){$('note').textContent='Movimento incompatível. Ajuste as casas ou o alvo.';return}
 const n=applyMove(s,m);n.move=m;
 Clay.variant=+$('variant').value;Clay.speed=+$('speed').value;
 T3.render(steps(m),n);
 $('note').textContent=names[p]+' · '+sqName(from)+' → '+sqName(to)+' · '+T3.duration.toFixed(0)+' ms';
 if($('repeat').checked)timer=setTimeout(preview,T3.duration+420)
}
function boot(){
 const opts=Object.entries(names).map(([v,n])=>'<option value="'+v+'">'+n+'</option>');
 $('actor').innerHTML=opts.join('');$('victim').innerHTML='<option value="">Casa vazia</option>'+opts.slice(0,-1).join('');
 $('config').onclick=()=>$('settings').showModal();
 $('back').onclick=()=>$('menuBtn').click();
 $('resume').onclick=()=>{$('startModal').classList.remove('on');stamp=performance.now();if(!G.thinking)maybeCpu()};
 $('labOpen').onclick=openLab;$('play').onclick=preview;
 $('exit').onclick=()=>{clearTimeout(timer);Clay.lab=false;document.body.classList.remove('lab');$('studio').hidden=true;render();if(prior)showStart('startHome');stamp=performance.now()};
 $('actor').onchange=()=>{$('special').value='';example()};
 $('special').onchange=()=>{
  const t=$('special').value;if(t)$('actor').value=['K','Q'].includes(t)?'k':'p';example()
 };
 function example(){
  const s=examples[$('special').value||$('actor').value];$('origin').value=s.slice(0,2);$('dest').value=s.slice(2);$('victim').value=''
 }
 $('victim').onchange=()=>{if($('actor').value==='p'&&!$('special').value)$('dest').value=$('victim').value?'d3':'e4'};
 $('tip').onclick=()=>{
  if(!canHumanMove()||G.mode!=='cpu'||Clay.mode==='competitive')return;
  const m=bestMove(cur(),2);if(!m)return;
  G.sel=m.from;renderHL();$('statusSub').textContent='Sugestão · '+sqName(m.from)+' → '+sqName(m.to)
 };
 $('replay').onclick=()=>{$('settings').close();T3.render(steps(G.moves.at(-1)))};
 $('camera').onclick=()=>{T3.resetView();T3.setSide(G.flipped);T3.cam.phi=Clay.top?.54:.06;Clay.top=!Clay.top};
 for(const id of ['mode','reduce','cine','fx','audio','haptic']){
  const el=$(id);if(id==='mode')el.value=Clay.mode;else el.checked=Clay[id];
  el.onchange=()=>{Clay[id]=id==='mode'?el.value:el.checked;hud();renderSide();if(Clay.mode==='competitive')T3.resetView()}
 }
 $('view').onchange=()=>{T3.resetView();T3.cam.phi=+$('view').value};
 $('studio').onchange=e=>{if(!['origin','dest'].includes(e.target.id))preview()};
 document.addEventListener('pointerdown',()=>{if(G.sound)try{AC ||= new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch{}});
 setInterval(tick,100);window.addEventListener('pagehide',save)
}
