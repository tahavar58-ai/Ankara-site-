import * as THREE from './three.module.min.js';

let renderer, scene, camera, stageW = 1, stageH = 1, dpr = 1, small = false, reduced = false;
let active = true, running = false, timer = 0, fps = 24;
let rotator, meatGroup, body, smokeGeo, smokePos, smokeData, emberGeo, emberPos, emberData, falling = [];
let smokeCount, emberCount, randomAtmos;
let pointer = new THREE.Vector2(), raycaster, knife, knifePlane, lamelleMaterial;
let lastTime = 0;

self.onmessage = event => {
  const m = event.data;
  if (!m || !m.type) return;
  if (m.type === 'init') init(m);
  else if (m.type === 'pointer') updatePointer(m);
  else if (m.type === 'pointerdown') { updatePointer(m); cutAt(hitMeat()); }
  else if (m.type === 'pointerleave') { if (!knife) return; knife.visible = false; self.postMessage({ type: 'cursor', value: 'default' }); renderOnce(); }
  else if (m.type === 'drag') { if (rotator) { rotator.rotation.y += m.dx * .006; renderOnce(); } }
  else if (m.type === 'active') setActive(!!m.value);
  else if (m.type === 'resize') resize(m.w, m.h, m.dpr);
  else if (m.type === 'poster') makePoster();
};

function post(type, value) { self.postMessage({ type, value }); }

async function makePoster() {
  if (!renderer) return;
  renderer.render(scene, camera);
  const blob = await renderer.domElement.convertToBlob({ type: 'image/png' });
  const buffer = await blob.arrayBuffer();
  self.postMessage({ type: 'poster', buffer }, [buffer]);
}

async function loadBitmap(url) {
  const response = await fetch(url, { cache: 'force-cache' });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' ' + url);
  return createImageBitmap(await response.blob());
}

