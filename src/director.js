// Dentro de T3. Passos visuais independentes do estado da partida.
let zoom=0,lastFrame=0,fx=new THREE.Group(),lastVariant={};
const takes=new WeakMap();
const sat=x=>Math.min(1,Math.max(0,x)),wave=x=>Math.sin(Math.PI*sat(x));
const ease=x=>x*x*(3-2*x);
const unit=(color,x,y,z,w,h,d)=>mesh(G1('cube',()=>new THREE.BoxGeometry()),color,x,y,z,w,h,d);
function varanda(table){
  scene.add(fx);
  table.material.color.set('#142f43');
  for(let i=-7;i<=7;i++)scene.add(unit('#0b2132',0,-.418,i*1.45,26,.006,.012));
  for(const [x,z] of [[-5.6,-4.6],[5.7,4.7],[5.7,-5],[-6,4.8]]){
    scene.add(C(.55,.36,.83,COL.terra,x,0,z),C(.58,.58,.13,COL.terraL,x,.4,z),C(.5,.5,.1,COL.soil,x,.43,z));
    for(let j=0;j<12;j++){
      const a=j*2.4,r=.42+.15*(j%3);
      let leaf=S(.32,[COL.green,COL.greenD,'#82923b'][j%3],x+r*Math.sin(a),.98+.16*(j%4),z+r*Math.cos(a),.78,2.6,.26);
      leaf.rotation.set(.7,a,0,'YXZ');scene.add(leaf);
    }
  }
  scene.add(C(.38,.29,.62,'#ffe7bd',3.5,-.1,-5.35),C(.32,.32,.01,'#4a2514',3.5,.216,-5.35),Tor(.18,.05,'#ffe7bd',3.88,-.06,-5.35));


  scene.background=new THREE.Color('#9dd9ea')
}
function idle(t){
  if(T3.checkMat)T3.checkMat.opacity=Clay.reduce?1:.82+.17*Math.sin(t/155);
  pieceObjs.forEach((o,i)=>{
    if(o.userData.anim||Clay.classic)return;
    const g=o.children[0],k=o.userData.code[1],sel=!Clay.lab&&i===G.sel;
    // Only the active actor and nearby witnesses need all moving joints.
    const still=o.children[1], expressive=sel||Clay.lab||!!o.userData.watch;
    if(still){
      still.visible=!expressive;g.visible=expressive;
      still.rotation.y=g.rotation.y;
      if(!expressive) return;
    }
    const a=Clay.reduce?0:Math.sin(t/460+i*3), phase=i%4;
    pose(g,k,-1,0,t/470+i,sel);
    if(o.userData.watch)puppyReaction(g,o.userData.watch);
    else if(k==='p')rigs.get(g).head.rotation.y=0;
    g.rotation.z=a*(sel?.035:phase===1?.009:.003);
    g.rotation.x=sel?-.08:phase===2?.024*a:0;
    g.rotation.y+=phase===3?.08*a:0;
    g.scale.y=1.14+(sel?.06:phase===0?.02:0)*a;
    if(!g.userData.art&&k==='p')g.children[5].rotation.y=a*.7;
    if(!g.userData.art&&k==='b')for(const l of g.children.slice(9))l.rotation.x=a*.05+(sel?.16:0);
    if(!g.userData.art&&k==='r')g.children[10].position.y=.61+(sel?.035:.008)*(a+1);
    if(!g.userData.art&&k==='k')for(const j of [12,16])g.children[j].rotation.z=(j===12?-1:1)*(.12+(sel?.65:.06)*(1+a));
    if(!g.userData.art&&k==='n'&&sel)g.getObjectByName('celular').rotation.z=.12*Math.sin(t/55);
    if(G.over?.win&&!Clay.lab)g.rotation.x=o.userData.code[0]===G.over.win?-.08:.32;
  });
}
/*ENTREGA*/
function moveActor(o,from,to,m,v,ms,bd,done){
  const key=o.userData.code[1],a=sqPos(from),b=sqPos(to),d=a.distanceTo(b),bike=key==='n',rich=!Clay.classic&&Clay.fx&&!Clay.reduce&&Clay.mode!=='competitive';
  const dir=b.clone().sub(a).normalize(),corner=Math.abs(dir.x)>Math.abs(dir.z)?new THREE.Vector3(b.x,.02,a.z):new THREE.Vector3(a.x,.02,b.z);
  const path=new THREE.CurvePath();
  if(bike&&a.distanceTo(corner)>.4&&corner.distanceTo(b)>.4){
    let u=corner.clone().lerp(a,.41/a.distanceTo(corner)),w=corner.clone().lerp(b,.41/b.distanceTo(corner));
    path.add(new THREE.LineCurve3(a,u));path.add(new THREE.QuadraticBezierCurve3(u,corner,w));path.add(new THREE.LineCurve3(w,b));
  }else path.add(new THREE.LineCurve3(a,b));
  const build=bike&&rich?road(path):null,trail=[];
  if(rich&&'rbq'.includes(key))for(let j=0;j<d*5;j++){
    const p=a.clone().lerp(b,j/(d*5)),water=key==='r';
    let f=S(.12,water?'#44bcd8':j%2?COL.greenD:COL.greenL,p.x+.08*Math.sin(j),.061,p.z+.07*Math.cos(j),water?1.5:.64,.22,1.45);
    f.rotation.y=Math.atan2(dir.x,dir.z)+(j%2?1:-1)*.47;fx.add(f);trail.push(f)
  }
  const target=m.cap?.[1],prop=new THREE.Group();fx.add(prop);
  const pass=bike&&target==='p',chase=key==='p'&&target==='n';
  if(pass)gift(prop,v);
  else if(key==='b'&&target==='p')prop.add(rot(C(.034,.045,.37,'#8b542e'),0,0,Math.PI/2),S(.07,'#79a842',.14,.02,0,1.8,.3,.6));
  else if(key==='r'&&target==='p'||key==='p'&&target==='r'){
    prop.add(mesh(G1('dogBowl',()=>new THREE.CylinderGeometry(.17,.12,.075,32)),'#d77e44'),S(.13,'#62c9ed',0,.045,0,1.06,.17,1.06));
  }
  else if(target==='q'||target==='b')prop.add(unit('#d9924f',0,0,0,.46,.38,.4),unit('#ffe195',0,0,0,.09,.39,.41));
  else if(target==='r')prop.add(mesh(G1('cup',()=>new THREE.CylinderGeometry(.12,.09,.22,18)), '#fff5df'),S(.1,'#49c8ea',0,.11,0,1,.13,1));
  else prop.add(S(.093,target==='n'?COL.red:v===1?'#8fcb3c':COL.yellow,0,0,0));
  o.position.copy(a);o.userData.anim=true;
  const obstacles=bike?[1,2].map(j=>{
    const pt=path.getPointAt(j/3);
    return bd[Math.round(pt.z+3.5)*8+Math.round(pt.x+3.5)]
  }):[];
  const skid=bike&&rich?dustTrail():null;
  let engine=false,barked=false;
  const first=path.getTangentAt(0),last=path.getTangentAt(1),bearing=heading(first);
  const steer=turnDelta(heading(last)-bearing);
  const homeAngle=cam.theta+(o.userData.yaw||0),turnStart=turnDelta(bearing-homeAngle);
  let exitAngle;
  if(bike&&rich)deliverySound(false);
  tweens.push({dur:ms,fn(t){
    const e=!rich?ease(t):bike?rideProgress(t,pass):chase?beat(t,.09,.69):beat(t,.09,.77);
    const jump=wave(e),arr=wave((t-.68)/.32);
    o.userData.progress=e;o.userData.take=v;
    o.position.copy(path.getPointAt(e));
    if(build)build(t);


    const g=o.children[0];
    if(rich){
      pose(g,key,t,e,0,false,v);

      if(!g.userData.art&&key==='r')g.children[10].position.y=.61+.08*jump*(v+1);
      if(key==='n')g.children[2].rotation.z=.085*(v-1)*jump;
      if(bike){
        let h=path.getTangentAt(e);
        o.userData.riding=true;
        const lean=bell(e,.415,.86),turn=beat(e,.51,.80);
        g.rotation.order='YXZ';
        const facing=homeAngle+turnStart*beat(t,0,.2)+steer*turn;
        if(t>.77)exitAngle??=turnDelta(homeAngle-bearing-steer);
        g.rotation.y=facing+(exitAngle||0)*beat(t,.79,1);
        g.rotation.z=-Math.sign(steer)*(.31+.08*v)*lean;
        g.rotation.x=.037*bell(t,.13,.23)+.062*bell(t,.77,.9);
        const rig=rigs.get(g);
        rig.helmet.rotation.y+=steer*.32*bell(e,.37,.79)+(pass?.57*bell(t,.37,.66)*(v===1?-1:1):0);
        rig.bag.rotation.z=-g.rotation.z*.56;
        rig.front.rotation.y=steer*.13*lean;
        rig.torso.position.y+=.007*Math.sin(25*e)*jump;
        if(!g.userData.art)g.getObjectByName('celular').scale.y=.14+.06*wave(t/.19);
        // Clear only the occupied stretches. Land on the road as soon as the wheel is past them.
        const clearance=obstacles.some(Boolean)?
          beat(e,obstacles[0]?.01:.34,obstacles[0]?.304:.61)*(1-beat(e,obstacles[1]?.698:.40,obstacles[1]?.989:.69)):0;
        o.position.y+=1.31*clearance;
        o.userData.lift=clearance;
        watchDogs(o,t,()=>{if(!barked){barked=true;bark()}});
        skid(path,e,t,clearance);
        if(target&&!pass) o.position.addScaledVector(h,-.32*wave((t-.48)/.38));
        if(!engine&&t>=.18){engine=true;tone([75,109,155],.075,'sawtooth')}

      }else{
        if(g.userData.art){
          o.userData.riding=true;
          const spin=key==='b'&&v===1?Math.PI*2*e:0;
          g.rotation.y=homeAngle+turnStart*beat(t,0,.21)*(1-beat(t,chase?.61:.73,chase?.88:1))+spin;
          if(key==='p')g.rotation.y-=.36*jump;
        }
        const jumps=key==='p'?Math.max(Math.round(d),v===1?2:1):key==='q'?Math.ceil(d/(v===1?1.5:2.5)):1;
        o.position.y+=Math.pow(Math.sin(Math.PI*e*jumps),2)*({k:m.castle?1.5:.84,q:v===2?.18:.51,p:v===2?.49:.31,r:.025,b:.04}[key])*(.9+.1*v);
        g.rotation.z=(v-1)*jump*.18+arr*.09;
        if(chase){
          const win=bell(t,.70,.963),r=rigs.get(g);
          o.position.y=.02+.135*Math.sin(e*Math.PI*3)**2+.235*win;
          r.torso.rotation.x-=.28*win;
          r.tail.rotation.y=.98*Math.sin(t*48);
          r.earL.rotation.z-=.46*win;r.earR.rotation.z+=.46*win;
          r.pawL.rotation.x-=.59*win;r.pawR.rotation.x-=.59*win;
          r.head.rotation.z+=.25*win
        }
        if(!g.userData.art&&key==='k')for(const j of [12,16])g.children[j].rotation.z=(j===12?-1:1)*(.12+jump*1.26);
      }
      trail.forEach((f,j)=>f.visible=j/trail.length<=e&&j/trail.length>e-.55&&t<.91);
      prop.visible=!!target&&arr>.01||key==='p'&&!target&&jump>.01;
      prop.position.lerpVectors(a,b,target?1:Math.min(1,e+.18));
      prop.position.y=target?.38+arr*(.34+.14*v):.13+.32*Math.abs(Math.sin(Math.PI*e*Math.round(d)));
      prop.position.x+=(target?.32:.21)*(v===2?-1:1);
      prop.scale.setScalar(target?arr:jump);
      if(bike&&target==='r'){prop.rotation.z=-.86*arr;prop.position.y=.42+.39*arr}
      if(bike&&target==='b')prop.position.lerp(g.localToWorld(new THREE.Vector3(0,.67,-.29)),sat((t-.72)*4));
      if(pass)surprise(prop,t,v,path,b,o.userData.muzzle);
      if(chase)prop.visible=false;
      if(['pr','rp','bp','pb','nq','qn','nb','bn','qr','rq','kp'].includes(key+(target||'-'))&&!m.ep&&!m.promo){
        const interaction=bell(t,.48,.83);
        prop.visible=t>.43&&t<.92;prop.position.copy(b).addScaledVector(sideOf(dir),.30*Math.sin(t*9));
        prop.position.y=.15+.35*interaction;prop.scale.setScalar(Math.max(.001,interaction));
        if(!bike){o.position.addScaledVector(dir,-.42*interaction);g.rotation.x+=.19*interaction;}
      }
      if(bike&&target==='q')prop.rotation.y=arr*1.6;
      if(bike&&target==='n')prop.visible=false;
      g.scale.y=1.14*(1-arr*.035);
      if(target===key&&!m.ep&&!m.promo){
        prop.visible=false;
        const pulse=bell(t,.38,.88),s=v===1?-1:1,side=sideOf(dir);
        if(key==='p'){
          const duel=dogDuel(t,v,dir,b,a);
          o.position.copy(duel.attacker);
          g.rotation.y=heading(duel.defender.clone().sub(duel.attacker));
          o.position.y+=.13*duel.strike+.10*duel.win;
          const r=rigs.get(g);
          r.torso.rotation.x=.29*duel.crouch-.37*duel.strike;
          r.head.rotation.x=.20*duel.crouch-.21*duel.strike;
          r.tail.rotation.y=.65*Math.sin(t*35)*duel.win;
          r.earL.rotation.z=-.62*duel.crouch;r.earR.rotation.z=.62*duel.crouch;
          r.pawL.rotation.x=-.82*duel.strike;r.pawR.rotation.x=-.68*duel.strike;
          g.rotation.y+=turnDelta(homeAngle-g.rotation.y)*beat(t,.86,1);
        }else if(bike){
          o.position.addScaledVector(side,.34*s*bell(t,.43,.93));
          g.rotation.x-=.43*bell(t,.55,.81);g.rotation.z+=.34*s*pulse;
          o.position.y+=.12*bell(t,.55,.81);
        }else{
          o.position.addScaledVector(dir,-.56*pulse);
          const r=rigs.get(g);
          if(key==='b')for(let j=1;j<=5;j++)r['leaf'+j].rotation.x+=.52*pulse*Math.sin(t*26+j*.45);
          if(key==='r')r.lid.position.y+=.24*pulse;
          if(key==='q'){r.pawL.rotation.x-=.64*pulse;o.position.y+=.22*pulse}
        }
      }
      if(o.userData.hunt!==undefined){
        const toward=sqPos(o.userData.hunt).sub(b).normalize(),leap=bell(t,.57,.96);
        const r=rigs.get(g);
        o.position.addScaledVector(toward,.58*leap);o.position.y+=.56*leap;
        g.rotation.y+=turnDelta(heading(toward)-g.rotation.y)*beat(t,.49,.68)*(1-beat(t,.85,1));
        r.pawL.rotation.x-=.9*leap;r.pawR.rotation.x-=.9*leap;r.head.rotation.x-=.48*leap;
      }
    }else prop.visible=false;
    if(m.promo)o.scale.setScalar(Math.max(.01,Math.abs(t*2-1)));
  },done(){if(bike&&rich)deliverySound(true);o.position.copy(b);o.rotation.set(0,0,0);o.scale.setScalar(1);pose(o.children[0],key,-1,0);o.userData.anim=false;o.userData.riding=false;if(!Clay.lab&&!Clay.classic&&!m.promo&&!o.children[1])o.add(restingPiece(o.userData.code,proto[o.userData.code].children[0]));done()}});
}
let follow=null;
T3.render=function(anim,preview){
  follow=null;T3.dirty=true;
  tweens.length=0;fx.clear();zoom=0;pieceLayer.clear();pieceObjs.clear();
  const st=preview||cur(),m=anim&&(preview?.move||G.moves.at(-1));
  const id=m&&m.piece[1]+(m.cap?.[1]||'-');
  let v=Clay.lab?Clay.variant:((lastVariant[id]??Math.floor(Math.random()*3))+1+Math.floor(Math.random()*2))%3;
  if(m&&!Clay.lab){
    if(takes.has(m))v=takes.get(m);
    else{takes.set(m,v);lastVariant[id]=v}
  }
  const duel=['pp','nn','bb','rr','qq'].includes(id)&&!m.ep&&!m.promo;
  const specialPair=['pr','rp','bp','pb','nq','qn','nb','bn','qr','rq','kp','pk'].includes(id)&&!m.ep&&!m.promo;
  const kingIndex=m?st.bd.indexOf(st.turn+'k'):-1;
  const hunt=m?.piece[1]==='q'&&kingIndex>=0&&inCheck(st)&&sqPos(kingIndex).distanceTo(sqPos(m.to))<1.5;
  const duo=id==='np'||id==='pn'||duel||hunt||specialPair;
  const ms=T3.duration=!m?0:Clay.reduce?125:({competitive:240,casual:duo?2340:m.piece[1]==='n'?1530:m.cap?1120:790,cinematic:duo?3900:m.piece[1]==='n'?3390:m.cap?2850:2320}[Clay.mode])/(preview?Clay.speed:1);
  st.bd.forEach((p,i)=>{
    if(!p)return;
    const o=makePiece(p);o.userData.sq=i;if(!Clay.classic&&p[1]==='n')o.userData.yaw=p[0]==='w'?1.04:-1.04;
    o.position.copy(sqPos(i));pieceLayer.add(o);pieceObjs.set(i,o);
    const step=anim?.find(pair=>pair[1]===i);
    if(!Clay.classic&&p[1]==='p')o.userData.yaw=-.36;
    if(!step&&!(hunt&&i===kingIndex)&&!Clay.classic&&!Clay.lab)o.add(restingPiece(p,o.children[0]));
    if(step){
      if(m.promo){const dog=makePiece(m.piece);o.add(dog);o.children[0].visible=false;tweens.push({dur:ms,fn:k=>{dog.visible=k<.5;o.children[0].visible=k>=.5},done:()=>o.remove(dog)})}
      if(hunt)o.userData.hunt=kingIndex;
      moveActor(o,step[0],i,m,v,ms,st.bd,()=>fx.clear());
    }
  });
  if(m){
    if(!Clay.classic&&Clay.fx&&!Clay.reduce&&Clay.mode!=='competitive')sceneCue(m,v,ms,st);
    const closeup=!Clay.classic&&Clay.mode==='casual'&&duo;
    if((Clay.mode==='cinematic'||closeup)&&Clay.cine&&!Clay.reduce){
      const actor=pieceObjs.get(m.to);
      const vector=sqPos(m.to).sub(sqPos(m.from));
      // Open to the side of the first stretch, even after flipping the board.
      const local=vector.clone().applyAxisAngle(new THREE.Vector3(0,1,0),-cam.theta);
      actor.userData.focus=sqPos(m.to);
      actor.userData.duo=duo;
      actor.userData.chase=id==='pn';
      actor.userData.line=vector.normalize();
      actor.userData.cameraArc=id==='pn'?.94*Math.sign(local.x||1):
       id==='np'?(Math.abs(local.z)>Math.abs(local.x)?.12*Math.sign(local.x):1.31*Math.sign(local.x)):m.piece[1]==='n'?
       (Math.abs(local.z)>Math.abs(local.x)?Math.sign(local.x||1)*1.18:Math.sign(local.x)*.22):
       .27*Math.sign(local.x||1);
      tweens.push({dur:ms,fn:t=>{
        zoom=(closeup?.72:1)*beat(t,0,.24)*(1-beat(t,duo?.81:.76,1));follow=actor
      },done:()=>{zoom=0;follow=null}});
    }
    if(m.cap){
      const victim=makePiece(m.cap),p=sqPos(m.ep?m.to+(m.piece[0]==='w'?8:-8):m.to);
      pieceLayer.add(victim);victim.position.copy(p);
      const act=m.cap&&duo&&!Clay.classic&&Clay.fx&&!Clay.reduce&&Clay.mode!=='competitive'?(duel?rival(victim,m,v,p):specialPair?specialEncounter(victim,m,v,p):encounter(victim,m,v,p)):null;
      tweens.push({dur:ms,fn:t=>{
        if(act)return act(t);
        const e=ease(sat((t-(Clay.reduce?.08:.46))/(Clay.reduce?.34:.28))),k=m.cap[1],sign=v===1?-1:1;
        victim.position.x=p.x+sign*e*({p:.75,n:.91,b:.24,q:.62,r:.15}[k]);
        victim.position.y=p.y+wave(e)*({p:.25,n:.1,b:.34,q:.57,r:.08}[k]);
        if(!Clay.classic&&!Clay.reduce&&Clay.mode!=='competitive'){
          const attacker='pnbrqk'.indexOf(m.piece[1]);
          victim.position.z=p.z+wave(e)*[.08,-.21,.12,-.18,.25,-.26][attacker];
          victim.rotation.x=wave(e)*[.17,-.3,.12,.36,-.41,.29][attacker];
        }
        victim.rotation.y=e*(k==='b'?6:2)*sign;victim.scale.setScalar(Math.max(.001,1-e));
      },done:()=>pieceLayer.remove(victim)});
    }
    if(!Clay.classic&&!Clay.reduce&&m.piece[1]!=='n')tone(({p:[610,430],k:[870,1140],q:[99,62],b:[523,659],r:[700,940]})[m.piece[1]],.065,'triangle')
  }
  if(preview)hlLayer.clear();else T3.renderHL()
};
T3.stats=()=>({pieces:pieceLayer.children.length,effects:fx.children.length,tracks:tweens.length,draws:renderer.info.render.calls,memory:renderer.info.memory});



  let contactMat;
  function contactMaterial(){
    if(contactMat)return contactMat;
    const cv=document.createElement('canvas');cv.width=cv.height=128;
    const ctx=cv.getContext('2d'),shade=ctx.createRadialGradient(64,64,0,64,64,64);
    shade.addColorStop(0,'#170d0ab0');shade.addColorStop(.58,'#170d0a8c');shade.addColorStop(.72,'#170d0a44');shade.addColorStop(1,'#170d0a00');
    ctx.fillStyle=shade;ctx.fillRect(0,0,128,128);
    return contactMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false})
  }
  // Cache one indexed draw per idle sculpture. Keep its live rig available on selection.
  const idleFigures={};
  function restingPiece(code,g){
    if(idleFigures[code])return idleFigures[code].clone();
    const xyz=[],normal=[],rgb=[],detail=[],index=[];
    g.updateMatrixWorld(true);
    g.traverseVisible(m=>{
      if(!m.isMesh||m.name==='contact')return;
      const geo=m.geometry,a=geo.attributes,offset=xyz.length/3;
      const nmat=new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
      const v=new THREE.Vector3(),col=new THREE.Color();
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i).applyMatrix4(m.matrixWorld).toArray(xyz,xyz.length);
        v.fromBufferAttribute(a.normal,i).applyMatrix3(nmat).normalize().toArray(normal,normal.length);
        col.copy(m.material.color);
        if(a.color){col.r*=a.color.getX(i);col.g*=a.color.getY(i);col.b*=a.color.getZ(i)}
        col.toArray(rgb,rgb.length);
        const c=a.sculpture;
        if(c)detail.push(c.getX(i),c.getY(i),c.getZ(i),c.getW(i));else detail.push(0,0,0,0)
      }
      if(geo.index)for(const j of geo.index.array)index.push(offset+j);
      else for(let j=0;j<a.position.count;j++)index.push(offset+j)
    });
    const combined=new THREE.BufferGeometry();
    for(const [name,arr,count] of [['position',xyz,3],['normal',normal,3],['color',rgb,3],['sculpture',detail,4]]){
     combined.setAttribute(name,new THREE.Float32BufferAttribute(arr,count))
    }
    combined.setIndex(index);
    const out=new THREE.Mesh(combined,clayMaterial(code[1]));out.castShadow=out.receiveShadow=true;
    const contact=g.getObjectByName('contact').clone();contact.scale.multiplyScalar(g.scale.x);out.add(contact);
    idleFigures[code]=out;
    return out.clone()
  }
  const artData=/*ART_DATA*/;
  const shapes={};
  function sculpture(code){
    const k=code[1],data=artData[k];
    if(!data)return null;
    if(!shapes[k]){
      const unpack=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
      const pos=Float32Array.from(new Int16Array(unpack(data[0]).buffer),v=>v/24000);
      const idx=new Uint16Array(unpack(data[1]).buffer);
      const lut=Array.from({length:256},(_,i)=>new THREE.Color(i/255,0,0).convertSRGBToLinear().r);
      const colors=Float32Array.from(unpack(data[2]),v=>lut[v]);
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
      geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeVertexNormals();
      shapes[k]=rigTemplate(k,geo,clayMaterial(k),data[3]);
    }
    const g=new THREE.Group(),body=shapes[k].clone(),team=TEAM3[code[0]];
    g.userData.art=true;
    body.scale.setScalar(({p:.82,n:.99,b:1.02,r:.96,q:1.11,k:1.17})[k]);
    // The imported pedestal sits inside one glazed band. A second, thin stripe marks blue.
    const radius={p:.27,n:.306,b:.287,r:.283,q:.29,k:.286}[k];
    body.position.y=.009;
    const stand=new THREE.Group(),rim=new THREE.Group();
    const h={p:.182,r:.174,n:.194,b:.18,q:.119,k:.158}[k];
    const profile=[[0,0],[radius-.026,0],[radius-.007,.006],[radius,.02],[radius,h-.02],[radius-.007,h-.006],[radius-.023,h],[0,h]];
    stand.add(mesh(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),56),code[0]==='b'?'#0c3472':'#b3502c',0,0,0));
    const contact=new THREE.Mesh(G1('contact',()=>new THREE.PlaneGeometry(1,1)),contactMaterial());
    contact.name='contact';contact.rotation.x=-Math.PI/2;contact.position.y=.003;
    contact.scale.setScalar(radius*2.85);stand.add(contact);
    rim.add(C(radius+.004,radius+.004,.04,team.c,0,.063,0));
    if(code[0]==='b')rim.add(C(radius+.003,radius+.003,.012,team.l,0,.103,0));
    rim.add(rot(Tor(radius-.012,.012,team.c,0,h-.007,0),Math.PI/2));
    g.add(stand,rim,body);
    return g
  }

