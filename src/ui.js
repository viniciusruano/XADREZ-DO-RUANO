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
  const name=G.mode==='local'?(c==='w'?'Jogador 1':'Jogador 2'):c===G.human?'Você':G.mode==='cpu'?'Computador':'Visitante';
  const caps=G.moves.filter(m=>m.cap&&m.piece[0]===c).map(m=>useSvg(m.cap)).join('');
  $(id).innerHTML=useSvg(c+'k')+'<div><strong>'+name+'</strong> · '+TEAM_NAME[c]+'<section>'+caps+'</section></div><b id="time'+c+'"></b>';
  $(id).classList.toggle('active',cur().turn===c&&!G.over)
 }
 clocks();$('tip').disabled=Clay.mode==='competitive'||G.mode!=='cpu'||!canHumanMove();
 $('closeLook').hidden=Clay.classic;
 $('closeLook').textContent=G.sel<0?'Coleção':'Ver peça';
 $('directLab').disabled=$('labOpen').disabled=Clay.lab||G.thinking||G.mode==='online';
 $('directorMode').setAttribute?.('aria-pressed',String(Clay.mode==='cinematic'));
 $('tip').hidden=G.mode!=='cpu'||Clay.mode==='competitive';
 $('directorMode').hidden=Clay.classic||Clay.reduce||Clay.lab||Clay.mode==='competitive';
 $('directorMode').textContent=Clay.mode==='cinematic'?'Cinema ligado':'Cinema';
 $('film').disabled=$('replay').disabled=Clay.lab||!G.moves.length||G.thinking||G.mode==='online'||Clay.mode==='competitive';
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
const names={n:'Motoboy',p:'Caramelo',b:'Espada-de-são-jorge',r:'Filtro de barro',q:'Onça',k:'Arara'};
const examples={n:'b1c3',p:'e2e4',b:'c1g5',r:'a1a6',q:'d1h5',k:'e1e2',K:'e1g1',Q:'e1c1',ep:'e5d6',promo:'e7e8'};
const square=s=>/^[a-h][1-8]$/.test(s)?(8-Number(s[1]))*8+'abcdefgh'.indexOf(s[0]):-1;
const sceneLinks={'#tigela':'bowl','#graveto':'stick','#caixa':'parcel','#banho':'spray','#duelo':'duel','#racha':'race','#folhas':'leaves','#bote':'pounce','#fontes':'jets','#pintas':'spots','#entrega':'ride','#petisco':'bone','#bolinha':'ball','#encomenda':'box','#perseguicao':'dog'};
let beforeStudio;
function openLab(demo){
 if(G.mode==='online'||G.thinking||Clay.lab)return;
 prior=$('startModal').classList.contains('on');
 beforeStudio={mode:Clay.mode,speed:Clay.speed,variant:Clay.variant,cine:Clay.cine};
 const linked=Object.values(sceneLinks).includes(demo);
 if(linked||!$('demo').value){
  $('demo').value=linked?demo:'ride';$('demo').onchange();
  $('speed').value='1';$('repeat').checked=linked&&!Clay.reduce;
  Clay.cine=$('cine').checked=true;
 }
 if($('demo').value)Clay.mode=$('mode').value='cinematic';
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
 if($('demo').value==='pounce')n.bd[square('g7')]='bk';
 if($('demo').value==='ride'&&p==='n')for(const sq of [17,25,33,35,36,43])if(!n.bd[sq]&&sq!==from)n.bd[sq]='bp';
 if($('demo').value==='check'&&p==='p'&&to===35)n.bd[26]='bk';
 Clay.variant=+$('variant').value;Clay.speed=+$('speed').value;
 T3.render(steps(m),n);
 $('note').textContent=($('demo').value==='pounce'?'Bote e fuga da arara':p==='n'&&c==='p'?['Petisco na calçada','Vai buscar a bola!','Encomenda surpresa'][Clay.variant]:c?T3.catalog.encounters[p]['pnbrq'.indexOf(c)]:T3.catalog.moveset[p][Clay.variant])+' · '+names[p]+' · '+sqName(from)+' → '+sqName(to)+' · '+T3.duration.toFixed(0)+' ms';
 if($('repeat').checked&&!Clay.reduce)timer=setTimeout(preview,T3.duration+540)
}
function boot(){
 Clay.classic=new URLSearchParams(location.search).get('tema')==='classico';
 $('themeLabel').textContent=Clay.classic?'Brasileiro':'Clássico';
 $('theme').onclick=()=>{const u=new URL(location.href);u.hash='';if(Clay.classic)u.searchParams.delete('tema');else u.searchParams.set('tema','classico');location.href=u.href};
 if(Clay.classic){
 $('firstMove').textContent='O Marfim começa.';
 $('inviteFirst').textContent='Crie a sala e diga os seis números. Você joga de Marfim.';
 $('inviteSecond').textContent='Entre pelo link ou código. Você joga de Grafite.';
 $('directLab').hidden=true;$('labOpen').hidden=true;TEAM_NAME.w='Marfim';TEAM_NAME.b='Grafite';TEAM_COL.w='#ffefcf';TEAM_COL.b='#343741';
 $('collection').hidden=$('galleryBtn').hidden=true;$('sideSel').innerHTML='<option value="w">Marfim</option><option value="b">Grafite</option>'}
 setupGallery();
 const opts=Object.entries(names).map(([v,n])=>'<option value="'+v+'">'+n+'</option>');
 $('actor').innerHTML=opts.join('');$('victim').innerHTML='<option value="">Casa vazia</option>'+opts.slice(0,-1).join('');
 $('config').onclick=()=>$('settings').showModal();
 $('back').onclick=()=>$('menuBtn').click();
 $('resume').onclick=()=>{Clay.started=true;$('startModal').classList.remove('on');stamp=performance.now();if(!G.thinking)maybeCpu()};
 $('labOpen').onclick=openLab;$('play').onclick=preview;
 $('exit').onclick=()=>{clearTimeout(timer);T3.resetView();Clay.lab=false;
   Object.assign(Clay,beforeStudio);$('mode').value=Clay.mode;$('cine').checked=Clay.cine;
   if(sceneLinks[location.hash]||location.hash==='#dev')history.replaceState(null,'',location.pathname+location.search);
   document.body.classList.remove('lab');$('studio').hidden=true;render();if(prior)showStart('startHome');stamp=performance.now()};
 $('demo').onchange=()=>{
   const type=$('demo').value;
   const item={duel:['p','d4e5','p'],race:['n','c3d5','n'],leaves:['b','b2g7','b'],pounce:['q','a1f6',''],jets:['r','a1a6','r'],spots:['q','a1f6','q'],bowl:['p','d4e5','r'],stick:['b','b2g7','p'],parcel:['n','c3d5','q'],spray:['r','a1a6','p'],bone:['n','c3d5','p'],ball:['n','c3d5','p'],box:['n','c3d5','p'],ride:['n','c3d5',''],dog:['p','d4e5','n'],check:['p','d3d4',''],hunt:['q','a1h8',''],water:['b','b2g7','r']}[$('demo').value];
   if(!item)return;
   if(Clay.lab&&sceneLinks[location.hash]){
     const fragment=Object.keys(sceneLinks).find(hash=>sceneLinks[hash]===type);
     history.replaceState(null,'',location.pathname+location.search+(fragment||'#dev'));
   }
   $('variant').value=String(({bone:0,ball:1,box:2})[type]??0);
   $('actor').value=item[0];$('origin').value=item[1].slice(0,2);$('dest').value=item[1].slice(2);$('victim').value=item[2];$('special').value='';$('speed').value='1';
   Clay.mode=$('mode').value='cinematic'
 };
 for(const [id,step] of [['prevDemo',-1],['nextDemo',1]])$(id).onclick=()=>{
   const demo=$('demo'),len=demo.options.length-1;
   demo.selectedIndex=1+((demo.selectedIndex||1)-1+step+len)%len;
   demo.onchange();preview()
 };
 $('actor').onchange=()=>{$('demo').value='';$('special').value='';example()};
 $('special').onchange=()=>{
   $('demo').value='';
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
 $('directorMode').onclick=()=>{
  Clay.mode=$('mode').value=Clay.mode==='cinematic'?'casual':'cinematic';
  Clay.cine=$('cine').checked=true;hud()
 };
 $('film').onclick=$('replay').onclick=()=>{
  if(!$('replay').disabled){
   if($('settings').open)$('settings').close();G.sel=-1;renderSide();
   const prev=Clay.mode;
   if(!Clay.reduce&&!Clay.classic)Clay.mode='cinematic';
   T3.render(steps(G.moves.at(-1)));
   Clay.mode=prev;
  }
 };
 $('camera').onclick=()=>{T3.resetView();T3.setSide(G.flipped);T3.cam.phi=Clay.top?.65:.06;Clay.top=!Clay.top};
 for(const id of ['mode','reduce','cine','fx','audio','haptic']){
  const el=$(id);if(id==='mode')el.value=Clay.mode;else el.checked=Clay[id];
  el.onchange=()=>{Clay[id]=id==='mode'?el.value:el.checked;hud();renderSide();if(Clay.mode==='competitive')T3.resetView()}
 }
 $('view').onchange=()=>{T3.resetView();T3.cam.phi=+$('view').value};
 $('studio').onchange=e=>{if(!['origin','dest'].includes(e.target.id))preview()};
 document.addEventListener('pointerdown',()=>{if(G.sound)try{AC ||= new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch{}});
 setInterval(tick,100);window.addEventListener('pagehide',save)
}


const guide={
 p:'Avança uma casa e captura na diagonal. Na estreia pode avançar duas.',
 n:'Pula outras peças em L. Duas casas numa direção e uma de lado.',
 b:'Desliza pelas diagonais, sempre na mesma cor.',
 r:'Vai em linha reta pela fileira ou coluna.',
 q:'Combina os caminhos da torre e do bispo.',
 k:'Anda uma casa por vez sem entrar em xeque.'
};
async function shareLink(url,el){
 try{
  if(location.protocol==='file:')throw Error()
  if(navigator.share)await navigator.share({title:'Xadrezim',url})
  else await navigator.clipboard.writeText(url)
  el.textContent=navigator.share?'Compartilhar novamente':'Link copiado!'
 }catch(e){if(e.name!=='AbortError')el.textContent=location.protocol==='file:'?'Abra o jogo online para compartilhar':url}
}
function setupGallery(){
 let renderer,scene,cam,figure,idx=0,raf,drag,start=-1,team='w',last=0;
 function draw(){
  start=-1;const k='pnbrqk'[idx];
  if(figure)scene.remove(figure);
  $('teamSwap').textContent=team==='w'?'Ver time azul':'Ver time amarelo';figure=T3.figure(team+k);scene.add(figure);
  figure.rotation.y=k==='n'?1.14:k==='p'?-.37:-.24;
  $('act').hidden=!'pnbrqk'.includes(k)||Clay.reduce;$('pieceName').textContent=names[k];$('role').textContent=NOME_CURTO[k];
  $('how').textContent=guide[k];
  const box=new THREE.Box3().setFromObject(figure);
  const y=box.getCenter(new THREE.Vector3()).y;
  const r=box.getSize(new THREE.Vector3()).y;
  cam.position.set(0,y+.48,Math.max(2.05,r*2.18));cam.lookAt(0,y,0);
 }
 function loop(){
  const now=performance.now(),t=(now-start)/2600;
  const k='pnbrqk'[idx],moving=start>=0&&t<1&&!Clay.reduce;
  T3.pose(figure.children[0],k,moving?t:-1,moving?Math.max(0,Math.min(1,(t-.2)/.56)):0,now/460);
  figure.position.y=moving?.10*Math.sin(t*Math.PI):0;
  if(!drag&&!Clay.reduce&&!moving)figure.rotation.y+=Math.min(45,now-last)*.00019;last=now;
  renderer.render(scene,cam);raf=requestAnimationFrame(loop)
 }
 function show(){
  $('gallery').showModal();
  if(!renderer){
   renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
   renderer.setSize(800,800,false);$('viewer').appendChild(renderer.domElement);
   scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(34,1,.01,12);
   let light=new THREE.DirectionalLight('#fff3df',2.42);light.position.set(-3,5,4);
   const edge=new THREE.DirectionalLight('#ffdfa3',2.05);edge.position.set(4,2,-4);scene.add(edge);
   scene.add(light,new THREE.HemisphereLight('#fff9ef','#deb894',1.55));
   const canvas=renderer.domElement;
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,a:figure.rotation.y}};
   canvas.onpointermove=e=>{if(drag)figure.rotation.y=drag.a+(e.clientX-drag.x)*.018};
   canvas.onlostpointercapture=()=>drag=null;
  }
  draw();loop()
 }
 $('act').onclick=()=>{start=performance.now()};
 $('collection').onclick=$('galleryBtn').onclick=()=>{team='w';idx=0;show()};
 $('closeLook').onclick=()=>{team=cur().bd[G.sel]?.[0]||'w';idx=Math.max(0,'pnbrqk'.indexOf(cur().bd[G.sel]?.[1]||'p'));show()};
 $('teamSwap').onclick=()=>{team=opp(team);draw()};
 $('closeGallery').onclick=()=>$('gallery').close();
 $('gallery').onclose=()=>cancelAnimationFrame(raf);
 $('prevPiece').onclick=()=>{idx=(idx+5)%6;draw()};
 $('nextPiece').onclick=()=>{idx=(idx+1)%6;draw()};
 $('shareGame').onclick=()=>shareLink(location.href.split(/[?#]/)[0],$('feedback'));
}