function makeSmokeTexture() {
  const size = 64, data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (x - 31.5) / 32, dy = (y - 31.5) / 32;
    const d = Math.min(1, Math.sqrt(dx * dx + dy * dy));
    const alpha = Math.pow(1 - d, 2) * .5;
    const i = (y * size + x) * 4;
    data[i] = 255; data[i + 1] = 224; data[i + 2] = 190; data[i + 3] = Math.round(alpha * 255);
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

async function init(m) {
  try {
    small = !!m.small;
    reduced = !!m.reduced;
    active = m.active !== false;
    fps = small ? 15 : 24;
    stageW = Math.max(1, m.w); stageH = Math.max(1, m.h); dpr = m.dpr || 1;

    renderer = new THREE.WebGLRenderer({ canvas: m.canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
    renderer.setClearColor(0x2a1712, 0);
    renderer.setPixelRatio(dpr);
    renderer.setSize(stageW, stageH, false);
    if (m.canvas && m.canvas.addEventListener) m.canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); post('error', 'Contexte WebGL perdu'); });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(33, stageW / stageH, .1, 100);
    camera.position.set(0, .05, 8.4);
    scene.add(new THREE.HemisphereLight(0xffe6c8, 0x291006, 2.1));
    const key = new THREE.DirectionalLight(0xffd5a5, 3.2); key.position.set(-3, 4, 5); scene.add(key);
    const fill = new THREE.DirectionalLight(0xff9a45, 1.65); fill.position.set(4, 1, 3); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xff5d1e, 2.2); rim.position.set(1, 2, -4); scene.add(rim);

    const atmosphere = new THREE.Group(); scene.add(atmosphere);
    smokeCount = small ? 12 : 18; emberCount = small ? 20 : 34;
    smokePos = new Float32Array(smokeCount * 3); emberPos = new Float32Array(emberCount * 3);
    smokeData = []; emberData = [];
    randomAtmos = n => { const x = Math.sin(n * 91.731) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < smokeCount; i++) { smokeData.push({ x: (randomAtmos(i + 1) - .5) * 1.8, y: -1.3 + randomAtmos(i + 2) * 3.1, z: (randomAtmos(i + 3) - .5) * .8, s: .06 + randomAtmos(i + 4) * .11 }); smokePos[i * 3] = smokeData[i].x; smokePos[i * 3 + 1] = smokeData[i].y; smokePos[i * 3 + 2] = smokeData[i].z; }
    for (let i = 0; i < emberCount; i++) { emberData.push({ x: (randomAtmos(i + 31) - .5) * 2.2, y: -1.75 + randomAtmos(i + 32) * 3.1, z: (randomAtmos(i + 33) - .5) * 1.15, s: .35 + randomAtmos(i + 34) * .55, phase: randomAtmos(i + 35) * 6.28 }); emberPos[i * 3] = emberData[i].x; emberPos[i * 3 + 1] = emberData[i].y; emberPos[i * 3 + 2] = emberData[i].z; }
    smokeGeo = new THREE.BufferGeometry(); smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
    const smokeMat = new THREE.PointsMaterial({ map: makeSmokeTexture(), color: 0xd7ad91, size: .42, transparent: true, opacity: .18, depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending });
    atmosphere.add(new THREE.Points(smokeGeo, smokeMat));
    emberGeo = new THREE.BufferGeometry(); emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = new THREE.PointsMaterial({ color: 0xf0ad38, size: .055, transparent: true, opacity: .9, depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending });
    atmosphere.add(new THREE.Points(emberGeo, emberMat));

    rotator = new THREE.Group(); scene.add(rotator);
    rotator.rotation.y = .74; // aligné sur l'image poster
    meatGroup = new THREE.Group(); rotator.add(meatGroup);

    const [meatBitmap, knifeBitmap] = await Promise.all([loadBitmap('./meat-texture-512.webp'), loadBitmap('./mobile-card-6.webp')]);
    const meatTexture = new THREE.Texture(meatBitmap);
    meatTexture.needsUpdate = true;
    meatTexture.colorSpace = THREE.SRGBColorSpace;
    meatTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), small ? 2 : 4);

    const RINGS = small ? 70 : 90, SEG = small ? 90 : 110;
    const LAYERS = small ? 8 : 12, LAYER_SEG = small ? 55 : 70;
    const H = 4.25;
    const profile = [[0, .55], [.035, .61], [.09, .69], [.18, .77], [.31, .84], [.46, .90], [.60, .93], [.73, .90], [.84, .84], [.93, .74], [.975, .64], [1, .57]];
    function radiusAt(t) {
      for (let i = 0; i < profile.length - 1; i++) { const a = profile[i], b = profile[i + 1]; if (t >= a[0] && t <= b[0]) { const f = (t - a[0]) / (b[0] - a[0]), s = f * f * (3 - 2 * f); return a[1] * (1 - s) + b[1] * s; } }
      return .57;
    }
    function surf(t, a) {
      const base = radiusAt(t);
      return base * (1 + .026 * Math.sin(a * 5 + t * 18) + .017 * Math.sin(a * 9 - t * 27) + .009 * Math.sin(a * 17 + t * 43) + .006 * Math.cos(a * 23 - t * 31))
        + .012 * Math.sin(t * 82 + Math.sin(a * 4) * 1.8);
    }
    const positions = [], uvs = [], indices = [];
    for (let j = 0; j <= RINGS; j++) {
      const t = j / RINGS, y = (t - .5) * H;
      for (let i = 0; i <= SEG; i++) { const a = i / SEG * Math.PI * 2, r = surf(t, a); positions.push(Math.sin(a) * r, y, Math.cos(a) * r * .82); uvs.push(i / SEG, t); }
    }
    for (let j = 0; j < RINGS; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i, b = a + SEG + 1; indices.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices); geo.computeVertexNormals();
    body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: meatTexture, roughness: .78, side: THREE.DoubleSide }));
    meatGroup.add(body);

    const layerMats = [0x59200d, 0x914019, 0x6d2a10].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .88, transparent: true, opacity: .22, side: THREE.DoubleSide }));
    for (let k = 0; k < LAYERS; k++) {
      const t = .05 + k * (.88 / (LAYERS - 1)), y = (t - .5) * H, pts = [], ids = [], n = LAYER_SEG;
      for (let q = 0; q <= n; q++) { const a = q / n * Math.PI * 2, r = radiusAt(t) + .018 + .016 * Math.sin(a * 5 + k * .8); const yy = y + .015 * Math.sin(a * 4 + k * .9); pts.push(Math.sin(a) * r, yy - .018, Math.cos(a) * r * .82, Math.sin(a) * (r + .012), yy + .018, Math.cos(a) * (r + .012) * .82); }
      for (let q = 0; q < n; q++) { const v = q * 2; ids.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(ids); g.computeVertexNormals(); meatGroup.add(new THREE.Mesh(g, layerMats[k % 3]));
    }
    const capMat = new THREE.MeshStandardMaterial({ color: 0x783416, roughness: .9 });
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(.57, 40, 16, 0, Math.PI * 2, 0, Math.PI * .5), capMat); topCap.scale.set(1, .34, .82); topCap.position.y = H / 2 - .035; meatGroup.add(topCap);
    const bottomCap = new THREE.Mesh(new THREE.SphereGeometry(.55, 40, 16, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), capMat); bottomCap.scale.set(1, .32, .82); bottomCap.position.y = -H / 2 + .035; meatGroup.add(bottomCap);

    const steel = new THREE.MeshStandardMaterial({ color: 0x98704c, metalness: .88, roughness: .25 });
    const brightSteel = new THREE.MeshStandardMaterial({ color: 0xc2a17b, metalness: .94, roughness: .2 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 5.25, 24), steel); rod.position.y = .08; rotator.add(rod);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .10, 32), brightSteel); collar.position.y = 2.18; rotator.add(collar);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.83, .86, .13, 48), steel); plate.position.y = -2.20; rotator.add(plate);
    const plateTop = new THREE.Mesh(new THREE.CylinderGeometry(.77, .77, .025, 48), brightSteel); plateTop.position.y = -2.125; rotator.add(plateTop);

    const knifeTexture = new THREE.Texture(knifeBitmap);
    knifeTexture.needsUpdate = true;
    knifeTexture.colorSpace = THREE.SRGBColorSpace;
    const knifeMaterial = new THREE.MeshBasicMaterial({ map: knifeTexture, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    knife = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.12), knifeMaterial);
    knife.visible = false; knife.renderOrder = 10; scene.add(knife);

    raycaster = new THREE.Raycaster();
    knifePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.55);

    lamelleMaterial = new THREE.MeshStandardMaterial({ map: meatTexture, roughness: .84, metalness: 0, side: THREE.DoubleSide });

    renderer.render(scene, camera);
    post('ready');
    if (active && !reduced) { running = true; lastTime = performance.now(); timer = setTimeout(loop, 1000 / fps); }
  } catch (error) {
    post('error', String(error && error.message || error));
  }
}

