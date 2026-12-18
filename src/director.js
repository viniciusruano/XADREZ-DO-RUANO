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
    if(o.userData.anim||Clay.classic)return;
    const g=o.children[0],k=o.userData.code[1],sel=!Clay.lab&&i===G.sel;
    const a=Clay.reduce?0:Math.sin(t/460+i*3), phase=(Math.floor(t/3500)+i)%4;
    pose(g,k,-1,0,t/470+i,sel);
    if(o.userData.watch){
      const [angle,power,near]=o.userData.watch,r=rigs.get(g);
      r.head.rotation.y=Math.max(-1,Math.min(1,angle))*power;
      r.head.rotation.x-=power*(near?.20+.12*Math.sin(t/41):.08);
      r.earL.rotation.z-=power*.42;r.earR.rotation.z+=power*.42
    }else if(k==='p')rigs.get(g).head.rotation.y=0;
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
  const key=o.userData.code[1],a=sqPos(from),b=sqPos(to),d=a.distanceTo(b),bike=key==='n',rich=!Clay.classic&&Clay.fx&&!Clay.reduce&&Clay.mode!=='competitive';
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
  const needsBridge=bike&&!Clay.lab&&[1,2].some(j=>{
    const pt=path.getPointAt(j/3);
    return !!cur().bd[Math.round(pt.z+3.5)*8+Math.round(pt.x+3.5)]
  });
  let engine=false,horn=false,barked=false;
  if(bike&&rich)deliverySound(false);
  tweens.push({dur:ms,fn(t){
    const e=ease(sat(rich?(t-(bike?.34:.1))/(bike?.34:.64):t)),jump=wave(e),arr=wave((t-.68)/.32);
    o.position.copy(path.getPointAt(e));
    if(build)build(t);
    if(bike&&rich)watchDogs(o,t,()=>{if(!barked){barked=true;bark()}});

    const g=o.children[0];
    if(rich){
      pose(g,key,t,e,0,false,v);
      if(key==='b')g.rotation.y+=v===1?6.28*e:.1*jump;
      if(key==='r')g.children[10].position.y=.61+.08*jump*(v+1);
      if(key==='n')g.children[2].rotation.z=.11*(v-1)*jump;
      if(bike){
        let h=path.getTangentAt(e);
        o.userData.riding=true;
        let neutral=Math.atan2(camera.position.x-o.position.x,camera.position.z-o.position.z)+(o.userData.yaw||0);
        let diff=Math.atan2(h.x,h.z)-neutral;
        g.rotation.y=neutral+Math.atan2(Math.sin(diff),Math.cos(diff))*ease(sat(t/.25))*ease(sat((1-t)/.2));
        g.rotation.z=Math.sign(dir.x*dir.z)*.28*wave((e-.50)/.33);
        g.rotation.x=.045*wave(t/.18)+.035*arr;
        if(!g.userData.art)g.getObjectByName('celular').scale.y=.14+.06*wave(t/.19);
        o.position.y+=(needsBridge?1.36:.055)*ease(sat(jump*1.6));
        if(target) o.position.addScaledVector(h,-.32*wave((t-.48)/.38));
        if(!engine&&t>=.3){engine=true;tone([75,109,155],.075,'sawtooth')}
        if(!horn&&t>=.69){horn=true;deliverySound(true)}
      }else{
        if(g.userData.art){
          o.userData.riding=true;
          const neutral=Math.atan2(camera.position.x-o.position.x,camera.position.z-o.position.z);
          const diff=Math.atan2(dir.x,dir.z)-neutral;
          g.rotation.y=neutral+Math.atan2(Math.sin(diff),Math.cos(diff))*ease(sat(t/.23))*ease(sat((1-t)/.25))
        }
        const jumps=key==='p'?Math.max(Math.round(d),v===1?2:1):key==='q'?Math.ceil(d/(v===1?1.5:2.5)):1;
        o.position.y+=Math.pow(Math.sin(Math.PI*e*jumps),2)*({k:m.castle?1.5:.84,q:v===2?.18:.51,p:v===2?.49:.31,r:.025,b:.04}[key])*(.9+.1*v);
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
      g.scale.y=1.14*(1-arr*.035);
    }else prop.visible=false;
    if(m.promo)o.scale.setScalar(Math.max(.01,Math.abs(t*2-1)));
  },done(){o.position.copy(b);o.rotation.set(0,0,0);o.scale.setScalar(1);pose(o.children[0],key,-1,0);o.userData.anim=false;o.userData.riding=false;done()}});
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
    const o=makePiece(p);o.userData.sq=i;if(!Clay.classic&&p[1]==='n')o.userData.yaw=p[0]==='w'?-1.1:1.1;
    o.position.copy(sqPos(i));pieceLayer.add(o);pieceObjs.set(i,o);
    const step=anim?.find(pair=>pair[1]===i);
    if(step){
      if(m.promo){const dog=makePiece(m.piece);o.add(dog);o.children[0].visible=false;tweens.push({dur:ms,fn:k=>{dog.visible=k<.5;o.children[0].visible=k>=.5},done:()=>o.remove(dog)})}
      moveActor(o,step[0],i,m,v,ms,()=>fx.clear());
    }
  });
  if(m){
    if(!Clay.classic&&Clay.fx&&!Clay.reduce&&Clay.mode!=='competitive')sceneCue(m,v,ms,st);
    if(Clay.mode==='cinematic'&&Clay.cine&&!Clay.reduce)tweens.push({dur:ms,fn:t=>zoom=.64*wave(t),done:()=>zoom=0});
    if(m.cap){
      const victim=makePiece(m.cap),p=sqPos(m.ep?m.to+(m.piece[0]==='w'?8:-8):m.to);
      pieceLayer.add(victim);victim.position.copy(p);
      tweens.push({dur:ms,fn:t=>{
        const e=ease(sat((t-(Clay.reduce?.08:.46))/(Clay.reduce?.34:.28))),k=m.cap[1],sign=v===1?-1:1;
        victim.position.x=p.x+sign*e*({p:.75,n:.91,b:.24,q:.62,r:.15}[k]);
        victim.position.y=p.y+wave(e)*({p:.25,n:.1,b:.34,q:.57,r:.08}[k]);
        if(!Clay.classic&&!Clay.reduce&&Clay.mode!=='competitive'){
          const attacker='pnbrqk'.indexOf(m.piece[1]);
          victim.position.z+=wave(e)*[.08,-.21,.12,-.18,.25,-.26][attacker];
          victim.rotation.x=wave(e)*[.17,-.3,.12,.36,-.41,.29][attacker];
        }
        if(!Clay.classic&&m.piece[1]==='p'&&k==='n'&&!Clay.reduce&&Clay.mode!=='competitive'){
          const chase=ease(sat((t-.16)/.54)),run=sqPos(m.to).sub(sqPos(m.from)).normalize();
          victim.position.copy(p).addScaledVector(run,.48*chase);
          victim.rotation.z=sign*1.48*ease(sat((t-.56)/.18));
          if(t>.36&&!victim.userData.bark){victim.userData.bark=true;bark()}
        }
        victim.rotation.y=e*(k==='b'?6:2)*sign;victim.scale.setScalar(Math.max(.001,1-e));
      },done:()=>pieceLayer.remove(victim)});
    }
    if(!Clay.classic&&!Clay.reduce&&m.piece[1]!=='n')tone(({p:[610,430],k:[870,1140],q:[99,62],b:[523,659],r:[700,940]})[m.piece[1]],.065,'triangle')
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
      shapes[k]=rigTemplate(k,geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}));
    }
    const g=new THREE.Group(),body=shapes[k].clone(),team=TEAM3[code[0]];
    g.userData.art=true;
    body.scale.setScalar(({p:.77,n:.91,q:1.05,k:1.14})[k]);
    body.position.y=.055;
    g.add(C(.322,.33,.05,team.c,0,.025,0),rot(Tor(.302,.028,team.c,0,.052,0),Math.PI/2),body);
    return g
  }

