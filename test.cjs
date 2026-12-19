const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'Brazilian-Core.html','utf8');
const scripts=[...html.matchAll(/<script(?! id="peerlib")[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(Boolean);
const noop=()=>{},nodes={},classes=()=>{let a=new Set();return{add:k=>a.add(k),remove:k=>a.delete(k),contains:k=>a.has(k),toggle:noop}};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
const el=()=>({classList:classes(),style:{},getContext:()=>ctx,appendChild:noop,addEventListener:noop,insertAdjacentHTML:noop,clientWidth:428,clientHeight:428,value:'',close:noop});
for(let m of html.matchAll(/\bid="([^"]+)"/g))nodes[m[1]]=el();
const scope={atob,assert,console,performance,matchMedia:()=>({matches:false}),location:{search:'',hash:''},URLSearchParams,document:{body:el(),createElement:el,getElementById:k=>nodes[k],querySelectorAll:()=>[],addEventListener:noop},devicePixelRatio:2,Path2D:class{},ResizeObserver:class{observe(){}},requestAnimationFrame:f=>scope.frame=f,setInterval:noop,setTimeout:noop,clearTimeout:noop,addEventListener:noop,navigator:{}};
scope.window=scope;vm.createContext(scope);
scripts.forEach((s,i)=>{
 vm.runInContext(s,scope,{filename:'script'+i});
 if(!i)scope.THREE.WebGLRenderer=class{
 shadowMap={};domElement=el();info={render:{},memory:{}};
 setPixelRatio(){} setSize(){} render(scene,cam){scene.updateMatrixWorld();cam.updateMatrixWorld();scope.scene=scene}
 }
});
vm.runInContext(`
let time=0;
const advance=(dt=50)=>frame(time+=dt);
$('startModal').classList.remove('on');advance();assert.equal(T3.stats().pieces,32);
assert.equal(scene.getObjectByName('lid').position.y.toFixed(3),'0.605');
for(const k of 'pnbrqk')for(const team of 'wb'){
 const o=T3.figure(team+k);assert(o.children[0].userData.art);
 const g=o.children[0],joint=o.getObjectByName(({p:'tail',n:'front',q:'pawL',k:'torso',b:'leaf1',r:'lid'})[k]);
 assert(joint);T3.pose(g,k,.52,.37);
 if(k==='k')assert(joint.children[0].morphTargetInfluences[0]>.1);
 else if(k==='r')assert(joint.position.y>.61);
 else assert(joint.rotation.toVector3?joint.rotation.toVector3().length():Math.abs(joint.rotation.x)+Math.abs(joint.rotation.y)>.01);
 assert(k==='q'?o.getObjectByName('stand').scale.x===1:o.getObjectByName('stand').scale.x<.1);
 T3.pose(g,k,-1,0);assert.equal(o.getObjectByName('stand').scale.x,1);
 const bounds=new THREE.Box3().setFromObject(o);
 assert(bounds.min.y>-.01&&bounds.max.y<1.5&&bounds.max.x<.51&&bounds.min.x>-.51,k+JSON.stringify(bounds));
}
function perft(s,d){return !d?1:legalMoves(s).reduce((a,m)=>a+perft(applyMove(s,m),d-1),0)}
assert.equal(perft(initialState(),3),8902);
function play(seq){let s=initialState();for(const u of seq.split(' ')){
const m=legalMoves(s).find(x=>sqName(x.from)+sqName(x.to)===u);assert.ok(m,u);s=applyMove(s,m)}return s}
let mate=play('f2f3 e7e5 g2g4 d8h4');assert(inCheck(mate)&&!legalMoves(mate).length);
assert.equal(play('e2e4 a7a6 e4e5 d7d5 e5d6').bd[square('d5')],null);
assert.equal(posKey(play('e2e4')),posKey({...play('e2e4'),ep:-1}));
const initial=posKey(cur());
Clay.lab=true;let count=0;
for(const mode of ['casual','cinematic','competitive'])for(const variant of [0,1,2])
for(const p of 'pnbrqk')for(const cap of ['','p','n','b','r','q']){
 Clay.mode=mode;Clay.variant=variant;
 const s=initialState();s.bd.fill(null);
 const u=p==='p'&&cap?'e2d3':examples[p],f=square(u.slice(0,2)),to=square(u.slice(2));
 s.bd[f]='w'+p;if(cap)s.bd[to]='b'+cap;
 const m=pseudoMoves(s).find(x=>x.to===to);assert(m);
 const n=applyMove(s,m);n.move=m;
 T3.render(steps(m),n);advance();
 for(let i=0;i<10;i++)advance(T3.duration/10);
 advance(100);assert.equal(T3.stats().pieces,1);assert.equal(T3.stats().effects+T3.stats().tracks,0);
 scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
 count++;
}
for(const type of ['ep','K','Q','promo']){
 $('special').value=type;$('special').onchange();$('speed').value='1';$('variant').value='1';$('promote').value='q';
 preview();assert(T3.stats().tracks>0,type);advance();advance(3000);assert.equal(T3.stats().pieces,['K','Q'].includes(type)?2:1);
}
for(const id of ['bowl','stick','parcel','spray','duel','race','leaves','pounce','jets','spots','ride','bone','ball','box','dog','check','hunt','water']){
 $('demo').value=id;$('demo').onchange();preview();assert(T3.stats().tracks>0,id);advance();
 for(let j=0;j<20;j++)advance(T3.duration/19);
 assert.equal(T3.stats().tracks,0);assert.equal(T3.stats().effects,0)
}
// The rider jumps over the first occupied square, lands before the turn
// and leaves all bystanders on their original squares. Replay uses the same take.
Clay.lab=false;Clay.mode='cinematic';G.mode='local';newGame();
assert(tryMove(square('b1'),square('c3')));advance();
const onBoard=sq=>scene.getObjectsByProperty('isGroup',true).find(o=>o.userData.sq===square(sq));
const rider=onBoard('c3'),take=rider.userData.take;
advance(T3.duration*.43);
assert(rider.position.y>1);assert(onBoard('b2').userData.watch.attention>.5);
assert(scene.getObjectByName('Asfalto').geometry.drawRange.count>0);
advance(T3.duration*.21);assert(rider.position.y<.1);
advance(T3.duration*.38);
assert(!onBoard('b2').userData.watch);assert.equal(onBoard('b2').position.z,2.5);
assert.equal(T3.stats().effects,0);assert.equal(T3.stats().pieces,32);
T3.render(steps(G.moves.at(-1)));advance();assert.equal(onBoard('c3').userData.take,take);
advance(T3.duration+100);newGame();
assert.equal(posKey(cur()),initial);
Clay.lab=false;$('localGo').onclick();assert.equal(G.mode,'local');assert(!$('startModal').classList.contains('on'));
for(const u of ['g1f3','b8c6']){
 assert(canHumanMove());T3.onSquare(square(u.slice(0,2)));T3.onSquare(square(u.slice(2)));
 advance();advance(3900);assert.equal(G.moves.at(-1).to,square(u.slice(2)))
}
newGame();
for(const u of ['f2f3','e7e5','g2g4','d8h4']){assert(tryMove(square(u.slice(0,2)),square(u.slice(2))));advance();advance(3500)}
assert.equal(G.over.win,'b');Clay.mode='casual';undo();assert(!G.over);
G.mode='cpu';clock={w:.001,b:.001};stamp=-500;pauseUntil=0;tick();assert(G.over);
// Only the opening sync accepts a whole history, and only through a legal final move.
for(const level of [0,1,2,3]){
 const st=initialState(),m=bestMove(st,level);
 assert(legalMoves(st).some(x=>x.from===m.from&&x.to===m.to));
}
for(const [i,l] of lessons.entries()){
 const pos=lessonBoard(i),target=l[2];
 assert(!inCheck(pos,'b'));
 const answer=legalMoves(pos).find(m=>sqName(m.from)+sqName(m.to)===target);
 assert(answer,l[0]);const after=applyMove(pos,answer);
 if(i===5)assert(inCheck(after)&&!legalMoves(after).length);
 if(i===4)assert(inCheck(after)&&attacked(after.bd,square('f4'),'w'));
}
console.log('OK treino');
const bits=uci=>[square(uci.slice(0,2)),square(uci.slice(2)),''];
const packets=['f2f3','e7e5','g2g4','d8h4'].map(bits);
G.mode='online';G.human='b';newGame();waitingSync=true;
const events={},sent=[];
G.conn={open:true,on:(k,fn)=>events[k]=fn,send:d=>sent.push(d)};
wire(G.conn);
for(const list of [null,[null],[bits('e2e5')],[...packets,bits('b1c3')]]){
 assert(!applyRemote(list));assert.equal(G.moves.length,0);assert(waitingSync);
}
assert(applyRemote(packets.slice(0,2)));assert(!waitingSync);
const checkpoint=posKey(cur());
for(const list of [[],packets,packets.slice(0,2),[bits('e2e4'),...packets.slice(1,3)],[...packets.slice(0,2),bits('h2h7')]]){
 assert(!applyRemote(list));assert.equal(posKey(cur()),checkpoint);
}
assert(applyRemote(packets.slice(0,3)));assert(!applyRemote(packets)); // our turn
advance();advance(4500);
assert(tryMove(square('d8'),square('h4')));assert.equal(G.over.win,'b');
$('endNew').onclick();assert(G.over);assert.equal(sent.at(-1).t,'again');
events.data({t:'again',ply:4});assert(!G.over);assert.equal(G.moves.length,0);
console.log('OK quatro níveis, sala, sincronização, histórico inválido e revanche');
console.log('OK',count,'cenas, perft 8902, mate, roques, en passant, promoção, desfazer, relógio');
`,scope);

const other={...scope,location:{search:'?tema=classico',hash:''},requestAnimationFrame:f=>other.frame=f};
delete other.THREE;other.window=other;vm.createContext(other);
scripts.forEach((s,i)=>{vm.runInContext(s,other);if(!i)other.THREE.WebGLRenderer=scope.THREE.WebGLRenderer});
other.frame(100);vm.runInContext("assert(Clay.classic);assert.equal(T3.stats().pieces,32);assert(!T3.figure('wp').children[0].userData.art);console.log('OK classic + demos')",other)