// Recreate the transform hierarchy from the Blender export's ordered vertex spans.
function clayMaterial(k){
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76,side:THREE.DoubleSide});
 // Paint in sculpt coordinates, so each mark moves with its part and has no UV seam.
 mat.customProgramCacheKey=()=> 'ceramica-'+k;
 mat.onBeforeCompile=shader=>{
  const header='varying vec3 vClay; varying float vPaint;\n';
  shader.vertexShader=header+'attribute vec4 sculpture;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vClay=sculpture.xyz;vPaint=sculpture.w;');
  const jaguarShader=k==='q'?`
    float jaguarHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    // A repeat-free coat pattern. Each rosette has its own placement, size, lobes and dots.
    vec3 jaguarMark(vec2 uv){
      uv+=vec2(.22*sin(uv.y*1.73)+.14*sin(uv.x*.93+uv.y*.82),.17*sin(uv.x*2.1));
      vec2 cell=floor(uv), local=fract(uv)-.5;
      float seed=jaguarHash(cell), s2=jaguarHash(cell+vec2(19.1,31.7));
      local+=.13*vec2(sin(seed*83.),cos(s2*73.));
      float ang=seed*6.283185;
      local=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*local;
      local*=vec2(.84+.34*s2,1.14-.29*s2);
      float theta=atan(local.y,local.x);
      float rad=length(local)+.027*sin(3.*theta+seed*9.)+.016*cos(5.*theta+s2*13.);
      float size=.275+.075*seed;
      float aa=clamp(length(fwidth(uv))*.39,.008,.055);
      float outer=1.-smoothstep(size-aa,size+aa,rad);
      float inner=smoothstep(size*(.43+.1*s2)-aa,size*(.63+.06*s2)+aa,rad);
      float gap=smoothstep(-.96,-.62,cos(theta*(3.+step(.5,seed))+s2*7.));
      float ring=outer*inner*mix(.42,1.,gap);
      float center=outer*(1.-inner);
      vec2 axis=vec2(cos(s2*6.283),sin(s2*6.283));
      float dot1=(1.-smoothstep(.045-aa,.065+aa,length(local-axis*.055)))*step(.16,seed);
      float dot2=(1.-smoothstep(.034-aa,.056+aa,length(local+axis*.095)))*step(.57,seed);
      float dot3=(1.-smoothstep(.026-aa,.045+aa,length(local+vec2(-axis.y,axis.x)*.09)))*step(.88,seed);
      float solid=1.-smoothstep(size*.60-aa,size*.83+aa,rad);
      return vec3(clamp(ring+dot1+dot2+dot3,0.,1.),center,solid);
    }
    vec3 jaguarPattern(vec3 p,vec3 weight,float scale){
      vec3 a=jaguarMark(p.zy*scale+vec2(11.7,7.3));
      vec3 b=jaguarMark(p.xz*scale+vec2(23.3,3.6));
      vec3 c=jaguarMark(p.xy*scale);
      return a*weight.x+b*weight.y+c*weight.z;
    }
    float jaguarEllipse(vec2 p,vec2 center,vec2 radius){
      float d=length((p-center)/radius);
      return 1.-smoothstep(.86,1.07,d);
    }
  `:'';
  shader.fragmentShader=header+jaguarShader+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 cp=vClay;
    float fine=fract(sin(dot(floor(cp*370.),vec3(12.9898,78.233,19.612)))*43758.545);
    float grain=1.-smoothstep(.004,.015,length(fwidth(cp)));
    diffuseColor.rgb*=1.+.061*grain*(fine-.5);
    if(vPaint>4.5 && vPaint<5.5){
      diffuseColor.rgb=mix(vec3(.007,.017,.035),vec3(.067,.174,.252),smoothstep(.83,.932,cp.y));
    }
    if(vPaint>0.5 && vPaint<1.5){
      // Rounded, staggered rosettes wrapping the onça.
      float theta=atan(cp.x,cp.z+.039);
      vec2 p=vec2(theta*3.1831,cp.y*16.8);
      p.x+=.19*sin(1.7*p.y)+.5*mod(floor(p.y),2.);
      vec2 ip=floor(p),f=fract(p)-.5;
      float rnd=fract(sin(dot(ip,vec2(17.27,41.4)))*219.4);
      f+=.09*vec2(sin(42.*rnd),cos(82.*rnd));
      float d=length(f)+.018*sin(atan(f.y,f.x)*5.+rnd*4.);
      float spot=1.-smoothstep(.245,.273,d);
      if(rnd>.42)spot*=smoothstep(.09,.139,d);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.013,.008),spot*.96);
    }
    if(vPaint>1.5 && vPaint<2.5){
      float rings=min(min(abs(cp.y-.375),abs(cp.y-.623)),abs(cp.y-.874));
      diffuseColor.rgb*=mix(vec3(.55,.11,.12),vec3(1.),smoothstep(.012,.015,rings));
    }
    ${k==='q'?`
    bool face=vPaint>2.5 && vPaint<3.5;
    bool body=vPaint>7.5 && vPaint<8.5;
    bool paw=vPaint>10.5 && vPaint<11.5;
    bool throat=vPaint>9.5 && vPaint<10.5;
    bool nose=vPaint>11.5 && vPaint<12.5;
    if(face||body||paw||throat){
      vec3 n=normalize(cross(dFdx(cp),dFdy(cp)));
      vec3 weights=pow(abs(n),vec3(8.));
      weights/=max(.0001,weights.x+weights.y+weights.z);
      float front=smoothstep(.025,.145,cp.z);
      float chest=front*(1.-smoothstep(.041,.143,abs(cp.x+.012)));
      float jaw=front*(1.-smoothstep(.78,.86,cp.y));
      float cream=body?chest*.84:paw?front*(1.-smoothstep(.035,.09,abs(cp.x)))*.64:face?jaw*.94:.85;
      vec3 coat=diffuseColor.rgb;
      coat*=.9+.10*sin(cp.y*17.+cp.z*22.)+.05*sin(cp.x*29.+cp.y*33.);
      coat=mix(coat,vec3(.79,.71,.58),cream);
      float scale=face?24.5:paw?20.5:throat?18.:13.6;
      vec3 pattern=jaguarPattern(cp,weights,scale);
      // Smaller solid spots cover head, lower legs, throat and white underparts.
      float solid=face||paw||throat?1.:smoothstep(.44,.83,cream);
      float pigment=mix(pattern.x,pattern.z,solid);
      float center=pattern.y*(1.-solid);
      coat=mix(coat,coat*vec3(.71,.51,.33),center*.47);

      if(face){
        vec2 xy=cp.xy;
        // Pale cheek patches and muzzle, dark whisker follicles around the original nose.
        float mask=front*max(jaguarEllipse(xy,vec2(-.075,.797),vec2(.065,.042)),
                             jaguarEllipse(xy,vec2(.014,.820),vec2(.058,.038)));
        coat=mix(coat,vec3(.82,.74,.60),mask*.92);
        pigment*=1.-mask*.86;
        float whisker=0.;
        for(int i=0;i<3;i++){
          float u=float(i);
          whisker=max(whisker,jaguarEllipse(xy,vec2(-.065-.012*u,.807-.005*u),vec2(.004,.004)));
          whisker=max(whisker,jaguarEllipse(xy,vec2(.012+.012*u,.818+.002*u),vec2(.004,.004)));
        }
        pigment=max(pigment,whisker*front*.91);
        // Leave the eye sockets clear of random spots. The eyes are separate curved meshes.
        float socket=max(jaguarEllipse(xy,vec2(-.078,.855),vec2(.026,.018)),
                         jaguarEllipse(xy,vec2(.024,.882),vec2(.026,.018)))*front;
        pigment*=1.-socket*.82;
        coat=mix(coat,vec3(.008,.006,.004),pigment*.98);
      }else{
        coat=mix(coat,vec3(.007,.005,.003),pigment*.98);
      }
      // Short guard-hairs follow the longitudinal fur direction. Fine grain is filtered
      // at board distance so the coat does not shimmer during motion.
      float hairs=fract(sin(dot(floor(cp*vec3(1120.,235.,1120.)),vec3(14.57,34.91,19.24)))*41732.12);
      float fibers=fract(sin(dot(floor(cp*vec3(520.,110.,520.)),vec3(31.61,9.87,62.3)))*17421.18);
      float furFilter=1.-smoothstep(.0009,.006,length(fwidth(cp)));
      diffuseColor.rgb=coat*(1.+furFilter*(.24*(hairs-.5)+.13*(fibers-.5)));
    }
    if(nose){
      float pores=fract(sin(dot(floor(cp*1400.),vec3(31.1,23.7,19.5)))*15365.1);
      diffuseColor.rgb=vec3(.035,.018,.014)*(1.+grain*.23*(pores-.5));
    }
    if(vPaint>12.5 && vPaint<13.5){
      vec2 eye=cp.xy;
      // A single head-space gaze: both round pupils share the same optical axis.
      vec2 gaze=vec2(eye.x,eye.y*.5172);
      float dist=length(gaze),azimuth=atan(gaze.y,gaze.x);
      float eyeEdge=smoothstep(.82,.99,length(eye));
      // Jaguars have dark corners and little exposed sclera.
      vec3 surround=mix(vec3(.059,.043,.025),vec3(.009,.006,.004),eyeEdge);
      float irisMask=1.-smoothstep(.65,.70,dist);
      float rays=.5+.5*sin(azimuth*47.+sin(azimuth*17.)*1.8+dist*41.);
      float secondary=.5+.5*sin(azimuth*29.-dist*23.);
      vec3 iris=mix(vec3(.145,.104,.035),vec3(.43,.34,.115),.24+.48*rays+.22*secondary);
      iris=mix(iris,vec3(.085,.060,.018),smoothstep(.28,.49,dist)*.20);
      iris=mix(iris,vec3(.018,.014,.008),smoothstep(.61,.70,dist)*.88);
      float pupil=1.-smoothstep(.283,.304,dist);
      vec3 eyeball=mix(surround,iris,irisMask);
      eyeball=mix(eyeball,vec3(.0025,.0022,.0018),pupil);
      // Upper lid casts a soft shadow across the top of both irises; an identical
      // catchlight gives the paired eyes consistent direction under moving lighting.
      float lidShade=smoothstep(.28,.85,eye.y);
      eyeball*=1.-lidShade*.45;
      float catchlight=1.-smoothstep(.029,.047,length(gaze-vec2(-.115,.145)));
      float secondaryLight=1.-smoothstep(.014,.026,length(gaze-vec2(.14,.08)));
      diffuseColor.rgb=mix(eyeball,vec3(.89,.90,.83),catchlight*.76+secondaryLight*.24);
    }
    `:''}
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    if(vPaint>4.5 && vPaint<7.5)roughnessFactor=vPaint<5.5?.23:.39;
    if(vPaint>7.5)roughnessFactor=vPaint>12.5?.38:vPaint>11.5?.39:.85;
  `).replace('#include <opaque_fragment>',`
    float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
    outgoingLight+=vec3(.14,.084,.041)*edge*(vPaint>12.5?.10:1.);
    if(vPaint>4.5 && vPaint<5.5){
      float sky=smoothstep(.26,.36,normal.y)*(1.-smoothstep(.51,.62,normal.y));
      outgoingLight+=vec3(.28,.51,.69)*(.62*sky+edge*.62);
    }
    if(vPaint>6.5 && vPaint<7.5)outgoingLight+=vec3(.95,.57,.10);
    #include <opaque_fragment>`);
 };
 return mat
}
// Project an almond-shaped eye onto the original tilted head, then give it shallow
// curvature. The mesh shares the head joint so the glance follows every animation.
function jaguarEyes(head,material){
 const surface=new THREE.Mesh(head.children[0].geometry,material);
 const raycaster=new THREE.Raycaster(), direction=new THREE.Vector3(0,0,-1);
 const tilt=Math.atan2(.027,.102), c=Math.cos(tilt), s=Math.sin(tilt);
 const rings=12,segments=44,width=.0174,height=.009;
 // The optical axes are common in head space; eyelids follow each socket's sculpt.
 for(const [cx,cy] of [[-.078,.855],[.024,.882]]){
  function project(u,v){
   const dx=u*width,dy=v*height;
   const x=cx+c*dx-s*dy+.035,y=cy+s*dx+c*dy-.742;
   raycaster.set(new THREE.Vector3(x,y,.6),direction);
   const hit=raycaster.intersectObject(surface,false)[0];
   return {x,y,z:hit?.point.z};
  }
  const center=project(0,0);
  if(center.z===undefined)continue;
  // Estimate a smooth corneal plane from four samples. The pupil-bearing interior
  // is continuous even when the original sculpt has uneven triangles or shallow dents.
  const sample=(u,v)=>project(u,v).z??center.z;
  const du=(sample(.60,0)-sample(-.60,0))/1.2;
  const dv=(sample(0,.60)-sample(0,-.60))/1.2;
  const plane=(u,v)=>center.z+du*u+dv*v;
  const samples=[],xyz=[],colors=[],sculpt=[],indices=[];
  let lift=.0008;
  for(let row=0;row<=rings;row++){
   const rad=row/rings;
   for(let col=0;col<=segments;col++){
    const angle=col*2*Math.PI/segments,sine=Math.sin(angle);
    const u=rad*Math.cos(angle);
    const v=rad*sine*(.70+.30*Math.abs(sine))*(sine>0?.86:1.04);
    const point=project(u,v);
    const surfaceZ=point.z??plane(u,v);
    const dome=.0038*(1-rad*rad);
    if(rad<=.70)lift=Math.max(lift,surfaceZ-plane(u,v)-dome+.001);
    samples.push({u,v,rad,point,surfaceZ,dome});
    if(row<rings&&col<segments){
     const a=row*(segments+1)+col,b=a+segments+1;
     indices.push(a,b,b+1,a,b+1,a+1);
    }
   }
  }
  for(const {u,v,rad,point,surfaceZ,dome} of samples){
   const blend=THREE.MathUtils.smoothstep(rad,.56,1);
   const cornea=plane(u,v)+lift+dome;
   // Smooth central lens, then wrap only the peripheral edge back onto the head.
   const z=Math.max(surfaceZ+.00075,THREE.MathUtils.lerp(cornea,surfaceZ+.0009,blend));
   xyz.push(point.x,point.y,z);colors.push(1,1,1);sculpt.push(u,v,0,13);
  }
  const eye=new THREE.BufferGeometry();
  eye.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  eye.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  eye.setAttribute('sculpture',new THREE.Float32BufferAttribute(sculpt,4));
  eye.setIndex(indices);eye.computeVertexNormals();
  const mesh=new THREE.Mesh(eye,material);mesh.name='jaguarEye';head.add(mesh);
 }
}
function rigTemplate(k,geo,mat,parts){
 const root=new THREE.Group(),ends=[];let total=0;
 const ranges=parts||[['torso',4842],['stand',2763],['stand',1779],['crown',779],['crown',175],['stand',1024]];
 for(const [,count] of ranges)ends.push(total+=count);
 if(total!==geo.attributes.position.count)throw Error('Modelo incompatível '+k);
 const detail=ranges.flatMap(([group,count,part])=>Array(count).fill(
  part==='spot'?(group==='pawL'||group==='pawR'?11:8):part==='focinho'?10:part==='nariz'&&k==='q'?12:part==='pata'?11:part==='onca_corpo'?8:part?.startsWith('corpo_')?2:part==='onca_cabeca'?3:part==='coleira'?4:part==='motoboy_viseira'?5:part==='motoboy_capacete'?6:part==='moto_farol'?7:0));
 const list={};
 for(let j=0;j<geo.index.count;j+=3){
   const v=geo.index.array[j],id=ends.findIndex(x=>x>v);
   // The final king span is a detached decorative branch behind the tail.
   if(ranges[id][2]==='base'||(k==='k'&&id===5))continue;
   const name=ranges[id][0];
   (list[name]??=[]).push(v,geo.index.array[j+1],geo.index.array[j+2]);
 }
 function joint(parent,name,x=0,y=0,z=0){
   const group=new THREE.Group();group.name=name;parent.add(group);
   group.position.set(x,y,z).sub(new THREE.Vector3(...(parent.userData.origin||[0,0,0])));
   group.userData.origin=[x,y,z];
   if(list[name]){
    const part=new THREE.BufferGeometry(),remap=new Map(),pos=[],rgb=[],index=[],sculpture=[];
    for(const i of list[name]){
      if(!remap.has(i)){
       remap.set(i,remap.size);
       const a=geo.attributes.position,b=geo.attributes.color;
       sculpture.push(a.getX(i),a.getY(i),a.getZ(i),detail[i]);
       pos.push(a.getX(i)-x,a.getY(i)-y,a.getZ(i)-z);
       rgb.push(b.getX(i),b.getY(i),b.getZ(i));
      }
      index.push(remap.get(i));
    }
    part.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    part.setAttribute('sculpture',new THREE.Float32BufferAttribute(sculpture,4));
    part.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    part.setIndex(index);part.computeVertexNormals();
    if(k==='k'&&name==='torso'){
     // The wings and breast are a single surface. Blend the flight pose at both shoulders.
     const fly=pos.slice();
     for(let i=0;i<pos.length;i+=3){
      const dx=pos[i]+x+.033,Y=pos[i+1]+y,Z=pos[i+2]+z;
      const weight=ease(sat((Math.abs(dx)-.056)/.052))*ease(sat((Y-.28)/.16))*ease(sat((.82-Y)/.09))*ease(sat((.157-Z)/.08));
      const side=Math.sign(dx),len=Math.max(0,.72-Y),reach=Math.abs(dx)-.065;
      fly[i]+=side*weight*(len*.68-reach*.7);
      fly[i+1]+=weight*(len*.77+reach*.96);
     }
     part.morphAttributes.position=[new THREE.Float32BufferAttribute(fly,3)];
    }
    const obj=new THREE.Mesh(part,mat);obj.castShadow=obj.receiveShadow=true;group.add(obj);
   }
   return group
 }
 joint(root,'stand');
 const torso=joint(root,'torso',0,k==='n'?.33:k==='k'?.45:.33,k==='n'?-.1:0);
 if(k==='n'){
  joint(torso,'rear',0,.331,-.098);joint(torso,'front',0,.631,.278);
  for(const wheel of torso.children.filter(o=>['front','rear'].includes(o.name))){
   wheel.add(rot(C(.066,.066,.122,'#ed9424'),0,0,Math.PI/2));
   for(const side of [-1,1]){
    wheel.add(S(.024,'#38212a',side*.065,0,0,.36,1,1));
    wheel.add(S(.011,'#ffedb0',side*.064,.042,0,.4,1,1))
   }
  }
  const helmet=joint(torso,'helmet',0,.88,-.10);
  helmet.add(S(.011,'#ffe6c2',-.047,.029,.102,.7,.42,1));
  const bag=joint(torso,'bag',0,.72,-.27);
  for(const side of [-1,1]){
    const stamp=new THREE.Group();stamp.position.set(.154*side,0,0);stamp.rotation.y=side*Math.PI/2;
    for(const dx of [-.037,.049])stamp.add(Tor(.021,.007,'#fff2bd',dx,-.033,0));
    stamp.add(unit('#fff2bd',-.012,-.012,0,.085,.028,.008),rot(unit('#fff2bd',.033,.001,0,.012,.082,.009),0,0,.43));
    for(let i=0;i<3;i++)stamp.add(unit('#fff2bd',-.056+i*.009,.007+i*.018,0,.071-i*.008,.008,.009));
    bag.add(stamp)
  }
  const phone=joint(torso,'phone',.11,.74,.035);
  phone.add(unit('#201b18',0,0,0,.094,.15,.027),unit('#fff5a8',0,0,.016,.076,.125,.008));phone.visible=false;
  const lamp=joint(torso,'lamp',0,.83,.179);lamp.add(S(.048,'#ffef8d',0,0,0));lamp.visible=false
 }else if(k==='p'){
  const h=joint(torso,'head',0,.705,.05);
  for(const [x,y,z] of [[-.002,.855,.237],[.116,.886,.164]]){
   h.add(S(.026,'#1d1217',x,y-.705,z-.05),S(.008,'#fffbef',x+.003,y-.694,z-.028))
  }
  h.add(S(.026,'#f67766',.093,.027,.177,1.25,1.45,.62));
  joint(h,'earL',-.084,.918,.123);joint(h,'earR',.098,.94,.08);
  joint(torso,'tail',-.08,.27,-.176);joint(torso,'pawL',-.03,.50,.09);joint(torso,'pawR',.096,.50,.05)
 }else if(k==='q'){
  const h=joint(torso,'head',-.035,.742,.08);
  jaguarEyes(h,mat);
  const whiskerMat=new THREE.MeshStandardMaterial({color:'#e5d7bc',roughness:.88});
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){
    const x=side<0?-.067:.025,y=(side<0?.805:.819)+.006*i,z=side<0?.199:.205;
    const point=(a,b,c)=>new THREE.Vector3(a+.035,b-.742,c-.08);
    const curve=new THREE.QuadraticBezierCurve3(point(x,y,z),point(x+side*.046,y+.010-i*.008,z+.015),point(x+side*(.081+.009*i),y-.018*i,z-.005));
    h.add(new THREE.Mesh(new THREE.TubeGeometry(curve,9,.00145,4,false),whiskerMat));
   }
  }
  joint(torso,'tail',-.14,.21,-.11);joint(h,'crown',-.05,.89,.04);
  joint(torso,'pawL',.062,.48,.12);joint(torso,'pawR',-.052,.45,.12);
 }else if(k==='b'){
  for(let i=1;i<=5;i++)joint(torso,'leaf'+i,0,.465,0)
 }else if(k==='r'){
  joint(torso,'lid',0,.935,0);
  const tap=joint(torso,'tap',0,.414,.175);
  tap.add(S(.024,'#bb341c',0,.043,.04,1.35,.7,1))
 }else {
  joint(torso,'crown',-.035,.88,.022);
  for(const side of [-1,1]){
   const wing=joint(torso,side===1?'rightWing':'leftWing',-.032+side*.085,.678,.005);wing.visible=false;
   for(let j=0;j<6;j++){
    const feather=S(.042,j%2?'#154398':'#102f72',side*(.13-.011*j),-.038*j,-.018*j,4-j*.24,.93,.53);
    feather.rotation.z=side*(.26-.17*j);wing.add(feather)
   }
  }
 }
 return root
}
const rigs=new WeakMap();
function pose(g,k,t,e,phase=0,selected=false,v=0){
 if(!g.userData.art)return;
 let r=rigs.get(g);
 if(!r){r={};g.traverse(o=>{if(o.isGroup&&o.name)r[o.name]=o});rigs.set(g,r)}
 const moving=t>=0,active=!Clay.reduce&&Clay.mode!=='competitive',idle=active&&!moving;
 const pulse=idle?Math.sin(phase):0,look=idle&&selected?1:0;
 const travel=moving?wave(e):0,prep=moving?wave(t/.22):0,land=moving?wave((t-.70)/.22):0;
 const stride=Math.sin(e*Math.PI*4)*travel;
 const hide=moving?beat(e,0,.105)*(1-beat(e,.86,1)):0;
 const base=Math.max(.001,1-hide);
 r.stand.scale.setScalar(k==='q'?1:base);g.children[0].scale.setScalar(base);g.children[1].scale.setScalar(base);
 const body=r.torso;
 body.rotation.set(0,0,0);body.position.y=body.userData.origin[1];
 if(k==='n'){
  const accept=moving?wave((t-.035)/.245):look;
  r.helmet.rotation.x=.39*accept+.05*pulse+.17*land;
  r.helmet.rotation.y=.35*accept+.14*travel*(v-1);
  r.bag.rotation.x=.09*stride-.12*land;
  r.phone.visible=accept>.02;r.phone.scale.setScalar(Math.max(.01,accept));
  r.phone.rotation.y=.25;r.phone.rotation.z=.05*Math.sin(t*98);
  r.lamp.visible=look>0||moving&&t>.21&&t<.85;
  r.front.rotation.x=r.rear.rotation.x=e*21.4;
  body.rotation.x=.57*hide-(v===0?.49:v===1?.22:.34)*bell(e,.02,.54)+.095*land-.045*look;
  body.position.y-=.166*hide;
 }else if(k==='p'){
  r.head.rotation.y=0;
  r.tail.rotation.y=idle?Math.sin(phase*4)*(.42+.35*look):.85*stride;
  r.head.rotation.z=.08*pulse+.23*look-.15*land;
  r.head.rotation.x=.16*prep-.15*travel+.21*land;
  r.earL.rotation.z=.09*pulse-.26*look-.38*travel-.16*stride;
  r.earR.rotation.z=-.08*pulse+.24*look+.32*travel-.14*stride;
  r.pawL.rotation.x=.34*stride-.26*travel;r.pawR.rotation.x=-.34*stride-.26*travel;
  body.rotation.x=.10*prep-.09*travel+.09*land;
 }else if(k==='q'){
  r.head.rotation.y=.15*pulse+.21*look+.20*(v-1)*travel;
  r.head.rotation.x=.18*prep-.09*travel+.12*land;
  r.tail.rotation.y=.14*pulse+.22*stride;r.crown.rotation.z=.08*stride+.14*land;
  r.pawL.rotation.x=-.064*travel+.04*stride;r.pawR.rotation.x=-.055*travel-.04*stride;
  body.rotation.x=.12*prep-.15*travel+.09*land;
  body.position.y-=.045*(prep+land);
 }else if(k==='b'){
  for(let i=1;i<=5;i++){
   const leaf=r['leaf'+i],force=.02*pulse+.12*look+.22*travel+.075*land;
   leaf.rotation.x=force*Math.sin(i*2.4);leaf.rotation.z=force*Math.cos(i*2.4);
  }
  body.rotation.z=.06*stride;
 }else if(k==='r'){
  r.lid.position.y=r.lid.userData.origin[1]-body.userData.origin[1]+.044*look+.012*look*pulse+.15*Math.abs(stride)+.064*land;
  r.lid.rotation.z=stride*.17;
  r.tap.rotation.z=look*.4+.27*stride;
  body.rotation.z=.1*stride+.045*land;
 }else if(k==='k'){
  const wings=body.children[0].morphTargetInfluences;
  wings[0]=idle?.025*(1+pulse)+.28*look:hide*(.63-.37*Math.cos(6*Math.PI*e));
  for(const side of [-1,1]){
   const wing=side===1?r.rightWing:r.leftWing;
   wing.visible=hide>.01;
   wing.scale.setScalar(hide);
   wing.rotation.z=side*(-.94+1.63*wings[0])
  }
  body.position.y+=.07*travel+.025*stride;
  body.rotation.x=.13*prep+.27*travel+.15*land;
  r.crown.rotation.z=.05*pulse+.09*stride+.18*land
 }
}
T3.pose=pose;



