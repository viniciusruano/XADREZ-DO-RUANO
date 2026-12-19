// Shared timeline for the delivery, the catch and the chase.
// t is normalized to the move duration in either playback mode.
const beat=(t,a,b)=>ease(sat((t-a)/(b-a)));
const bell=(t,a,b)=>Math.sin(Math.PI*sat((t-a)/(b-a)))**2;
const turnDelta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const heading=v=>Math.atan2(v.x,v.z);
const sideOf=v=>new THREE.Vector3(v.z,0,-v.x);
function rideProgress(t,pass){
 return pass?.74*beat(t,.18,.54)+.26*beat(t,.65,.90):beat(t,.19,.79);
}
// A single indexed ribbon for the road and all its markings. Reuse the buffers on replay.
let asphalt;
function road(path){
 const count=96, width=20;
 if(!asphalt){
  const geo=new THREE.BufferGeometry(),index=[],rgb=[];
  for(let i=0;i<count;i++){
   const colors=['#e4b068','#293541',i%10<6?'#ffe3a2':'#293541','#293541','#e4b068'];
   for(let j=0;j<5;j++){
    const base=i*width+j*4,c=new THREE.Color(colors[j]);
    for(let v=0;v<4;v++)rgb.push(c.r,c.g,c.b);
    index.push(base,base+2,base+1,base+1,base+2,base+3)
   }
  }
  const normals=new Float32Array(rgb.length);
  for(let j=1;j<normals.length;j+=3)normals[j]=1;
  geo.setAttribute('normal',new THREE.BufferAttribute(normals,3));
  geo.setIndex(index);geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(rgb.length),3));
  asphalt=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.86}));
  asphalt.receiveShadow=true;asphalt.frustumCulled=false;asphalt.name='Asfalto'
 }
 const geo=asphalt.geometry,pos=geo.attributes.position,edges=[-.256,-.234,-.016,.016,.234,.256];
 for(let i=0;i<=count;i++){
  const u=i/count,p=path.getPointAt(u),side=sideOf(path.getTangentAt(u));
  for(let j=0;j<5;j++)for(let k=0;k<2;k++){
   const offset=edges[j+k],x=p.x+offset*side.x,z=p.z+offset*side.z;
   const n=i*width+j*4+k;
   if(i<count)pos.setXYZ(n,x,.052,z);
   if(i>0)pos.setXYZ(n-width+2,x,.052,z);
  }
 }
 pos.needsUpdate=true;geo.setDrawRange(0,0);fx.add(asphalt);
 return t=>{
  const start=Math.floor(count*beat(t,.72,.99)),end=Math.ceil(count*beat(t,.085,.47));
  geo.setDrawRange(start*30,(end-start)*30)
 }
}
// Small puffs mark acceleration and braking without obscuring the rider.
function dustTrail(){
 const group=new THREE.Group();fx.add(group);
 for(let i=0;i<7;i++){
  const dust=S(1,i%2?'#f5d5a0':'#d1aa7b',0,0,0);
  dust.castShadow=false;dust.receiveShadow=false;group.add(dust)
 }
 return (path,e,t,lift)=>{
  group.children.forEach((dust,i)=>{
   const u=sat((t-(t<.5?.185:.674)-.011*i)/.131);
   dust.visible=u>0&&u<1&&lift<.08;
   if(!dust.visible)return;
   const tangent=path.getTangentAt(e);
   dust.position.copy(path.getPointAt(e)).addScaledVector(tangent,-.22-.36*u);
   dust.position.addScaledVector(sideOf(tangent),(i%2?-1:1)*(.03+.125*u));
   dust.position.y=.094+.10*u;dust.scale.setScalar((.065+.009*(i%3))*wave(u))
  })
 }
}
function gift(prop,v){
 if(v===0){
  prop.add(unit('#ffd994',0,0,0,.24,.069,.072));
  for(const x of [-.117,.117])for(const y of [-.036,.036])prop.add(S(.049,'#ffda88',x,y,0))
 }else if(v===1){
  prop.add(S(.109,'#fc4a22',0,0,0),rot(mesh(G1('ballBand',()=>new THREE.TorusGeometry(.106,.012,8,28)),'#fff3be'),.9,.48,0))
 }else{
  prop.add(unit('#ce682d',0,0,0,.24,.2,.23),unit('#ffae46',0,.084,0,.264,.053,.25),
   unit('#ffe486',0,0,0,.04,.226,.258),unit('#ffe486',0,0,0,.268,.228,.038));
  for(const sign of [-1,1])prop.add(rot(mesh(G1('bow',()=>new THREE.TorusGeometry(.04,.011,6,16)),'#f93738',sign*.04,.148,0),0,0,.45*sign))
 }
}
function giftSide(end){
 const side=sideOf(end);
 return side.x*Math.sin(cam.theta)+side.z*Math.cos(cam.theta)<0?-1:1;
}
function surprise(prop,t,v,path,b,muzzle){
 const end=path.getTangentAt(1),side=sideOf(end),sign=giftSide(end);
 const launch=path.getPointAt(.72),landing=b.clone().addScaledVector(side,sign*.5);
 const flight=sat((t-.435)/.24),catching=beat(t,.675,.89);
 prop.position.lerpVectors(launch,landing,flight).addScaledVector(side,.54*sign*catching);
 prop.position.y=.87-.15*flight+2.11*flight*(1-flight)+.22*bell(t,.675,.87);
 if(muzzle)prop.position.lerp(muzzle,beat(t,.56,.68));
 prop.rotation.set(.14*flight,cam.theta+(v===2?.46:.05),sign*(flight*(v===2?.42:Math.PI*2)+.21));
 const size=beat(t,.411,.47)*(1-beat(t,.72,.86));
 prop.visible=size>.002;prop.scale.setScalar(size)
}
function puppyReaction(g,info){
 const {turn,attention,lunging,excited,phase,lift}=info,r=rigs.get(g);
 const beatPaw=Math.sin(phase),wiggle=Math.sin(phase*1.66);
 r.head.rotation.y=Math.min(.83,Math.max(-.83,turn*.57));
 r.head.rotation.z+=.21*attention-.11*excited*beatPaw;
 r.head.rotation.x-=(.13+.39*lift)*attention+excited*(.13+.10*beatPaw);
 r.earL.rotation.z-=.58*attention+.16*excited*wiggle;
 r.earR.rotation.z+=.47*attention-.16*excited*wiggle;
 r.torso.rotation.y=turn-r.head.rotation.y;
 r.torso.rotation.x+=.12*lunging;
 r.pawL.rotation.x-=lunging*(.31+.32*beatPaw);
 r.pawR.rotation.x-=lunging*(.31-.32*beatPaw);
 r.tail.rotation.y=.92*wiggle*attention;
}
function watchDogs(moto,t,alert){
 pieceObjs.forEach((dog,sq)=>{
  if(dog.userData.code[1]!=='p'||dog.userData.anim)return;
  const home=sqPos(sq),delta=moto.position.clone().sub(home);delta.y=0;
  const dist=delta.length(),lag=.014*(sq%4);
  const attention=(1-beat(dist,1.4,3.35))*beat(t,.02+lag,.17+lag)*(1-beat(t,.76+lag,.987));
  dog.position.copy(home);
  if(attention<.001){delete dog.userData.watch;return}
  const excited=attention*(1-beat(dist,.95,2.05)),phase=t*29+sq*1.7;
  const lunging=excited*bell(t,.16+lag,.94);
  // Stop at the edge of the pedestal and leave the legal square unchanged.
  dog.position.addScaledVector(delta.normalize(),.16*lunging*beat(dist,.25,.84));
  dog.position.y+=.085*lunging*Math.sin(phase)**2;
  const prev=dog.userData.watch,dt=prev?t-prev.t:.04;
  const aim=heading(delta)-dog.children[0].rotation.y-.36;
  // Unwrap the bearing when the bike passes behind the ears.
  const desired=prev?prev.desired+turnDelta(aim-prev.desired):turnDelta(aim);
  const goal=Math.max(-3.65,Math.min(3.65,desired))*attention;
  const blend=1-Math.exp(-Math.max(0,dt)*50);
  const turn=(prev?prev.turn+(goal-prev.turn)*blend:goal)*(1-beat(t,.88,.99));
  dog.userData.watch={t,turn,desired,attention,excited,lunging,phase,lift:moto.userData.lift||0};
  if(excited>.63&&t>.26&&t<.74)alert()
 })
}
// Local capture animation. The board position is already settled by the rules engine.
function encounter(victim,m,v,p){
 const catchGift=m.piece[1]==='n',g=victim.children[0],k=catchGift?'p':'n';
 const run=p.clone().sub(sqPos(m.from)).normalize(),side=sideOf(run);
 const sign=v===1?-1:1;
 const end=Math.abs(run.x)>Math.abs(run.z)?new THREE.Vector3(0,0,Math.sign(run.z)):new THREE.Vector3(Math.sign(run.x),0,0);
 const exit=sideOf(end).multiplyScalar(giftSide(end));
 const stars=new THREE.Group();
 if(!catchGift){
  const star=G1('star5',()=>{
   const s=new THREE.Shape();
   for(let i=0;i<=10;i++){
    const a=i*Math.PI/5,r=i%2?.43:1;
    s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
   }
   return new THREE.ExtrudeGeometry(s,{depth:.24,bevelEnabled:false})
  });
  for(let j=0;j<3;j++)stars.add(mesh(star,'#ffca24'));
  fx.add(stars)
 }
 victim.userData.riding=true;
 return t=>{
  const e=beat(t,catchGift?.51:.18,catchGift?.86:.72);
  victim.position.copy(p);pose(g,k,t,e,0,false,v);
  const r=rigs.get(g);
  const base=1-beat(t,.16,.37);
  for(const part of [g.children[0],g.children[1],r.stand])part.scale.setScalar(base||.001);
  if(catchGift){
   const look=beat(t,.075,.35),chase=beat(t,.46,.75),leap=bell(t,.53,.83);
   const face=heading(end.clone().negate());
   const initial=cam.theta-.36;
   g.rotation.y=initial+turnDelta(face-.36-initial)*beat(t,0,.31)+turnDelta(heading(exit)-face)*chase;
   victim.position.addScaledVector(exit,1.03*e);
   victim.position.y-=.115*(1-base);
   victim.position.y+=.33*leap;
   r.head.rotation.x=-.26*bell(t,.39,.69)+.17*leap;
   r.head.rotation.z=.29*look*(1-chase);
   r.pawL.rotation.x-=.48*leap;r.pawR.rotation.x-=.48*leap;
   r.earL.rotation.z-=.4*look;r.earR.rotation.z+=.4*look;
   r.tail.rotation.y=.91*Math.sin(t*38)*look;
   if(t>.49&&!victim.userData.bark){victim.userData.bark=true;bark()}
  }else{
   const spill=beat(t,.5,.68),shock=bell(t,.57,.8),glance=bell(t,.04,.38);
   g.rotation.order='YXZ';g.rotation.y=cam.theta-1.04+turnDelta(heading(run)-cam.theta+1.04)*beat(t,0,.23)+sign*(.21*Math.sin(t*43)*bell(t,.22,.59)+.76*spill);
   g.rotation.z=sign*(1.47*spill-.34*shock);
   r.helmet.rotation.y=sign*1.12*glance;r.helmet.rotation.x=-.21*glance;
   r.bag.rotation.z=-sign*.31*shock;
   victim.position.addScaledVector(run,.75*e).addScaledVector(side,sign*.28*spill);
   victim.position.y+=.165*spill+.15*shock-.105*(1-base);
   if(t>.16&&!victim.userData.bark){victim.userData.bark=true;bark()}
   if(t>.59&&!victim.userData.thump){victim.userData.thump=true;tone([195,107,72],.051,'triangle')}
   stars.position.copy(victim.position).addScaledVector(side,-sign*.40*spill);stars.position.y+=.67;
   stars.children.forEach((s,j)=>{
    const angle=j*2.094+t*13;
    s.position.set(.3*Math.sin(angle),.07*Math.sin(2*angle),.3*Math.cos(angle));
    s.quaternion.copy(camera.quaternion);s.rotateZ(angle);s.scale.setScalar(.104*bell(t,.57,.925))
   })
  }
  victim.scale.setScalar(Math.max(.001,1-beat(t,catchGift?.74:.76,.91)));
  if(catchGift){
   const actor=pieceObjs.get(m.to);
   const mouth=actor.userData.muzzle||=new THREE.Vector3();
   r.head.localToWorld(mouth.set(.135,.060,.30));
  }
 }
}

