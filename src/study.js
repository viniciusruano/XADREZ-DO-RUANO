// Exercises and replay operate on a separate board, never on G.states.
const lessons=[
 ['Primeira captura','wpd4 bpe5 wkg1 bkg8','d4e5','Capture o peão azul.','O peão anda para a frente, mas captura na diagonal.','Na diagonal, o peão ocupa a casa do adversário.'],
 ['Salto em L','wnc3 wpc4 wpd4 brd5 wkg1 bkg8','c3d5','Salte o bloqueio para pegar a torre.','Procure o cavalo. Ele salta sobre os peões.','Duas casas para cima e uma para a direita. As peças no caminho não impedem o salto.'],
 ['A diagonal','wbb2 bng7 wka1 bkh7 wpc2','b2g7','Capture o cavalo com o bispo.','Siga as casas da mesma cor a partir de b2.','O bispo percorre uma diagonal inteira se não houver peças pelo caminho.'],
 ['Defesa do rei','wke1 bre8 wra2 bkg8','a2e2','Interrompa o xeque sem mover o rei.','Coloque a torre em e2, na linha do ataque.','Em e2 a torre corta a linha do ataque. O rei está protegido.'],
 ['Ataque duplo','wnc3 bke7 brf4 wka1','c3d5','Ataque rei e torre com um salto.','Procure uma casa de onde o cavalo alcance e7 e f4.','Garfo de cavalo! O adversário deve responder ao xeque antes de salvar a torre.'],
 ['Mate em um','wqg5 wkf6 bkh8','g5g7','Dê xeque-mate com a rainha.','Aproxime a rainha do rei rival, protegida pelo seu rei.','Mate! A rainha fecha g8 e h7. O rei de f6 protege g7.']
];
function lessonBoard(index){
 const pos=initialState();pos.bd.fill(null);pos.castle={};
 for(const token of lessons[index][1].split(' '))pos.bd[square(token.slice(2))]=token.slice(0,2);
 return pos;
}
function setupStudy(){
 const modal=$('study'),label=$('studyLabel'),board=$('miniBoard'),explain=$('why');
 let index=0,sel=-1,solved=false,historyMode=false,position,last=[],moves,states,sans;
 let badges='';try{badges=localStorage.getItem('xz.lessons')||''}catch{}
 function paint(){
  board.innerHTML='';
  const choices=sel<0?[]:legalMoves(position).filter(m=>m.from===sel);
  position.bd.forEach((piece,i)=>{
   const button=document.createElement('button'),sq=sqName(i);
   button.className='cell '+(((i>>3)+(i%8))%2?'dark ':'')+(sel===i||last.includes(i)?'mark ':'')+(choices.some(m=>m.to===i)?'possible':'');
   button.setAttribute('aria-label',sq+(piece?' '+TEAM_NAME[piece[0]]+' '+NOME_CURTO[piece[1]]:''));
   if(piece)button.innerHTML='<span class="'+piece[0]+'">'+'♟♞♝♜♛♚'['pnbrqk'.indexOf(piece[1])]+'</span>';
   if(i%8===0||i>=56)button.innerHTML+='<small>'+(i%8===0?sq[1]:'')+(i>=56?sq[0]:'')+'</small>';
   button.disabled=historyMode||solved;button.onclick=()=>choose(i);board.appendChild(button);
  });
 }
 function choose(i){
  const lesson=lessons[index],target=lesson[2];
  if(position.bd[i]?.[0]==='w'){sel=sel===i?-1:i;paint();return}
  const move=legalMoves(position).find(m=>m.from===sel&&m.to===i);
  if(!move||sqName(sel)+sqName(i)!==target){
   explain.textContent=move?'Esse lance é legal. Tente cumprir o objetivo.':sel<0?'Selecione uma peça do seu time.':'A peça não pode ir até lá. '+lesson[4];
   return;
  }
  position=applyMove(position,move);solved=true;last=[sel,i];sel=-1;
  if(!badges.includes(String(index)))badges+=index;
  try{localStorage.setItem('xz.lessons',badges)}catch{}
  explain.textContent=lesson[5];$('studyTitle').textContent=badges.length===lessons.length?'Trilha completa!':'Boa jogada!';
  $('hintStep').textContent='Refazer';$('forward').textContent=index===lessons.length-1?'Recomeçar':'Próximo';$('forward').disabled=false;paint();
 }
 function draw(){
  sel=-1;solved=false;last=[];
  $('backStep').disabled=index===0;
  $('forward').textContent='Próximo';$('forward').disabled=historyMode?index>=moves.length:index===lessons.length-1;
  $('hintStep').textContent=historyMode?'Início':'Dica';
  if(historyMode){
   position=states[index];const m=moves[index-1];
   label.textContent='REVISÃO  ·  '+index+' / '+moves.length;
   $('studyTitle').textContent=m?TEAM_NAME[m.piece[0]]+' · '+sans[index-1]:'Posição inicial';
   if(m)last=[m.from,m.to];
   explain.textContent=!m?'Avance pelos lances da partida.':NOME_CURTO[m.piece[1]]+' de '+sqName(m.from)+' para '+sqName(m.to)+
    (m.cap?' captura '+NOME_CURTO[m.cap[1]].toLowerCase():'')+(m.ep?' en passant':'')+(m.castle?' em roque':'')+(m.promo?' e promove a '+NOME_CURTO[m.promo]:'')+'. '+
    (inCheck(position)?(legalMoves(position).length?'Xeque. O rei precisa de defesa.':'Xeque-mate!'):!legalMoves(position).length?'Empate por afogamento.':'');
  }else{
   position=lessonBoard(index);const l=lessons[index];
   label.textContent='TREINO  ·  '+(index+1)+' / '+lessons.length+'   ·   '+badges.length+' concluídos';
   $('studyTitle').textContent=l[0];
   explain.textContent=l[3].replace('azul',TEAM_NAME.b.toLowerCase());
  }
  paint();
 }
 $('hintStep').onclick=()=>{
  if(historyMode){index=0;draw()}
  else if(solved)draw();
  else{sel=square(lessons[index][2].slice(0,2));explain.textContent=lessons[index][4];paint()}
 };
 $('backStep').onclick=()=>{if(index>0){index--;draw()}};
 $('forward').onclick=()=>{index=historyMode?Math.min(index+1,moves.length):(index+1)%lessons.length;draw()};
 $('train').onclick=()=>{historyMode=false;index=Math.max(0,lessons.findIndex((_,i)=>!badges.includes(String(i))));draw();modal.showModal()};
 $('reviewMoves').onclick=$('reviewSettings').onclick=()=>{
  historyMode=true;moves=G.moves.slice();states=G.states.slice();sans=G.sans.slice();index=moves.length;draw();modal.showModal();
 };
 $('studyClose').onclick=()=>modal.close();
}
setupStudy();
