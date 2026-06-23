/* ── LOADER ── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    document.body.style.overflow = 'auto';
  }, 2800);
});
document.body.style.overflow = 'hidden';

/* ── CUSTOM CURSOR ── */
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  dot.style.left = mx+'px';
  dot.style.top = my+'px';
});
function animateCursor(){
  rx += (mx-rx)*0.12;
  ry += (my-ry)*0.12;
  ring.style.left = rx+'px';
  ring.style.top = ry+'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();
document.querySelectorAll('a,button,.suite-card,.amenity-item,.treatment-card,.menu-item,.tour-stat').forEach(el=>{
  el.addEventListener('mouseenter',()=>{
    ring.style.width='54px';ring.style.height='54px';
    ring.style.borderColor='rgba(201,168,76,.9)';
  });
  el.addEventListener('mouseleave',()=>{
    ring.style.width='36px';ring.style.height='36px';
    ring.style.borderColor='rgba(201,168,76,.6)';
  });
});

/* ── NAV ── */
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
});

function toggleOverlay(){
  document.getElementById('nav-overlay').classList.toggle('open');
}

/* ── HERO THREE.JS ── */
(function(){
  const canvas = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setClearColor(0x0a0a08,1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60,canvas.clientWidth/canvas.clientHeight,.1,100);
  camera.position.set(0,2,8);
  camera.lookAt(0,0,0);

  // Fog
  scene.fog = new THREE.FogExp2(0x0a0a08,.06);

  // Ambient + Gold point light
  scene.add(new THREE.AmbientLight(0x2a2010,.6));
  const goldLight = new THREE.PointLight(0xc9a84c,2,20);
  goldLight.position.set(3,5,3);
  scene.add(goldLight);
  const goldLight2 = new THREE.PointLight(0x8a6e2a,.8,15);
  goldLight2.position.set(-4,2,-2);
  scene.add(goldLight2);
  const blueLight = new THREE.PointLight(0x304060,.4,12);
  blueLight.position.set(0,-3,0);
  scene.add(blueLight);

  // Floor — marble-like
  const floorGeo = new THREE.PlaneGeometry(40,40);
  const floorMat = new THREE.MeshStandardMaterial({color:0x1a1608,roughness:.15,metalness:.4});
  const floor = new THREE.Mesh(floorGeo,floorMat);
  floor.rotation.x = -Math.PI/2;
  floor.position.y = -2;
  scene.add(floor);

  // Columns
  function addColumn(x,z){
    const colGeo = new THREE.CylinderGeometry(.12,.15,8,8);
    const colMat = new THREE.MeshStandardMaterial({color:0x1e1a0e,roughness:.3,metalness:.5});
    const col = new THREE.Mesh(colGeo,colMat);
    col.position.set(x,-2+4,z);
    scene.add(col);
    // capital
    const capGeo = new THREE.BoxGeometry(.5,.15,.5);
    const cap = new THREE.Mesh(capGeo,colMat);
    cap.position.set(x,2,z);
    scene.add(cap);
  }
  [-3,-1.5,0,1.5,3].forEach(x=>{
    addColumn(x,-2);
    addColumn(x,-5);
  });

  // Ceiling coffers
  function addCoffer(x,z){
    const geo = new THREE.BoxGeometry(1.3,0.08,1.3);
    const mat = new THREE.MeshStandardMaterial({color:0x161208,roughness:.5,metalness:.1});
    const m = new THREE.Mesh(geo,mat);
    m.position.set(x,6,z);
    scene.add(m);
    // inner glow panel
    const innerGeo = new THREE.PlaneGeometry(1,1);
    const innerMat = new THREE.MeshStandardMaterial({
      color:0xc9a84c,emissive:0xc9a84c,emissiveIntensity:.15,roughness:1
    });
    const inner = new THREE.Mesh(innerGeo,innerMat);
    inner.rotation.x = Math.PI/2;
    inner.position.set(x,5.97,z);
    scene.add(inner);
  }
  for(let x=-3;x<=3;x+=1.5){for(let z=-1;z>=-6;z-=1.5){addCoffer(x,z);}}

  // Central chandelier
  const chanGroup = new THREE.Group();
  const chainGeo = new THREE.CylinderGeometry(.01,.01,3,4);
  const chainMat = new THREE.MeshStandardMaterial({color:0xc9a84c,metalness:.9,roughness:.1});
  const chain = new THREE.Mesh(chainGeo,chainMat);
  chain.position.y = 4.5;
  chanGroup.add(chain);
  // Rings
  [0,-.5,-1,-1.5].forEach((y,i)=>{
    const rGeo = new THREE.TorusGeometry(.6-i*.1,.012,8,32);
    const rMat = new THREE.MeshStandardMaterial({
      color:0xc9a84c,metalness:.95,roughness:.05,
      emissive:0xc9a84c,emissiveIntensity:.1
    });
    const ring = new THREE.Mesh(rGeo,rMat);
    ring.position.y = 3-i*.3;
    chanGroup.add(ring);
  });
  // candle bulbs
  for(let i=0;i<12;i++){
    const angle = (i/12)*Math.PI*2;
    const bulbGeo = new THREE.SphereGeometry(.04,8,8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color:0xfff5cc,emissive:0xffd080,emissiveIntensity:3
    });
    const bulb = new THREE.Mesh(bulbGeo,bulbMat);
    bulb.position.set(Math.cos(angle)*.55,2.8,Math.sin(angle)*.55);
    chanGroup.add(bulb);
    const pLight = new THREE.PointLight(0xffc060,.3,3);
    pLight.position.copy(bulb.position);
    chanGroup.add(pLight);
  }
  chanGroup.position.set(0,0,-2);
  scene.add(chanGroup);

  // Wall panels
  [-5,5].forEach(x=>{
    const panelGeo = new THREE.PlaneGeometry(.05,6);
    const panelMat = new THREE.MeshStandardMaterial({color:0x1a1608,roughness:.6,metalness:.1});
    const panel = new THREE.Mesh(new THREE.BoxGeometry(.05,6,8),panelMat);
    panel.position.set(x,1,-2);
    scene.add(panel);
  });

  // Floating gold particles
  const particleGeo = new THREE.BufferGeometry();
  const pCount = 200;
  const positions = new Float32Array(pCount*3);
  for(let i=0;i<pCount;i++){
    positions[i*3] = (Math.random()-0.5)*20;
    positions[i*3+1] = Math.random()*10-2;
    positions[i*3+2] = (Math.random()-0.5)*15-3;
  }
  particleGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const particleMat = new THREE.PointsMaterial({
    color:0xc9a84c,size:.04,transparent:true,opacity:.6,sizeAttenuation:true
  });
  const particles = new THREE.Points(particleGeo,particleMat);
  scene.add(particles);

  // Resize
  function resize(){
    renderer.setSize(canvas.clientWidth,canvas.clientHeight);
    camera.aspect = canvas.clientWidth/canvas.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  // Mouse parallax
  let targetX=0,targetY=0,currentX=0,currentY=0;
  document.addEventListener('mousemove',e=>{
    targetX = (e.clientX/window.innerWidth-.5)*.6;
    targetY = (e.clientY/window.innerHeight-.5)*.3;
  });

  let t=0;
  function animate(){
    requestAnimationFrame(animate);
    t += 0.008;
    currentX += (targetX-currentX)*.04;
    currentY += (targetY-currentY)*.04;
    camera.position.x = currentX*2;
    camera.position.y = 2 + currentY;
    camera.lookAt(0,0,0);
    // chandelier sway
    chanGroup.rotation.z = Math.sin(t*.4)*.015;
    goldLight.intensity = 1.8 + Math.sin(t*.7)*.3;
    particles.rotation.y = t*.02;
    renderer.render(scene,camera);
  }
  animate();
})();