// Both figures use the same clock and local axes, even with a flipped board.
function rival(victim,m,v,p){
 const k=m.cap[1],g=victim.children[0],dir=p.clone().sub(sqPos(m.from)).normalize(),side=sideOf(dir);
 const sign=v===1?-1:1,particles=new THREE.Group(),dog=k==='p',bike=k==='n';
 const color={p:'#edbd83',n:'#ffbe35',b:'#87c447',r:'#4acaff',q:'#fdb831'}[k];
 for(let i=0;i<12;i++)particles.add(S(.048,i%3?color:'#fff0c7',0,0,0,dog?2:1,k==='r'?2:1,dog?1.7:.7));
 fx.add(particles);victim.userData.riding=true;
 let start=false,finish=false;
 return t=>{
  const u=beat(t,.25,.79),exit=beat(t,.64,.95),pulse=bell(t,.25,.9),angle=sign*Math.PI*2*u;
  pose(g,k,t,beat(t,.07,.98),0,false,v);
  const r=rigs.get(g);
  victim.position.copy(p);g.rotation.order='YXZ';
  g.rotation.y=heading(dir)+Math.PI;
  if(dog){
   const duel=dogDuel(t,v,dir,p,sqPos(m.from));
   victim.position.copy(duel.defender);
   g.rotation.y=heading(duel.attacker.clone().sub(duel.defender));
   victim.position.y+=.12*duel.counter+.12*duel.flee;
   r.torso.rotation.x=.24*duel.crouch-.39*duel.counter;
   r.head.rotation.x=.18*duel.crouch;
   r.tail.rotation.y=.24*Math.sin(32*t);
   r.earL.rotation.z=-.64*duel.crouch;r.earR.rotation.z=.64*duel.crouch;
   r.pawL.rotation.x=-.79*duel.counter;r.pawR.rotation.x=-.56*duel.counter;
   g.rotation.y+=turnDelta(heading(duel.exit)-g.rotation.y)*duel.flee;
   g.rotation.z=.16*sign*duel.flee;
  }else if(bike){
   const drift=beat(t,.28,.81),lean=bell(t,.35,.88);
   victim.position.addScaledVector(side,-sign*(.49*drift+.34*exit)).addScaledVector(dir,-.72*exit);
   g.rotation.y+=sign*(.68*lean+Math.PI*drift);
   g.rotation.z=-.48*sign*lean;
   r.helmet.rotation.y=sign*.84*lean;r.bag.rotation.z=.31*sign*lean;
  }else{
   victim.position.addScaledVector(dir,.21*pulse+.53*exit);
   g.rotation.z=sign*.38*exit+Math.sin(t*25)*.09*pulse;
   if(k==='b')for(let j=1;j<=5;j++)r['leaf'+j].rotation.x+=.55*pulse*Math.cos(26*t+j*.45);
   if(k==='r')r.lid.position.y+=.26*pulse;
   if(k==='q'){r.pawR.rotation.x-=.65*pulse;victim.position.y+=.26*bell(t,.31,.61)}
  }
  if(!start&&t>.26){start=true;if(dog)bark();else tone(bike?[186,280]:[550,680],.064,'triangle')}
  if(!finish&&t>.68){finish=true;if(dog)bark();else tone(bike?[490,392]:[850,610],.07,'triangle')}
  particles.children.forEach((o,i)=>{
   const phase=i*Math.PI/6+angle,amp=bell(t,.23+.015*i,.8+.012*i),water=k==='r';
   o.position.copy(p).addScaledVector(dir,-.23+.58*Math.cos(phase)*amp).addScaledVector(side,.53*Math.sin(phase)*amp);
   o.position.y+=.18+(water?1.18:dog?.42:.68)*amp*(.7+.13*(i%4));
   o.scale.setScalar(.048*amp*(dog?1.42:.87));o.rotation.z=phase;
  });
  victim.scale.setScalar(Math.max(.001,1-beat(t,.74,.94)));
 }
}