// Recreate the transform hierarchy from the Blender export's ordered vertex spans.
const spans={"p": [2410, 2468, 232, 268, 152, 1991, 156, 78, 1493, 1045, 1034, 1257, 773, 745, 640, 669], "n": [1780, 1643, 640, 574, 774, 284, 210, 232, 671, 202, 163, 94, 1712, 1244, 737, 1046, 1030, 890, 874, 746], "q": [3140, 429, 787, 170, 1337, 10085, 162, 164, 1802, 1764, 492, 5629], "k": [4842, 2763, 1779, 779, 175, 1024]};
const bindings={
 n:{stand:[0,4,12],rear:[13],front:[16],helmet:[17],bag:[1]},
 p:{stand:[1],head:[0,2,3,4,6,7],earL:[12],earR:[13],tail:[14],pawL:[9],pawR:[10]},
 q:{stand:[0,11],head:[3,4,6,7],crown:[2],pawL:[8],pawR:[9],tail:[10]},
 k:{stand:[1,2,5],crown:[3,4]}
};
function rigTemplate(k,geo,mat){
 const root=new THREE.Group(),ends=[];let total=0;
 for(const count of spans[k])ends.push(total+=count);
 if(total!==geo.attributes.position.count)throw Error('Modelo incompatÃ­vel '+k);
 const list={};
 for(let j=0;j<geo.index.count;j+=3){
   const v=geo.index.array[j],id=ends.findIndex(x=>x>v);
   const name=Object.keys(bindings[k]).find(n=>bindings[k][n].includes(id))||'torso';
   (list[name]??=[]).push(v,geo.index.array[j+1],geo.index.array[j+2]);
 }
 function joint(parent,name,x=0,y=0,z=0){
   const group=new THREE.Group();group.name=name;parent.add(group);
   group.position.set(x,y,z).sub(new THREE.Vector3(...(parent.userData.origin||[0,0,0])));
   group.userData.origin=[x,y,z];
   if(list[name]){
    const part=new THREE.BufferGeometry(),remap=new Map(),pos=[],rgb=[],index=[];
    for(const i of list[name]){
      if(!remap.has(i)){
       remap.set(i,remap.size);
       const a=geo.attributes.position,b=geo.attributes.color;
       pos.push(a.getX(i)-x,a.getY(i)-y,a.getZ(i)-z);
       rgb.push(b.getX(i),b.getY(i),b.getZ(i));
      }
      index.push(remap.get(i));
    }
    part.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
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
  joint(torso,'rear',0,.33,-.10);joint(torso,'front',0,.632,.276);
  for(const wheel of torso.children.filter(o=>['front','rear'].includes(o.name))){
   wheel.add(rot(Tor(.102,.036,'#242122',0,0,0),0,Math.PI/2));
   wheel.add(rot(C(.071,.071,.091,'#38312d'),0,0,Math.PI/2));
   for(const side of [-1,1])wheel.add(S(.023,COL.yellow,side*.05,.038,0,.34,.86,.86))
  }
  const helmet=joint(torso,'helmet',0,.825,-.10);
  helmet.add(rot(S(.108,'#252a31',0,.097,.067,1.02,.42,.48),-.25));
  joint(torso,'bag',0,.65,-.21);
  const phone=joint(torso,'phone',.11,.74,.035);
  phone.add(unit('#201b18',0,0,0,.094,.15,.027),unit('#fff5a8',0,0,.016,.076,.125,.008));phone.visible=false;
  const lamp=joint(torso,'lamp',0,.756,.309);lamp.add(S(.048,'#ffef8d',0,0,0));lamp.visible=false
 }else if(k==='p'){
  const h=joint(torso,'head',0,.705,.05);
  joint(h,'earL',-.084,.918,.123);joint(h,'earR',.098,.94,.08);
  joint(torso,'tail',-.08,.27,-.176);joint(torso,'pawL',-.03,.50,.09);joint(torso,'pawR',.096,.50,.05)
 }else if(k==='q'){
  const h=joint(torso,'head',-.02,.749,.06);
  for(const [x,y,z] of [[-.083,.834,.189],[.024,.845,.192]]){
   h.add(S(.017,COL.ink,x+.02,y-.749,z-.06),S(.004,'#fff8dc',x+.024,y-.743,z-.046))
  }
  joint(torso,'tail',-.14,.21,-.11);joint(h,'crown',-.06,.9,.04);joint(torso,'pawL',-.05,.52,.12);joint(torso,'pawR',.06,.52,.12)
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
 const hide=moving?ease(sat(e*7))*ease(sat((1-e)*7)):0;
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
  r.front.rotation.x=r.rear.rotation.x=e*7*Math.PI*2;
  body.rotation.x=.54*hide-.64*wave((e-.55)/.45)+.105*land-.045*look;
  body.position.y-=.12*hide;
 }else if(k==='p'){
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
let voiceTimer;
function deliverySound(end){
 if(!G.sound||!Clay.audio||Clay.classic)return;
 try{
  AC ||= new (window.AudioContext||window.webkitAudioContext)();
  for(const i of [0,1]){
   const start=AC.currentTime+i*(end?.158:.094);
   for(const [ratio,gain,decay] of end?[[1,.068,.13],[1.26,.045,.13]]:[[1,.14,.21],[2,.042,.105],[4.01,.028,.045]]){
    const o=AC.createOscillator(),amp=AC.createGain();
    o.type=end?'triangle':'sine';o.frequency.value=(end?420:i?1568:1046.5)*ratio;
    amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(gain,start+.004);amp.gain.exponentialRampToValueAtTime(.0001,start+decay);
    o.connect(amp).connect(AC.destination);o.start(start);o.stop(start+decay+.01)
   }
  }
 }catch{}
 if(end)voiceTimer=setTimeout(()=>{
  if(!G.sound||!Clay.audio)return;
  const tag=$('callout');tag.hidden=false;tag.textContent='Olha a estrega!';
  voiceTimer=setTimeout(()=>tag.hidden=true,1450);
  if(typeof speechSynthesis==='undefined')return;
  const line=new SpeechSynthesisUtterance('Olha a estrega!');line.lang='pt-BR';line.rate=1.18;line.pitch=1.24;line.volume=1;
  speechSynthesis.speak(line)
 },318)
}
function bark(){tone([244,135],.071,'sawtooth')}
function watchDogs(moto,t,alert){
 pieceObjs.forEach(dog=>{
  if(dog.userData.code[1]!=='p'||dog.userData.anim)return;
  const g=dog.children[0],delta=moto.position.clone().sub(dog.position);delta.y=0;
  const d=delta.length(),a=Math.atan2(delta.x,delta.z)-g.rotation.y;
  const power=sat((4-d)/2.6)*wave(t);
  dog.userData.watch=[Math.atan2(Math.sin(a),Math.cos(a)),power,d<1.48];
  if(d<1.48&&t>.32&&t<.78)alert()
 })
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
 p:['Disputa pela bola','Perseguição e tombo da moto','Fareja o vaso','Bebe na tigela','Latido espanta a onça','Alerta de latido'],
 n:['Petisco na calçada','Ultrapassagem','Vaso para entrega','Pausa para água','Encomenda surpresa','Farol de alerta'],
 b:['Ponte de folhas','Bloqueio de raízes','Disputa de brotos','Raízes absorvem água','Cortina de folhas','Diagonal de espinhos'],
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
 tweens.push({dur:ms,fn:t=>{
  const f=sat((t-.42)/.55),amp=wave(f);
  splash.children.forEach((o,n)=>{
   const a=n*2*Math.PI/count+f*(i+1)*(v===1?-1:1);
   const radius=.15+.37*(j===3?1-f:f);
   o.position.copy(origin);o.position.x+=Math.cos(a)*radius;o.position.z+=Math.sin(a)*radius;
   o.position.y+=.1+amp*(.17+.05*i+.044*(n%3))+(j===2?.22*f:0);o.rotation.z=a;o.visible=amp>.04;
  });
  if(marker)marker.scale.setScalar(1+wave(t*3%1)*.24);
  if(source&&t>.74){
   const h=wave((t-.74)/.26);
   source.rotation.x=h*(v===2?.16:-.075);
   source.rotation.y=h*(v===1?.39:-.11)*(j%2?1:-1)
  }
  pieceObjs.forEach((other,sq)=>{
   if(other===source||other.userData.anim||other.userData.code[1]==='p'&&k==='n')return;
   const distance=sqPos(sq).distanceTo(origin);
   if(distance>1.45&&!(check&&sq===king))return;
   const turn=wave((t-.48)/.52),kind=other.userData.code[1];
   other.rotation.z=turn*(kind==='r'?.06:.15)*Math.sign(other.position.x-origin.x||1);
   other.rotation.x=turn*(kind==='k'?.25:.09);
   other.position.y=.02+turn*(kind==='p'?.09:kind==='q'?.06:0)
  })
 },done:()=>{pieceObjs.forEach(o=>{o.rotation.set(0,0,0);delete o.userData.watch});fx.remove(splash);if(marker)fx.remove(marker)}})
}