/* ── TAJ-INSPIRED 3D MODEL ── */
(function(){
  const canvas = document.getElementById('tour-canvas');
  if(!canvas) return;

  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x080608, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x100a08, 0.018);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  camera.position.set(0, 6, 22);
  camera.lookAt(0, 4, 0);

  /* ── MATERIALS ── */
  const sandstone = new THREE.MeshStandardMaterial({color:0xc8a882, roughness:.75, metalness:.05});
  const sandDark  = new THREE.MeshStandardMaterial({color:0xa08060, roughness:.8,  metalness:.05});
  const marble    = new THREE.MeshStandardMaterial({color:0xf0ece4, roughness:.25, metalness:.1});
  const redDome   = new THREE.MeshStandardMaterial({color:0x8b2020, roughness:.6,  metalness:.1});
  const goldM     = new THREE.MeshStandardMaterial({color:0xc9a84c, roughness:.15, metalness:.95, emissive:0xc9a030, emissiveIntensity:.18});
  const glassM    = new THREE.MeshStandardMaterial({color:0xffd080, roughness:.0,  metalness:.3,  emissive:0xffb020, emissiveIntensity:.55, transparent:true, opacity:.85});
  const glassBlue = new THREE.MeshStandardMaterial({color:0x8ab4d0, roughness:.05, metalness:.6,  transparent:true, opacity:.7});
  const groundM   = new THREE.MeshStandardMaterial({color:0x1a1410, roughness:.15, metalness:.55});
  const waterM    = new THREE.MeshStandardMaterial({color:0x0a1520, roughness:.0,  metalness:.9,  transparent:true, opacity:.82, emissive:0x102030, emissiveIntensity:.1});
  const darkStone = new THREE.MeshStandardMaterial({color:0x352820, roughness:.9,  metalness:.0});
  const palmBark  = new THREE.MeshStandardMaterial({color:0x4a3520, roughness:.95, metalness:.0});
  const palmLeaf  = new THREE.MeshStandardMaterial({color:0x2a4a1a, roughness:.8,  metalness:.0});

  /* ── LIGHTS ── */
  scene.add(new THREE.AmbientLight(0x201510, 0.6));

  const moon = new THREE.DirectionalLight(0x8090c0, 0.4);
  moon.position.set(-10, 20, 10);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024,1024);
  moon.shadow.camera.near = 0.5;
  moon.shadow.camera.far = 60;
  moon.shadow.camera.left = moon.shadow.camera.bottom = -20;
  moon.shadow.camera.right = moon.shadow.camera.top = 20;
  scene.add(moon);

  // Warm facade uplights
  const uL1 = new THREE.PointLight(0xffb040, 2.5, 18); uL1.position.set(0, 1, 7); scene.add(uL1);
  const uL2 = new THREE.PointLight(0xffa020, 1.8, 14); uL2.position.set(-6, 2, 5); scene.add(uL2);
  const uL3 = new THREE.PointLight(0xffa020, 1.8, 14); uL3.position.set( 6, 2, 5); scene.add(uL3);
  // Dome spotlight
  const domeSpot = new THREE.SpotLight(0xffe0a0, 4, 28, Math.PI/7, 0.4, 1.2);
  domeSpot.position.set(0, 22, 8); domeSpot.target.position.set(0,10,0);
  domeSpot.castShadow = true; scene.add(domeSpot); scene.add(domeSpot.target);
  // Interior warm glow
  const intL = new THREE.PointLight(0xffcc60, 1.2, 10); intL.position.set(0, 5, 1); scene.add(intL);
  // Blue accent
  const blueL = new THREE.PointLight(0x4060a0, 0.5, 20); blueL.position.set(0, 15, -5); scene.add(blueL);

  /* helper */
  const mesh = (geo, mat, x=0,y=0,z=0, rx=0,ry=0,rz=0, cast=true, recv=true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x,y,z); m.rotation.set(rx,ry,rz);
    m.castShadow=cast; m.receiveShadow=recv;
    scene.add(m); return m;
  };

  const building = new THREE.Group();
  scene.add(building);

  /* ── GROUND PLATFORM ── */
  mesh(new THREE.BoxGeometry(32,0.3,20), groundM, 0,-0.15,0, 0,0,0, false,true);
  // Reflective water forecourt
  mesh(new THREE.BoxGeometry(14,0.05,6), waterM, 0,-0.1,8.5, 0,0,0, false,true);
  // Stone border around water
  [-7,7].forEach(x=> mesh(new THREE.BoxGeometry(0.3,0.2,6), sandDark, x,-0.05,8.5));
  mesh(new THREE.BoxGeometry(14,0.2,0.3), sandDark, 0,-0.05,5.7);
  mesh(new THREE.BoxGeometry(14,0.2,0.3), sandDark, 0,-0.05,11.3);
  // Driveway path
  mesh(new THREE.BoxGeometry(5,0.05,7), new THREE.MeshStandardMaterial({color:0x2a2018,roughness:.5,metalness:.3}), 0,-0.1,12);

  /* ── MAIN BODY — central block ── */
  function addBody(x,w,h,d,y){
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d), sandstone);
    b.position.set(x,y,0); b.castShadow=true; b.receiveShadow=true; building.add(b);
    return b;
  }
  // Central main block
  addBody(0, 10, 7, 7, 3.5);
  // Left wing
  addBody(-7.5, 5, 5.5, 6, 2.75);
  // Right wing
  addBody( 7.5, 5, 5.5, 6, 2.75);
  // Far left pavilion
  addBody(-11.5, 3, 5, 5.5, 2.5);
  // Far right pavilion
  addBody( 11.5, 3, 5, 5.5, 2.5);

  /* ── HORIZONTAL CORNICE BANDS ── */
  const bandGeo = new THREE.BoxGeometry(28, 0.25, 7.5);
  [2.0, 4.2, 6.0].forEach(y=>{
    const b=new THREE.Mesh(bandGeo, marble); b.position.y=y; b.castShadow=true; building.add(b);
  });
  // Cornice caps per pavilion
  [0,-7.5,7.5,-11.5,11.5].forEach(x=>{
    const w=[10,5,5,3,3][[0,-7.5,7.5,-11.5,11.5].indexOf(x)];
    const hh=[7,5.5,5.5,5,5][[0,-7.5,7.5,-11.5,11.5].indexOf(x)];
    const cap=new THREE.Mesh(new THREE.BoxGeometry(w+0.6,0.3,7.8),marble);
    cap.position.set(x,hh,0); cap.castShadow=true; building.add(cap);
  });

  /* ── ARCHED WINDOWS ── */
  function addArch(x, y, z, w=0.9, h=1.4, emissive=true){
    const body=new THREE.Mesh(new THREE.BoxGeometry(w, h*0.7, 0.15), emissive?glassM:glassBlue);
    body.position.set(x, y-h*0.15, z); building.add(body);
    // Arch top (half-cylinder)
    const archGeo = new THREE.CylinderGeometry(w/2, w/2, 0.15, 8, 1, false, 0, Math.PI);
    const arch = new THREE.Mesh(archGeo, emissive?glassM:glassBlue);
    arch.rotation.z = Math.PI/2; arch.rotation.y = Math.PI/2;
    arch.position.set(x, y+h*0.18, z); building.add(arch);
    // Stone surround
    const surr=new THREE.Mesh(new THREE.BoxGeometry(w+0.2, h+0.1, 0.1), marble);
    surr.position.set(x, y-h*0.05, z-0.05); building.add(surr);
  }

  // Central facade windows — ground floor
  [-3.5,-1.5,0,1.5,3.5].forEach(x=> addArch(x, 1.5, 3.55, 0.85, 1.6));
  // Central facade — 2nd floor
  [-3.5,-1.5,0,1.5,3.5].forEach(x=> addArch(x, 4.0, 3.55, 0.75, 1.3));
  // Wing windows
  [-8.5,-6.5].forEach(x=>{ addArch(x,1.4,3.05,0.75,1.4); addArch(x,3.6,3.05,0.7,1.2); });
  [6.5,8.5].forEach(x=>{   addArch(x,1.4,3.05,0.75,1.4); addArch(x,3.6,3.05,0.7,1.2); });
  // Pavilion windows
  [-11.5,-12.2,-10.8].forEach(x=>{ addArch(x,1.3,2.8,0.65,1.3,false); addArch(x,3.3,2.8,0.65,1.2,false); });
  [11.5,12.2,10.8].forEach(x=>{ addArch(x,1.3,2.8,0.65,1.3,false); addArch(x,3.3,2.8,0.65,1.2,false); });

  /* ── ARCHED ENTRANCE PORTAL ── */
  // Main arch
  const portalW=2.6, portalH=3.2;
  const portalBack=new THREE.Mesh(new THREE.BoxGeometry(portalW,portalH,0.5),sandDark);
  portalBack.position.set(0,portalH/2,3.5); building.add(portalBack);
  const portalArch=new THREE.Mesh(new THREE.CylinderGeometry(portalW/2,portalW/2,0.5,12,1,false,0,Math.PI),sandDark);
  portalArch.rotation.z=Math.PI/2; portalArch.rotation.y=Math.PI/2;
  portalArch.position.set(0,portalH,3.5); building.add(portalArch);
  // Door
  const door=new THREE.Mesh(new THREE.BoxGeometry(2,2.6,0.1),new THREE.MeshStandardMaterial({color:0x8b6020,roughness:.5,metalness:.3,emissive:0xffa000,emissiveIntensity:.12}));
  door.position.set(0,1.3,3.76); building.add(door);
  // Portal frame gold strip
  const pfGeo=new THREE.TorusGeometry(1.3,0.08,6,18,Math.PI);
  const pf=new THREE.Mesh(pfGeo,goldM); pf.rotation.z=Math.PI; pf.position.set(0,portalH,3.76); building.add(pf);

  /* ── SMALL CORNER DOMES (chhatris) ── */
  function addChhatri(x,z,y,r=0.5){
    const base=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.15,10),marble);
    base.position.set(x,y,z); building.add(base);
    const dome=new THREE.Mesh(new THREE.SphereGeometry(r,16,10,0,Math.PI*2,0,Math.PI*0.55),redDome);
    dome.position.set(x,y+0.2,z); building.add(dome);
    const fin=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.35,6),goldM);
    fin.position.set(x,y+r*0.85+0.12,z); building.add(fin);
    const finBall=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,8),goldM);
    finBall.position.set(x,y+r*0.85+0.38,z); building.add(finBall);
  }
  // Central block corners
  [[-5,3.5],[5,3.5],[-5,-3.5],[5,-3.5]].forEach(([x,z])=>addChhatri(x,z,7.1,0.7));
  // Wing corners
  [[-10,3],[10,3],[-10,-3],[10,-3]].forEach(([x,z])=>addChhatri(x,z,5.65,0.55));
  // Pavilion corners
  [[-13,2.8],[13,2.8],[-13,-2.8],[13,-2.8]].forEach(([x,z])=>addChhatri(x,z,5.1,0.45));

  /* ── MAIN CENTRAL DOME ── */
  // Drum (cylindrical base)
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(2,2.2,1.8,24),marble);
  drum.position.set(0,7.9,0); drum.castShadow=true; building.add(drum);
  // Drum windows
  for(let i=0;i<8;i++){
    const a=i/8*Math.PI*2;
    const dw=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.6,0.1),glassM);
    dw.position.set(Math.sin(a)*2.05, 8.3, Math.cos(a)*2.05);
    dw.rotation.y=a; building.add(dw);
  }
  // Main dome
  const domeGeo=new THREE.SphereGeometry(2.1,32,16,0,Math.PI*2,0,Math.PI*0.6);
  const domeMesh=new THREE.Mesh(domeGeo,redDome);
  domeMesh.position.set(0,8.8,0); domeMesh.castShadow=true; building.add(domeMesh);
  // Dome ribs (gold)
  for(let i=0;i<8;i++){
    const a=i/8*Math.PI*2;
    const rib=new THREE.Mesh(new THREE.BoxGeometry(0.08,2.2,0.06),goldM);
    rib.position.set(Math.sin(a)*1.9,9.1,Math.cos(a)*1.9);
    rib.rotation.y=a; rib.rotation.z=Math.PI/2; building.add(rib);
  }
  // Finial
  const finBase=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.25,0.4,12),goldM);
  finBase.position.set(0,11.05,0); building.add(finBase);
  const finSpire=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.9,10),goldM);
  finSpire.position.set(0,11.75,0); building.add(finSpire);
  const finTop=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,10),goldM);
  finTop.position.set(0,12.2,0); building.add(finTop);

  /* ── SECONDARY DOMES (4 mid towers) ── */
  function addTower(x,z,h,dr,dh){
    const col=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.4,h,10),sandstone);
    col.position.set(x,h/2,z); col.castShadow=true; building.add(col);
    const tdrum=new THREE.Mesh(new THREE.CylinderGeometry(dr,dr*1.1,0.6,12),marble);
    tdrum.position.set(x,h+0.3,z); building.add(tdrum);
    const tdome=new THREE.Mesh(new THREE.SphereGeometry(dr,16,10,0,Math.PI*2,0,Math.PI*0.58),redDome);
    tdome.position.set(x,h+0.7,z); tdome.castShadow=true; building.add(tdome);
    const tfin=new THREE.Mesh(new THREE.ConeGeometry(0.055,0.45,8),goldM);
    tfin.position.set(x,h+0.7+dr*0.8,z); building.add(tfin);
    const tfb=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,8),goldM);
    tfb.position.set(x,h+0.7+dr*0.8+0.48,z); building.add(tfb);
  }
  addTower(-5, 0, 7.2, 0.55, 0.5);
  addTower( 5, 0, 7.2, 0.55, 0.5);
  addTower( 0, 3, 7.0, 0.5, 0.45);
  addTower( 0,-3, 7.0, 0.5, 0.45);

  /* ── TURRETS on wing tips ── */
  function addTurret(x,z,h){
    const t=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.6,h,12),sandstone);
    t.position.set(x,h/2,z); t.castShadow=true; building.add(t);
    const td=new THREE.Mesh(new THREE.SphereGeometry(0.56,14,10,0,Math.PI*2,0,Math.PI*0.55),redDome);
    td.position.set(x,h+0.05,z); td.castShadow=true; building.add(td);
    const tf=new THREE.Mesh(new THREE.ConeGeometry(0.055,0.55,8),goldM);
    tf.position.set(x,h+0.6,z); building.add(tf);
  }
  addTurret(-13, 0, 5.6);
  addTurret( 13, 0, 5.6);

  /* ── DECORATIVE COLUMNS (arcade) ── */
  for(let i=-3;i<=3;i++){
    const col=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.14,6.8,8),marble);
    col.position.set(i*1.55,3.4,3.3); col.castShadow=true; building.add(col);
    // Capital
    const cap=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.18,0.38),marble);
    cap.position.set(i*1.55,6.85,3.3); building.add(cap);
    const base2=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.15,0.38),marble);
    base2.position.set(i*1.55,0.07,3.3); building.add(base2);
  }

  /* ── BALCONIES ── */
  for(let x=-4;x<=4;x+=2){
    const bal=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.1,0.7),marble);
    bal.position.set(x,4.05,3.8); building.add(bal);
    const rail=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.4,0.05),sandDark);
    rail.position.set(x,4.3,4.15); building.add(rail);
  }

  /* ── STEPS & PLINTH ── */
  [0,1,2].forEach(i=>{
    const s=new THREE.Mesh(new THREE.BoxGeometry(26-i*1.5, 0.22, 8+i*0.5),sandDark);
    s.position.set(0,-0.05+i*(-0.22),0.5+i*0.4); s.receiveShadow=true; building.add(s);
  });

  /* ── PALM TREES ── */
  function addPalm(x,z){
    const h=5+Math.random()*2;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.18,h,7),palmBark);
    trunk.position.set(x,h/2,z); trunk.rotation.z=(Math.random()-.5)*.15; trunk.castShadow=true; scene.add(trunk);
    for(let i=0;i<6;i++){
      const a=i/6*Math.PI*2;
      const leafGeo=new THREE.BoxGeometry(0.12,0.05,1.8);
      const leaf=new THREE.Mesh(leafGeo,palmLeaf);
      leaf.position.set(x+Math.sin(a)*.4,h+0.2,z+Math.cos(a)*.4);
      leaf.rotation.y=a; leaf.rotation.z=-0.5; scene.add(leaf);
    }
  }
  [[-15,5],[-15,9],[15,5],[15,9],[-11,11],[11,11],[-6,12],[6,12]].forEach(([x,z])=>addPalm(x,z));

  /* ── LAMP POSTS ── */
  function addLamp(x,z){
    const post=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.09,4,6),darkStone);
    post.position.set(x,2,z); scene.add(post);
    const globe=new THREE.Mesh(new THREE.SphereGeometry(0.18,10,10),new THREE.MeshStandardMaterial({color:0xffee88,emissive:0xffcc00,emissiveIntensity:2,roughness:0}));
    globe.position.set(x,4.2,z); scene.add(globe);
    const l=new THREE.PointLight(0xffcc44,1.2,6); l.position.set(x,4.3,z); scene.add(l);
  }
  [[-8,10],[8,10],[-4,13],[4,13],[-12,8],[12,8]].forEach(([x,z])=>addLamp(x,z));

  /* ── PARTICLES ── */
  const pGeo=new THREE.BufferGeometry();
  const pN=300, pPos=new Float32Array(pN*3);
  for(let i=0;i<pN;i++){
    pPos[i*3]=(Math.random()-.5)*40;
    pPos[i*3+1]=Math.random()*18;
    pPos[i*3+2]=(Math.random()-.5)*30;
  }
  pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  const pMat=new THREE.PointsMaterial({color:0xc9a84c,size:0.05,transparent:true,opacity:0.55,sizeAttenuation:true});
  scene.add(new THREE.Points(pGeo,pMat));

  /* ── RESIZE ── */
  function resize(){
    const w=canvas.clientWidth, h=canvas.clientHeight;
    renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  resize(); new ResizeObserver(resize).observe(canvas);

  /* ── INTERACTION ── */
  let isDragging=false,lastX=0,targetRotY=0,rotY=0,velX=0;
  canvas.addEventListener('mousedown',e=>{isDragging=true;lastX=e.clientX;velX=0;});
  canvas.addEventListener('touchstart',e=>{isDragging=true;lastX=e.touches[0].clientX;velX=0;});
  window.addEventListener('mouseup',()=>isDragging=false);
  window.addEventListener('touchend',()=>isDragging=false);
  window.addEventListener('mousemove',e=>{
    if(isDragging){velX=(e.clientX-lastX)*.009;targetRotY+=velX;lastX=e.clientX;}
  });
  window.addEventListener('touchmove',e=>{
    if(isDragging){velX=(e.touches[0].clientX-lastX)*.009;targetRotY+=velX;lastX=e.touches[0].clientX;}
  });

  /* ── ANIMATE ── */
  let t=0;
  function animate(){
    requestAnimationFrame(animate); t+=0.007;
    if(!isDragging) velX*=0.92;
    targetRotY+=velX;
    rotY+=(targetRotY-rotY)*0.04;
    building.rotation.y=rotY;

    // Floating
    building.position.y=Math.sin(t*0.4)*0.08;

    // Camera cinematic drift
    const camR=22;
    camera.position.x=Math.sin(rotY*0.3)*1.5;
    camera.position.y=6+Math.sin(t*0.25)*0.4;
    camera.lookAt(0,5,0);

    // Light animation
    uL1.intensity=2.3+Math.sin(t*1.1)*0.3;
    uL2.intensity=1.6+Math.sin(t*0.7+1)*0.3;
    uL3.intensity=1.6+Math.sin(t*0.9+2)*0.3;
    domeSpot.intensity=3.5+Math.sin(t*0.5)*0.8;
    intL.intensity=1+Math.sin(t*2.3)*0.25;

    // Window flicker
    glassM.emissiveIntensity=0.5+Math.sin(t*3.1)*0.08;

    renderer.render(scene,camera);
  }
  animate();
})();