function updatePointer(m) {
  if (!camera || !knife) return;
  pointer.x = m.nx; pointer.y = m.ny;
  const hit = hitMeat();
  knife.visible = !!hit;
  if (hit) moveKnifeToPointer();
  post('cursor', hit ? 'crosshair' : 'default');
  renderOnce();
}

function hitMeat() {
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObject(body, false)[0] || null;
}

function moveKnifeToPointer() {
  const p = new THREE.Vector3();
  raycaster.setFromCamera(pointer, camera);
  raycaster.ray.intersectPlane(knifePlane, p);
  knife.position.copy(p);
  knife.position.x += .38;
  knife.position.y -= .16;
  knife.rotation.z = -.22;
}

function makeCurvedLamelle(length, width, curve, twist) {
  const along = 40, across = 6, thick = .018;
  const verts = [], uv = [], faces = [];
  for (let side = 0; side < 2; side++) {
    const zSide = side === 0 ? thick / 2 : -thick / 2;
    for (let i = 0; i <= along; i++) {
      const s = i / along - .5;
      const theta = s * curve;
      const centerX = Math.sin(theta) * length / curve;
      const centerZ = (1 - Math.cos(theta)) * length / curve;
      for (let j = 0; j <= across; j++) {
        const v = j / across - .5;
        const edgeWave = .012 * Math.sin(i * .72) + .006 * Math.sin(i * 1.83 + j);
        const w = (v * width) + edgeWave;
        const x = centerX - Math.sin(theta) * w * .22;
        const y = w * Math.cos(twist * s * 2.2) + .025 * Math.sin(s * Math.PI * 2) + .018 * Math.sin(theta);
        const z = centerZ + Math.cos(theta) * w * .22 + zSide + .025 * Math.sin(twist * s * 2.2);
        verts.push(x, y, z); uv.push(i / along, j / across);
      }
    }
  }
  const row = across + 1, layer = (along + 1) * row;
  for (let side = 0; side < 2; side++) {
    const off = side * layer;
    for (let i = 0; i < along; i++) for (let j = 0; j < across; j++) {
      const a = off + i * row + j, b = a + row;
      if (side === 0) faces.push(a, b, a + 1, b, b + 1, a + 1);
      else faces.push(a, a + 1, b, b, b + 1, a + 1);
    }
  }
  for (let i = 0; i < along; i++) {
    for (const j of [0, across]) {
      const a = i * row + j, b = (i + 1) * row + j, c = layer + b, d = layer + a;
      faces.push(a, d, b, b, d, c);
    }
  }
  for (const j of [0, across]) {
    const a = along * row + j, b = j, c = layer + j, d = layer + along * row + j;
    faces.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(faces); g.computeVertexNormals();
  return new THREE.Mesh(g, lamelleMaterial);
}

function cutAt(hit) {
  if (!hit) return;
  const point = hit.point.clone();
  const count = 1 + (Math.random() > .62 ? 1 : 0);
  for (let i = 0; i < count; i++) {
    const length = .62 + Math.random() * .32;
    const width = .105 + Math.random() * .055;
    const lamelle = makeCurvedLamelle(length, width, 1.35 + Math.random() * .75, (Math.random() - .5) * .8);
    lamelle.position.copy(point);
    lamelle.position.x += (i - .5) * .10;
    lamelle.position.y -= .03 + i * .055;
    lamelle.position.z += .12 + i * .035;
    lamelle.rotation.set((Math.random() - .5) * .45, (Math.random() - .5) * .7, (Math.random() - .5) * .8);
    scene.add(lamelle);
    falling.push({ mesh: lamelle, vx: (Math.random() - .5) * .07, vy: -.05 - Math.random() * .08, vz: 0, spin: (Math.random() - .5) * 1.1, age: 0 });
  }
  renderOnce();
}

function renderOnce() {
  if (renderer && !running) renderer.render(scene, camera);
}

function loop() {
  if (!running) return;
  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, .05); lastTime = now;
  const t = now / 1000;
  if (!reduced) { rotator.rotation.y += dt * .32; rotator.position.y = .05 + Math.sin(t * .9) * .045; }
  for (let i = 0; i < smokeCount; i++) { const d = smokeData[i]; d.y += dt * d.s; d.x += Math.sin(t * .55 + i) * dt * .025; if (d.y > 2.15) { d.y = -1.65; d.x = (randomAtmos(i + Math.floor(t)) * 2 - 1) * .9; } smokePos[i * 3] = d.x; smokePos[i * 3 + 1] = d.y; smokePos[i * 3 + 2] = d.z; }
  smokeGeo.attributes.position.needsUpdate = true;
  for (let i = 0; i < emberCount; i++) { const d = emberData[i]; d.y += dt * d.s * .28; d.x += Math.sin(t * 1.4 + d.phase) * dt * .035; if (d.y > 1.5) { d.y = -1.85; d.x = (randomAtmos(i + 90 + Math.floor(t)) * 2 - 1) * 1.1; } emberPos[i * 3] = d.x; emberPos[i * 3 + 1] = d.y; emberPos[i * 3 + 2] = d.z; }
  emberGeo.attributes.position.needsUpdate = true;
  for (let i = falling.length - 1; i >= 0; i--) {
    const s = falling[i]; s.age += dt;
    s.mesh.position.x += s.vx * dt; s.mesh.position.y += s.vy * dt; s.mesh.position.z += s.vz * dt;
    s.vy -= 4.8 * dt;
    s.mesh.rotation.x += dt * s.spin; s.mesh.rotation.z += dt * s.spin * .7;
    if (s.age > 2.2 || s.mesh.position.y < -3.4) { scene.remove(s.mesh); falling.splice(i, 1); }
  }
  renderer.render(scene, camera);
  timer = setTimeout(loop, 1000 / fps);
}

function setActive(value) {
  active = value;
  if (active && !running && !reduced) { running = true; lastTime = performance.now(); loop(); }
  else if (!active && running) { running = false; clearTimeout(timer); }
}

function resize(w, h, nextDpr) {
  if (!renderer) return;
  stageW = Math.max(1, w); stageH = Math.max(1, h); dpr = nextDpr || 1;
  renderer.setPixelRatio(dpr);
  renderer.setSize(stageW, stageH, false);
  camera.aspect = stageW / stageH;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}