// Shared choreography keeps both muzzles facing one another before the winner takes the square.
function dogDuel(t,v,dir,p,from){
 const side=sideOf(dir),sign=v===1?-1:1;
 const approach=beat(t,0,.25),circle=beat(t,.25,.52),strike=bell(t,.48,.72);
 const counter=bell(t,.32,.52),win=bell(t,.73,.98),flee=beat(t,.68,.96);
 const angle=sign*(v===2?Math.PI*1.2:Math.PI*.65)*Math.sin(Math.PI*circle);
 const axis=dir.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side,Math.sin(angle));
 const center=p.clone().addScaledVector(dir,-.35);
 const gap=.46-.12*strike-.11*counter;
 const attacker=center.clone().addScaledVector(axis,-gap);
 attacker.lerp(from,1-approach).lerp(p,beat(t,.72,.98));
 const exit=side.clone().multiplyScalar(sign).addScaledVector(dir,.75).normalize();
 const defender=center.clone().addScaledVector(axis,gap);
 defender.lerp(p,1-approach).addScaledVector(exit,1.35*flee);
 return {attacker,defender,exit,strike,counter,win,flee,crouch:bell(t,.15,.7)};
}

// Pair-specific responses use the captured figure, with no changes to the chess position.
function specialEncounter(victim,m,v,p){
 const k=m.cap[1],actor=m.piece[1],g=victim.children[0],dir=p.clone().sub(sqPos(m.from)).normalize(),side=sideOf(dir);
 const sign=v===1?-1:1;
 victim.userData.riding=true;
 return t=>{
  const focus=bell(t,.18,.64),exit=beat(t,.61,.95);
  pose(g,k,t,focus,0,false,v);
  victim.position.copy(p).addScaledVector(side,sign*.85*exit);
  g.rotation.y=heading(dir)+Math.PI+sign*1.5*exit;
  const r=rigs.get(g);
  if(k==='p'){
    r.head.rotation.x=-.44*focus;r.tail.rotation.y=.77*Math.sin(32*t);victim.position.y+=.21*bell(t,.56,.84);
    r.pawL.rotation.x=-.52*focus;r.pawR.rotation.x=.19*focus;
  }else if(k==='r'){
    r.lid.position.y+=.23*focus;r.tap.rotation.z+=.95*focus;g.rotation.z=sign*.54*exit;
  }else if(k==='q'){
    r.head.rotation.y=.78*focus;r.head.rotation.x=.29*focus;r.tail.rotation.y=.75*Math.sin(t*17)*focus;
    victim.position.y+=.17*bell(t,.56,.79);
  }else if(k==='n'){
    r.helmet.rotation.y=sign*.72*focus;g.rotation.z=sign*.35*exit;victim.position.addScaledVector(dir,.68*exit);
  }else if(k==='b'){
    for(let j=1;j<=5;j++)r['leaf'+j].rotation.z+=.56*Math.sin(j*.8+t*17)*focus;
    victim.position.y+=.25*bell(t,.62,.86);
  }else if(k==='k'){
    victim.position.y+=.57*bell(t,.4,.86);
  }
  victim.scale.setScalar(Math.max(.001,1-beat(t,.77,.96)));
 }
}