/* ── SCROLL REVEAL ── */
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  });
},{threshold:.1,rootMargin:'0px 0px -60px 0px'});
revealEls.forEach(el=>revealObs.observe(el));

/* ── COUNT-UP ANIMATION ── */
function animateCount(el){
  const target=parseInt(el.dataset.count);
  let current=0;
  const step=target/60;
  const interval=setInterval(()=>{
    current=Math.min(current+step,target);
    el.textContent=Math.floor(current);
    if(current>=target)clearInterval(interval);
  },20);
}
const countObs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      animateCount(e.target);
      countObs.unobserve(e.target);
    }
  });
},{threshold:.5});
document.querySelectorAll('[data-count]').forEach(el=>countObs.observe(el));

/* ── TESTIMONIALS ── */
let tIdx=0;
const testimonials=document.querySelectorAll('.testimonial');
const tdots=document.querySelectorAll('.tdot');
function goTestimonial(i){
  testimonials[tIdx].classList.remove('active');
  tdots[tIdx].classList.remove('active');
  tIdx=i;
  testimonials[tIdx].classList.add('active');
  tdots[tIdx].classList.add('active');
}
setInterval(()=>goTestimonial((tIdx+1)%testimonials.length),6000);

/* ── TOUR TABS ── */
function setTourTab(el,view){
  document.querySelectorAll('.tour-tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
}

/* ── PARALLAX ── */
window.addEventListener('scroll',()=>{
  const sy=window.scrollY;
  const hc=document.querySelector('.hero-content');
  if(hc)hc.style.transform=`translateY(${sy*.25}px)`;
  const hg=document.querySelector('.hero-grid');
  if(hg)hg.style.transform=`translateY(${sy*.1}px)`;
});

/* ── BOOKING ── */
function handleBooking(){
  const btn=document.querySelector('.booking-submit');
  const orig=btn.textContent;
  btn.textContent='Checking...';
  setTimeout(()=>{
    btn.textContent='✓ Available — Confirm →';
    setTimeout(()=>{btn.textContent=orig;},3000);
  },1200);
}

/* ── HERO PARTICLES (CSS) ── */
for(let i=0;i<12;i++){
  const p=document.createElement('div');
  p.className='hero-particle';
  const size=20+Math.random()*80;
  p.style.cssText=`
    width:${size}px;height:${size}px;
    left:${Math.random()*100}%;
    top:${Math.random()*100}%;
    animation-duration:${6+Math.random()*10}s;
    animation-delay:${-Math.random()*10}s;
    opacity:${.05+Math.random()*.1};
  `;
  p.style.animationName='particleDrift';
  document.getElementById('hero').appendChild(p);
}
const style=document.createElement('style');
style.textContent=`
@keyframes particleDrift{
  0%{transform:translate(0,0) scale(1);}
  33%{transform:translate(${(Math.random()-.5)*30}px,${(Math.random()-.5)*30}px) scale(1.1);}
  66%{transform:translate(${(Math.random()-.5)*30}px,${(Math.random()-.5)*30}px) scale(.9);}
  100%{transform:translate(0,0) scale(1);}
}`;
document.head.appendChild(style);