function classicPiece(code){
 const k=code[1],c=code[0]==='w'?'#fff1ce':'#343342',g=new THREE.Group();
 const y={p:.49,n:.66,b:.74,r:.64,q:.86,k:.94}[k];
 g.add(C(.26,.31,.10,c,0,.05),C(.19,.26,.10,c,0,.15),C(.11,.18,y-.21,c,0,(y+.16)/2),C(.19,.14,.064,c,0,y-.04));
 if(k==='p')g.add(S(.15,c,0,y+.08,0));
 if(k==='n'){
  g.add(rot(S(.17,c,0,y-.05,0,.8,1.6,.92),-.3),rot(S(.15,c,0,y+.11,.105,.8,.84,1.45),.43));
  for(const x of [-.068,.068])g.add(C(.006,.05,.135,c,x,y+.237,-.03))
  g.rotation.y=.85
 }
 if(k==='b'){g.add(S(.14,c,0,y+.095,0,1,1.38,1),S(.052,c,0,y+.29,0));g.add(rot(unit('#987453',0,y+.15,.12,.024,.18,.024),0,0,-.55))}
 if(k==='r'||k==='q'){
  g.add(C(.21,.18,.11,c,0,y+.02));
  for(let i=0;i<6;i++){let a=i*Math.PI/3;g.add(rot(unit(c,.165*Math.sin(a),y+.108,.165*Math.cos(a),.1,k==='q'?.19:.09,.08),0,a))}
  if(k==='q')g.add(S(.08,c,0,y+.2,0))
 }
 if(k==='k')g.add(S(.145,c,0,y+.06,0),unit(c,0,y+.28,0,.065,.26,.064),unit(c,0,y+.31,0,.19,.063,.064));
 return g
}

