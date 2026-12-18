// Mesa de exposição. Usa as mesmas miniaturas articuladas da partida.
function setupShowcase(){
 const host=$('showcase');
 if(!host || !window.IntersectionObserver)return;
 let active=false,renderer,scene,camera,turntable,figures=[],frame=0,prior=0;
 const makeMat=color=>new THREE.MeshStandardMaterial({color,roughness:.68});
 function build(){
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  scene=new THREE.Scene();
  camera=new THREE.OrthographicCamera(-1.81,1.81,1.51,-1.51,.01,18);
  camera.position.set(0,2.84,7.4);camera.lookAt(0,.78,0);
  const key=new THREE.DirectionalLight('#fff3da',2.42);
  key.position.set(-3,6,4);key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-2.5,right:2.5,top:2.5,bottom:-2.5,near:2,far:14});
  key.shadow.normalBias=.008;key.shadow.bias=-.0004;key.shadow.mapSize.set(1024,1024);
  const rim=new THREE.DirectionalLight('#ffd49c',2.55);rim.position.set(3,3,-4);
  const bounce=new THREE.DirectionalLight('#bedfff',.87);bounce.position.set(4,1,3);
  scene.add(new THREE.HemisphereLight('#fff7ee','#d9976a',1.24),key,bounce,rim);
  turntable=new THREE.Group();scene.add(turntable);
  function disk(top,bottom,height,y,color){
   const m=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,height,96),makeMat(color));
   m.position.y=y;turntable.add(m)
  }
  disk(1.5,1.42,.13,-.205,'#64301e');
  disk(1.55,1.5,.047,-.118,'#ffb743');
  disk(1.58,1.55,.078,-.056,'#a14b29');
  disk(1.57,1.58,.022,-.012,'#ffd578');
  const cv=document.createElement('canvas');cv.width=cv.height=1024;
  const ctx=cv.getContext('2d');
  ctx.translate(512,512);ctx.rotate(.42);
  for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
    ctx.fillStyle=(i+j)%2?'#133963':'#f6dcaa';ctx.fillRect(i*168,j*168,169,169);
    ctx.strokeStyle='#ad783e';ctx.lineWidth=2;ctx.strokeRect(i*168,j*168,168,168)
  }
  const tiles=new THREE.CanvasTexture(cv);tiles.colorSpace=THREE.SRGBColorSpace;tiles.anisotropy=4;
  const board=new THREE.Mesh(new THREE.CircleGeometry(1.51,96),new THREE.MeshStandardMaterial({map:tiles,roughness:.7}));
  board.rotation.x=-Math.PI/2;board.receiveShadow=true;turntable.add(board);
  const cast=Clay.classic?[['r',-.93,.11,1.05,0],['k',-.36,-.6,1.22,0],['q',.75,.03,1.18,0],['n',-.02,.71,1,0]]:
   [['k',-.39,-.61,1.22,.25],['q',.73,-.105,1.16,-.52],['n',-.97,.20,1.03,1.13],['p',-.016,.754,1.23,-.34]];
  for(const [k,x,z,size,angle] of cast){
    const piece=T3.figure(('kn'.includes(k)?'b':'w')+k);piece.position.set(x,.001,z);
    piece.scale.setScalar(size);piece.rotation.y=angle;
    turntable.add(piece);figures.push([k,piece,angle]);
  }
  const wake=()=>{renderer.setSize(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),false);prior=-1;paint(performance.now())};
  new ResizeObserver(wake).observe(host);
  wake()
 }
 function paint(t){
  if(!active||document.hidden||$('gallery').open)return;
  if(prior>=0 && (Clay.reduce||t-prior<41))return;
  prior=t;
  const time=Clay.reduce?0:t*.001;
  turntable.rotation.y=.093*Math.sin(time*.62);
  figures.forEach(([k,figure,angle],i)=>{
   T3.pose(figure.children[0],k,-1,0,time*2+i,false);
   figure.rotation.y=angle+.055*Math.sin(time*1.4+i);
  });
  renderer.render(scene,camera)
 }
 function loop(t){if(!active)return;paint(t);frame=requestAnimationFrame(loop)}
 new IntersectionObserver(([e])=>{
   active=e.isIntersecting;cancelAnimationFrame(frame);
   if(!active)return;
   prior=-1;if(!renderer)build();loop(performance.now())
 }).observe(host);
}
