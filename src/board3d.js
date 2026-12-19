// ===== Tabuleiro e peças em 3D (Three.js) =====
const T3 = {};
(function () {
  const COL = {
    ink: '#2A1A10', terra: '#C5653D', terraD: '#A8502B', terraL: '#D88257',
    caramel: '#C97B3D', caramelD: '#9B5726', caramelL: '#EDB57A', pink: '#E2566E',
    orange: '#DE7838', orangeD: '#B95A26', red: '#C83D24', redD: '#A11E18',
    green: '#3E9B4F', greenD: '#456B36', greenL: '#6DBB5A', soil: '#5A3420',
    jacket: '#3B3B3F', ocre: '#D9902F', ocreL: '#F6DDA8', bark: '#7A4424', barkL: '#A9663A',
    blue: '#164BA5', blueD: '#16307E', branch: '#B5582F', yellow: '#F5CE2E', grey: '#8A8A90'
  };
  const TEAM3 = { w: { c: '#FFC928', l: '#FFE58A' }, b: { c: '#2478ff', l: '#a7ddff' } };

  // ---------- ajudantes de modelagem ----------
  const mats = {};
  const M = (c, rough = 0.78) => mats[c + rough] || (mats[c + rough] = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 }));
  const geoC = {};
  const G1 = (k, f) => geoC[k] || (geoC[k] = f());
  function mesh(geo, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(geo, M(color,color===COL.ink?.24:.87));
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  const S = (r, c, x, y, z, sx, sy, sz) => mesh(G1('s', () => new THREE.SphereGeometry(1, 18, 12)), c, x, y, z, r * (sx || 1), r * (sy || 1), r * (sz || 1));
  const C = (rt, rb, h, c, x = 0, y = 0, z = 0) => mesh(new THREE.CylinderGeometry(rt, rb, h, 32), c, x, y, z);
  const Cap = (r, len, c, x = 0, y = 0, z = 0) => mesh(new THREE.CapsuleGeometry(r, len, 6, 14), c, x, y, z);
  const Tor = (R, r, c, x = 0, y = 0, z = 0) => mesh(new THREE.TorusGeometry(R, r, 12, 32), c, x, y, z);
  const Box = (w, h, d, c, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };

  function base(g, t, R) {
    g.add(C(R + .01, R + .02, .05, COL.terraD, 0, .025, 0));
    g.add(C(R + .015, R + .015, .045, t.c, 0, .07, 0));
    g.add(C(R, R + .01, .035, t.c, 0, .108, 0));
    g.add(rot(Tor(R - .012, .032, t.c, 0, .126, 0), Math.PI / 2));
    g.add(C(R - .01, R - .01, .01, COL.terra, 0, .125, 0));
    return .13;
  }
  function crown(g, t, y, r, z = 0) {
    g.add(C(r, r * .92, .06, t.c, 0, y + .03, z));
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      g.add(mesh(G1('cone', () => new THREE.ConeGeometry(.026, .07, 10)), t.c, Math.sin(a) * r * .85, y + .09, z + Math.cos(a) * r * .85));
    }
    g.add(S(.018, t.l, 0, y + .035, z + r + .005));
  }

  // ---------- PEÃO: caramelo ----------
  function peao(t) {
    const g = new THREE.Group(), T = base(g, t, .3);
    g.add(rot(Cap(.032, .12, COL.caramel, .1, T + .06, -.16), 1.1, 0, -.5));
    g.add(S(.17, COL.caramel, 0, T + .14, -.03, 1, .95, 1.05));
    g.add(S(.1, COL.caramelL, 0, T + .2, .09, 1, 1.25, .7));
    for (const s of [-1, 1]) {
      g.add(Cap(.045, .13, COL.caramel, s * .065, T + .1, .1));
      g.add(S(.05, COL.caramelL, s * .065, T + .025, .14, 1, .6, 1.2));
      g.add(rot(S(.065, COL.caramelD, s * .125, T + .38, 0, .45, 1.25, .85), 0, 0, s * .35));
      g.add(S(.022, COL.ink, s * .058, T + .43, .147));
      g.add(S(.007, '#ffffff', s * .058 + .008, T + .44, .167));
    }
    g.add(S(.145, COL.caramel, 0, T + .39, .02));
    g.add(S(.07, COL.caramelL, 0, T + .355, .115, 1.15, .8, 1));
    g.add(S(.028, COL.ink, 0, T + .38, .185, 1.2, .9, 1));
    g.add(S(.032, COL.pink, 0, T + .3, .15, 1, .5, .7));
    g.add(rot(Tor(.105, .026, t.c, 0, T + .27, .01), Math.PI / 2 + .25));
    g.add(S(.03, t.l, 0, T + .235, .12, 1, 1, .6));
    return g;
  }

  // ---------- TORRE: filtro de barro ----------
  function torre(t) {
    const g = new THREE.Group(), T = base(g, t, .33);
    g.add(C(.11, .15, .08, COL.orangeD, 0, T + .04, 0));
    g.add(C(.205, .2, .4, COL.orange, 0, T + .28, 0));
    g.add(C(.212, .212, .045, COL.red, 0, T + .16, 0));
    g.add(C(.212, .212, .045, COL.red, 0, T + .4, 0));
    g.add(C(.209, .209, .012, COL.orangeD, 0, T + .3, 0));
    const lid = mesh(new THREE.SphereGeometry(.205, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), COL.orange, 0, T + .48, 0, 1, .55, 1);
    g.add(lid);
    g.add(C(.05, .06, .03, COL.orangeD, 0, T + .6, 0));
    g.add(S(.05, t.c, 0, T + .64, 0));
    g.add(rot(C(.024, .024, .1, COL.orangeD, 0, T + .2, .24), Math.PI / 2));
    g.add(C(.02, .02, .05, COL.orangeD, 0, T + .175, .28));
    return g;
  }

  // ---------- BISPO: espada-de-são-jorge no vaso ----------
  function bispo(t) {
    const g = new THREE.Group(), T = base(g, t, .32);
    g.add(C(.2, .15, .28, COL.terra, 0, T + .14, 0));
    g.add(C(.181, .181, .045, t.c, 0, T + .13, 0));
    g.add(C(.225, .22, .055, COL.terra, 0, T + .3, 0));
    g.add(C(.2, .2, .01, COL.soil, 0, T + .33, 0));
    const leaves = [[0, .62, .05], [1.2, .5, .32], [2.4, .55, .3], [3.6, .47, .34], [4.8, .52, .3], [.6, .4, .45], [3, .42, .42]];
    leaves.forEach(([a, h, tilt], i) => {
      const piv = new THREE.Group();
      piv.position.set(Math.sin(a) * .06, T + .32, Math.cos(a) * .06);
      piv.rotation.set(0, a, 0, 'YXZ');
      const lean = new THREE.Group(); lean.rotation.x = tilt; piv.add(lean);
      const leaf = mesh(new THREE.LatheGeometry([[0,-.5],[.055,-.38],[.082,-.14],[.073,.13],[.043,.34],[0,.5]].map(([x,y])=>new THREE.Vector2(x,h*y)),16), i % 2 ? COL.greenD : COL.green, 0, h / 2, 0, 1, 1, .38);
      lean.add(leaf);
      const stripe = mesh(new THREE.ConeGeometry(.04, h * .8, 10), i % 2 ? COL.green : COL.greenL, 0, h * .42, .018, 1, 1, .2);
      lean.add(stripe);
      g.add(piv);
    });
    return g;
  }

  // ---------- CAVALO: motoboy dando grau ----------
  function cavalo(t) {
    const g = new THREE.Group(), T = base(g, t, .34);
    const wheel = (y, z, R) => {
      g.add(rot(Tor(R, .045, COL.ink, 0, y, z), 0, Math.PI / 2));
      g.add(rot(C(R * .45, R * .45, .1, COL.ocre, 0, y, z), 0, 0, Math.PI / 2));
    };
    wheel(T + .13, -.12, .1);
    wheel(T + .46, .19, .09);
    g.add(rot(Cap(.025, .36, COL.grey, 0, T + .3, .04), -.85));
    g.add(rot(Cap(.075, .26, COL.red, 0, T + .3, 0), -.95));
    g.add(rot(Box(.13, .06, .16, COL.ink, 0, T + .3, -.1), -.6));
    g.add(rot(Cap(.085, .15, COL.jacket, 0, T + .44, -.1), .35));
    for (const s of [-1, 1]) {
      g.add(rot(Cap(.03, .2, COL.jacket, s * .09, T + .47, .04), -1.25));
      g.add(rot(Cap(.035, .15, COL.jacket, s * .07, T + .3, -.03), -.5));
      g.add(S(.03, COL.ink, s * .1, T + .5, .15));
    }
    g.add(rot(Cap(.012, .2, COL.grey, 0, T + .52, .15), 0, 0, Math.PI / 2));
    g.add(S(.119, COL.red, 0, T + .64, -.08));
    g.add(S(.075, COL.ink, 0, T + .63, -.01, 1, .7, .8));
    const phone=Box(.095,.14,.023,COL.ink,.075,T+.585,.17); phone.name='celular';g.add(phone);
    g.add(S(.043,COL.yellow,0,T+.46,.29));
    g.add(Box(.22, .2, .2, t.c, 0, T + .5, -.27));
    g.add(Box(.02, .1, .01, COL.ink, 0, T + .5, -.16));
    g.add(Box(.1, .02, .01, COL.ink, 0, T + .5, -.16));
    return g;
  }

  // ---------- RAINHA: onça-pintada no tronco ----------
  function rainha(t) {
    const g = new THREE.Group(), T = base(g, t, .34);
    g.add(C(.22, .25, .22, COL.bark, 0, T + .11, 0));
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(rot(Box(.025, .2, .02, COL.barkL, Math.sin(a) * .232, T + .1, Math.cos(a) * .232), 0, a)); }
    g.add(C(.225, .225, .02, COL.barkL, 0, T + .225, 0));
    g.add(rot(Tor(.12, .008, COL.bark, 0, T + .236, 0), Math.PI / 2));
    const T2 = T + .235;
    g.add(rot(Cap(.032, .22, COL.ocre, .19, T2 - .02, -.02), .3, 0, .25));
    g.add(S(.15, COL.ocre, 0, T2 + .14, -.03, 1, 1.12, 1));
    for (const s of [-1, 1]) g.add(S(.095, COL.ocre, s * .1, T2 + .08, -.03));
    g.add(S(.09, COL.ocreL, 0, T2 + .17, .09, 1, 1.35, .6));
    for (const s of [-1, 1]) {
      g.add(Cap(.042, .14, COL.ocre, s * .065, T2 + .09, .1));
      g.add(S(.048, COL.ocreL, s * .065, T2 + .02, .14, 1, .6, 1.2));
      g.add(S(.045, COL.ocre, s * .1, T2 + .48, 0, 1, 1, .6));
      g.add(S(.025, COL.ink, s * .1, T2 + .48, .02, 1, 1, .4));
      g.add(S(.024, '#F7D24A', s * .052, T2 + .41, .115, 1, .7, .6));
      g.add(S(.014, COL.ink, s * .052, T2 + .41, .128));
    }
    g.add(S(.13, COL.ocre, 0, T2 + .38, .02, 1.15, .95, 1));
    g.add(S(.066, COL.ocreL, 0, T2 + .335, .11, 1.25, .8, .9));
    g.add(S(.026, '#5A2E1A', 0, T2 + .365, .17, 1.2, .8, 1));
    // rosetas
    const spots = [];
    const ell = (cx, cy, cz, rx, ry, rz, n, seed, zmin, ok = () => true) => {
      for (let i = 0; i < n; i++) {
        const u = ((i * 0.618 + seed) % 1), v = ((i * 0.381 + seed * 1.7) % 1);
        const th = u * Math.PI * 2, ph = .35 + v * 1.9;
        const nx = Math.sin(ph) * Math.cos(th), ny = Math.cos(ph), nz = Math.sin(ph) * Math.sin(th);
        if (nz > zmin && ok(nx, ny, nz)) spots.push([cx + nx * rx, cy + ny * ry, cz + nz * rz, i % 3 === 0 ? .022 : .015]);
      }
    };
    ell(0, T2 + .14, -.03, .151, .168, .151, 55, .13, -0.35);
    ell(0, T2 + .4, .02, .15, .124, .131, 30, .41, -0.6, (nx, ny, nz) => ny > .35 && nz < .75 || Math.abs(nx) > .8);
    for (const sx of [-1, 1]) {
      [[.12, .2, .06], [.14, .1, .03], [.1, .04, .1], [.065, .15, .13], [.065, .07, .14], [.1, .29, .07], [.115, .38, .07], [.05, .47, .085]].forEach(([x, y, z], k) => spots.push([sx * x, T2 + y, z, k % 2 ? .016 : .021]));
    }
    spots.push([0, T2 + .49, .07, .014]);
    spots.forEach(([x, y, z, r]) => {
      const n = new THREE.Vector3(x, y - (y > T2 + .3 ? T2 + .4 : T2 + .14), z - (y > T2 + .3 ? .02 : -.03)).normalize();
      const sp = S(r * 1.25, '#9E5E16', x, y, z, 1, 1, .5); sp.lookAt(sp.position.clone().add(n)); g.add(sp);
      const u = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 1, 0)).normalize(), v = new THREE.Vector3().crossVectors(n, u);
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, d = r * 1.25; const p = new THREE.Vector3(x, y, z).addScaledVector(u, Math.cos(a) * d).addScaledVector(v, Math.sin(a) * d).addScaledVector(n, .004); g.add(S(r * .42, COL.ink, p.x, p.y, p.z)); }
    });
    g.add(rot(Tor(.11, .025, t.c, 0, T2 + .27, .01), Math.PI / 2 + .2));
    g.add(S(.028, t.l, 0, T2 + .24, .12, 1, 1, .6));
    crown(g, t, T2 + .48, .085);
    return g;
  }

  // ---------- REI: arara-azul no galho em Y ----------
  function rei(t) {
    const g = new THREE.Group(), T = base(g, t, .33);
    g.add(C(.05, .065, .26, COL.branch, 0, T + .13, -.02));
    for (const s of [-1, 1]) {
      g.add(rot(Cap(.04, .2, COL.branch, s * .09, T + .34, -.02), 0, 0, s * -.65));
      g.add(S(.045, COL.branch, s * .165, T + .43, -.02));
    }
    g.add(rot(Cap(.05, .3, COL.blueD, 0, T + .28, -.1, 1.5, 1, .5), -.25));
    g.add(S(.12, COL.blue, 0, T + .5, 0, 1, 1.45, 1));
    for (const s of [-1, 1]) {
      g.add(rot(S(.09, COL.blueD, s * .095, T + .48, -.02, .45, 1.55, 1), 0, 0, s * .12));
      g.add(S(.03, COL.ink, s * .045, T + .32, .06, 1, .7, 1.3));
      g.add(rot(Tor(.024, .009, COL.yellow, s * .07, T + .76, .055), 0, s * 1.15));
      g.add(S(.013, COL.ink, s * .078, T + .76, .066));
    }
    g.add(S(.115, COL.blue, 0, T + .74, .02));
    g.add(S(.05, COL.yellow, 0, T + .68, .09, 1.2, .7, .9));
    g.add(S(.065, COL.ink, 0, T + .715, .13, .8, 1, 1.15));
    g.add(rot(mesh(G1('beak', () => new THREE.ConeGeometry(.04, .09, 12)), COL.ink, 0, T + .66, .18), Math.PI * .85));
    g.add(S(.045, '#3a3a3a', 0, T + .665, .115, .9, .8, 1));
    crown(g, t, T + .84, .075);
    return g;
  }

  const BUILD = { p: peao, r: torre, b: bispo, n: cavalo, q: rainha, k: rei };
  const proto = {};
  function makePiece(code) {
    if (!proto[code]) {
      const g = Clay.classic?classicPiece(code):sculpture(code) || BUILD[code[1]](TEAM3[code[0]]);
      // Repaint the animated mesh before baking its low draw-call resting copy.
      if(!Clay.classic)g.traverse(m=>{
       if(!m.material?.vertexColors||!m.geometry.attributes.sculpture)return;
       const blue=code[0]==='b',k=code[1];
       const geo=m.geometry=m.geometry.clone(),colors=geo.attributes.color;
       const queenCoat=k==='q'?new THREE.Color(blue?'#d7cdb6':'#d9a359'):null;
       for(let j=0;j<colors.count;j++){
        const r=colors.getX(j),green=colors.getY(j),b=colors.getZ(j),zone=geo.attributes.sculpture.getW(j);
        const paint=(x,y,z)=>colors.setXYZ(j,x,y,z);
        if(k==='q'&&[3,8,10,11].includes(zone)){
          paint(queenCoat.r,queenCoat.g,queenCoat.b);
          continue;
        }
        if(k==='k'&&!blue&&b>.045&&b>1.45*r&&b>1.14*green)
          paint(Math.min(1,b*1.9),.83*b+green*.32,.028*b);
        if(k==='p'&&zone===4)paint(...(blue?[.012,.145,.96]:[1,.57,.025]));
        else if(k==='n'&&(zone===6||r>.16&&r>4*green&&green>b))
          paint(...(blue?[.018*r,.23*r,1.22*r]:[r,.52*r,.018*r]));
        else if(blue){
         if(k==='p'&&r>green*1.2)paint(r*.44,green*.39,.78*b);
         if(k==='q'&&(zone===1||zone===3||zone===8||zone===11))paint(r*.91,r*.94,r*.98);
         if(k==='b'&&green>r)paint(r*.42,green*.89,green*.68);
         if((k==='b'||k==='r'||k==='q'&&!zone&&r>green*2.1)&&r>.14&&r>green*1.55)
           paint(.045*r,.29*r,.91*r);
        }
       }
      });
      g.scale.setScalar(1.14);
      const wrap = new THREE.Group(); wrap.add(g); wrap.userData.code = code;
      proto[code] = wrap;
    }
    return proto[code].clone();
  }

  // ---------- textura do ladrilho ----------
  function tileTexture() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 2048;
    const x = cv.getContext('2d'), Q = 40, k = 2048 / 320;
    x.scale(k, k);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const X = c * Q, Y = r * Q;
      if ((r + c) % 2) {
        x.fillStyle = '#123665'; x.fillRect(X, Y, Q, Q);
        if(Clay.classic)continue;x.fillStyle = '#27527e';
        for (const [dx, dy, a] of [[0, 0, 0], [Q, 0, 90], [Q, Q, 180], [0, Q, 270]]) {
          x.save(); x.translate(X + dx, Y + dy); x.rotate(a * Math.PI / 180); x.fill(new Path2D('M0 0h10a10 10 0 0 1-10 10z')); x.restore();
        }
        x.fill(new Path2D(`M${X + 20} ${Y + 8}Q${X + 26} ${Y + 14} ${X + 20} ${Y + 20}Q${X + 14} ${Y + 14} ${X + 20} ${Y + 8}ZM${X + 20} ${Y + 32}Q${X + 26} ${Y + 26} ${X + 20} ${Y + 20}Q${X + 14} ${Y + 26} ${X + 20} ${Y + 32}ZM${X + 8} ${Y + 20}Q${X + 14} ${Y + 14} ${X + 20} ${Y + 20}Q${X + 14} ${Y + 26} ${X + 8} ${Y + 20}ZM${X + 32} ${Y + 20}Q${X + 26} ${Y + 14} ${X + 20} ${Y + 20}Q${X + 26} ${Y + 26} ${X + 32} ${Y + 20}Z`));
        x.fillStyle = '#123665'; x.beginPath(); x.arc(X + 20, Y + 20, 2.2, 0, 7); x.fill();
      } else { x.fillStyle = '#f5dfb1'; x.fillRect(X, Y, Q, Q); }
      if(!Clay.classic){
        const wash=x.createLinearGradient(X,Y,X+Q*.38,Y+Q);
        for(const [edge,color] of [[0,'#fff4cd57'],[.035,'#fff9ec12'],[.56,'#fffde600'],[.96,'#250e0809'],[1,'#260e1330']])wash.addColorStop(edge,color);
        x.fillStyle=wash;x.fillRect(X,Y,Q,Q);
        for(let n=0;n<132;n++){
          const scale=.04+.055*(n%3);
          x.fillStyle=n%3?'#fffae30d':'#3b1a1310';x.beginPath();x.arc(X+(n*17.37%Q),Y+(n*n*1.67%Q),scale,0,7);x.fill()
        }
      }
      x.strokeStyle='rgba(35,20,12,.55)';x.lineWidth=.27;x.strokeRect(X+.12,Y+.12,Q-.24,Q-.24);
      x.strokeStyle='rgba(255,242,202,.32)';x.lineWidth=.17;x.strokeRect(X+.4,Y+.44,Q-.8,Q-.8);
    }
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    return tx;
  }
  function labelTex(txt) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const x = cv.getContext('2d');
    x.fillStyle = '#FFF6E3'; x.font = '88px "Lilita One", Rubik, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(txt, 64, 70);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }

  // ---------- cena ----------
  let renderer, scene, camera, pieceLayer, hlLayer, boardPlane, host;
  const cam = { theta: 0, phi: .65, radius: 24.5, tTheta: 0 };
  const tweens = [];
  let pieceObjs = new Map();

  T3.init = function (el) {
    host = el;
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#F4E3BF');
    scene.fog = new THREE.Fog('#182f45', 35, 56);
    camera = new THREE.PerspectiveCamera(25, 1, .1, 100);

    scene.add(new THREE.HemisphereLight('#fff8f3', '#d49875', 1.27));
    const sun = new THREE.DirectionalLight('#fff1d9', 1.95);
    sun.position.set(-5, 10, 5); sun.castShadow = true;
    const shadowSize=host.clientWidth>560?2048:1024;sun.shadow.mapSize.set(shadowSize,shadowSize);
    Object.assign(sun.shadow.camera, { left: -6.45, right: 6.45, top: 6.45, bottom: -6.45, near: 1, far: 30 });
    sun.shadow.bias = -0.00065;sun.shadow.normalBias=.022;sun.shadow.radius=3;
    scene.add(sun);
    const fill = new THREE.DirectionalLight('#cde9ff', 1.02); fill.position.set(5, 4, -5); scene.add(fill);
    const edgeLight=new THREE.DirectionalLight('#ffdc9b',.93);
    edgeLight.position.set(-2,3,-7);scene.add(edgeLight);

    // mesa
    const table = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: '#E3C99A', roughness: .95 }));
    table.rotation.x = -Math.PI / 2; table.position.y = -.42; table.receiveShadow = true; scene.add(table);
    // Longitudinal grain plus inset brass bead on a walnut frame.
    const strip=document.createElement('canvas');strip.width=1024;strip.height=96;
    const ctx=strip.getContext('2d');
    ctx.fillStyle='#91502e';ctx.fillRect(0,0,1024,96);
    for(let j=0;j<235;j++){
      ctx.strokeStyle=j%2?'rgba(255,194,104,.13)':'rgba(37,15,7,.18)';
      ctx.lineWidth=.3+(j%9)*.1;ctx.beginPath();
      for(let i=0;i<=1024;i+=6)ctx.lineTo(i,(j*19.73)%100-2+Math.sin(i*.013+j)*1.2+Math.cos(j*.13+i*.03)*.8);
      ctx.stroke()
    }
    const oak=new THREE.CanvasTexture(strip);oak.colorSpace=THREE.SRGBColorSpace;
    const trim=new THREE.MeshStandardMaterial({map:oak,roughness:.62,bumpMap:oak,bumpScale:.008});
    for(let side=0;side<4;side++){
      const edge=new THREE.Group();edge.rotation.y=side*Math.PI/2;scene.add(edge);
      const plank=new THREE.Mesh(new THREE.BoxGeometry(side%2?8.12:9.3,.11,.59),trim);
      plank.position.set(0,-.054,4.355);plank.receiveShadow=true;edge.add(plank);
      edge.add(unit('#efb151',0,.003,4.073,8.17,.008,.029),unit('#e1a255',0,.004,4.59,9.21,.009,.014))
    }
    // Moldura
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.3, .4, 9.3), M('#542a1c', .85));
    frame.position.y = -.21; frame.castShadow = true; frame.receiveShadow = true; scene.add(frame);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(8.12, .02, 8.12), M(COL.ink));
    lip.position.y = -.005; scene.add(lip);
    // casas
    const tiles=tileTexture(); const top=new THREE.MeshStandardMaterial({map:tiles,bumpMap:tiles,bumpScale:.009,roughness:.73}); if(!Clay.classic)varanda(table);else scene.add(fx);
    const board = new THREE.Mesh(new THREE.BoxGeometry(8, .06, 8), [M(COL.terra), M(COL.terra), top, M(COL.terra), M(COL.terra), M(COL.terra)]);
    board.position.y = -.03 + .02; board.receiveShadow = true; scene.add(board);
    boardPlane = board;
    // coordenadas
    const lab = (txt, x, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshBasicMaterial({ map: labelTex(txt), transparent: true }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, .014, z); scene.add(m); return m;
    };
    for (let i = 0; i < 8; i++) {
      lab('abcdefgh'[i], i - 3.5, 4.32); const a2 = lab('abcdefgh'[i], i - 3.5, -4.32); a2.rotation.z = Math.PI;
      lab(String(8 - i), -4.32, i - 3.5); const b2 = lab(String(8 - i), 4.32, i - 3.5); b2.rotation.z = Math.PI;
    }
    pieceLayer = new THREE.Group(); scene.add(pieceLayer);
    hlLayer = new THREE.Group(); scene.add(hlLayer);

    new ResizeObserver(resize).observe(el); resize();
    bindPointer();
    requestAnimationFrame(loop);
  };

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);T3.dirty=true;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    cam.minR = 24.5;
    if (cam.radius < cam.minR) cam.radius = cam.minR;
  }

  const sqPos = i => new THREE.Vector3((i & 7) - 3.5, .02, (i >> 3) - 3.5);

  // Change resolution between moves, never in the middle of a close-up.
  let sampleCount=0,elapsedFrames=0,pixelRatio=Math.min(devicePixelRatio,2);
  function loop(t) {
    requestAnimationFrame(loop);
    if(document.hidden)return;
    const hidden=$('startModal').classList.contains('on')||$('gallery').open;
    if(hidden&&!tweens.length)return;
    const dt=Math.min(100,Math.max(0,t-lastFrame));lastFrame=t;
    // câmera
    cam.theta += (cam.tTheta - cam.theta) * (1-Math.exp(-dt/123));
    // animações
    const wasMoving=tweens.length>0;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i], k = Math.min(1, (t - (tw.t0 ??= t)) / tw.dur);
      tw.fn(k < 1 ? k : 1);
      if (k >= 1) { tweens.splice(i, 1); tw.done && tw.done(); }
    }
    if(wasMoving&&dt>0&&dt<95){sampleCount++;elapsedFrames+=dt}
    if(wasMoving&&!tweens.length){
      if(!Clay.lab)hud();
      if(sampleCount>=32){
        const avg=elapsedFrames/sampleCount;
        const next=avg>24?Math.max(1,pixelRatio-.25):avg<18?Math.min(devicePixelRatio,2,pixelRatio+.125):pixelRatio;
        if(next!==pixelRatio){pixelRatio=next;renderer.setPixelRatio(next)}
        sampleCount=elapsedFrames=0
      }
    }
    const close=zoom&&follow?zoom:0, r=cam.radius + ((follow?.userData.duo?6.06:6.4)-cam.radius)*close;
    const yaw=cam.theta+(close?follow.userData.cameraArc||0:0)*close;
    const target=new THREE.Vector3(0,.22,0);
    if(close){
      const lead=follow.userData.duo?.30:.135;
      const shot=follow.position.clone().lerp(follow.userData.focus,lead*(1-(follow.userData.progress||0)));
      if(follow.userData.chase)shot.addScaledVector(follow.userData.line,.38);
      shot.y+=follow.userData.duo?.64:.51-.43*(follow.userData.lift||0);target.lerp(shot,close)
    }
    const phi=cam.phi+(1.14-cam.phi)*close;
    camera.position.set(Math.sin(yaw) * Math.sin(phi) * r, Math.cos(phi) * r, Math.cos(yaw) * Math.sin(phi) * r);
    camera.position.add(target);camera.lookAt(target);
    // peça selecionada flutua
    pieceLayer.children.forEach(o => { const f = o.children[0]; if (f && !o.userData.riding) f.rotation.y = Math.atan2(camera.position.x - o.position.x, camera.position.z - o.position.z) + (o.userData.yaw || (Clay.classic&&o.userData.code?.[1]==='n'?.92:0)); });
    idle(t);
    if(!hidden){
      const signature=[cam.theta.toFixed(5),cam.phi,cam.radius,host.clientWidth,host.clientHeight,G.sel].join('/');
      const live=tweens.length>0||G.sel>=0||Clay.lab||!!T3.checkMat&&inCheck(cur());
      if(live||T3.dirty||signature!==T3.drawn){
        renderer.render(scene,camera);T3.dirty=live;T3.drawn=signature;
      }
    }
  }

  /*DIRECTOR*/
  T3.figure=makePiece;
  // destaques
  const hlMat = {};
  const HM = (c, o) => hlMat[c + o] || (hlMat[c + o] = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }));
  let checkTex;
  T3.renderHL = function () {
    T3.dirty=true;const st = cur(); hlLayer.clear();
    const sq = (i, c, o, y = .032) => { const m = new THREE.Mesh(G1('pl', () => new THREE.PlaneGeometry(1, 1)), HM(c, o)); m.rotation.x = -Math.PI / 2; const p = sqPos(i); m.position.set(p.x, y, p.z); hlLayer.add(m); };
    const lm = G.moves[G.moves.length - 1];
    if (lm) { sq(lm.from, '#FFC928', .42); sq(lm.to, '#FFC928', .5); }
    if (inCheck(st)) {
      if (!checkTex) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
        const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(215,50,42,.95)'); gr.addColorStop(.5, 'rgba(215,50,42,.55)'); gr.addColorStop(1, 'rgba(215,50,42,0)');
        x.fillStyle = gr; x.fillRect(0, 0, 128, 128); checkTex = new THREE.CanvasTexture(cv);
      }
      const m = new THREE.Mesh(G1('pl', () => new THREE.PlaneGeometry(1, 1)), (T3.checkMat ||= new THREE.MeshBasicMaterial({map:checkTex,transparent:true,depthWrite:false})));
      m.rotation.x = -Math.PI / 2; const p = sqPos(st.bd.indexOf(st.turn + 'k')); m.position.set(p.x, .037, p.z); m.scale.setScalar(1.25); hlLayer.add(m);
    }
    if (G.sel >= 0) {
      sq(G.sel, '#FFC928', .75, .034);
      const seen = new Set();
      for (const mv of legalMoves(st)) if (mv.from === G.sel && !seen.has(mv.to)) {
        seen.add(mv.to);
        const p = sqPos(mv.to);
        const geo = mv.cap ? G1('ring', () => new THREE.RingGeometry(.38, .47, 40)) : G1('dot', () => new THREE.CircleGeometry(.14, 28));
        const m = new THREE.Mesh(geo, HM(mv.cap?'#f34025':'#00a880',.96)); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .041, p.z); hlLayer.add(m);
      }
    }
  };

  T3.setSide = function (black) {
    const target = black ? Math.PI : 0;
    // menor caminho
    let d = target - (cam.tTheta % (Math.PI * 2));
    if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    cam.tTheta += d;
  };
  T3.spin = () => { cam.tTheta += Math.PI; };
  T3.cam = cam;
  T3.screenOf = i => { camera.updateMatrixWorld(); const p = sqPos(i).project(camera), rc = renderer.domElement.getBoundingClientRect(); return [rc.left + (p.x + 1) / 2 * rc.width, rc.top + (1 - p.y) / 2 * rc.height]; };

  // ---------- ponteiro: clique escolhe, arrastar gira, roda aproxima ----------
  function pick(e) {
    const rc = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2((e.clientX - rc.left) / rc.width * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    camera.updateMatrixWorld(); pieceLayer.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(); ray.setFromCamera(v, camera);
    const h2 = ray.intersectObject(boardPlane)[0];
    if (G.sel>=0 && h2){
      const c=Math.floor(h2.point.x+4),r=Math.floor(h2.point.z+4);
      if(c>=0&&r>=0&&c<8&&r<8&&legalMoves(cur()).some(m=>m.from===G.sel&&m.to===8*r+c))return 8*r+c
    }
    if(h2){
      const c=Math.floor(h2.point.x+4),r=Math.floor(h2.point.z+4),cell=8*r+c;
      if(c>=0&&c<8&&r>=0&&r<8&&cur().bd[cell]?.[0]===cur().turn&&Math.hypot(h2.point.x-c+3.5,h2.point.z-r+3.5)<.36)return cell
    }
    const hit=ray.intersectObjects(pieceLayer.children.flatMap(o=>o.children.filter(c=>c.visible)),true).find(h=>{
      if(h.object.name==='contact')return false;
      for(let node=h.object;node;node=node.parent)if(!node.visible)return false;
      return true
    });
    if (hit) { let o = hit.object; while (o && o.userData.sq === undefined) o = o.parent; if (o) return o.userData.sq; }
    if (h2) {
      const c = Math.floor(h2.point.x + 4), r = Math.floor(h2.point.z + 4);
      if (c >= 0 && c < 8 && r >= 0 && r < 8) return r * 8 + c;
    }
    return -1;
  }
  T3.pick = pick;
  function bindPointer() {
    const el = renderer.domElement; el.style.touchAction = 'none';
    const pts = new Map(); let down = null, pinch0 = 0;
    el.addEventListener('pointerdown', e => {
      pts.set(e.pointerId, e); try { el.setPointerCapture(e.pointerId); } catch (_) { }
      if (pts.size === 1) down = { x: e.clientX, y: e.clientY, th: cam.tTheta, ph: cam.phi, moved: false };
      else { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) * cam.radius; down && (down.moved = true); }
    });
    el.addEventListener('pointermove', e => {
      if (Clay.mode==="competitive" || !pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); cam.radius = Math.min(34, Math.max(cam.minR * .54, pinch0 / Math.max(1,d))); return; }
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.moved && Math.hypot(dx, dy) < 6) return;
      down.moved = true;
      cam.tTheta = down.th - dx * .008; cam.theta = cam.tTheta;
      cam.phi = Math.min(1.25, Math.max(.2, down.ph - dy * .006));
    });
    const up = e => {
      pts.delete(e.pointerId);
      if (down && !down.moved && pts.size === 0) { const sq = pick(e); if (sq >= 0) T3.onSquare(sq); }
      if (pts.size === 0) down = null;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e => { pts.delete(e.pointerId); down = null; });
    el.addEventListener('wheel', e => { e.preventDefault(); if(Clay.mode==='competitive')return; cam.radius = Math.min(34, Math.max(cam.minR * .54, cam.radius * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false });
  }
  T3.resetView = () => { cam.phi = .65; cam.radius = cam.minR || 24.5; };
})();
