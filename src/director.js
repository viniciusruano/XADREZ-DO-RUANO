// Dentro de T3. Passos visuais independentes do estado da partida.
let zoom=0,lastFrame=0,interval=0,fx=new THREE.Group(),samples=[],lastVariant={};
const sat=x=>Math.min(1,Math.max(0,x)),wave=x=>Math.sin(Math.PI*sat(x));
const ease=x=>x*x*(3-2*x);
const unit=(color,x,y,z,w,h,d)=>mesh(G1('cube',()=>new THREE.BoxGeometry()),color,x,y,z,w,h,d);
function varanda(table){
  scene.add(fx);
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const ctx=cv.getContext('2d');
  for(let i=0;i<256;i++)for(let j=0;j<256;j++){
    let a=115+Math.random()*28+14*Math.sin(i*.51+Math.sin(j*.06)+Math.sin(i*.1));
    ctx.fillStyle='rgb('+a+','+a+','+a+')';ctx.fillRect(i,j,1,1)
  }
  let grain=new THREE.CanvasTexture(cv);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  let wood=grain.clone();wood.repeat.set(20,9);wood.needsUpdate=true;
  Object.assign(table.material,{color:new THREE.Color('#bb7946'),bumpMap:wood,bumpScale:.14});
  T3.grain=grain;
  for(let i=-7;i<=7;i++)scene.add(unit('#8b4c2b',0,-.418,i*1.45,26,.006,.015));
  for(const [x,z] of [[-5.6,-4.6],[5.7,4.7],[5.7,-5],[-6,4.8]]){
    scene.add(C(.55,.36,.83,COL.terra,x,0,z),C(.58,.58,.13,COL.terraL,x,.4,z),C(.5,.5,.1,COL.soil,x,.43,z));
    for(let j=0;j<12;j++){
      const a=j*2.4,r=.42+.15*(j%3);
      let leaf=S(.32,[COL.green,COL.greenD,'#82923b'][j%3],x+r*Math.sin(a),.98+.16*(j%4),z+r*Math.cos(a),.78,2.6,.26);
      leaf.rotation.set(.7,a,0,'YXZ');scene.add(leaf);
    }
  }
  scene.add(C(.38,.29,.62,'#ffe7bd',3.5,-.1,-5.35),C(.32,.32,.01,'#4a2514',3.5,.216,-5.35),Tor(.18,.05,'#ffe7bd',3.88,-.06,-5.35));
  for(let j=-5;j<=5;j++)scene.add(C(.13,.16,4,COL.terra,j*2,-.5,-9));
  scene.add(unit(COL.terraL,0,1.52,-9,22,.23,.33));
  scene.background=new THREE.Color('#9dd9ea')
}
function idle(t){
  if(T3.checkMat)T3.checkMat.opacity=Clay.reduce?1:.82+.17*Math.sin(t/155);
  pieceObjs.forEach((o,i)=>{
    if(o.userData.anim)return;
    const g=o.children[0],k=o.userData.code[1],sel=!Clay.lab&&i===G.sel;
    const a=Clay.reduce?0:Math.sin(t/460+i*3), phase=(Math.floor(t/3500)+i)%4;
    g.rotation.z=a*(sel?.09:phase===1?.024:.006);
    g.rotation.x=sel?-.08:phase===2?.024*a:0;
    g.rotation.y+=phase===3?.08*a:0;
    g.scale.y=1.14+(sel?.06:phase===0?.02:0)*a;
    if(!g.userData.art&&k==='p')g.children[5].rotation.y=a*.7;
    if(k==='b')for(const l of g.children.slice(9))l.rotation.x=a*.05+(sel?.16:0);
    if(k==='r')g.children[10].position.y=.61+(sel?.035:.008)*(a+1);
    if(!g.userData.art&&k==='k')for(const j of [12,16])g.children[j].rotation.z=(j===12?-1:1)*(.12+(sel?.65:.06)*(1+a));
    if(!g.userData.art&&k==='n'&&sel)g.getObjectByName('celular').rotation.z=.12*Math.sin(t/55);
    if(G.over?.win&&!Clay.lab)g.rotation.x=o.userData.code[0]===G.over.win?-.08:.32;
  });
  if(samples.length<65&&t>0){samples.push(t);if(samples.length===65&&t-samples[4]>1450){renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));interval=30;resize()}}
}
function road(path){
  const group=new THREE.Group();fx.add(group);
  let parts=[];
  for(let j=0;j<36;j++){
    const a=path.getPointAt(j/36),b=path.getPointAt((j+1)/36),p=new THREE.Group();
    p.position.lerpVectors(a,b,.5);p.position.y=.062;p.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    p.add(unit('#494040',0,0,0,.55,.036,.098),unit('#ffc928',0,.021,0,.025,.007,.095));
    if(j%4<2)for(const x of [-.215,.215])p.add(unit('#fff5dc',x,.022,0,.027,.008,.094));
    if(j===19||j===24)p.add(mesh(G1('cone2',()=>new THREE.ConeGeometry(.055,.14,10)),COL.red,.31,.08,0));
    group.add(p);parts.push(p);
  }
  return t=>parts.forEach((p,j)=>p.scale.setScalar(Math.max(.0001,Math.min(sat((t-.16)*190-j),sat((1-t)*320-35+j)))));
}
function moveActor(o,from,to,m,v,ms,done){
  const key=o.userData.code[1],a=sqPos(from),b=sqPos(to),d=a.distanceTo(b),bike=key==='n',rich=Clay.fx&&!Clay.reduce&&Clay.mode!=='competitive';
  const dir=b.clone().sub(a).normalize(),corner=Math.abs(dir.x)>Math.abs(dir.z)?new THREE.Vector3(b.x,.02,a.z):new THREE.Vector3(a.x,.02,b.z);
  const path=new THREE.CurvePath();
  if(bike&&a.distanceTo(corner)>.4&&corner.distanceTo(b)>.4){
    let u=corner.clone().lerp(a,.25/a.distanceTo(corner)),w=corner.clone().lerp(b,.25/b.distanceTo(corner));
    path.add(new THREE.LineCurve3(a,u));path.add(new THREE.QuadraticBezierCurve3(u,corner,w));path.add(new THREE.LineCurve3(w,b));
  }else path.add(new THREE.LineCurve3(a,b));
  const build=bike&&rich?road(path):null,trail=[];
  if(rich&&'rbq'.includes(key))for(let j=0;j<d*5;j++){
    const p=a.clone().lerp(b,j/(d*5)),water=key==='r';
    let f=S(.12,water?'#44bcd8':j%2?COL.greenD:COL.greenL,p.x+.08*Math.sin(j),.061,p.z+.07*Math.cos(j),water?1.5:.64,.22,1.45);
    f.rotation.y=Math.atan2(dir.x,dir.z)+(j%2?1:-1)*.47;fx.add(f);trail.push(f)
  }
  const target=m.cap?.[1],prop=new THREE.Group();fx.add(prop);
  if(bike&&target==='p'&&v===0){
    prop.add(unit('#ffbe74',0,0,0,.23,.07,.07));
    for(let x of [-.12,.12])for(let y of [-.035,.035])prop.add(S(.044,'#ffbe74',x,y,0))
  }else if(target==='q'||target==='b')prop.add(unit('#d9924f',0,0,0,.46,.38,.4),unit('#ffe195',0,0,0,.09,.39,.41));
  else if(target==='r')prop.add(mesh(G1('cup',()=>new THREE.CylinderGeometry(.12,.09,.22,18)), '#fff5df'),S(.1,'#49c8ea',0,.11,0,1,.13,1));
  else prop.add(S(.093,target==='n'?COL.red:v===1?'#8fcb3c':COL.yellow,0,0,0));
  o.position.copy(a);o.userData.anim=true;
  let engine=false,horn=false;
  if(bike&&rich)tone([784,1175],.084,'sine');
  tweens.push({dur:ms,fn(t){
    const e=ease(sat(rich?(t-(bike?.34:.1))/(bike?.34:.64):t)),jump=wave(e),arr=wave((t-.68)/.32);
    o.position.copy(path.getPointAt(e));
    if(build)build(t);
    const g=o.children[0];
    if(rich){
      if(bike){
        let h=path.getTangentAt(e);
        o.userData.riding=true;
        let neutral=Math.atan2(camera.position.x-o.position.x,camera.position.z-o.position.z)+(o.userData.yaw||0);
        let diff=Math.atan2(h.x,h.z)-neutral;
        g.rotation.y=neutral+Math.atan2(Math.sin(diff),Math.cos(diff))*ease(sat(t/.25))*ease(sat((1-t)/.2));
        o.rotation.z=.34*wave((e-.48)/.32);
        g.rotation.x=.21*wave(t/.15)-.32*jump+.09*arr;
        if(!g.userData.art)g.getObjectByName('celular').scale.y=.14+.06*wave(t/.19);
        o.position.y+=1.49*Math.min(1,jump*1.52);
        if(target) o.position.addScaledVector(h,-.32*wave((t-.48)/.38));
        if(!engine&&t>=.3){engine=true;tone([75,109,155],.075,'sawtooth')}
        if(!horn&&t>=.675){horn=true;tone(!Clay.lab&&inCheck(cur())?[424,424,424]:v===0?[424,424]:[424],.096,'square')}
      }else{
        const jumps=key==='p'?Math.round(d):key==='q'?Math.ceil(d/2):1;
        o.position.y+=Math.abs(Math.sin(Math.PI*e*jumps))*({k:m.castle?1.5:.84,q:.51,p:.31,r:.025,b:.04}[key])*(.9+.1*v);
        g.rotation.z=(v-1)*jump*.18+arr*.09;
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
      if(bike&&target==='p')prop.position.x+=sat((t-.68)*4)*(v===1?-1:1)*.54;
      if(bike&&target==='q')prop.rotation.y=arr*1.6;
      if(bike&&target==='n')prop.visible=false;
      g.scale.y=1.14*(1+arr*[.08,-.08,.04][v]);
    }else prop.visible=false;
    if(m.promo)o.scale.setScalar(Math.max(.01,Math.abs(t*2-1)));
  },done(){o.position.copy(b);o.rotation.set(0,0,0);o.scale.setScalar(1);o.userData.anim=false;o.userData.riding=false;done()}});
}
T3.render=function(anim,preview){
  tweens.length=0;fx.clear();zoom=0;pieceLayer.clear();pieceObjs.clear();
  const st=preview||cur(),m=anim&&(preview?.move||G.moves.at(-1));
  const id=m&&m.piece[1]+(m.cap?.[1]||'-');
  let v=Clay.lab?Clay.variant:((lastVariant[id]??Math.floor(Math.random()*3))+1+Math.floor(Math.random()*2))%3;
  if(m)lastVariant[id]=v;
  const ms=T3.duration=!m?0:Clay.reduce?125:({competitive:240,casual:m.cap?1120:850,cinematic:m.cap?2850:2150}[Clay.mode])/(preview?Clay.speed:1);
  st.bd.forEach((p,i)=>{
    if(!p)return;
    const o=makePiece(p);o.userData.sq=i;if(p[1]==='n')o.userData.yaw=p[0]==='w'?-1.1:1.1;
    o.position.copy(sqPos(i));pieceLayer.add(o);pieceObjs.set(i,o);
    const step=anim?.find(pair=>pair[1]===i);
    if(step){
      if(m.promo){const dog=makePiece(m.piece);o.add(dog);o.children[0].visible=false;tweens.push({dur:ms,fn:k=>{dog.visible=k<.5;o.children[0].visible=k>=.5},done:()=>o.remove(dog)})}
      moveActor(o,step[0],i,m,v,ms,()=>fx.clear());
    }
  });
  if(m){
    if(Clay.mode==='cinematic'&&Clay.cine&&!Clay.reduce)tweens.push({dur:ms,fn:t=>zoom=.64*wave(t),done:()=>zoom=0});
    if(m.cap){
      const victim=makePiece(m.cap),p=sqPos(m.ep?m.to+(m.piece[0]==='w'?8:-8):m.to);
      pieceLayer.add(victim);victim.position.copy(p);
      tweens.push({dur:ms,fn:t=>{
        const e=ease(sat((t-(Clay.reduce?.08:.46))/(Clay.reduce?.34:.28))),k=m.cap[1],sign=v===1?-1:1;
        victim.position.x=p.x+sign*e*({p:.75,n:.91,b:.24,q:.62,r:.15}[k]);
        victim.position.y=p.y+wave(e)*({p:.25,n:.1,b:.34,q:.57,r:.08}[k]);
        victim.rotation.y=e*(k==='b'?6:2)*sign;victim.scale.setScalar(Math.max(.001,1-e));
      },done:()=>pieceLayer.remove(victim)});
    }
    if(!Clay.reduce&&m.piece[1]!=='n')tone(({p:[610,430],k:[870,1140],q:[99,62],b:[523,659],r:[700,940]})[m.piece[1]],.065,'triangle')
  }
  if(preview)hlLayer.clear();else T3.renderHL()
};
T3.stats=()=>({pieces:pieceLayer.children.length,effects:fx.children.length,tracks:tweens.length,draws:renderer.info.render.calls,memory:renderer.info.memory});



  const artData=/*ART_DATA*/;
  const shapes={};
  function sculpture(code){
    const k=code[1],data=artData[k];
    if(!data)return null;
    if(!shapes[k]){
      const unpack=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
      const pos=Float32Array.from(new Int16Array(unpack(data[0]).buffer),v=>v/24000);
      const idx=new Uint16Array(unpack(data[1]).buffer);
      const colors=Float32Array.from(unpack(data[2]),v=>THREE.ColorManagement.toWorkingColorSpace(new THREE.Color(v/255,0,0),THREE.SRGBColorSpace).r);
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
      geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeVertexNormals();
      const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}));
      m.castShadow=m.receiveShadow=true;
      shapes[k]=m;
    }
    const g=new THREE.Group(),body=shapes[k].clone(),team=TEAM3[code[0]];
    g.userData.art=true;
    body.scale.setScalar(({p:.77,n:.91,q:1.05,k:1.14})[k]);
    body.position.y=.055;
    if(k==='q')for(const [x,y,z] of [[-.079,.865,.169],[.027,.867,.204]]){
      body.add(S(.017,COL.ink,x,y,z),S(.004,'#fff8dc',x+.004,y+.006,z+.014))
    }
    if(k==='n')body.add(rot(S(.108,'#252a31',0,.922,-.033,1.02,.42,.48),-.25));
    g.add(C(.322,.33,.05,team.c,0,.025,0),rot(Tor(.302,.028,team.c,0,.052,0),Math.PI/2),body);
    return g
  }