function deliverySound(end){
 if(!G.sound||!Clay.audio||Clay.classic)return;
 try{
  AC ||= new (window.AudioContext||window.webkitAudioContext)();
  for(const i of [0,1]){
   const start=AC.currentTime+i*(end?.255:.094);
   for(const [ratio,gain,decay] of end?[[1,.11,.18],[1.49,.058,.18],[2.01,.024,.16]]:[[1,.14,.21],[2,.042,.105],[4.01,.028,.045]]){
    const o=AC.createOscillator(),amp=AC.createGain();
    o.type=end?'triangle':'sine';o.frequency.value=(end?460:i?1568:1046.5)*ratio;
    amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(gain,start+.004);amp.gain.exponentialRampToValueAtTime(.0001,start+decay);
    o.connect(amp).connect(AC.destination);o.start(start);o.stop(start+decay+.01)
   }
  }
 }catch{}
}

function bark(){
 if(!G.sound||!Clay.audio||!AC)return;
 try{
  // Two short voiced yaps with a rising attack and a rounded pitch drop.
  for(let j=0;j<2;j++){
   const t=AC.currentTime+.147*j,osc=AC.createOscillator(),filter=AC.createBiquadFilter(),env=AC.createGain();
   osc.type='sawtooth';filter.type='bandpass';filter.frequency.value=925-j*148;filter.Q.value=2;
   osc.frequency.setValueAtTime(238-j*20,t);
   osc.frequency.exponentialRampToValueAtTime(435-j*60,t+.024);
   osc.frequency.exponentialRampToValueAtTime(132,t+.115);
   env.gain.setValueAtTime(.001,t);env.gain.linearRampToValueAtTime(.14,t+.016);env.gain.exponentialRampToValueAtTime(.001,t+.118);
   osc.connect(filter).connect(env).connect(AC.destination);osc.start(t);osc.stop(t+.13)
  }
 }catch{}
}
const actors='pnbrqk';
const moveset={
 p:['Bolinha quicando','Corrida de duas passadas','Salto com orelhas ao vento'],
 n:['Entrega com grau','Curva fechada','Arrancada com farol'],
 b:['Trilha de raízes','Folhas em espiral','Broto de chegada'],
 r:['Correnteza','Fonte de gotas','Onda de barro'],
 q:['Bote curto','Travessia em saltos','Caçada silenciosa'],
 k:['Voo rasante','Asas abertas','Pouso com reverência']
};
const encounters={
 p:['Duelo na rua','Perseguição e tombo da moto','Fareja o vaso','Bebe na tigela','Latido espanta a onça','Alerta de latido'],
 n:['Petisco na calçada','Racha na esquina','Vaso para entrega','Pausa para água','Encomenda surpresa','Farol de alerta'],
 b:['Ponte de folhas','Bloqueio de raízes','Esgrima de folhas','Raízes absorvem água','Cortina de folhas','Diagonal de espinhos'],
 r:['Tigela que desliza','Pneu na poça','Rega instantânea','Duelo de fontes','Onda assusta a onça','Gotas de alerta'],
 q:['Bote no caramelo','Rugido na pista','Salto entre folhas','Patada na torneira','Duelo de pintas','Olhar de caça'],
 k:['Fruta lançada','Rajada na mochila','Vento no vaso','Bico na torneira','Asas intimidam a onça']
};
T3.catalog={moveset,encounters};
function sceneCue(m,v,ms,st){
 const k=m.piece[1],victim=m.cap?.[1],origin=sqPos(m.to),i=actors.indexOf(k),j=actors.indexOf(victim);
 const king=st.bd.indexOf(st.turn+'k'),check=king>=0&&inCheck(st);
 const hue=['#ffbb32','#fc633c','#6eb643','#55caff','#f59725','#449aff'][i];
 const splash=new THREE.Group();fx.add(splash);
 const count=5+v*2;
 for(let n=0;n<count;n++){
  const f=S(.044,n%2?hue:victim==='r'?'#59ddff':'#ffe6a7',0,0,0,k==='b'?.6:1,k==='r'?1.6:1,k==='b'?2:1);splash.add(f)
 }
 const marker=check?new THREE.Mesh(G1('checkRing',()=>new THREE.RingGeometry(.36,.43,28)),HM('#ff4024',.9)):null;
 if(marker){marker.rotation.x=-Math.PI/2;marker.position.copy(sqPos(king));marker.position.y=.06;fx.add(marker)}
 const source=pieceObjs.get(m.to);
 const escape=source?.userData.hunt!==undefined?pieceObjs.get(king):null;
 if(escape)escape.userData.anim=true;
 tweens.push({dur:ms,fn:t=>{
  const f=sat((t-(k==='n'||victim==='n'?.73:.56))/(k==='n'||victim==='n'?.25:.39)),amp=wave(f);
  splash.children.forEach((o,n)=>{
   const a=n*2*Math.PI/count+f*(i+1)*(v===1?-1:1);
   const radius=.15+.37*(j===3?1-f:f);
   o.position.copy(origin);o.position.x+=Math.cos(a)*radius;o.position.z+=Math.sin(a)*radius;
   o.position.y+=.1+amp*(.17+.05*i+.044*(n%3))+(j===2?.22*f:0);o.rotation.z=a;o.visible=amp>.04;
  });
  if(escape){
   const u=beat(t,.39,.98),g=escape.children[0],up=wave(u);
   pose(g,'k',t,u);
   escape.position.copy(sqPos(king)).addScaledVector(sideOf(sqPos(king).sub(origin).normalize()),(v===1?-.28:.28)*up);
   escape.position.y+=1.13*up;g.rotation.z=.13*Math.sin(13*u)*up;
  }
  if(marker)marker.scale.setScalar(1+wave(t*3%1)*.24);
  if(source&&t>.74&&!(k==='n'||victim==='n'&&k==='p')){
   const h=wave((t-.74)/.26);
   source.rotation.x=h*(v===2?.16:-.075);
   source.rotation.y=h*(v===1?.39:-.11)*(j%2?1:-1)
  }
  pieceObjs.forEach((other,sq)=>{
   if(other===source||other.userData.anim||other.userData.code[1]==='p'&&k==='n')return;
   const distance=sqPos(sq).distanceTo(origin);
   if(distance>1.45&&!(check&&sq===king))return;
   const turn=bell(t,.45+distance*.085,.99),kind=other.userData.code[1];
   other.rotation.z=turn*(kind==='r'?.06:.15)*Math.sign(other.position.x-origin.x||1);
   other.rotation.x=turn*(kind==='k'?.25:.09);
   other.position.y=.02+turn*(kind==='p'?.09:kind==='q'?.06:0)
  })
 },done:()=>{if(escape){escape.userData.anim=false;escape.position.copy(sqPos(king))}pieceObjs.forEach(o=>{o.rotation.set(0,0,0);if(o.userData.watch)o.position.copy(sqPos(o.userData.sq));delete o.userData.watch});fx.remove(splash);if(marker)fx.remove(marker)}})
}

