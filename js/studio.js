// =========================================================================
    // 1. SKILL.MD, SNIPPETS & TEMPLATES
    // =========================================================================
    const SKILL_MD_CONTENT = `---
name: code3d-video-composition
description: Write deterministic Three.js 3D compositions (with optional 2D Canvas overlay and GLB assets) for Code → Video 3D Studio.
---
# Code → Video 3D: Dokumentasi Composition
- Setup dijalankan sekali, lalu return \`function render(t, D, P, overlayCtx) { ... }\`.
- **Ricks 2D-in-3D WebGL Pipeline**: aktifkan via \`/* look {"env":"off","ink":92,"inkWidth":1.35,"dofBlur":48,"dofFocus":5.5} */\`.
- Helpers 2D-in-3D: \`helpers.toonMat({ texType:'tile'|'subway_tile'|'wood'|'concrete'|'asphalt'|'brick'|'checkered', texOpts:{...} })\`, \`helpers.createStickCapsule({ outfit, accent, style:'hoodie'|'jacket'|'sweater', prop:'sling'|'glasses'|'headphones'|'beanie', tint })\`, \`helpers.spawnGLB(name, { scale:2, autoToon:true })\`, \`helpers.setNoInk(obj)\`, dan \`helpers.post.dofFocus\` / \`helpers.post.dofBlur\` per frame.
- Variabel tersedia: \`THREE, scene, camera, renderer, W, H, D, P, helpers, overlayCtx, assets\`.
- Animasi wajib deterministik murni dari \`t\` (gunakan \`helpers.rnd(i, k)\`, bukan \`Math.random()\`).
- Efek suara otomatis (tanpa file MP3): tambahkan blok \`/* sfx [{"t": 1.5, "type": "boom", "vol": 0.9}] */\`. Jenis tersedia: \`boom, rocket, whoosh, beep, thud, knock, pop, sparkle, splash, bubbles, underwater, sonar, clang, creak, alarm, waves\`.
`;

    const SNIPPETS = {
      rbox: `// Kotak membulat khas Roblox
function rbox(w, h, d, r, m) {
  const g = new THREE.BoxGeometry(w, h, d, 10, 10, 10);
  const pos = g.attributes.position, nor = g.attributes.normal;
  const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
  const v = new THREE.Vector3(), c = new THREE.Vector3(), dir = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    c.set(Math.max(-ix, Math.min(ix, v.x)), Math.max(-iy, Math.min(iy, v.y)), Math.max(-iz, Math.min(iz, v.z)));
    dir.copy(v).sub(c);
    if (dir.lengthSq() > 1e-8) { dir.normalize(); v.copy(c).addScaledVector(dir, r); nor.setXYZ(i, dir.x, dir.y, dir.z); }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeBoundingSphere();
  return new THREE.Mesh(g, m);
}\n`,
      sky: `// Sky Dome Gradien
function makeSky(topHex, midHex, botHex) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, topHex); gr.addColorStop(0.5, midHex); gr.addColorStop(1, botHex);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  return new THREE.Mesh(new THREE.SphereGeometry(120, 24, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false }));
}
scene.add(makeSky('#1e1b4b', '#7c3aed', '#fde68a'));\n`,
      char: `// Karakter Rbox Sederhana
const heroGroup = new THREE.Group(); scene.add(heroGroup);
const bodyM = new THREE.MeshStandardMaterial({ color: '#c084fc', roughness: 0.65 });
const skinM = new THREE.MeshStandardMaterial({ color: '#fbe3c4', roughness: 0.6 });
const torso = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.0, 0.9), bodyM); torso.position.y = 2.8;
const head = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), skinM); head.position.y = 4.5;
heroGroup.add(torso, head);\n`
    };

    const TEMPLATES = {
      blenderEevee: `/* meta {"dur": 6, "ratio": "16:9"} */
/* look {"env": "studio", "exposure": 1.12, "bloom": 22, "vignette": 10, "contrast": 106, "sat": 110} */
/* sfx [{"t": 0.95, "type": "pop", "vol": 0.35}, {"t": 3.0, "type": "sparkle", "vol": 0.32}] */

// DEMO BLENDER EEVEE (100% DARI KODE — TANPA SETTING MANUAL!)
// Otomatis: ACES Tone Mapping + Studio HDRI Reflection + Soft Shadow + Keyframes + Spline Camera + Squash & Stretch
scene.background = new THREE.Color(0xf4effd);
scene.fog = new THREE.Fog(0xf4effd, 16, 42);

// 1 baris pencahayaan 3-titik ala Blender Studio
helpers.eeveeLight(scene, 'studio');

// Lantai studio lembut (clay matte) penerima bayangan halus
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(22, 48),
  new THREE.MeshStandardMaterial({ color: 0xfaf7ff, roughness: 0.85, metalness: 0.02 })
);
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

// Karakter Stylised Clay-Bot (glossy ceramic + soft pastel)
const bot = new THREE.Group(); scene.add(bot);
const clayBody = new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.28, metalness: 0.08 });
const clayHead = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.12 });
const visorMat = new THREE.MeshStandardMaterial({ color: 0x2e1f4d, roughness: 0.08, metalness: 0.75 });
const glowEye  = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
const peachMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.25, metalness: 0.1 });

const torso = new THREE.Mesh(new THREE.SphereGeometry(0.92, 32, 24), clayBody);
torso.scale.set(1, 1.12, 0.95); torso.position.y = 1.05; torso.castShadow = true; bot.add(torso);

const head = new THREE.Group(); head.position.y = 2.25; bot.add(head);
const skull = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 24), clayHead);
skull.scale.set(1.12, 0.96, 1.0); skull.castShadow = true; head.add(skull);
const visor = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18, -0.8, 1.6, 1.15, 0.7), visorMat);
visor.position.z = 0.14; head.add(visor);
const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), glowEye); eyeL.position.set(-0.22, 0.05, 0.74); head.add(eyeL);
const eyeR = eyeL.clone(); eyeR.position.x = 0.22; head.add(eyeR);
const ant = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), peachMat); ant.position.set(0, 0.88, 0); ant.castShadow = true; head.add(ant);

// Bola-bola kaca & krom mengambang (menunjukkan pantulan HDRI ala Blender!)
const orbs = [];
const orbColors = [0xf9a8d4, 0x93c5fd, 0xfde68a, 0x86efac, 0xc4b5fd];
for (let i = 0; i < 5; i++) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.32 + (i % 2) * 0.14, 28, 22),
    new THREE.MeshStandardMaterial({ color: orbColors[i], roughness: i % 2 === 0 ? 0.06 : 0.22, metalness: i % 2 === 0 ? 0.88 : 0.15 })
  );
  m.castShadow = true; scene.add(m); orbs.push(m);
}

// Lintasan Kamera Spline (seperti Camera Rig Blender)
const camPts = [[-5.2, 2.8, 6.2], [0.0, 3.2, 6.8], [5.4, 2.5, 5.4], [2.4, 3.8, 6.5]];
const camLook = [[0, 1.4, 0], [0, 1.8, 0], [0, 1.5, 0]];

return function render(t, D, P, overlayCtx) {
  if (overlayCtx) overlayCtx.clearRect(0, 0, W, H);

  // Keyframe lompat halus ala Graph Editor Blender + Squash & Stretch!
  const jumpY = helpers.keyframes(t, [
    [0.0, 0.0, 'smooth'],
    [0.9, 0.0, 'easeIn'],
    [1.45, 1.55, 'easeOut'],
    [2.05, 0.0, 'easeIn'],
    [3.0, 0.0, 'smooth'],
    [3.55, 1.25, 'easeOut'],
    [4.1, 0.0, 'easeIn'],
    [6.0, 0.0, 'smooth']
  ]);
  const sq = helpers.keyframes(t, [
    [0.0, 1.0, 'smooth'],
    [0.85, 0.78, 'easeInOut'],
    [1.15, 1.22, 'easeOut'],
    [1.65, 1.0, 'smooth'],
    [2.08, 0.82, 'easeOut'],
    [2.35, 1.05, 'easeOutBack'],
    [2.65, 1.0, 'smooth'],
    [3.4, 1.18, 'easeOut'],
    [4.12, 0.84, 'easeOut'],
    [4.45, 1.0, 'easeOutBack'],
    [6.0, 1.0, 'smooth']
  ]);

  bot.position.y = jumpY;
  bot.rotation.y = helpers.keyframes(t, [[0, -0.35], [2.2, 0.45, 'easeInOut'], [4.5, -0.25, 'easeInOut'], [6, -0.35, 'smooth']]);
  helpers.squash(bot, sq);

  // Kedip mata otomatis & anggukan kepala lembut
  const blink = (t % 2.8) > 2.68 ? 0.12 : 1.0;
  eyeL.scale.y = blink; eyeR.scale.y = blink;
  head.rotation.z = Math.sin(t * 2.1) * 0.08;

  // Orbit bola krom & pastel
  orbs.forEach((o, i) => {
    const a = t * 0.85 + (i / orbs.length) * Math.PI * 2;
    o.position.set(Math.cos(a) * 2.9, 1.3 + Math.sin(t * 2.2 + i * 1.3) * 0.55, Math.sin(a) * 2.9);
  });

  // Kamera meluncur mulus mengikuti Spline Path
  helpers.camPath(t, D, camPts, camLook, { fov: 42, shake: 0.025 });
};`
,
      robloxPorch: `/* props [
  {"key":"sky","label":"Langit Malam","type":"color","value":"#15122b"},
  {"key":"doorColor","label":"Warna Pintu","type":"color","value":"#17452e"},
  {"key":"lampColor","label":"Lampu Teras","type":"color","value":"#fbbf24"},
  {"key":"openMouth","label":"Buka Mulut di Shot 3","type":"checkbox","value":true}
] */
scene.background = new THREE.Color(P.sky);
scene.fog = new THREE.Fog(P.sky, 14, 42);
scene.add(new THREE.AmbientLight('#94a3b8', 0.75));
const porchLight = new THREE.PointLight(P.lampColor, 2.3, 15, 1.3);
porchLight.position.set(-1.35, 3.05, 0.9); scene.add(porchLight);

function makeBrickTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#d6d3d1'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 32;
    for (let col = -1; col <= 4; col++) {
      const sh = Math.floor((helpers.rnd(r * 13 + col, 1) - 0.5) * 28);
      g.fillStyle = \`rgb(\${156 + sh},\${64 + Math.floor(sh * 0.4)},\${44 + Math.floor(sh * 0.3)})\`;
      g.fillRect(col * 64 + off + 3, r * 32 + 3, 58, 26);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 2.6);
  return tex;
}
function makeDoorTexture(hex) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#9a7b4f'; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); g.arc(128, 128, 42, Math.PI * 0.95, Math.PI * 2.22);
  g.quadraticCurveTo(160, 178, 128, 194); g.lineTo(128, 224); g.stroke();
  g.fillStyle = '#9a7b4f'; g.beginPath(); g.arc(128, 252, 9, 0, Math.PI * 2); g.fill();
  return new THREE.CanvasTexture(c);
}

const whiteMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.65 });
const houseWall = new THREE.Mesh(new THREE.BoxGeometry(10, 7.2, 0.5), new THREE.MeshStandardMaterial({ map: makeBrickTexture(), roughness: 0.85 }));
houseWall.position.set(0, 3.6, -0.25); scene.add(houseWall);

const doorMat = new THREE.MeshStandardMaterial({ map: makeDoorTexture(P.doorColor), roughness: 0.6 });
const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.85, 3.25, 0.16), doorMat);
doorMesh.position.set(0.35, 1.78, 0.12); scene.add(doorMesh);

const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.25, 3.8), new THREE.MeshStandardMaterial({ color: '#4a433d', roughness: 0.85 }));
porchFloor.position.set(0, 0.12, 1.85); scene.add(porchFloor);

const lampBulbMat = new THREE.MeshBasicMaterial({ color: P.lampColor });
const lampBulb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.3, 0.26), lampBulbMat);
lampBulb.position.set(-1.15, 2.95, 0.19); scene.add(lampBulb);

const mMat = new THREE.MeshStandardMaterial({ color: '#7a746c', roughness: 0.9 });
const monster = new THREE.Group(); monster.position.set(-0.2, 0.25, 2.5); monster.rotation.y = Math.PI; scene.add(monster);
const mTorso = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.7), mMat); mTorso.position.y = 2.6; monster.add(mTorso);
const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.95), mMat); mHead.position.y = 4.35; monster.add(mHead);

let lastDoor = P.doorColor;
return function render(t) {
  scene.background.set(P.sky); scene.fog.color.set(P.sky);
  porchLight.color.set(P.lampColor); lampBulbMat.color.set(P.lampColor);
  if (P.doorColor !== lastDoor) {
    if (doorMat.map) doorMat.map.dispose();
    doorMat.map = makeDoorTexture(P.doorColor); doorMat.needsUpdate = true; lastDoor = P.doorColor;
  }
  const p = helpers.seg(t, 0, D);
  monster.rotation.y = Math.PI + Math.sin(t * 2.4) * 0.25;
  mHead.rotation.x = -0.35 + Math.sin(t * 3) * 0.12;
  camera.position.set(helpers.lerp(-2.2, 1.8, p), helpers.lerp(2.2, 3.1, p), helpers.lerp(5.2, 4.2, p));
  camera.lookAt(0.1, 2.8, 1.2);
};`,

      crystal: `/* props [
  {"key":"bg","label":"Warna Latar","type":"color","value":"#17112b"},
  {"key":"crystalColor","label":"Warna Kristal","type":"color","value":"#c084fc"},
  {"key":"ringColor","label":"Warna Cincin","type":"color","value":"#fde047"},
  {"key":"speed","label":"Kecepatan Putar","type":"range","min":0.2,"max":3,"step":0.1,"value":1.0}
] */
scene.background = new THREE.Color(P.bg);
scene.add(new THREE.AmbientLight('#e9d5ff', 0.8));
const key = new THREE.DirectionalLight('#ffffff', 1.5); key.position.set(4, 6, 5); scene.add(key);
const coreMat = new THREE.MeshStandardMaterial({ color: P.crystalColor, roughness: 0.18, metalness: 0.68, flatShading: true });
const crystal = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 0), coreMat); scene.add(crystal);
const ringMat = new THREE.MeshStandardMaterial({ color: P.ringColor, emissive: P.ringColor, emissiveIntensity: 0.35, metalness: 0.8, roughness: 0.2 });
const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.055, 16, 96), ringMat); scene.add(ring);
const grid = new THREE.GridHelper(24, 24, '#7c3aed', '#2e1065'); grid.position.y = -2.2; scene.add(grid);

return function render(t) {
  const phase = (t / D) * Math.PI * 2;
  scene.background.set(P.bg); coreMat.color.set(P.crystalColor);
  ringMat.color.set(P.ringColor); ringMat.emissive.set(P.ringColor);
  crystal.position.y = 0.2 + Math.sin(phase * 2) * 0.25;
  crystal.rotation.set(phase * 0.6 * P.speed, phase * P.speed, 0);
  ring.rotation.set(Math.PI * 0.35 + Math.sin(phase) * 0.2, phase * 0.8 * P.speed, phase);
  camera.position.set(Math.sin(phase * 0.5) * 6.0, 1.8, Math.cos(phase * 0.5) * 6.0);
  camera.lookAt(0, 0.2, 0);
};`,

      cards: `/* props [
  {"key":"bg","label":"Warna Latar","type":"color","value":"#1a122e"},
  {"key":"accent","label":"Warna Aksen","type":"color","value":"#c084fc"},
  {"key":"headline","label":"Judul Kartu","type":"text","value":"CODE TO 3D"},
  {"key":"subtext","label":"Subjudul","type":"text","value":"Neubrutalism Studio v3"}
] */
scene.background = new THREE.Color(P.bg);
scene.add(new THREE.AmbientLight('#ffffff', 0.9));
const sideMat = new THREE.MeshStandardMaterial({ color: P.accent, metalness: 0.5, roughness: 0.3 });
const frontMat = new THREE.MeshStandardMaterial({ map: helpers.makeTextTexture(P.headline, P.subtext, { accent: P.accent }), roughness: 0.25 });
const card = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 0.16), [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
scene.add(card);
let lH = P.headline, lS = P.subtext, lA = P.accent;
return function render(t) {
  const ph = (t / D) * Math.PI * 2;
  scene.background.set(P.bg); sideMat.color.set(P.accent);
  if (P.headline !== lH || P.subtext !== lS || P.accent !== lA) {
    if (frontMat.map) frontMat.map.dispose();
    frontMat.map = helpers.makeTextTexture(P.headline, P.subtext, { accent: P.accent });
    frontMat.needsUpdate = true; lH = P.headline; lS = P.subtext; lA = P.accent;
  }
  card.position.y = Math.sin(ph) * 0.2; card.rotation.y = Math.sin(ph) * 0.35;
  camera.position.set(0, 0.2, 6.5); camera.lookAt(0, 0, 0);
};`,

      wave: `/* props [
  {"key":"bg","label":"Warna Latar","type":"color","value":"#130e24"},
  {"key":"colorA","label":"Warna Puncak","type":"color","value":"#d8b4fe"},
  {"key":"colorB","label":"Warna Lembah","type":"color","value":"#6d28d9"},
  {"key":"amp","label":"Tinggi Gelombang","type":"range","min":0.2,"max":1.8,"step":0.05,"value":0.9}
] */
scene.background = new THREE.Color(P.bg);
scene.add(new THREE.AmbientLight('#f3e8ff', 0.75));
const dir = new THREE.DirectionalLight('#ffffff', 1.3); dir.position.set(6, 10, 6); scene.add(dir);
const geo = new THREE.BoxGeometry(0.42, 0.42, 0.42), cubes = [];
const cA = new THREE.Color(P.colorA), cB = new THREE.Color(P.colorB);
for (let ix = 0; ix < 11; ix++) for (let iz = 0; iz < 11; iz++) {
  const mat = new THREE.MeshStandardMaterial({ color: P.colorA, roughness: 0.25, metalness: 0.4 });
  const m = new THREE.Mesh(geo, mat); const x = (ix - 5) * 0.56, z = (iz - 5) * 0.56;
  m.position.set(x, 0, z); scene.add(m); cubes.push({ m, mat, dist: Math.hypot(x, z) });
}
return function render(t) {
  const ph = (t / D) * Math.PI * 2;
  scene.background.set(P.bg); cA.set(P.colorA); cB.set(P.colorB);
  cubes.forEach(it => {
    const w = Math.sin(it.dist * 1.5 - ph * 2), h = 0.6 + (w * 0.5 + 0.5) * P.amp * 2.2;
    it.m.scale.y = Math.max(0.15, h); it.m.position.y = (h * 0.42) / 2 - 0.6;
    it.mat.color.copy(cB).lerp(cA, w * 0.5 + 0.5);
  });
  const a = ph * 0.5 + 0.6; camera.position.set(Math.cos(a) * 8.2, 5.2, Math.sin(a) * 8.2); camera.lookAt(0, 0, 0);
};`
    };

    if (window.EdulweissRicks && window.EdulweissRicks.TEMPLATES) {
      Object.assign(TEMPLATES, window.EdulweissRicks.TEMPLATES);
    }

    const helpers = {
      clamp01: (v) => Math.max(0, Math.min(1, v)),
      lerp: (a, b, k) => a + (b - a) * k,
      seg: (t, s, d) => Math.max(0, Math.min(1, (t - s) / Math.max(0.0001, d))),
      easeOutCubic: (p) => 1 - Math.pow(1 - p, 3),
      easeInOutCubic: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
      easeOutBack: (p) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
      rnd: (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); },
      audioLevel: (t) => {
        if (!state.waveformPeaks || !state.waveformPeaks.length) return 0;
        const sc = activeScene();
        const dur = state.audioDuration || sc.duration || 1;
        const offset = state.autoSliceVo ? getSceneStartOffset(state.activeSceneIdx) : 0;
        const idx = Math.floor((((t + offset) % dur) / dur) * state.waveformPeaks.length);
        return Math.max(0, Math.min(1, state.waveformPeaks[Math.max(0, Math.min(state.waveformPeaks.length - 1, idx))] || 0));
      },
      // ===== BLENDER CODE-DRIVEN TOOLKIT =====
      keyframes: (t, keys) => {
        if (!Array.isArray(keys) || !keys.length) return 0;
        const easeFn = (name, u) => {
          u = Math.max(0, Math.min(1, u));
          if (name === 'linear') return u;
          if (name === 'easeIn') return u * u * u;
          if (name === 'easeOut') return 1 - Math.pow(1 - u, 3);
          if (name === 'easeInOut') return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
          if (name === 'easeOutBack') { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }
          if (name === 'elastic') return u === 0 || u === 1 ? u : Math.pow(2, -8 * u) * Math.sin((u * 8 - 0.75) * (2 * Math.PI) / 3) + 1;
          return u * u * u * (u * (u * 6 - 15) + 10); // default 'smooth' (quintic smoothstep)
        };
        if (t <= keys[0][0]) return keys[0][1];
        const last = keys[keys.length - 1];
        if (t >= last[0]) return last[1];
        for (let i = 0; i < keys.length - 1; i++) {
          const k0 = keys[i], k1 = keys[i + 1];
          if (t >= k0[0] && t <= k1[0]) {
            const u = easeFn(k1[2] || 'smooth', (t - k0[0]) / Math.max(0.0001, k1[0] - k0[0]));
            if (Array.isArray(k0[1]) && Array.isArray(k1[1])) {
              return k0[1].map((v, j) => v + ((k1[1][j] ?? v) - v) * u);
            }
            return k0[1] + (k1[1] - k0[1]) * u;
          }
        }
        return last[1];
      },
      camPath: (t, D, points, targets, opts = {}) => {
        if (!camera || !Array.isArray(points) || points.length < 2) return;
        const uRaw = Math.max(0, Math.min(1, t / Math.max(0.0001, D)));
        const u = opts.ease === 'linear' ? uRaw : uRaw * uRaw * (3 - 2 * uRaw);
        const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
        const pos = curve.getPoint(u);
        if (opts.shake) {
          pos.x += Math.sin(t * 2.7) * opts.shake;
          pos.y += Math.cos(t * 3.3) * opts.shake;
        }
        camera.position.copy(pos);
        if (Array.isArray(targets) && Array.isArray(targets[0])) {
          const tCurve = new THREE.CatmullRomCurve3(targets.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
          camera.lookAt(tCurve.getPoint(u));
        } else if (Array.isArray(targets)) {
          camera.lookAt(targets[0], targets[1], targets[2]);
        }
        if (opts.fov) { camera.fov = opts.fov; camera.updateProjectionMatrix(); }
      },
      squash: (obj, factor = 1) => {
        if (!obj) return;
        const sy = Math.max(0.25, factor);
        const sxz = 1 / Math.sqrt(sy);
        obj.scale.set(sxz, sy, sxz);
      },
      eeveeLight: (targetScene, preset = 'studio') => {
        const s = targetScene || scene;
        const cfg = {
          studio: { hemiSky: 0xf5f0ff, hemiGnd: 0xc4b8dc, hemiInt: 0.42, keyCol: 0xfff4e6, keyInt: 0.92, keyPos: [7, 11, 8], rimCol: 0x93c5fd, rimInt: 0.45, rimPos: [-8, 6, -7] },
          sunset: { hemiSky: 0xffd7b5, hemiGnd: 0x3b2449, hemiInt: 0.72, keyCol: 0xff9e57, keyInt: 1.55, keyPos: [-10, 7, -8], rimCol: 0xf472b6, rimInt: 0.8, rimPos: [8, 5, 7] },
          ocean:  { hemiSky: 0x7dd3fc, hemiGnd: 0x082032, hemiInt: 0.65, keyCol: 0xe0f2fe, keyInt: 1.25, keyPos: [5, 14, 6], rimCol: 0x38bdf8, rimInt: 0.7, rimPos: [-7, 4, -8] },
          night:  { hemiSky: 0x4c1d95, hemiGnd: 0x0f172a, hemiInt: 0.45, keyCol: 0xc4b5fd, keyInt: 1.0,  keyPos: [6, 9, 5],  rimCol: 0x38bdf8, rimInt: 0.9, rimPos: [-7, 5, -6] },
        }[preset] || { hemiSky: 0xf8f5ff, hemiGnd: 0xd8d0e8, hemiInt: 0.78, keyCol: 0xfff5e8, keyInt: 1.35, keyPos: [7, 11, 8], rimCol: 0x93c5fd, rimInt: 0.75, rimPos: [-8, 6, -7] };
        const hemi = new THREE.HemisphereLight(cfg.hemiSky, cfg.hemiGnd, cfg.hemiInt);
        const key = new THREE.DirectionalLight(cfg.keyCol, cfg.keyInt);
        key.position.set(...cfg.keyPos); key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005;
        key.shadow.camera.near = 0.5; key.shadow.camera.far = 45;
        key.shadow.camera.left = -10; key.shadow.camera.right = 10; key.shadow.camera.top = 10; key.shadow.camera.bottom = -10;
        const rim = new THREE.DirectionalLight(cfg.rimCol, cfg.rimInt);
        rim.position.set(...cfg.rimPos);
        s.add(hemi, key, rim);
        return { hemi, key, rim };
      },
      playRig: (obj, clipNameOrIdx, t, opts = {}) => {
        if (!obj) return;
        const clips = (obj.userData && obj.userData.animations) || [];
        if (!clips.length) return;
        if (!obj.userData._mixer) obj.userData._mixer = new THREE.AnimationMixer(obj);
        const mixer = obj.userData._mixer;
        let clip = typeof clipNameOrIdx === 'number' ? clips[clipNameOrIdx] : clips.find((c) => c.name === clipNameOrIdx);
        if (!clip) clip = clips[0];
        if (!clip) return;
        const key = '_act_' + clip.name;
        if (!obj.userData[key]) {
          mixer.stopAllAction();
          const act = mixer.clipAction(clip);
          act.play();
          obj.userData[key] = act;
        }
        const speed = opts.speed === undefined ? 1 : opts.speed;
        mixer.setTime(Math.max(0, t * speed));
      },
      makeTextTexture: (title, subtitle = '', opts = {}) => {
        const w = opts.width || 1024, h = opts.height || 512;
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d');
        g.fillStyle = opts.bg || '#1e1633'; g.fillRect(0, 0, w, h);
        g.strokeStyle = opts.accent || '#c084fc'; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36);
        g.fillStyle = '#ffffff'; g.font = 'bold 88px Inter, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(String(title || ''), 48, h * 0.46, w - 96);
        if (subtitle) { g.fillStyle = '#e9d5ff'; g.font = '600 38px Inter, sans-serif'; g.fillText(String(subtitle), 48, h * 0.72, w - 96); }
        const tex = new THREE.CanvasTexture(c); tex.needsUpdate = true; return tex;
      },
      // ===== RICKS CLIPS 2D-IN-3D HELPERS =====
      NOINK: window.EdulweissRicks ? window.EdulweissRicks.NOINK : 3,
      setNoInk: (obj) => window.EdulweissRicks ? window.EdulweissRicks.setNoInk(obj) : obj,
      makeTex: (type, opts) => window.EdulweissRicks ? window.EdulweissRicks.makeTex(type, opts) : null,
      toonMat: (opts) => window.EdulweissRicks ? window.EdulweissRicks.toonMat(opts) : new THREE.MeshLambertMaterial(opts),
      cardMat: (tex, opts) => window.EdulweissRicks ? window.EdulweissRicks.cardMat(tex, opts) : new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
      createLightCone: (opts) => window.EdulweissRicks ? window.EdulweissRicks.createLightCone(opts) : { mesh: new THREE.Group(), setOpacity() {}, setColor() {} },
      createContactShadow: (r, op) => window.EdulweissRicks ? window.EdulweissRicks.createContactShadow(r, op) : new THREE.Group(),
      createStickCapsule: (cfg) => window.EdulweissRicks ? window.EdulweissRicks.createStickCapsule(cfg) : null,
      createMosquitoCard: (cfg) => window.EdulweissRicks ? window.EdulweissRicks.createMosquitoCard(cfg) : null,
      spawnGLB: (name, opts) => window.EdulweissRicks ? window.EdulweissRicks.spawnGLB(state.assets, name, opts) : new THREE.Group(),
      post: { dofFocus: null, dofRange: null, dofBlur: null, inkWidth: null, inkStrength: null, sat: null, contrast: null, exposure: null, warmth: null, vignette: null, flash: 0 }
    };

    // =========================================================================
    // 2. STATE (Multi-Scene + Effects + Waveform + Markers)
    // =========================================================================
    const QUALITY_MAP = {
      low: { label: 'Low', bitrate: 2_500_000 },
      medium: { label: 'Med', bitrate: 6_000_000 },
      high: { label: 'High', bitrate: 12_000_000 },
      ultra: { label: 'Ultra', bitrate: 20_000_000 },
    };

    const FX_PRESETS = {
      normal:     { bloom: 0,  vignette: 0,  bright: 100, contrast: 100, sat: 100, ink: 0,  inkWidth: 1.35, dofBlur: 0,  dofFocus: 5.5 },
      sunset:     { bloom: 28, vignette: 28, bright: 106, contrast: 112, sat: 132, ink: 0,  inkWidth: 1.35, dofBlur: 0,  dofFocus: 5.5 },
      horror:     { bloom: 18, vignette: 58, bright: 86,  contrast: 128, sat: 72,  ink: 0,  inkWidth: 1.35, dofBlur: 0,  dofFocus: 5.5 },
      vivid:      { bloom: 35, vignette: 12, bright: 108, contrast: 115, sat: 148, ink: 0,  inkWidth: 1.35, dofBlur: 0,  dofFocus: 5.5 },
      cartoonInk: { bloom: 0,  vignette: 22, bright: 102, contrast: 106, sat: 114, ink: 92, inkWidth: 1.35, dofBlur: 48, dofFocus: 5.5 },
    };

    function createDefaultScene(idx, tplKey = 'blenderEevee') {
      return {
        id: `sc_${Date.now()}_${idx}`,
        name: `Scene ${idx}`,
        code: TEMPLATES[tplKey] || TEMPLATES.crystal,
        duration: 5,
        markers: [],
        propsValues: {},
        thumb: null,
        history: [],
      };
    }

    const state = {
      scenes: [createDefaultScene(1, 'blenderEevee')],
      activeSceneIdx: 0,
      longestSide: 720,
      ratio: '9:16',
      quality: 'medium',
      width: 404,
      height: 720,
      fps: 30,
      currentTime: 0,
      isPlaying: true,
      loop: true,
      freeCam: false,
      isExporting: false,
      cancelExportRequested: false,
      propsSchema: [],
      renderFn: null,
      fx: { bloom: 0, vignette: 0, bright: 100, contrast: 100, sat: 100, ink: 0, inkWidth: 1.35, dofBlur: 0, dofFocus: 5.5 },
      autoRun: true,
      focusMode: false,
      safeZone: false,
      lightPreview: false,
      transition: 'none',
      camPointA: null,
      camPointB: null,
      assets: {},
      assetsMeta: [],
      audioFile: null,
      audioUrl: null,
      audioDuration: 0,
      waveformPeaks: null,
      globalVoFile: null,
      globalVoUrl: null,
      globalVoDuration: 0,
      globalVoPeaks: null,
      bgmFile: null,
      bgmPreset: 'off',
      volVo: 1.0,
      volSfx: 0.85,
      volBgm: 0.35,
      autoSliceVo: false,
      autoDuck: true,
      sfxList: [],
      sfxBuffer: null,
      lastRafTime: 0,
      rafId: null,
    };

    const activeScene = () => state.scenes[state.activeSceneIdx] || state.scenes[0];

    const el = {
      navStudioBtn: document.getElementById('navStudioBtn'),
      navGalleryBtn: document.getElementById('navGalleryBtn'),
      navDocsBtn: document.getElementById('navDocsBtn'),
      galleryCountBadge: document.getElementById('galleryCountBadge'),
      viewStudio: document.getElementById('viewStudio'),
      viewGallery: document.getElementById('viewGallery'),
      viewDocs: document.getElementById('viewDocs'),
      sceneBar: document.getElementById('sceneBar'),
      sceneTabsContainer: document.getElementById('sceneTabsContainer'),
      addSceneBtn: document.getElementById('addSceneBtn'),
      dupSceneBtn: document.getElementById('dupSceneBtn'),
      delSceneBtn: document.getElementById('delSceneBtn'),
      autoSaveBadge: document.getElementById('autoSaveBadge'),
      snapshotBtn: document.getElementById('snapshotBtn'),
      renderBtn: document.getElementById('renderBtn'),
      renderAllBtn: document.getElementById('renderAllBtn'),
      templateSelect: document.getElementById('templateSelect'),
      runCodeBtn: document.getElementById('runCodeBtn'),
      resetCodeBtn: document.getElementById('resetCodeBtn'),
      exportCodeBtn: document.getElementById('exportCodeBtn'),
      importCodeBtn: document.getElementById('importCodeBtn'),
      importCodeInput: document.getElementById('importCodeInput'),
      copyCodeBtn: document.getElementById('copyCodeBtn'),
      lineNumbers: document.getElementById('lineNumbers'),
      codeEditor: document.getElementById('codeEditor'),
      statusDot: document.getElementById('statusDot'),
      statusText: document.getElementById('statusText'),
      compileTimeText: document.getElementById('compileTimeText'),
      viewportContainer: document.getElementById('viewportContainer'),
      canvasFrame: document.getElementById('canvasFrame'),
      glCanvas: document.getElementById('glCanvas'),
      overlayCanvas: document.getElementById('overlayCanvas'),
      hudResolution: document.getElementById('hudResolution'),
      hudFps: document.getElementById('hudFps'),
      hudAudioBadge: document.getElementById('hudAudioBadge'),
      hudSfxBadge: document.getElementById('hudSfxBadge'),
      hudFreeCamBadge: document.getElementById('hudFreeCamBadge'),
      freeCamBar: document.getElementById('freeCamBar'),
      freeCamCoords: document.getElementById('freeCamCoords'),
      copyCamBtn: document.getElementById('copyCamBtn'),
      waveformCanvas: document.getElementById('waveformCanvas'),
      markerPinsLayer: document.getElementById('markerPinsLayer'),
      timeScrubber: document.getElementById('timeScrubber'),
      currentTimeLabel: document.getElementById('currentTimeLabel'),
      totalTimeLabel: document.getElementById('totalTimeLabel'),
      frameCounterLabel: document.getElementById('frameCounterLabel'),
      playPauseBtn: document.getElementById('playPauseBtn'),
      playPauseIcon: document.getElementById('playPauseIcon'),
      playPauseLabel: document.getElementById('playPauseLabel'),
      restartBtn: document.getElementById('restartBtn'),
      prevFrameBtn: document.getElementById('prevFrameBtn'),
      nextFrameBtn: document.getElementById('nextFrameBtn'),
      loopToggleBtn: document.getElementById('loopToggleBtn'),
      freeCamToggleBtn: document.getElementById('freeCamToggleBtn'),
      addMarkerBtn: document.getElementById('addMarkerBtn'),
      markersList: document.getElementById('markersList'),
      inspRenderBtn: document.getElementById('inspRenderBtn'),
      inspPropsBtn: document.getElementById('inspPropsBtn'),
      inspFxBtn: document.getElementById('inspFxBtn'),
      inspAssetsBtn: document.getElementById('inspAssetsBtn'),
      inspAudioBtn: document.getElementById('inspAudioBtn'),
      propsCountBadge: document.getElementById('propsCountBadge'),
      assetsCountBadge: document.getElementById('assetsCountBadge'),
      inspRenderPanel: document.getElementById('inspRenderPanel'),
      inspPropsPanel: document.getElementById('inspPropsPanel'),
      inspFxPanel: document.getElementById('inspFxPanel'),
      inspAssetsPanel: document.getElementById('inspAssetsPanel'),
      inspAudioPanel: document.getElementById('inspAudioPanel'),
      resGroup: document.getElementById('resGroup'),
      ratioGroup: document.getElementById('ratioGroup'),
      qualityGroup: document.getElementById('qualityGroup'),
      fpsGroup: document.getElementById('fpsGroup'),
      durGroup: document.getElementById('durGroup'),
      customDurRow: document.getElementById('customDurRow'),
      customDurationInput: document.getElementById('customDurationInput'),
      summaryDim: document.getElementById('summaryDim'),
      summaryFrames: document.getElementById('summaryFrames'),
      encoderSupportLabel: document.getElementById('encoderSupportLabel'),
      resetPropsBtn: document.getElementById('resetPropsBtn'),
      propsContainer: document.getElementById('propsContainer'),
      fxPresetGroup: document.getElementById('fxPresetGroup'),
      fxVignette: document.getElementById('fxVignette'),
      fxBright: document.getElementById('fxBright'),
      fxContrast: document.getElementById('fxContrast'),
      fxSat: document.getElementById('fxSat'),
      fxVignetteVal: document.getElementById('fxVignetteVal'),
      fxBrightVal: document.getElementById('fxBrightVal'),
      fxContrastVal: document.getElementById('fxContrastVal'),
      fxSatVal: document.getElementById('fxSatVal'),
      pickGlbBtn: document.getElementById('pickGlbBtn'),
      glbFileInput: document.getElementById('glbFileInput'),
      assetsListContainer: document.getElementById('assetsListContainer'),
      pickAudioBtn: document.getElementById('pickAudioBtn'),
      audioFileInput: document.getElementById('audioFileInput'),
      audioLoadedCard: document.getElementById('audioLoadedCard'),
      audioFileName: document.getElementById('audioFileName'),
      audioFileMeta: document.getElementById('audioFileMeta'),
      removeAudioBtn: document.getElementById('removeAudioBtn'),
      audioPreviewEl: document.getElementById('audioPreviewEl'),
      matchAudioDurBtn: document.getElementById('matchAudioDurBtn'),
      refreshGalleryBtn: document.getElementById('refreshGalleryBtn'),
      galleryGrid: document.getElementById('galleryGrid'),
      copyDocsMdBtn: document.getElementById('copyDocsMdBtn'),
      downloadSkillMdBtn: document.getElementById('downloadSkillMdBtn'),
      exportModal: document.getElementById('exportModal'),
      exportModeText: document.getElementById('exportModeText'),
      exportPercentText: document.getElementById('exportPercentText'),
      exportProgressBar: document.getElementById('exportProgressBar'),
      exportFrameStatus: document.getElementById('exportFrameStatus'),
      exportEtaStatus: document.getElementById('exportEtaStatus'),
      cancelExportBtn: document.getElementById('cancelExportBtn'),
      toast: document.getElementById('toast'),
      toastDot: document.getElementById('toastDot'),
      toastMessage: document.getElementById('toastMessage'),
      focusModeBtn: document.getElementById('focusModeBtn'),
      exportProjectBtn: document.getElementById('exportProjectBtn'),
      importProjectBtn: document.getElementById('importProjectBtn'),
      importProjectInput: document.getElementById('importProjectInput'),
      preflightBtn: document.getElementById('preflightBtn'),
      editorPane: document.getElementById('editorPane'),
      splitResizer: document.getElementById('splitResizer'),
      stagePane: document.getElementById('stagePane'),
      autoRunToggleBtn: document.getElementById('autoRunToggleBtn'),
      historyBtn: document.getElementById('historyBtn'),
      historyPopover: document.getElementById('historyPopover'),
      closeHistoryBtn: document.getElementById('closeHistoryBtn'),
      historyList: document.getElementById('historyList'),
      copyAiContextBtn: document.getElementById('copyAiContextBtn'),
      safeZoneBtn: document.getElementById('safeZoneBtn'),
      safeZoneOverlay: document.getElementById('safeZoneOverlay'),
      sfxPinsLayer: document.getElementById('sfxPinsLayer'),
      setCamABtn: document.getElementById('setCamABtn'),
      setCamBBtn: document.getElementById('setCamBBtn'),
      copyCamPathBtn: document.getElementById('copyCamPathBtn'),
      moveSceneLeftBtn: document.getElementById('moveSceneLeftBtn'),
      moveSceneRightBtn: document.getElementById('moveSceneRightBtn'),
      transitionSelect: document.getElementById('transitionSelect'),
      lightPreviewToggle: document.getElementById('lightPreviewToggle'),
      fxBloom: document.getElementById('fxBloom'),
      fxBloomVal: document.getElementById('fxBloomVal'),
      fxInk: document.getElementById('fxInk'),
      fxInkVal: document.getElementById('fxInkVal'),
      fxInkWidth: document.getElementById('fxInkWidth'),
      fxInkWidthVal: document.getElementById('fxInkWidthVal'),
      fxDofBlur: document.getElementById('fxDofBlur'),
      fxDofBlurVal: document.getElementById('fxDofBlurVal'),
      fxDofFocus: document.getElementById('fxDofFocus'),
      fxDofFocusVal: document.getElementById('fxDofFocusVal'),
      bgmPresetSelect: document.getElementById('bgmPresetSelect'),
      pickBgmBtn: document.getElementById('pickBgmBtn'),
      bgmFileInput: document.getElementById('bgmFileInput'),
      volVo: document.getElementById('volVo'),
      volVoVal: document.getElementById('volVoVal'),
      volSfx: document.getElementById('volSfx'),
      volSfxVal: document.getElementById('volSfxVal'),
      volBgm: document.getElementById('volBgm'),
      volBgmVal: document.getElementById('volBgmVal'),
      autoSliceVoToggle: document.getElementById('autoSliceVoToggle'),
      autoDuckToggle: document.getElementById('autoDuckToggle'),
    };

    const overlayCtx = el.overlayCanvas.getContext('2d');
    let renderer = null, scene = null, camera = null, orbitControls = null;

    // =========================================================================
    // 3. INDEXEDDB PERSISTENCE (Gallery + Auto-Save Multi-Scene Project)
    // =========================================================================
    const DB_NAME = 'code3d_studio_v3_db';
    function openDB() {
      return new Promise((resolve, reject) => {
        try {
          const req = indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('videos')) db.createObjectStore('videos', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('project')) db.createObjectStore('project', { keyPath: 'id' });
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        } catch (err) { reject(err); }
      });
    }

    let saveTimer = null;
    function scheduleProjectAutoSave() {
      el.autoSaveBadge.textContent = 'Menyimpan...';
      clearTimeout(saveTimer);
      saveTimer = setTimeout(async () => {
        try {
          const db = await openDB();
          const payload = {
            id: 'main_project',
            scenes: state.scenes.map(({ voUrl, ...rest }) => rest),
            activeSceneIdx: state.activeSceneIdx,
            longestSide: state.longestSide,
            ratio: state.ratio,
            quality: state.quality,
            fps: state.fps,
            fx: state.fx,
          };
          await new Promise((res, rej) => {
            const tx = db.transaction('project', 'readwrite');
            tx.objectStore('project').put(payload);
            tx.oncomplete = res; tx.onerror = rej;
          });
          el.autoSaveBadge.textContent = 'Tersimpan';
        } catch (_) {
          el.autoSaveBadge.textContent = 'Lokal';
        }
      }, 450);
    }

    async function loadSavedProject() {
      try {
        const db = await openDB();
        const saved = await new Promise((res, rej) => {
          const tx = db.transaction('project', 'readonly');
          const req = tx.objectStore('project').get('main_project');
          req.onsuccess = () => res(req.result);
          req.onerror = () => rej(req.error);
        });
        if (saved && Array.isArray(saved.scenes) && saved.scenes.length > 0) {
          state.scenes = saved.scenes;
          state.activeSceneIdx = Math.min(saved.activeSceneIdx || 0, saved.scenes.length - 1);
          state.longestSide = saved.longestSide || 720;
          state.ratio = saved.ratio || '9:16';
          state.quality = saved.quality || 'medium';
          state.fps = saved.fps || 30;
          if (saved.fx) state.fx = { ...state.fx, ...saved.fx };
        }
      } catch (_) {}
    }

    async function saveVideoToGallery(rec) {
      try {
        const db = await openDB();
        await new Promise((res, rej) => {
          const tx = db.transaction('videos', 'readwrite');
          tx.objectStore('videos').put(rec);
          tx.oncomplete = res; tx.onerror = rej;
        });
        await renderGallery();
      } catch (_) {}
    }

    const galleryBlobUrls = [];
    async function renderGallery() {
      while (galleryBlobUrls.length) URL.revokeObjectURL(galleryBlobUrls.pop());
      let items = [];
      try {
        const db = await openDB();
        items = await new Promise((res, rej) => {
          const tx = db.transaction('videos', 'readonly');
          const req = tx.objectStore('videos').getAll();
          req.onsuccess = () => res((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
          req.onerror = () => rej(req.error);
        });
      } catch (_) {}

      el.galleryCountBadge.textContent = String(items.length);
      el.galleryGrid.innerHTML = '';
      if (items.length === 0) {
        el.galleryGrid.innerHTML = `<div class="col-span-full studio-panel rounded-lg p-10 text-center space-y-1"><p class="font-display font-semibold text-sm text-[var(--text-main)]">Belum ada video di galeri</p><p class="text-xs text-[var(--text-muted)]">Klik <strong class="text-[var(--text-sub)]">Render</strong> atau <strong class="text-[var(--text-sub)]">Render Semua</strong> di Studio.</p></div>`;
        return;
      }
      items.forEach((item) => {
        const url = URL.createObjectURL(item.blob); galleryBlobUrls.push(url);
        const sizeStr = item.size > 1048576 ? `${(item.size / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(item.size / 1024))} KB`;
        const dateStr = new Date(item.createdAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        const card = document.createElement('div');
        card.className = 'studio-panel rounded-lg overflow-hidden flex flex-col';
        card.innerHTML = `
          <div class="bg-[var(--bg-stage)] aspect-video flex items-center justify-center border-b border-[var(--border)]">
            <video src="${url}" controls playsinline class="max-h-60 w-full h-full object-contain"></video>
          </div>
          <div class="p-3.5 space-y-2.5">
            <div>
              <p class="text-xs font-mono font-extrabold truncate">${item.filename}</p>
              <p class="text-[11px] font-mono text-[var(--text-muted)]">${sizeStr} • ${item.width}×${item.height} • ${dateStr}</p>
            </div>
            <div class="flex gap-2">
              <button type="button" data-dl="1" class="nb-btn st-btn-active flex-1 py-1.5 rounded-md text-xs font-semibold cursor-pointer">Unduh</button>
              <button type="button" data-del="1" class="nb-btn st-btn px-3 py-1.5 rounded-md text-xs font-medium hover:!bg-rose-950/70 hover:!text-rose-300 cursor-pointer">Hapus</button>
            </div>
          </div>`;
        card.querySelector('[data-dl]').addEventListener('click', () => downloadBlob(item.blob, item.filename));
        card.querySelector('[data-del]').addEventListener('click', async () => {
          try {
            const db = await openDB();
            await new Promise((res, rej) => {
              const tx = db.transaction('videos', 'readwrite');
              tx.objectStore('videos').delete(item.id);
              tx.oncomplete = res; tx.onerror = rej;
            });
            await renderGallery();
            showToast('Video dihapus dari galeri');
          } catch (_) {}
        });
        el.galleryGrid.appendChild(card);
      });
    }

    // =========================================================================
    // 4. MULTI-SCENE UI + LINE NUMBERS + WAVEFORM + MARKERS + FX
    // =========================================================================
    function getSceneStartOffset(targetIdx) {
      let off = 0;
      for (let i = 0; i < targetIdx && i < state.scenes.length; i++) off += (state.scenes[i].duration || 5);
      return off;
    }

    function captureSceneThumb(idx) {
      try {
        const sc = state.scenes[idx];
        if (!sc || !el.glCanvas) return;
        const c = document.createElement('canvas'); c.width = 64; c.height = 44;
        const g = c.getContext('2d');
        g.fillStyle = '#150f24'; g.fillRect(0, 0, 64, 44);
        g.drawImage(el.glCanvas, 0, 0, 64, 44);
        sc.thumb = c.toDataURL('image/jpeg', 0.65);
        renderSceneTabs();
      } catch (_) {}
    }

    function renderSceneTabs() {
      el.sceneTabsContainer.innerHTML = '';
      state.scenes.forEach((sc, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        const active = idx === state.activeSceneIdx;
        b.className = `scene-thumb-card ${active ? 'scene-thumb-active' : 'scene-thumb-idle'} px-2 py-1 rounded-md text-left flex items-center gap-2 shrink-0 cursor-pointer`;
        b.title = 'Klik untuk pilih • Klik 2x untuk ganti nama';
        const thumbHtml = sc.thumb
          ? `<img src="${sc.thumb}" alt="" class="w-9 h-6 rounded-sm object-cover border border-white/15 shrink-0" />`
          : `<span class="w-9 h-6 rounded-sm bg-[var(--bg-editor)] border border-[var(--border-strong)] flex items-center justify-center text-[9px] font-mono text-[var(--accent-text)] shrink-0">${idx + 1}</span>`;
        b.innerHTML = `${thumbHtml}<div class="leading-tight pr-1"><div class="text-[11px] font-extrabold max-w-[92px] truncate">${sc.name}</div><div class="text-[9px] font-mono opacity-80">${sc.duration}s</div></div>`;
        b.addEventListener('click', () => selectScene(idx));
        b.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          const inp = document.createElement('input');
          inp.type = 'text'; inp.value = sc.name;
          inp.className = 'w-24 bg-[var(--bg-editor)] text-[var(--text-main)] text-[11px] font-semibold px-1.5 py-0.5 rounded border border-[var(--accent)] focus:outline-none';
          const commit = () => { sc.name = inp.value.trim() || `Scene ${idx + 1}`; renderSceneTabs(); scheduleProjectAutoSave(); };
          inp.addEventListener('blur', commit);
          inp.addEventListener('keydown', (ke) => { if (ke.key === 'Enter') inp.blur(); if (ke.key === 'Escape') { inp.value = sc.name; inp.blur(); } });
          b.innerHTML = ''; b.appendChild(inp); inp.focus(); inp.select();
        });
        el.sceneTabsContainer.appendChild(b);
      });
    }

    function syncActiveSceneAudioUI() {
      const sc = activeScene();
      try { el.audioPreviewEl.pause(); } catch (_) {}
      const usePerScene = (sc.voFile instanceof Blob);
      const useGlobal = !usePerScene && state.autoSliceVo && (state.globalVoFile instanceof Blob);
      if (usePerScene) {
        if (!sc.voUrl) sc.voUrl = URL.createObjectURL(sc.voFile);
        state.audioFile = sc.voFile;
        state.audioUrl = sc.voUrl;
        state.audioDuration = sc.voDuration || 0;
        state.waveformPeaks = sc.voPeaks || null;
        el.audioPreviewEl.src = sc.voUrl;
        el.audioFileName.textContent = `${sc.voFile.name || 'VO'} (${sc.name})`;
        el.audioFileMeta.textContent = `${(sc.voFile.size / 1048576).toFixed(2)} MB • ${(sc.voDuration || 0).toFixed(1)} dtk • Khusus ${sc.name}`;
        el.audioLoadedCard.classList.remove('hidden');
        el.hudAudioBadge.classList.remove('hidden');
      } else if (useGlobal) {
        if (!state.globalVoUrl) state.globalVoUrl = URL.createObjectURL(state.globalVoFile);
        state.audioFile = state.globalVoFile;
        state.audioUrl = state.globalVoUrl;
        state.audioDuration = state.globalVoDuration || 0;
        state.waveformPeaks = state.globalVoPeaks || null;
        el.audioPreviewEl.src = state.globalVoUrl;
        el.audioFileName.textContent = `${state.globalVoFile.name || 'VO'} (Auto-Slice)`;
        el.audioFileMeta.textContent = `${(state.globalVoFile.size / 1048576).toFixed(2)} MB • ${(state.globalVoDuration || 0).toFixed(1)} dtk • Semua Scene`;
        el.audioLoadedCard.classList.remove('hidden');
        el.hudAudioBadge.classList.remove('hidden');
      } else {
        state.audioFile = null;
        state.audioUrl = null;
        state.audioDuration = 0;
        state.waveformPeaks = null;
        el.audioPreviewEl.removeAttribute('src');
        el.audioLoadedCard.classList.add('hidden');
        el.hudAudioBadge.classList.add('hidden');
      }
      drawWaveform();
    }

    function selectScene(idx) {
      if (idx < 0 || idx >= state.scenes.length) return;
      stopLiveSfx();
      state.activeSceneIdx = idx;
      const sc = activeScene();
      el.codeEditor.value = sc.code;
      updateLineNumbers();
      syncDurationPillsUI(sc.duration);
      state.currentTime = 0;
      syncActiveSceneAudioUI();
      renderSceneTabs();
      renderMarkersUI();
      compileAndRun(true);
      updatePlayUI();
      scheduleProjectAutoSave();
    }

    function updateLineNumbers() {
      const lines = el.codeEditor.value.split('\n').length;
      let out = '';
      for (let i = 1; i <= lines; i++) out += i + '\n';
      el.lineNumbers.textContent = out;
    }

    function drawWaveform() {
      const canvas = el.waveformCanvas;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      canvas.width = Math.floor(rect.width);
      canvas.height = Math.floor(rect.height);
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, canvas.width, canvas.height);
      if (!state.waveformPeaks || state.waveformPeaks.length === 0) return;
      const n = state.waveformPeaks.length;
      const barW = canvas.width / n;
      g.fillStyle = 'rgba(139, 107, 232, 0.72)';
      for (let i = 0; i < n; i++) {
        const h = Math.max(3, state.waveformPeaks[i] * canvas.height * 0.85);
        g.fillRect(i * barW, (canvas.height - h) / 2, Math.max(1.5, barW - 1), h);
      }
    }

    function renderMarkersUI() {
      const sc = activeScene();
      const markers = (sc.markers || []).sort((a, b) => a - b);
      el.markerPinsLayer.innerHTML = '';
      el.markersList.innerHTML = '';
      el.markersList.classList.toggle('hidden', markers.length === 0);

      markers.forEach((mTime, idx) => {
        const pct = Math.max(0, Math.min(100, (mTime / Math.max(0.1, sc.duration)) * 100));
        const pin = document.createElement('div');
        pin.className = 'absolute top-0 bottom-0 w-0.5 bg-amber-400/90';
        pin.style.left = `${pct}%`;
        el.markerPinsLayer.appendChild(pin);

        const chip = document.createElement('div');
        chip.className = 'inline-flex items-center gap-1 bg-[var(--bg-elevated)] border border-[var(--border-strong)] rounded px-2 py-0.5 text-[11px] font-mono font-medium text-[var(--text-main)]';
        chip.innerHTML = `<button type="button" data-jump="1" class="cursor-pointer hover:text-amber-300">M${idx + 1}: ${mTime.toFixed(2)}s</button><button type="button" data-rm="1" class="text-[var(--text-muted)] hover:text-rose-400 font-bold cursor-pointer ml-0.5">×</button>`;
        chip.querySelector('[data-jump]').addEventListener('click', () => {
          state.isPlaying = false; updatePlayUI();
          renderSingleFrame(mTime);
          if (state.audioUrl) el.audioPreviewEl.currentTime = mTime;
        });
        chip.querySelector('[data-rm]').addEventListener('click', () => {
          sc.markers.splice(idx, 1);
          renderMarkersUI();
          scheduleProjectAutoSave();
        });
        el.markersList.appendChild(chip);
      });

      if (markers.length > 0) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'nb-btn st-btn-soft ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer';
        copyBtn.textContent = 'Salin Marker';
        copyBtn.addEventListener('click', () => {
          const pts = [0, ...markers, sc.duration];
          const lines = [`Timeline Marker (${sc.name}, Durasi ${sc.duration} dtk):`];
          for (let i = 0; i < pts.length - 1; i++) {
            lines.push(`- Shot ${i + 1}: ${pts[i].toFixed(2)}s - ${pts[i + 1].toFixed(2)}s`);
          }
          copyText(lines.join('\n'), 'Daftar waktu Shot berhasil disalin!');
        });
        el.markersList.appendChild(copyBtn);
      }
    }

    function getCssFilterString() {
      return `brightness(${state.fx.bright}%) contrast(${state.fx.contrast}%) saturate(${state.fx.sat}%)`;
    }

    function applyFxPreviewUI() {
      const bloom = state.fx.bloom || 0;
      const bloomFilter = bloom > 0 ? ` drop-shadow(0 0 ${Math.round(bloom * 0.14)}px rgba(216,180,254,${(bloom / 160).toFixed(2)}))` : '';
      if (el.fxBloom) { el.fxBloom.value = String(bloom); el.fxBloomVal.textContent = `${bloom}%`; }
      el.fxVignette.value = state.fx.vignette; el.fxVignetteVal.textContent = `${state.fx.vignette}%`;
      el.fxBright.value = state.fx.bright; el.fxBrightVal.textContent = `${state.fx.bright}%`;
      el.fxContrast.value = state.fx.contrast; el.fxContrastVal.textContent = `${state.fx.contrast}%`;
      el.fxSat.value = state.fx.sat; el.fxSatVal.textContent = `${state.fx.sat}%`;
      const ink = state.fx.ink || 0;
      const inkW = state.fx.inkWidth || 1.35;
      const dofB = state.fx.dofBlur || 0;
      const dofF = state.fx.dofFocus || 5.5;
      if (el.fxInk) { el.fxInk.value = String(ink); el.fxInkVal.textContent = `${ink}%`; }
      if (el.fxInkWidth) { el.fxInkWidth.value = String(inkW); el.fxInkWidthVal.textContent = Number(inkW).toFixed(2); }
      if (el.fxDofBlur) { el.fxDofBlur.value = String(dofB); el.fxDofBlurVal.textContent = `${dofB}%`; }
      if (el.fxDofFocus) { el.fxDofFocus.value = String(dofF); el.fxDofFocusVal.textContent = `${Number(dofF).toFixed(1)}m`; }
      el.glCanvas.style.filter = getCssFilterString() + bloomFilter;
    }

    function drawVignette(ctx, w, h, strengthPct) {
      if (!strengthPct || strengthPct <= 0) return;
      const rad = Math.max(w, h) * 0.72;
      const gr = ctx.createRadialGradient(w / 2, h / 2, rad * 0.35, w / 2, h / 2, rad);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(1, `rgba(10,6,20,${(strengthPct / 100) * 0.92})`);
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, w, h);
    }

    // =========================================================================
    // 5. THREE.JS, FREE-CAM, PROPS & GLB ASSETS
    // =========================================================================
    function computeEvenDimensions(longest, ratio) {
      const [rw, rh] = ratio.split(':').map(Number);
      let w = rw >= rh ? longest : Math.round((longest * rw) / rh);
      let h = rw >= rh ? Math.round((longest * rh) / rw) : longest;
      return { w: Math.max(2, w - (w % 2)), h: Math.max(2, h - (h % 2)) };
    }

    const eeveeEnvCache = {};
    let pmremGen = null;

    function getEeveeEnv(preset = 'studio') {
      if (!renderer || !preset || preset === 'none' || preset === 'off') return null;
      if (eeveeEnvCache[preset]) return eeveeEnvCache[preset];
      try {
        if (!pmremGen) pmremGen = new THREE.PMREMGenerator(renderer);
        const envScene = new THREE.Scene();
        const palettes = {
          studio: { bg: 0xc5bdd8, top: 0xdcd6ec, left: 0xe6d2c8, right: 0xc5d8f0, floor: 0x9e95b5 },
          sunset: { bg: 0x4c265e, top: 0xfde68a, left: 0xfb923c, right: 0xf472b6, floor: 0x1e293b },
          ocean:  { bg: 0x0c4a6e, top: 0xbae6fd, left: 0x38bdf8, right: 0x7dd3fc, floor: 0x082f49 },
          night:  { bg: 0x0f172a, top: 0x6366f1, left: 0x38bdf8, right: 0xa855f7, floor: 0x020617 },
        }[preset] || { bg: 0xebe5f7, top: 0xffffff, left: 0xffe4d6, right: 0xdbeafe, floor: 0xd9d0ec };
        envScene.background = new THREE.Color(palettes.bg);
        const addPanel = (w, h, col, x, y, z, rx, ry) => {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
          m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); envScene.add(m);
        };
        addPanel(14, 14, palettes.top,   0,  7,  0, Math.PI / 2, 0);
        addPanel(10,  7, palettes.left, -7,  2,  0, 0, Math.PI / 2);
        addPanel(10,  7, palettes.right, 7,  2,  0, 0, -Math.PI / 2);
        addPanel(14, 14, palettes.floor, 0, -5,  0, -Math.PI / 2, 0);
        const rt = pmremGen.fromScene(envScene, 0.04);
        eeveeEnvCache[preset] = rt.texture;
        return rt.texture;
      } catch (_) { return null; }
    }

    function parseLookBlock(code) {
      const m = code.match(/\/\*\s*look\s*(\{[\s\S]*?\})\s*\*\//);
      if (!m) return null;
      try { return JSON.parse(m[1]); } catch (_) { return null; }
    }

    function applyLookFromCode(code) {
      const look = parseLookBlock(code);
      if (!renderer) return;
      const envPreset = look && look.env !== undefined ? look.env : 'studio';
      if (scene) scene.environment = getEeveeEnv(envPreset);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = (look && typeof look.exposure === 'number') ? Math.min(look.exposure, 1.0) : 0.88;
      if (look) {
        if (typeof look.bloom === 'number') state.fx.bloom = Math.max(0, Math.min(100, look.bloom <= 1 ? Math.round(look.bloom * 100) : look.bloom));
        if (typeof look.vignette === 'number') state.fx.vignette = Math.max(0, Math.min(85, look.vignette <= 1 ? Math.round(look.vignette * 100) : look.vignette));
        if (typeof look.bright === 'number') state.fx.bright = Math.max(60, Math.min(140, look.bright));
        if (typeof look.contrast === 'number') state.fx.contrast = Math.max(70, Math.min(150, look.contrast));
        if (typeof look.sat === 'number') state.fx.sat = Math.max(30, Math.min(180, look.sat));
        if (typeof look.ink === 'number') state.fx.ink = Math.max(0, Math.min(100, look.ink <= 1 ? Math.round(look.ink * 100) : look.ink));
        if (typeof look.inkWidth === 'number') state.fx.inkWidth = Math.max(0.5, Math.min(2.8, look.inkWidth));
        if (typeof look.dofBlur === 'number') state.fx.dofBlur = Math.max(0, Math.min(100, look.dofBlur <= 1 ? Math.round(look.dofBlur * 100) : look.dofBlur));
        if (typeof look.dofFocus === 'number') state.fx.dofFocus = Math.max(1.2, Math.min(24, look.dofFocus));
        applyFxPreviewUI();
      }
    }

    function initThree() {
      renderer = new THREE.WebGLRenderer({ canvas: el.glCanvas, antialias: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.88;
      renderer.outputEncoding = THREE.sRGBEncoding;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, 1, 0.1, 250);
      camera.layers.enable(0);
      camera.layers.enable(helpers.NOINK);
      window._edulweissPost = window.EdulweissRicks ? window.EdulweissRicks.createPostPipeline(renderer) : null;
      attachOrbitControls();
    }

    function attachOrbitControls() {
      if (orbitControls) { orbitControls.dispose(); orbitControls = null; }
      if (typeof THREE.OrbitControls !== 'undefined' && camera && el.glCanvas) {
        orbitControls = new THREE.OrbitControls(camera, el.glCanvas);
        orbitControls.enableDamping = false;
        orbitControls.enabled = state.freeCam;
        orbitControls.addEventListener('change', () => {
          if (state.freeCam) { updateFreeCamCoordsUI(); if (window._edulweissPost) {
            const p = helpers.post;
            window._edulweissPost.render(scene, camera, {
              inkStrength: p.inkStrength !== null ? p.inkStrength : (state.fx.ink || 0) / 100,
              inkWidth: p.inkWidth !== null ? p.inkWidth : (state.fx.inkWidth || 1.35),
              dofBlur: p.dofBlur !== null ? p.dofBlur : ((state.fx.dofBlur || 0) / 100) * 3.0,
              dofFocus: p.dofFocus !== null ? p.dofFocus : (state.fx.dofFocus || 5.5),
              dofRange: p.dofRange !== null ? p.dofRange : 6.0
            });
          } else {
            renderer.render(scene, camera);
          } }
        });
      }
    }

    function updateFreeCamCoordsUI() {
      if (!camera) return;
      const p = camera.position;
      const t = orbitControls ? orbitControls.target : new THREE.Vector3(0, 0, 0);
      el.freeCamCoords.textContent = `Pos(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}) • Look(${t.x.toFixed(2)}, ${t.y.toFixed(2)}, ${t.z.toFixed(2)})`;
    }

    function setFreeCamMode(on) {
      state.freeCam = Boolean(on);
      if (orbitControls) orbitControls.enabled = state.freeCam;
      el.hudFreeCamBadge.classList.toggle('hidden', !state.freeCam);
      el.freeCamBar.classList.toggle('hidden', !state.freeCam);
      el.freeCamToggleBtn.className = state.freeCam
        ? 'nb-btn st-btn-active inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-semibold cursor-pointer'
        : 'nb-btn st-btn inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium cursor-pointer';
      if (state.freeCam) { updateFreeCamCoordsUI(); showToast('Free-Cam aktif: seret mouse untuk putar kamera'); }
    }

    function disposeScene(target) {
      if (!target) return;
      target.traverse((obj) => {
        if (obj.userData && obj.userData._isSharedAsset) return;
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => {
            for (const k in m) { if (m[k] && typeof m[k].dispose === 'function') m[k].dispose(); }
            if (typeof m.dispose === 'function') m.dispose();
          });
        }
      });
      while (target.children.length > 0) target.remove(target.children[0]);
      target.background = null; target.fog = null;
    }

    function fitViewportFrame() {
      const rect = el.viewportContainer.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const availW = Math.max(160, rect.width - 10), availH = Math.max(160, rect.height - 10);
      const aspect = state.width / state.height;
      let dw = availW, dh = dw / aspect;
      if (dh > availH) { dh = availH; dw = dh * aspect; }
      el.canvasFrame.style.width = `${Math.floor(dw)}px`;
      el.canvasFrame.style.height = `${Math.floor(dh)}px`;
      drawWaveform();
    }

    function applyRenderConfig(recompile = true) {
      const { w, h } = computeEvenDimensions(state.longestSide, state.ratio);
      state.width = w; state.height = h;
      if (renderer && camera) {
        const previewScale = (!state.isExporting && state.lightPreview) ? 0.6 : 1.0;
        renderer.setPixelRatio(previewScale);
        renderer.setSize(w, h, false);
        el.overlayCanvas.width = w; el.overlayCanvas.height = h;
        camera.aspect = w / h; camera.updateProjectionMatrix();
      }
      const sc = activeScene();
      const total = Math.max(1, Math.round(sc.duration * state.fps));
      el.hudResolution.textContent = `${w}×${h}`;
      el.hudFps.textContent = `${state.fps} FPS`;
      el.summaryDim.textContent = `${w}×${h}`;
      el.summaryFrames.textContent = `${total} frame`;
      fitViewportFrame();
      updateTimelineUI();
      if (recompile) compileAndRun(true);
    }

    function syncDurationPillsUI(dur) {
      const isPreset = [3, 5, 10].includes(dur);
      setActivePill(el.durGroup, 'data-dur', isPreset ? String(dur) : 'custom');
      el.customDurRow.classList.toggle('hidden', isPreset);
      el.customDurationInput.value = String(dur);
    }

    function parsePropsBlock(code) {
      const m = code.match(/\/\*\s*props\s*(\[[\s\S]*?\])\s*\*\//);
      if (!m) return [];
      try {
        const arr = JSON.parse(m[1]);
        return Array.isArray(arr) ? arr.filter((x) => x && typeof x.key === 'string') : [];
      } catch (err) { setStatus('error', `JSON props error: ${err.message}`); return []; }
    }

    function syncPropsFromCode(code, preserve = true) {
      const sc = activeScene();
      const schema = parsePropsBlock(code);
      const vals = {};
      schema.forEach((p) => {
        vals[p.key] = preserve && Object.prototype.hasOwnProperty.call(sc.propsValues, p.key) ? sc.propsValues[p.key] : p.value;
      });
      state.propsSchema = schema;
      sc.propsValues = vals;
      el.propsCountBadge.textContent = String(schema.length);
      renderPropsUI();
    }

    function renderPropsUI() {
      const sc = activeScene();
      el.propsContainer.innerHTML = '';
      if (state.propsSchema.length === 0) {
        el.propsContainer.innerHTML = `<div class="col-span-full rounded-md border border-dashed border-[var(--border-strong)] p-4 text-center text-xs text-[var(--text-muted)]">Belum ada props di baris pertama kode.</div>`;
        return;
      }
      state.propsSchema.forEach((prop) => {
        const val = sc.propsValues[prop.key];
        const card = document.createElement('div');
        card.className = 'studio-surface rounded-md p-2.5 space-y-1.5';
        card.innerHTML = `<div class="flex justify-between items-center gap-1"><span class="text-xs font-semibold text-[var(--text-main)]">${prop.label || prop.key}</span><code class="text-[10px] font-mono bg-[var(--bg-editor)] text-[var(--accent-text)] px-1.5 py-0.5 rounded border border-[var(--border)]">P.${prop.key}</code></div>`;
        if (prop.type === 'color') {
          const row = document.createElement('div'); row.className = 'flex gap-2 items-center';
          const inp = document.createElement('input'); inp.type = 'color'; inp.value = String(val || '#ffffff'); inp.className = 'w-8 h-7 rounded border border-[var(--border-strong)] bg-transparent cursor-pointer';
          const hex = document.createElement('input'); hex.type = 'text'; hex.value = String(val || '#ffffff'); hex.className = 'flex-1 border rounded px-2 py-0.5 text-xs font-mono font-medium';
          inp.addEventListener('input', () => { sc.propsValues[prop.key] = inp.value; hex.value = inp.value; renderSingleFrame(state.currentTime); scheduleProjectAutoSave(); });
          hex.addEventListener('change', () => { if (/^#[0-9a-fA-F]{6}$/.test(hex.value.trim())) { sc.propsValues[prop.key] = hex.value.trim(); inp.value = hex.value.trim(); renderSingleFrame(state.currentTime); scheduleProjectAutoSave(); } });
          row.append(inp, hex); card.appendChild(row);
        } else if (prop.type === 'range') {
          const row = document.createElement('div'); row.className = 'flex gap-2 items-center';
          const inp = document.createElement('input'); inp.type = 'range'; inp.min = prop.min ?? 0; inp.max = prop.max ?? 10; inp.step = prop.step ?? 0.1; inp.value = val; inp.className = 'nb-slider flex-1';
          const out = document.createElement('span'); out.className = 'font-mono text-xs font-extrabold w-10 text-right'; out.textContent = Number(val).toFixed(2).replace(/\.00$/, '');
          inp.addEventListener('input', () => { const n = parseFloat(inp.value); sc.propsValues[prop.key] = n; out.textContent = Number(n).toFixed(2).replace(/\.00$/, ''); renderSingleFrame(state.currentTime); scheduleProjectAutoSave(); });
          row.append(inp, out); card.appendChild(row);
        } else if (prop.type === 'checkbox') {
          const lbl = document.createElement('label'); lbl.className = 'flex items-center gap-2 cursor-pointer text-xs font-bold';
          const inp = document.createElement('input'); inp.type = 'checkbox'; inp.checked = Boolean(val); inp.className = 'w-4 h-4 accent-purple-600';
          const sp = document.createElement('span'); sp.textContent = inp.checked ? 'Aktif' : 'Nonaktif';
          inp.addEventListener('change', () => { sc.propsValues[prop.key] = inp.checked; sp.textContent = inp.checked ? 'Aktif' : 'Nonaktif'; renderSingleFrame(state.currentTime); scheduleProjectAutoSave(); });
          lbl.append(inp, sp); card.appendChild(lbl);
        } else {
          const inp = document.createElement('input'); inp.type = prop.type === 'number' ? 'number' : 'text'; inp.value = String(val ?? '');
          inp.className = 'w-full border rounded px-2 py-1 text-xs font-medium';
          inp.addEventListener('input', () => { sc.propsValues[prop.key] = prop.type === 'number' ? parseFloat(inp.value) || 0 : inp.value; renderSingleFrame(state.currentTime); scheduleProjectAutoSave(); });
          card.appendChild(inp);
        }
        el.propsContainer.appendChild(card);
      });
    }

    function renderAssetsUI() {
      el.assetsCountBadge.textContent = String(state.assetsMeta.length);
      el.assetsListContainer.innerHTML = '';
      if (state.assetsMeta.length === 0) {
        el.assetsListContainer.innerHTML = `<div class="col-span-full rounded-md border border-dashed border-[var(--border-strong)] p-4 text-center text-xs text-[var(--text-muted)]">Belum ada file <code class="text-[var(--accent-text)]">.glb/.gltf</code> diimpor.</div>`;
        return;
      }
      state.assetsMeta.forEach((meta) => {
        const card = document.createElement('div');
        card.className = 'studio-surface rounded-md p-2.5 space-y-2';
        card.innerHTML = `<div class="flex justify-between items-start gap-1"><div class="min-w-0"><p class="text-xs font-mono font-semibold text-[var(--accent-text)] truncate">assets.${meta.key}</p><p class="text-[10px] text-[var(--text-muted)] truncate">${meta.filename} • ${meta.meshCount} mesh</p></div><button type="button" data-rm="1" class="nb-btn st-btn p-1 rounded cursor-pointer"><i data-lucide="trash-2" class="w-3 h-3"></i></button></div><button type="button" data-cp="1" class="nb-btn st-btn w-full py-1 rounded text-[11px] font-semibold cursor-pointer">Salin Cuplikan</button>`;
        card.querySelector('[data-cp]').addEventListener('click', () => copyText(`if (assets.${meta.key}) {\n  const m = assets.${meta.key}.clone();\n  scene.add(m);\n}`, `Cuplikan assets.${meta.key} disalin`));
        card.querySelector('[data-rm]').addEventListener('click', () => {
          delete state.assets[meta.key];
          state.assetsMeta = state.assetsMeta.filter((x) => x.key !== meta.key);
          renderAssetsUI(); compileAndRun(true);
        });
        el.assetsListContainer.appendChild(card);
      });
      if (window.lucide) window.lucide.createIcons();
    }

    async function handleGlbUpload(files) {
      if (!files || !files.length) return;
      if (typeof THREE.GLTFLoader === 'undefined') { showToast('GLTFLoader tidak tersedia'); return; }
      const loader = new THREE.GLTFLoader();
      for (const f of files) {
        try {
          const buf = await f.arrayBuffer();
          await new Promise((res, rej) => {
            loader.parse(buf, '', (gltf) => {
              let key = f.name.replace(/\.(glb|gltf)$/i, '').replace(/[^a-zA-Z0-9_]/g, '_') || 'model3d';
              if (/^[0-9]/.test(key)) key = 'm_' + key;
              let mc = 0; gltf.scene.traverse((o) => { o.userData._isSharedAsset = true; if (o.isMesh) { mc++; o.castShadow = true; o.receiveShadow = true; } });
              gltf.scene.userData.animations = gltf.animations || [];
              state.assets[key] = gltf.scene;
              state.assetsMeta.push({ key, filename: f.name, size: f.size, meshCount: mc, animCount: (gltf.animations || []).length });
              res();
            }, rej);
          });
          showToast(`Model "${f.name}" dimuat ke assets`);
        } catch (err) { showToast(`Gagal memuat ${f.name}`); }
      }
      renderAssetsUI(); compileAndRun(true);
    }

    function setStatus(type, msg) {
      el.statusText.textContent = msg;
      el.statusDot.className = type === 'error' ? 'w-2 h-2 rounded-full bg-rose-400 shrink-0' : 'w-2 h-2 rounded-full bg-emerald-400 shrink-0';
    }

    // =========================================================================
    // 5B. AUTOMATIC PROCEDURAL SFX SYNTHESIZER (/* sfx [...] */)
    // =========================================================================
    let liveAudioCtx = null;
    let liveSfxSource = null;

    function parseSfxBlock(code) {
      const m = code.match(/\/\*\s*sfx\s*(\[[\s\S]*?\])\s*\*\//);
      if (!m) return [];
      try {
        const arr = JSON.parse(m[1]);
        return Array.isArray(arr) ? arr.filter((x) => x && typeof x.t === 'number' && typeof x.type === 'string') : [];
      } catch (_) { return []; }
    }

    function createNoiseBuffer(ctx, durSec) {
      const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        data[i] = (s - Math.floor(s)) * 2 - 1;
      }
      return buf;
    }

    function scheduleSfxEvent(ctx, dest, ev) {
      const t0 = Math.max(0, ev.t);
      const vol = Math.max(0.05, Math.min(1.5, ev.vol ?? 0.8));
      const type = String(ev.type || '').toLowerCase();

      if (type === 'boom') {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(140, t0); osc.frequency.exponentialRampToValueAtTime(28, t0 + 0.85);
        g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.0);
        osc.connect(g); g.connect(dest); osc.start(t0); osc.stop(t0 + 1.05);

        const n = ctx.createBufferSource(); n.buffer = createNoiseBuffer(ctx, 1.3);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t0); f.frequency.exponentialRampToValueAtTime(110, t0 + 1.2);
        const ng = ctx.createGain(); ng.gain.setValueAtTime(vol * 0.85, t0); ng.gain.exponentialRampToValueAtTime(0.001, t0 + 1.25);
        n.connect(f); f.connect(ng); ng.connect(dest); n.start(t0); n.stop(t0 + 1.3);
      } else if (type === 'rocket') {
        const dur = ev.dur || 3.4;
        const n = ctx.createBufferSource(); n.buffer = createNoiseBuffer(ctx, dur);
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(180, t0); f.frequency.linearRampToValueAtTime(340, t0 + dur); f.Q.value = 0.7;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t0); ng.gain.linearRampToValueAtTime(vol * 0.9, t0 + 0.35);
        ng.gain.setValueAtTime(vol * 0.85, t0 + dur - 0.5); ng.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        n.connect(f); f.connect(ng); ng.connect(dest); n.start(t0); n.stop(t0 + dur);

        const sub = ctx.createOscillator(), sg = ctx.createGain();
        sub.type = 'sawtooth'; sub.frequency.setValueAtTime(52, t0); sub.frequency.linearRampToValueAtTime(74, t0 + dur);
        const sf = ctx.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 140;
        sg.gain.setValueAtTime(0.001, t0); sg.gain.linearRampToValueAtTime(vol * 0.45, t0 + 0.3); sg.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        sub.connect(sf); sf.connect(sg); sg.connect(dest); sub.start(t0); sub.stop(t0 + dur);
      } else if (type === 'whoosh') {
        const n = ctx.createBufferSource(); n.buffer = createNoiseBuffer(ctx, 0.45);
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.2;
        f.frequency.setValueAtTime(220, t0); f.frequency.exponentialRampToValueAtTime(1900, t0 + 0.16); f.frequency.exponentialRampToValueAtTime(260, t0 + 0.42);
        const ng = ctx.createGain(); ng.gain.setValueAtTime(0.001, t0); ng.gain.linearRampToValueAtTime(vol * 0.75, t0 + 0.14); ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.44);
        n.connect(f); f.connect(ng); ng.connect(dest); n.start(t0); n.stop(t0 + 0.45);
      } else if (type === 'beep') {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(ev.freq || 980, t0);
        g.gain.setValueAtTime(vol * 0.55, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        osc.connect(g); g.connect(dest); osc.start(t0); osc.stop(t0 + 0.2);
      } else if (type === 'thud') {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(130, t0); osc.frequency.exponentialRampToValueAtTime(36, t0 + 0.22);
        g.gain.setValueAtTime(vol * 0.9, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
        osc.connect(g); g.connect(dest); osc.start(t0); osc.stop(t0 + 0.28);
      } else if (type === 'knock') {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'square'; osc.frequency.setValueAtTime(260, t0); osc.frequency.exponentialRampToValueAtTime(95, t0 + 0.08);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
        g.gain.setValueAtTime(vol * 0.75, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
        osc.connect(f); f.connect(g); g.connect(dest); osc.start(t0); osc.stop(t0 + 0.12);
      } else if (type === 'sparkle') {
        [1046, 1318, 1568, 2093].forEach((fr, idx) => {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          const st = t0 + idx * 0.06;
          osc.type = 'sine'; osc.frequency.setValueAtTime(fr, st);
          g.gain.setValueAtTime(vol * 0.3, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.35);
          osc.connect(g); g.connect(dest); osc.start(st); osc.stop(st + 0.36);
        });
      } else if (type === 'splash') {
        const imp = ctx.createOscillator(), ig = ctx.createGain();
        imp.type = 'sine'; imp.frequency.setValueAtTime(190, t0); imp.frequency.exponentialRampToValueAtTime(52, t0 + 0.24);
        ig.gain.setValueAtTime(vol * 0.78, t0); ig.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
        imp.connect(ig); ig.connect(dest); imp.start(t0); imp.stop(t0 + 0.3);

        const dur = ev.dur || 1.65;
        const n = ctx.createBufferSource(); n.buffer = createNoiseBuffer(ctx, dur);
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.85;
        f.frequency.setValueAtTime(1100, t0); f.frequency.exponentialRampToValueAtTime(3400, t0 + 0.12); f.frequency.exponentialRampToValueAtTime(520, t0 + dur);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t0); ng.gain.linearRampToValueAtTime(vol * 0.95, t0 + 0.045);
        ng.gain.exponentialRampToValueAtTime(vol * 0.28, t0 + 0.55); ng.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        n.connect(f); f.connect(ng); ng.connect(dest); n.start(t0); n.stop(t0 + dur);

        for (let i = 0; i < 7; i++) {
          const bt = t0 + 0.14 + i * 0.11;
          const bo = ctx.createOscillator(), bg = ctx.createGain();
          const f0 = 360 + ((i * 173) % 420);
          bo.type = 'sine'; bo.frequency.setValueAtTime(f0, bt); bo.frequency.exponentialRampToValueAtTime(f0 * 2.05, bt + 0.075);
          bg.gain.setValueAtTime(vol * 0.26, bt); bg.gain.exponentialRampToValueAtTime(0.001, bt + 0.085);
          bo.connect(bg); bg.connect(dest); bo.start(bt); bo.stop(bt + 0.09);
        }
      } else if (type === 'bubbles') {
        const dur = ev.dur || 1.5;
        const count = Math.max(6, Math.min(18, Math.round(dur * 8)));
        for (let i = 0; i < count; i++) {
          const bt = t0 + (i / count) * dur * 0.9;
          const f0 = 280 + ((i * 197 + 83) % 520);
          const bo = ctx.createOscillator(), bg = ctx.createGain();
          bo.type = 'sine'; bo.frequency.setValueAtTime(f0, bt); bo.frequency.exponentialRampToValueAtTime(f0 * 2.2, bt + 0.065);
          bg.gain.setValueAtTime(0.001, bt); bg.gain.linearRampToValueAtTime(vol * 0.34, bt + 0.015); bg.gain.exponentialRampToValueAtTime(0.001, bt + 0.08);
          bo.connect(bg); bg.connect(dest); bo.start(bt); bo.stop(bt + 0.085);
        }
        const n = ctx.createBufferSource(); n.buffer = createNoiseBuffer(ctx, dur);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
        const ng = ctx.createGain(); ng.gain.setValueAtTime(0.001, t0); ng.gain.linearRampToValueAtTime(vol * 0.24, t0 + 0.2); ng.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        n.connect(f); f.connect(ng); ng.connect(dest); n.start(t0); n.stop(t0 + dur);
      } else if (type === 'underwater') {
        const dur = ev.dur || 2.2;
        const n = ctx.createBufferSource(); n.buffer = createNoiseBuffer(ctx, dur);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.4;
        f.frequency.setValueAtTime(420, t0); f.frequency.exponentialRampToValueAtTime(140, t0 + dur);
        const ng = ctx.createGain(); ng.gain.setValueAtTime(0.001, t0); ng.gain.linearRampToValueAtTime(vol * 0.65, t0 + 0.25); ng.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        n.connect(f); f.connect(ng); ng.connect(dest); n.start(t0); n.stop(t0 + dur);
        const sub = ctx.createOscillator(), sg = ctx.createGain();
        sub.type = 'sine'; sub.frequency.setValueAtTime(72, t0); sub.frequency.exponentialRampToValueAtTime(44, t0 + dur);
        sg.gain.setValueAtTime(0.001, t0); sg.gain.linearRampToValueAtTime(vol * 0.35, t0 + 0.2); sg.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        sub.connect(sg); sg.connect(dest); sub.start(t0); sub.stop(t0 + dur);
      } else if (type === 'sonar') {
        [0, 0.48].forEach((delay, idx) => {
          const st = t0 + delay, amp = idx === 0 ? vol * 0.58 : vol * 0.22;
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.setValueAtTime(ev.freq || 1320, st);
          g.gain.setValueAtTime(0.001, st); g.gain.linearRampToValueAtTime(amp, st + 0.012); g.gain.exponentialRampToValueAtTime(0.001, st + 1.35);
          osc.connect(g); g.connect(dest); osc.start(st); osc.stop(st + 1.4);
        });
      } else if (type === 'clang') {
        [380, 940, 1620].forEach((fr, idx) => {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = idx === 0 ? 'triangle' : 'square';
          osc.frequency.setValueAtTime(fr, t0); osc.frequency.exponentialRampToValueAtTime(fr * 0.86, t0 + 0.32);
          const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = 3.5;
          g.gain.setValueAtTime(vol * (idx === 0 ? 0.65 : 0.28), t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
          osc.connect(f); f.connect(g); g.connect(dest); osc.start(t0); osc.stop(t0 + 0.38);
        });
      } else if (type === 'creak') {
        const dur = ev.dur || 1.2;
        const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(115, t0); osc.frequency.linearRampToValueAtTime(78, t0 + dur * 0.55); osc.frequency.linearRampToValueAtTime(132, t0 + dur);
        f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 7.5;
        g.gain.setValueAtTime(0.001, t0); g.gain.linearRampToValueAtTime(vol * 0.55, t0 + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(f); f.connect(g); g.connect(dest); osc.start(t0); osc.stop(t0 + dur + 0.05);
      } else if (type === 'alarm') {
        [0, 0.26].forEach((d, idx) => {
          const osc = ctx.createOscillator(), g = ctx.createGain();
          osc.type = 'sawtooth'; osc.frequency.setValueAtTime(idx === 0 ? 880 : 660, t0 + d);
          const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
          g.gain.setValueAtTime(vol * 0.42, t0 + d); g.gain.exponentialRampToValueAtTime(0.001, t0 + d + 0.22);
          osc.connect(f); f.connect(g); g.connect(dest); osc.start(t0 + d); osc.stop(t0 + d + 0.24);
        });
      } else if (type === 'waves') {
        const dur = ev.dur || 2.6;
        const n = ctx.createBufferSource(); n.buffer = createNoiseBuffer(ctx, dur);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass';
        f.frequency.setValueAtTime(280, t0); f.frequency.linearRampToValueAtTime(860, t0 + dur * 0.45); f.frequency.exponentialRampToValueAtTime(220, t0 + dur);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.001, t0); ng.gain.linearRampToValueAtTime(vol * 0.52, t0 + dur * 0.42); ng.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        n.connect(f); f.connect(ng); ng.connect(dest); n.start(t0); n.stop(t0 + dur);
      } else if (type === 'seagull') {
        const pitch = ev.pitch || (0.92 + ((Math.floor(t0 * 10) % 5) * 0.05));
        for (let k = 0; k < 3; k++) {
          const s = t0 + k * 0.27, d = 0.22 - k * 0.02;
          const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
          o.type = 'sawtooth'; lfo.frequency.value = 38; lg.gain.value = 55 * pitch; lfo.connect(lg); lg.connect(o.frequency);
          o.frequency.setValueAtTime(1050 * pitch, s); o.frequency.linearRampToValueAtTime(1900 * pitch, s + d * 0.35); o.frequency.exponentialRampToValueAtTime(1250 * pitch, s + d);
          bp.type = 'bandpass'; bp.frequency.value = 2100 * pitch; bp.Q.value = 1.1;
          g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol * (1 - k * 0.15), s + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
          o.connect(bp); bp.connect(g); g.connect(dest); o.start(s); lfo.start(s); o.stop(s + d + 0.05); lfo.stop(s + d + 0.05);
        }
      } else if (type === 'birds') {
        const dur = ev.dur || 2.2;
        const burstCount = Math.max(2, Math.round(dur / 0.55));
        for (let b = 0; b < burstCount; b++) {
          const bt = t0 + b * 0.55;
          const n = 4 + ((Math.floor(bt * 10) + b) % 4);
          for (let k = 0; k < n; k++) {
            const s = bt + k * 0.09, f0 = 3200 + (((k + b) * 7919) % 5) * 350;
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f0 * 1.5, s + 0.05);
            g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol * 0.65, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.06);
            o.connect(g); g.connect(dest); o.start(s); o.stop(s + 0.08);
          }
        }
      } else { // pop
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(280, t0); osc.frequency.exponentialRampToValueAtTime(720, t0 + 0.08);
        g.gain.setValueAtTime(vol * 0.6, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
        osc.connect(g); g.connect(dest); osc.start(t0); osc.stop(t0 + 0.12);
      }
    }

    function scheduleAmbientBgm(off, dest, preset, durSec) {
      if (!preset || preset === 'off') return;
      const chords = preset === 'space' ? [110, 164.81, 220, 261.63]
        : preset === 'epic' ? [98, 146.83, 196, 293.66]
        : [82.41, 123.47, 155.56, 185.0];
      chords.forEach((freq, i) => {
        const osc = off.createOscillator(), f = off.createBiquadFilter(), g = off.createGain();
        osc.type = preset === 'epic' ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(freq, 0);
        f.type = 'lowpass'; f.frequency.setValueAtTime(preset === 'epic' ? 420 : 320, 0);
        const amp = 0.075 / (i * 0.4 + 1);
        g.gain.setValueAtTime(0.001, 0);
        g.gain.linearRampToValueAtTime(amp, Math.min(1.5, durSec * 0.2));
        g.gain.setValueAtTime(amp, Math.max(0.2, durSec - 1.8));
        g.gain.exponentialRampToValueAtTime(0.001, durSec);
        osc.connect(f); f.connect(g); g.connect(dest);
        osc.start(0); osc.stop(durSec);
      });
    }

    async function buildSfxAudioBuffer(sfxList, durationSec, voiceInput = null, voOffsetSec = 0) {
      const voTracks = Array.isArray(voiceInput)
        ? voiceInput.filter((tr) => tr && tr.file)
        : (voiceInput ? [{ file: voiceInput, startTime: 0, offsetSec: voOffsetSec || 0, maxDur: durationSec }] : []);
      const hasVo = voTracks.length > 0;
      const hasBgm = state.bgmFile || (state.bgmPreset && state.bgmPreset !== 'off');
      if ((!sfxList || sfxList.length === 0) && !hasVo && !hasBgm) return null;
      const sampleRate = 48000;
      const totalSamples = Math.max(sampleRate, Math.ceil(durationSec * sampleRate));
      const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OfflineCtx) return null;
      try {
        const off = new OfflineCtx(2, totalSamples, sampleRate);
        const duckFactor = (hasVo && state.autoDuck) ? 0.62 : 1.0;

        if (hasVo && state.volVo > 0) {
          const decodedCache = new Map();
          for (const tr of voTracks) {
            try {
              let dec = decodedCache.get(tr.file);
              if (!dec) {
                dec = await off.decodeAudioData(await tr.file.arrayBuffer());
                decodedCache.set(tr.file, dec);
              }
              const src = off.createBufferSource(); src.buffer = dec;
              const vg = off.createGain(); vg.gain.value = state.volVo;
              src.connect(vg); vg.connect(off.destination);
              const safeOff = Math.max(0, Math.min(dec.duration - 0.05, tr.offsetSec || 0));
              const playDur = Math.max(0.05, Math.min(tr.maxDur || durationSec, dec.duration - safeOff));
              src.start(Math.max(0, tr.startTime || 0), safeOff, playDur);
            } catch (_) {}
          }
        }

        if (state.volSfx > 0 && sfxList && sfxList.length > 0) {
          const sfxBus = off.createGain();
          sfxBus.gain.value = state.volSfx * duckFactor;
          sfxBus.connect(off.destination);
          sfxList.forEach((ev) => scheduleSfxEvent(off, sfxBus, ev));
        }

        if (state.volBgm > 0 && hasBgm) {
          const bgmBus = off.createGain();
          bgmBus.gain.setValueAtTime(state.volBgm * duckFactor, 0);
          bgmBus.gain.setValueAtTime(state.volBgm * duckFactor, Math.max(0.2, durationSec - 1.5));
          bgmBus.gain.exponentialRampToValueAtTime(0.001, durationSec);
          bgmBus.connect(off.destination);
          if (state.bgmFile) {
            try {
              const decBgm = await off.decodeAudioData(await state.bgmFile.arrayBuffer());
              const bSrc = off.createBufferSource(); bSrc.buffer = decBgm; bSrc.loop = true;
              bSrc.connect(bgmBus); bSrc.start(0); bSrc.stop(durationSec);
            } catch (_) {}
          } else {
            scheduleAmbientBgm(off, bgmBus, state.bgmPreset, durationSec);
          }
        }
        return await off.startRendering();
      } catch (_) { return null; }
    }

    function stopLiveSfx() {
      if (liveSfxSource) {
        try { liveSfxSource.stop(); } catch (_) {}
        liveSfxSource = null;
      }
    }

    function startLiveSfxAt(offsetSec) {
      stopLiveSfx();
      if (!state.sfxBuffer) return;
      try {
        if (!liveAudioCtx) liveAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (liveAudioCtx.state === 'suspended') liveAudioCtx.resume().catch(() => {});
        const src = liveAudioCtx.createBufferSource();
        src.buffer = state.sfxBuffer;
        src.connect(liveAudioCtx.destination);
        const safeOffset = Math.max(0, Math.min(state.sfxBuffer.duration - 0.02, offsetSec));
        src.start(0, safeOffset);
        liveSfxSource = src;
      } catch (_) {}
    }

    function renderSfxPins(list, dur) {
      if (!el.sfxPinsLayer) return;
      el.sfxPinsLayer.innerHTML = '';
      (list || []).forEach((ev) => {
        const pct = Math.max(0, Math.min(100, (ev.t / Math.max(0.1, dur)) * 100));
        const pin = document.createElement('div');
        pin.className = 'absolute bottom-1 w-2 h-2 rounded-full bg-violet-400 border border-[#0e1016]';
        pin.style.left = `calc(${pct}% - 4px)`;
        pin.title = `SFX: ${ev.type} @ ${ev.t}s`;
        el.sfxPinsLayer.appendChild(pin);
      });
    }

    async function refreshSfxFromCode(code, durationSec) {
      const list = parseSfxBlock(code);
      state.sfxList = list;
      el.hudSfxBadge.classList.toggle('hidden', list.length === 0);
      el.hudSfxBadge.textContent = `SFX ${list.length}`;
      renderSfxPins(list, durationSec);
      stopLiveSfx();
      const hasBgm = state.bgmFile || (state.bgmPreset && state.bgmPreset !== 'off');
      state.sfxBuffer = (list.length > 0 || hasBgm) ? await buildSfxAudioBuffer(list, durationSec, null) : null;
      if (state.isPlaying && !state.isExporting && state.sfxBuffer) startLiveSfxAt(state.currentTime);
    }

    function autoDetectMetaFromCode(sc) {
      let changed = false;
      const metaMatch = sc.code.match(/\/\*\s*meta\s*(\{[\s\S]*?\})\s*\*\//);
      if (metaMatch) {
        try {
          const meta = JSON.parse(metaMatch[1]);
          if (typeof meta.dur === 'number' && meta.dur >= 1 && meta.dur <= 600 && meta.dur !== sc.duration) {
            sc.duration = Math.round(meta.dur); changed = true;
          }
          if (typeof meta.ratio === 'string' && ['1:1','16:9','9:16','4:5'].includes(meta.ratio) && meta.ratio !== state.ratio) {
            state.ratio = meta.ratio; setActivePill(el.ratioGroup, 'data-ratio', state.ratio);
            const dim = computeEvenDimensions(state.longestSide, state.ratio);
            state.width = dim.w; state.height = dim.h;
            renderer.setSize(state.width, state.height, false);
            el.overlayCanvas.width = state.width; el.overlayCanvas.height = state.height;
            fitViewportFrame();
          }
        } catch (_) {}
      } else {
        const durMatch = sc.code.match(/\bconst\s+DUR\s*=\s*(\d+(?:\.\d+)?)/);
        if (durMatch) {
          const d = Math.max(1, Math.min(120, Math.round(parseFloat(durMatch[1]))));
          if (d && d !== sc.duration) { sc.duration = d; changed = true; }
        }
      }
      if (changed) {
        syncDurationPillsUI(sc.duration);
        renderSceneTabs();
        renderMarkersUI();
        el.hudResolution.textContent = `${state.width}×${state.height}`;
        el.summaryDim.textContent = `${state.width}×${state.height}`;
        el.summaryFrames.textContent = `${Math.round(sc.duration * state.fps)}f`;
      }
    }

    function pushSceneHistory(sc) {
      if (!sc.history) sc.history = [];
      if (sc.history.length > 0 && sc.history[0].code === sc.code) return;
      sc.history.unshift({ ts: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), code: sc.code });
      if (sc.history.length > 5) sc.history.length = 5;
    }

    function renderHistoryPopover() {
      const sc = activeScene();
      const hist = sc.history || [];
      el.historyList.innerHTML = '';
      if (hist.length === 0) {
        el.historyList.innerHTML = '<p class="text-[11px] text-[var(--text-muted)] px-1 py-2">Belum ada riwayat versi.</p>';
        return;
      }
      hist.forEach((item, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'w-full text-left px-2 py-1.5 rounded text-[11px] font-medium bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-main)] flex items-center justify-between cursor-pointer';
        b.innerHTML = `<span>Versi #${hist.length - i}</span><span class="font-mono text-[10px] opacity-70">${item.ts}</span>`;
        b.addEventListener('click', () => {
          el.codeEditor.value = item.code;
          updateLineNumbers(); compileAndRun(true); el.historyPopover.classList.add('hidden');
          showToast(`Kembali ke versi ${item.ts}`);
        });
        el.historyList.appendChild(b);
      });
    }

    function compileAndRun(preserveProps = true) {
      const sc = activeScene();
      sc.code = el.codeEditor.value;
      const t0 = performance.now();
      autoDetectMetaFromCode(sc);
      syncPropsFromCode(sc.code, preserveProps);
      refreshSfxFromCode(sc.code, sc.duration);

      const prevPos = camera ? camera.position.clone() : new THREE.Vector3(0, 1.5, 6);
      const prevTgt = orbitControls ? orbitControls.target.clone() : new THREE.Vector3(0, 0, 0);
      disposeScene(scene);
      scene = new THREE.Scene();
      applyLookFromCode(sc.code);
      camera = new THREE.PerspectiveCamera(45, state.width / state.height, 0.1, 250);
      camera.layers.enable(0);
      camera.layers.enable(helpers.NOINK);
      helpers.post.dofFocus = null; helpers.post.dofRange = null; helpers.post.dofBlur = null;
      helpers.post.inkWidth = null; helpers.post.inkStrength = null; helpers.post.sat = null; helpers.post.contrast = null; helpers.post.exposure = null; helpers.post.warmth = null; helpers.post.vignette = null; helpers.post.flash = 0;
      camera.position.copy(prevPos);
      attachOrbitControls();
      if (orbitControls) { orbitControls.target.copy(prevTgt); orbitControls.update(); }

      try {
        const factory = new Function('THREE', 'scene', 'camera', 'renderer', 'W', 'H', 'D', 'P', 'helpers', 'overlayCtx', 'assets', sc.code);
        const fn = factory(THREE, scene, camera, renderer, state.width, state.height, sc.duration, sc.propsValues, helpers, overlayCtx, state.assets);
        if (typeof fn !== 'function') { state.renderFn = null; setStatus('error', 'Kode belum mengembalikan function render(t).'); return false; }
        state.renderFn = fn;
        pushSceneHistory(sc);
        renderSingleFrame(state.currentTime);
        if (!state.isExporting) setTimeout(() => captureSceneThumb(state.activeSceneIdx), 60);
        el.compileTimeText.textContent = `${(performance.now() - t0).toFixed(1)}ms`;
        setStatus('ok', `${sc.name} aktif`);
        return true;
      } catch (err) {
        state.renderFn = null; el.compileTimeText.textContent = 'Error';
        const lm = String(err.stack || '').match(/<anonymous>:(\d+):/);
        const lineInfo = lm ? ` (baris ~${Math.max(1, parseInt(lm[1], 10) - 2)})` : '';
        setStatus('error', `${err.name}${lineInfo}: ${err.message}`);
        return false;
      }
    }

    function renderSingleFrame(t) {
      const sc = activeScene();
      const ct = Math.max(0, Math.min(sc.duration, t));
      state.currentTime = ct;
      overlayCtx.clearRect(0, 0, state.width, state.height);
      if (state.renderFn) {
        try {
          const keepFree = state.freeCam && !state.isExporting;
          const sp = keepFree ? camera.position.clone() : null;
          const sq = keepFree ? camera.quaternion.clone() : null;
          state.renderFn(ct, sc.duration, sc.propsValues, overlayCtx);
          if (keepFree) { camera.position.copy(sp); camera.quaternion.copy(sq); updateFreeCamCoordsUI(); }
          if (window._edulweissPost) {
            const p = helpers.post;
            window._edulweissPost.render(scene, camera, {
              inkStrength: p.inkStrength !== null ? p.inkStrength : (state.fx.ink || 0) / 100,
              inkWidth: p.inkWidth !== null ? p.inkWidth : (state.fx.inkWidth || 1.35),
              dofBlur: p.dofBlur !== null ? p.dofBlur : ((state.fx.dofBlur || 0) / 100) * 3.0,
              dofFocus: p.dofFocus !== null ? p.dofFocus : (state.fx.dofFocus || 5.5),
              dofRange: p.dofRange !== null ? p.dofRange : 6.0,
              sat: p.sat !== null ? p.sat : (state.fx.sat || 100) / 100,
              contrast: p.contrast !== null ? p.contrast : (state.fx.contrast || 100) / 100,
              exposure: p.exposure !== null ? p.exposure : 1.02,
              warmth: p.warmth !== null ? p.warmth : 0.03,
              vignette: p.vignette !== null ? p.vignette : (state.fx.vignette || 0) / 100,
              flash: p.flash || 0
            });
          } else {
            renderer.render(scene, camera);
          }
          if (!state.isExporting && state.fx.vignette > 0) drawVignette(overlayCtx, state.width, state.height, state.fx.vignette);
        } catch (err) {
          setStatus('error', `Runtime error @ ${ct.toFixed(2)}s: ${err.message}`);
          state.isPlaying = false; updatePlayUI();
        }
      }
      updateTimelineUI();
    }

    function updateTimelineUI() {
      const sc = activeScene();
      const total = Math.max(1, Math.round(sc.duration * state.fps));
      const cur = Math.min(total - 1, Math.floor(state.currentTime * state.fps));
      el.currentTimeLabel.textContent = `${state.currentTime.toFixed(2).padStart(5, '0')}s`;
      el.totalTimeLabel.textContent = `${sc.duration.toFixed(2).padStart(5, '0')}s`;
      el.timeScrubber.max = String(sc.duration);
      el.timeScrubber.step = String(1 / state.fps);
      el.timeScrubber.value = String(state.currentTime);
      el.frameCounterLabel.textContent = `${cur} / ${total} frame`;
    }

    function updatePlayUI() {
      el.playPauseLabel.textContent = state.isPlaying ? 'Jeda' : 'Putar';
      el.playPauseIcon.setAttribute('data-lucide', state.isPlaying ? 'pause' : 'play');
      if (window.lucide) window.lucide.createIcons();
      if (state.isPlaying && !state.isExporting) {
        startLiveSfxAt(state.currentTime);
      } else {
        stopLiveSfx();
      }
      if (state.audioUrl) {
        if (state.isPlaying && !state.isExporting) {
          if (Math.abs(el.audioPreviewEl.currentTime - state.currentTime) > 0.25) el.audioPreviewEl.currentTime = state.currentTime;
          el.audioPreviewEl.play().catch(() => {});
        } else { el.audioPreviewEl.pause(); }
      }
    }

    function tick(now) {
      state.rafId = requestAnimationFrame(tick);
      if (!state.isPlaying || state.isExporting) { state.lastRafTime = now; return; }
      if (!state.lastRafTime) state.lastRafTime = now;
      const dt = Math.min(0.1, (now - state.lastRafTime) / 1000);
      state.lastRafTime = now;
      const sc = activeScene();
      let nextT = state.currentTime + dt;
      if (nextT >= sc.duration) {
        if (state.loop) { nextT = nextT % sc.duration; if (state.audioUrl) el.audioPreviewEl.currentTime = nextT; startLiveSfxAt(nextT); }
        else { nextT = sc.duration; state.isPlaying = false; updatePlayUI(); }
      }
      renderSingleFrame(nextT);
    }

    // =========================================================================
    // 6. EXPORT ENGINE (Single Scene OR All Scenes Combined!)
    // =========================================================================
    function downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
    }

    async function checkWebCodecsSupport() {
      if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined' || typeof Mp4Muxer === 'undefined') return null;
      for (const codec of ['avc1.640028', 'avc1.4d002a', 'avc1.42001f']) {
        try {
          const r = await VideoEncoder.isConfigSupported({ codec, width: state.width, height: state.height, bitrate: QUALITY_MAP[state.quality].bitrate, framerate: state.fps });
          if (r && r.supported) return codec;
        } catch (_) {}
      }
      return null;
    }

    function compositeFrameTo(compCtx) {
      compCtx.clearRect(0, 0, state.width, state.height);
      compCtx.save();
      compCtx.filter = getCssFilterString();
      compCtx.drawImage(el.glCanvas, 0, 0, state.width, state.height);
      if ((state.fx.bloom || 0) > 0) {
        compCtx.globalCompositeOperation = 'screen';
        compCtx.globalAlpha = Math.min(0.65, (state.fx.bloom / 100) * 0.55);
        compCtx.filter = `blur(${Math.max(4, Math.round(state.fx.bloom * 0.18))}px) brightness(125%)`;
        compCtx.drawImage(el.glCanvas, 0, 0, state.width, state.height);
      }
      compCtx.restore();
      compCtx.drawImage(el.overlayCanvas, 0, 0, state.width, state.height);
      drawVignette(compCtx, state.width, state.height, state.fx.vignette);
    }

    async function handleExport(allScenes = false) {
      if (state.isExporting) return;
      const origIdx = state.activeSceneIdx;
      const targetIndices = allScenes ? state.scenes.map((_, i) => i) : [origIdx];
      const totalFramesAll = targetIndices.reduce((acc, idx) => acc + Math.max(1, Math.round(state.scenes[idx].duration * state.fps)), 0);

      const wasPlaying = state.isPlaying;
      state.isPlaying = false; state.isExporting = true; state.cancelExportRequested = false;
      renderer.setPixelRatio(1.0);
      renderer.setSize(state.width, state.height, false);
      updatePlayUI();
      el.exportPercentText.textContent = '0%'; el.exportProgressBar.style.width = '0%';
      el.exportModal.classList.remove('hidden');

      const compCanvas = document.createElement('canvas'); compCanvas.width = state.width; compCanvas.height = state.height;
      const compCtx = compCanvas.getContext('2d');

      try {
        const codec = await checkWebCodecsSupport();
        const t0 = performance.now();
        let globalFrame = 0;
        let outBlob = null, outExt = 'mp4';

        if (codec) {
          el.exportModeText.textContent = allScenes ? `Menggabungkan ${targetIndices.length} Scene ke 1 MP4` : `WebCodecs MP4 (${state.width}×${state.height})`;
          // Gabungkan SFX dari kode + Audio voiceover (jika ada) untuk MP4!
          const combinedSfx = [];
          const voTracks = [];
          let tOffset = 0;
          targetIndices.forEach((idx) => {
            const scItem = state.scenes[idx];
            parseSfxBlock(scItem.code).forEach((ev) => {
              combinedSfx.push({ ...ev, t: ev.t + tOffset });
            });
            if (scItem.voFile instanceof Blob) {
              voTracks.push({ file: scItem.voFile, startTime: tOffset, offsetSec: 0, maxDur: scItem.duration });
            } else if (state.autoSliceVo && state.globalVoFile instanceof Blob) {
              voTracks.push({ file: state.globalVoFile, startTime: tOffset, offsetSec: getSceneStartOffset(idx), maxDur: scItem.duration });
            }
            tOffset += scItem.duration;
          });
          const totalDurSec = tOffset;
          const hasBgm = state.bgmFile || (state.bgmPreset && state.bgmPreset !== 'off');
          const mixedAudioBuf = (typeof AudioEncoder !== 'undefined' && (combinedSfx.length > 0 || voTracks.length > 0 || hasBgm))
            ? await buildSfxAudioBuffer(combinedSfx, totalDurSec, voTracks)
            : null;

          const muxerCfg = {
            target: new Mp4Muxer.ArrayBufferTarget(),
            video: { codec: 'avc', width: state.width, height: state.height },
            fastStart: 'in-memory',
          };
          if (mixedAudioBuf) {
            muxerCfg.audio = { codec: 'aac', numberOfChannels: mixedAudioBuf.numberOfChannels, sampleRate: mixedAudioBuf.sampleRate };
          }
          const muxer = new Mp4Muxer.Muxer(muxerCfg);
          let encErr = null;
          const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { encErr = e; } });
          encoder.configure({ codec, width: state.width, height: state.height, bitrate: QUALITY_MAP[state.quality].bitrate, framerate: state.fps });
          const frameUs = Math.round(1_000_000 / state.fps);

          for (const idx of targetIndices) {
            if (state.cancelExportRequested || encErr) break;
            if (state.activeSceneIdx !== idx) { state.activeSceneIdx = idx; el.codeEditor.value = state.scenes[idx].code; compileAndRun(true); }
            const scFrames = Math.max(1, Math.round(state.scenes[idx].duration * state.fps));
            for (let i = 0; i < scFrames; i++) {
              if (state.cancelExportRequested || encErr) break;
              renderSingleFrame(i / state.fps);
              compositeFrameTo(compCtx);
              if (allScenes && state.transition !== 'none') {
                const trF = Math.max(4, Math.round(state.fps * 0.35));
                let a = 0;
                if (idx !== targetIndices[0] && i < trF) a = 1 - i / trF;
                else if (idx !== targetIndices[targetIndices.length - 1] && i > scFrames - trF) a = (i - (scFrames - trF)) / trF;
                if (a > 0.01) {
                  compCtx.save();
                  compCtx.fillStyle = state.transition === 'flash' ? `rgba(255,255,255,${a.toFixed(3)})` : `rgba(12,8,24,${(state.transition === 'dissolve' ? a * 0.65 : a).toFixed(3)})`;
                  compCtx.fillRect(0, 0, state.width, state.height);
                  compCtx.restore();
                }
              }
              const vf = new VideoFrame(compCanvas, { timestamp: globalFrame * frameUs, duration: frameUs });
              encoder.encode(vf, { keyFrame: globalFrame % (state.fps * 2) === 0 });
              vf.close();
              globalFrame++;
              while (encoder.encodeQueueSize > 8 && !state.cancelExportRequested) await new Promise((r) => setTimeout(r, 8));
              const pct = Math.round((globalFrame / totalFramesAll) * 100);
              el.exportPercentText.textContent = `${pct}%`; el.exportProgressBar.style.width = `${pct}%`;
              el.exportFrameStatus.textContent = `Frame ${globalFrame} / ${totalFramesAll}`;
              const elap = (performance.now() - t0) / 1000;
              el.exportEtaStatus.textContent = `Sisa ~${Math.max(0, (elap / globalFrame) * (totalFramesAll - globalFrame)).toFixed(1)} dtk`;
              if (globalFrame % 4 === 0) await new Promise((r) => setTimeout(r, 0));
            }
          }
          if (encErr) throw encErr;
          if (!state.cancelExportRequested) {
            await encoder.flush(); encoder.close();
            if (mixedAudioBuf && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
              try {
                el.exportEtaStatus.textContent = 'Menggabungkan SFX & Audio...';
                const sr = mixedAudioBuf.sampleRate, ch = mixedAudioBuf.numberOfChannels;
                const aEnc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: () => {} });
                aEnc.configure({ codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: ch, bitrate: 128_000 });
                const chunkSz = 1024;
                for (let off = 0; off < mixedAudioBuf.length; off += chunkSz) {
                  const len = Math.min(chunkSz, mixedAudioBuf.length - off);
                  const planar = new Float32Array(len * ch);
                  for (let cIdx = 0; cIdx < ch; cIdx++) planar.set(mixedAudioBuf.getChannelData(cIdx).subarray(off, off + len), cIdx * len);
                  const ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: len, numberOfChannels: ch, timestamp: Math.round((off / sr) * 1_000_000), data: planar });
                  aEnc.encode(ad); ad.close();
                }
                await aEnc.flush(); aEnc.close();
              } catch (_) {}
            }
            muxer.finalize();
            outBlob = new Blob([muxer.target.buffer], { type: 'video/mp4' }); outExt = 'mp4';
          } else { encoder.close(); }
        } else {
          // Fallback WebM
          const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
          el.exportModeText.textContent = allScenes ? `Menggabungkan ${targetIndices.length} Scene (WebM)` : `MediaRecorder WebM`;
          const rec = new MediaRecorder(compCanvas.captureStream(state.fps), { mimeType: mime, videoBitsPerSecond: QUALITY_MAP[state.quality].bitrate });
          const chunks = []; rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          const done = new Promise((r) => { rec.onstop = () => r(new Blob(chunks, { type: mime })); });
          rec.start();
          for (const idx of targetIndices) {
            if (state.cancelExportRequested) break;
            if (state.activeSceneIdx !== idx) { state.activeSceneIdx = idx; el.codeEditor.value = state.scenes[idx].code; compileAndRun(true); }
            const scFrames = Math.max(1, Math.round(state.scenes[idx].duration * state.fps));
            for (let i = 0; i < scFrames; i++) {
              if (state.cancelExportRequested) break;
              renderSingleFrame(i / state.fps); compositeFrameTo(compCtx);
              globalFrame++;
              const pct = Math.round((globalFrame / totalFramesAll) * 100);
              el.exportPercentText.textContent = `${pct}%`; el.exportProgressBar.style.width = `${pct}%`;
              el.exportFrameStatus.textContent = `Frame ${globalFrame} / ${totalFramesAll}`;
              await new Promise((r) => setTimeout(r, 1000 / state.fps));
            }
          }
          rec.stop();
          const b = await done;
          if (!state.cancelExportRequested) { outBlob = b; outExt = 'webm'; }
        }

        if (outBlob) {
          const ts = Date.now();
          const filename = allScenes ? `proyek_gabungan_${ts}.${outExt}` : `scene_${origIdx + 1}_${ts}.${outExt}`;
          await saveVideoToGallery({ id: `vid_${ts}`, filename, blob: outBlob, size: outBlob.size, width: state.width, height: state.height, createdAt: ts });
          downloadBlob(outBlob, filename);
          showToast(`Selesai & masuk Galeri: ${filename}`);
        } else { showToast('Render dibatalkan'); }
      } catch (err) {
        showToast(`Gagal render: ${err.message}`);
      } finally {
        state.isExporting = false; el.exportModal.classList.add('hidden');
        renderer.setPixelRatio(state.lightPreview ? 0.6 : 1.0);
        renderer.setSize(state.width, state.height, false);
        if (state.activeSceneIdx !== origIdx) selectScene(origIdx);
        state.isPlaying = wasPlaying; updatePlayUI();
      }
    }

    // =========================================================================
    // 7. UI HELPERS & EVENT BINDINGS
    // =========================================================================
    let toastTimer = null;
    function showToast(msg) {
      el.toastMessage.textContent = msg;
      el.toast.classList.remove('opacity-0', 'translate-y-2');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.toast.classList.add('opacity-0', 'translate-y-2'), 2800);
    }

    function setActivePill(container, attr, val) {
      container.querySelectorAll('button').forEach((b) => {
        const on = b.getAttribute(attr) === String(val);
        b.classList.toggle('nb-pill-active', on);
        b.classList.toggle('nb-pill-idle', !on);
      });
    }

    function copyText(text, msg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
      } else fallbackCopy(text, msg);
    }
    function fallbackCopy(text, msg) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta); showToast(msg);
    }

    let __activeMainView = 'home';
    function updateMainNavIndicator(targetBtn, instant = false) {
      const ind = document.getElementById('mainNavIndicator');
      if (!ind || !targetBtn) return;
      if (instant) {
        const prev = ind.style.transition;
        ind.style.transition = 'none';
        ind.style.width = `${targetBtn.offsetWidth}px`;
        ind.style.transform = `translateX(${targetBtn.offsetLeft}px)`;
        ind.offsetHeight;
        ind.style.transition = prev || '';
      } else {
        ind.style.width = `${targetBtn.offsetWidth}px`;
        ind.style.transform = `translateX(${targetBtn.offsetLeft}px)`;
      }
    }

    function animateViewEnter(node) {
      if (!node) return;
      node.classList.remove('view-liquid-enter');
      void node.offsetWidth;
      node.classList.add('view-liquid-enter');
    }

    function switchMainView(v) {
      __activeMainView = v;
      const homeEl = document.getElementById('viewHome');
      const aboutEl = document.getElementById('viewAbout');
      const views = { home: homeEl, studio: el.viewStudio, gallery: el.viewGallery, docs: el.viewDocs, about: aboutEl };
      Object.entries(views).forEach(([k, node]) => {
        if (!node) return;
        const active = k === v;
        node.classList.toggle('hidden', !active);
        if (active) animateViewEnter(node);
      });
      el.sceneBar.classList.toggle('hidden', v !== 'studio');
      const wsBar = document.getElementById('workspacePresetsBar');
      if (wsBar) wsBar.classList.toggle('xl:flex', v === 'studio');
      const studioActions = document.getElementById('studioHeaderActions');
      if (studioActions) {
        studioActions.classList.toggle('hidden', v !== 'studio');
        studioActions.classList.toggle('flex', v === 'studio');
      }
      const openStudioCta = document.getElementById('navOpenStudioCta');
      if (openStudioCta) openStudioCta.classList.toggle('hidden', v === 'studio');
      const titleWrap = document.getElementById('studioProjectTitleWrap');
      if (titleWrap) {
        titleWrap.classList.toggle('hidden', v !== 'studio');
        titleWrap.classList.toggle('md:flex', v === 'studio');
      }

      const m = { home: document.getElementById('navHomeBtn'), studio: el.navStudioBtn, gallery: el.navGalleryBtn, docs: el.navDocsBtn, about: document.getElementById('navAboutBtn') };
      Object.entries(m).forEach(([k, b]) => {
        if (!b) return;
        const on = k === v;
        b.classList.toggle('nav-seg-active', on);
        b.classList.toggle('nav-seg-idle', !on);
      });
      if (m[v]) requestAnimationFrame(() => updateMainNavIndicator(m[v]));
      if (v === 'studio') {
        fitViewportFrame();
        if (window.__updateWsIndicator) requestAnimationFrame(() => window.__updateWsIndicator(true));
      }
      if (v === 'gallery') renderGallery();
    }

    function switchInspTab(tab) {
      const panels = { render: el.inspRenderPanel, props: el.inspPropsPanel, fx: el.inspFxPanel, assets: el.inspAssetsPanel, audio: el.inspAudioPanel };
      const btns = { render: el.inspRenderBtn, props: el.inspPropsBtn, fx: el.inspFxBtn, assets: el.inspAssetsBtn, audio: el.inspAudioBtn };
      Object.keys(panels).forEach((k) => {
        const on = k === tab;
        panels[k].classList.toggle('hidden', !on);
        const extra = (k === 'props' || k === 'assets') ? ' relative' : '';
        btns[k].className = (on
          ? 'nb-pill-active py-1 px-1 rounded text-[10px] flex flex-col items-center justify-center gap-0.5 cursor-pointer'
          : 'nb-pill-idle py-1 px-1 rounded text-[10px] flex flex-col items-center justify-center gap-0.5 cursor-pointer') + extra;
        const railBtn = document.querySelector(`[data-rail-tab="${k}"]`);
        if (railBtn) railBtn.classList.toggle('rail-active', on && !el.inspectorCard.classList.contains('hidden'));
      });
    }

    function bindEvents() {
      el.navStudioBtn.addEventListener('click', () => switchMainView('studio'));
      el.navGalleryBtn.addEventListener('click', () => switchMainView('gallery'));
      el.navDocsBtn.addEventListener('click', () => switchMainView('docs'));

      el.inspRenderBtn.addEventListener('click', () => switchInspTab('render'));
      el.inspPropsBtn.addEventListener('click', () => switchInspTab('props'));
      el.inspFxBtn.addEventListener('click', () => switchInspTab('fx'));
      el.inspAssetsBtn.addEventListener('click', () => switchInspTab('assets'));
      el.inspAudioBtn.addEventListener('click', () => switchInspTab('audio'));

      // Multi-Scene Actions
      el.addSceneBtn.addEventListener('click', () => {
        state.scenes.push(createDefaultScene(state.scenes.length + 1, 'crystal'));
        selectScene(state.scenes.length - 1);
        showToast(`Scene ${state.scenes.length} ditambahkan`);
      });
      el.dupSceneBtn.addEventListener('click', () => {
        const cur = activeScene();
        const copy = { ...JSON.parse(JSON.stringify(cur)), id: `sc_${Date.now()}`, name: `${cur.name} (Salin)` };
        state.scenes.splice(state.activeSceneIdx + 1, 0, copy);
        selectScene(state.activeSceneIdx + 1);
        showToast('Scene diduplikat');
      });
      el.delSceneBtn.addEventListener('click', () => {
        if (state.scenes.length <= 1) { showToast('Minimal harus ada 1 scene'); return; }
        state.scenes.splice(state.activeSceneIdx, 1);
        selectScene(Math.max(0, state.activeSceneIdx - 1));
        showToast('Scene dihapus');
      });

      // Editor, Line Numbers & Snippets
      el.codeEditor.addEventListener('input', () => { updateLineNumbers(); activeScene().code = el.codeEditor.value; scheduleProjectAutoSave(); });
      el.codeEditor.addEventListener('scroll', () => { el.lineNumbers.scrollTop = el.codeEditor.scrollTop; });
      el.codeEditor.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); if (compileAndRun(true)) showToast('Scene dijalankan'); }
        else if (e.key === 'Tab') {
          e.preventDefault();
          const s = el.codeEditor.selectionStart, end = el.codeEditor.selectionEnd;
          el.codeEditor.value = el.codeEditor.value.slice(0, s) + '  ' + el.codeEditor.value.slice(end);
          el.codeEditor.selectionStart = el.codeEditor.selectionEnd = s + 2;
          updateLineNumbers();
        }
      });

      document.querySelectorAll('[data-snippet]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const snip = SNIPPETS[btn.getAttribute('data-snippet')];
          if (!snip) return;
          const pos = el.codeEditor.selectionStart || 0;
          el.codeEditor.value = el.codeEditor.value.slice(0, pos) + '\n' + snip + el.codeEditor.value.slice(pos);
          updateLineNumbers(); activeScene().code = el.codeEditor.value; scheduleProjectAutoSave();
          showToast(`Snippet ${btn.textContent} disisipkan`);
        });
      });

      el.templateSelect.addEventListener('change', () => {
        el.codeEditor.value = TEMPLATES[el.templateSelect.value] || TEMPLATES.crystal;
        updateLineNumbers(); compileAndRun(false); scheduleProjectAutoSave();
      });
      el.runCodeBtn.addEventListener('click', () => { if (compileAndRun(true)) showToast('Kode 3D dijalankan'); });
      el.resetCodeBtn.addEventListener('click', () => { el.codeEditor.value = TEMPLATES[el.templateSelect.value] || TEMPLATES.crystal; updateLineNumbers(); compileAndRun(false); showToast('Kode direset'); });
      el.exportCodeBtn.addEventListener('click', () => { downloadBlob(new Blob([el.codeEditor.value], { type: 'text/javascript' }), `${activeScene().name.replace(/\s+/g, '_')}.js`); showToast('Kode .js diunduh'); });
      el.importCodeBtn.addEventListener('click', () => el.importCodeInput.click());
      el.importCodeInput.addEventListener('change', async () => {
        const f = el.importCodeInput.files[0]; if (!f) return;
        el.codeEditor.value = await f.text(); updateLineNumbers(); compileAndRun(false); scheduleProjectAutoSave();
        showToast(`Impor ${f.name} berhasil`); el.importCodeInput.value = '';
      });
      el.copyCodeBtn.addEventListener('click', () => copyText(el.codeEditor.value, 'Kode disalin'));

      // Render Config Pills
      el.resGroup.addEventListener('click', (e) => { const b = e.target.closest('button[data-res]'); if (!b) return; state.longestSide = parseInt(b.getAttribute('data-res'), 10); setActivePill(el.resGroup, 'data-res', state.longestSide); applyRenderConfig(true); scheduleProjectAutoSave(); });
      el.ratioGroup.addEventListener('click', (e) => { const b = e.target.closest('button[data-ratio]'); if (!b) return; state.ratio = b.getAttribute('data-ratio'); setActivePill(el.ratioGroup, 'data-ratio', state.ratio); applyRenderConfig(true); scheduleProjectAutoSave(); });
      el.qualityGroup.addEventListener('click', (e) => { const b = e.target.closest('button[data-quality]'); if (!b) return; state.quality = b.getAttribute('data-quality'); setActivePill(el.qualityGroup, 'data-quality', state.quality); scheduleProjectAutoSave(); });
      el.fpsGroup.addEventListener('click', (e) => { const b = e.target.closest('button[data-fps]'); if (!b) return; state.fps = parseInt(b.getAttribute('data-fps'), 10); setActivePill(el.fpsGroup, 'data-fps', state.fps); applyRenderConfig(false); scheduleProjectAutoSave(); });
      el.durGroup.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-dur]'); if (!b) return;
        const v = b.getAttribute('data-dur'); setActivePill(el.durGroup, 'data-dur', v);
        if (v === 'custom') { el.customDurRow.classList.remove('hidden'); activeScene().duration = Math.max(1, parseInt(el.customDurationInput.value, 10) || 5); }
        else { el.customDurRow.classList.add('hidden'); activeScene().duration = parseInt(v, 10); el.customDurationInput.value = String(activeScene().duration); }
        renderSceneTabs(); renderMarkersUI(); applyRenderConfig(true); scheduleProjectAutoSave();
      });
      el.customDurationInput.addEventListener('change', () => {
        activeScene().duration = Math.max(1, Math.min(120, parseInt(el.customDurationInput.value, 10) || 5));
        el.customDurationInput.value = String(activeScene().duration);
        renderSceneTabs(); renderMarkersUI(); applyRenderConfig(true); scheduleProjectAutoSave();
      });

      el.resetPropsBtn.addEventListener('click', () => { compileAndRun(false); scheduleProjectAutoSave(); showToast('Props direset'); });

      // FX Sliders & Presets
      const bindFx = (input, key) => input.addEventListener('input', () => { state.fx[key] = parseInt(input.value, 10); applyFxPreviewUI(); renderSingleFrame(state.currentTime); scheduleProjectAutoSave(); });
      bindFx(el.fxVignette, 'vignette'); bindFx(el.fxBright, 'bright'); bindFx(el.fxContrast, 'contrast'); bindFx(el.fxSat, 'sat');
      const bindFxFloat = (input, key) => { if (!input) return; input.addEventListener('input', () => { state.fx[key] = parseFloat(input.value); if (key === 'dofFocus') helpers.post.dofFocus = null; if (key === 'dofBlur') helpers.post.dofBlur = null; if (key === 'ink') helpers.post.inkStrength = null; if (key === 'inkWidth') helpers.post.inkWidth = null; applyFxPreviewUI(); renderSingleFrame(state.currentTime); scheduleProjectAutoSave(); }); };
      if (el.fxInk) bindFx(el.fxInk, 'ink');
      bindFxFloat(el.fxInkWidth, 'inkWidth');
      if (el.fxDofBlur) bindFx(el.fxDofBlur, 'dofBlur');
      bindFxFloat(el.fxDofFocus, 'dofFocus');
      el.fxPresetGroup.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-fx]'); if (!b) return;
        state.fx = { ...FX_PRESETS[b.getAttribute('data-fx')] };
        applyFxPreviewUI(); renderSingleFrame(state.currentTime); scheduleProjectAutoSave();
        showToast(`Preset efek "${b.textContent}" aktif`);
      });

      // Assets & Audio + Waveform Extraction
      el.pickGlbBtn.addEventListener('click', () => el.glbFileInput.click());
      el.glbFileInput.addEventListener('change', async () => { await handleGlbUpload(el.glbFileInput.files); el.glbFileInput.value = ''; });
      el.pickAudioBtn.addEventListener('click', () => el.audioFileInput.click());
      el.audioFileInput.addEventListener('change', async () => {
        const f = el.audioFileInput.files[0]; if (!f) return;
        const sc = activeScene();
        const url = URL.createObjectURL(f);
        let dur = 0, peaks = null;
        try {
          const actx = new (window.AudioContext || window.webkitAudioContext)();
          const dec = await actx.decodeAudioData(await f.arrayBuffer());
          dur = dec.duration;
          const raw = dec.getChannelData(0), bins = 120, step = Math.max(1, Math.floor(raw.length / bins));
          peaks = [];
          for (let i = 0; i < bins; i++) {
            let max = 0; for (let j = 0; j < step; j++) { const v = Math.abs(raw[i * step + j] || 0); if (v > max) max = v; }
            peaks.push(max);
          }
          await actx.close();
        } catch (_) {}
        if (state.autoSliceVo) {
          if (state.globalVoUrl) URL.revokeObjectURL(state.globalVoUrl);
          state.globalVoFile = f; state.globalVoUrl = url; state.globalVoDuration = dur; state.globalVoPeaks = peaks;
          showToast(`VO "${f.name}" dipasang untuk semua scene (Auto-Slice)`);
        } else {
          if (sc.voUrl) URL.revokeObjectURL(sc.voUrl);
          sc.voFile = f; sc.voUrl = url; sc.voDuration = dur; sc.voPeaks = peaks;
          showToast(`VO "${f.name}" dipasang khusus untuk ${sc.name}`);
        }
        syncActiveSceneAudioUI();
        renderSceneTabs();
        el.audioFileInput.value = '';
      });
      el.removeAudioBtn.addEventListener('click', () => {
        const sc = activeScene();
        if (sc.voFile) {
          if (sc.voUrl) URL.revokeObjectURL(sc.voUrl);
          sc.voFile = null; sc.voUrl = null; sc.voDuration = 0; sc.voPeaks = null;
        } else if (state.globalVoFile) {
          if (state.globalVoUrl) URL.revokeObjectURL(state.globalVoUrl);
          state.globalVoFile = null; state.globalVoUrl = null; state.globalVoDuration = 0; state.globalVoPeaks = null;
        }
        syncActiveSceneAudioUI();
        renderSceneTabs();
      });
      el.matchAudioDurBtn.addEventListener('click', () => {
        if (!state.audioDuration) return;
        activeScene().duration = Math.max(1, Math.min(120, Math.ceil(state.audioDuration)));
        syncDurationPillsUI(activeScene().duration); renderSceneTabs(); renderMarkersUI(); applyRenderConfig(true); scheduleProjectAutoSave();
      });

      // Timeline, Markers, Free-Cam, Snapshot & Export
      el.playPauseBtn.addEventListener('click', () => { if (!state.isPlaying && state.currentTime >= activeScene().duration) state.currentTime = 0; state.isPlaying = !state.isPlaying; updatePlayUI(); });
      el.restartBtn.addEventListener('click', () => { renderSingleFrame(0); if (state.audioUrl) el.audioPreviewEl.currentTime = 0; });
      el.prevFrameBtn.addEventListener('click', () => { state.isPlaying = false; updatePlayUI(); renderSingleFrame(Math.max(0, state.currentTime - 1 / state.fps)); });
      el.nextFrameBtn.addEventListener('click', () => { state.isPlaying = false; updatePlayUI(); renderSingleFrame(Math.min(activeScene().duration, state.currentTime + 1 / state.fps)); });
      el.loopToggleBtn.addEventListener('click', () => {
        state.loop = !state.loop;
        el.loopToggleBtn.className = state.loop ? 'nb-btn st-btn-soft inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-semibold cursor-pointer' : 'nb-btn st-btn inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium opacity-60 cursor-pointer';
      });
      el.freeCamToggleBtn.addEventListener('click', () => setFreeCamMode(!state.freeCam));
      el.copyCamBtn.addEventListener('click', () => {
        const p = camera.position, t = orbitControls ? orbitControls.target : new THREE.Vector3();
        copyText(`camera.position.set(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)});\ncamera.lookAt(${t.x.toFixed(2)}, ${t.y.toFixed(2)}, ${t.z.toFixed(2)});`, 'Koordinat kamera disalin');
      });
      el.timeScrubber.addEventListener('input', () => { state.isPlaying = false; updatePlayUI(); const t = parseFloat(el.timeScrubber.value); renderSingleFrame(t); if (state.audioUrl) el.audioPreviewEl.currentTime = t; });
      el.addMarkerBtn.addEventListener('click', () => {
        const sc = activeScene(); if (!sc.markers) sc.markers = [];
        sc.markers.push(Number(state.currentTime.toFixed(2)));
        renderMarkersUI(); scheduleProjectAutoSave(); showToast(`Marker ditambahkan di ${state.currentTime.toFixed(2)}s`);
      });

      el.snapshotBtn.addEventListener('click', () => {
        const c = document.createElement('canvas'); c.width = state.width; c.height = state.height;
        compositeFrameTo(c.getContext('2d'));
        c.toBlob((b) => { if (b) { downloadBlob(b, `snapshot_${state.width}x${state.height}.png`); showToast('Snapshot PNG diunduh'); } }, 'image/png');
      });
      el.renderBtn.addEventListener('click', () => handleExport(false));
      el.renderAllBtn.addEventListener('click', () => handleExport(true));
      el.cancelExportBtn.addEventListener('click', () => { state.cancelExportRequested = true; });
      el.refreshGalleryBtn.addEventListener('click', () => { renderGallery(); showToast('Galeri dimuat ulang'); });
      el.copyDocsMdBtn.addEventListener('click', () => copyText(SKILL_MD_CONTENT, 'Markdown dokumentasi disalin'));
      el.downloadSkillMdBtn.addEventListener('click', () => { downloadBlob(new Blob([SKILL_MD_CONTENT], { type: 'text/markdown' }), 'SKILL.md'); showToast('SKILL.md diunduh'); });

      // Mode Fokus (collapse editor)
      const toggleFocus = () => {
        state.focusMode = !state.focusMode;
        el.editorPane.classList.toggle('hidden', state.focusMode);
        el.splitResizer.classList.toggle('lg:hidden', state.focusMode);
        el.focusModeBtn.className = state.focusMode
          ? 'nb-btn st-btn-active p-1.5 rounded-md cursor-pointer'
          : 'nb-btn st-btn p-1.5 rounded-md cursor-pointer';
        fitViewportFrame();
      };
      el.focusModeBtn.addEventListener('click', toggleFocus);

      // Resizable Split-Pane Drag (Desktop)
      let draggingSplit = false;
      el.splitResizer.addEventListener('mousedown', () => { draggingSplit = true; el.splitResizer.classList.add('dragging'); document.body.style.userSelect = 'none'; });
      window.addEventListener('mousemove', (e) => {
        if (!draggingSplit) return;
        const pct = Math.max(24, Math.min(62, (e.clientX / window.innerWidth) * 100));
        el.editorPane.style.flexBasis = `${pct}%`;
        fitViewportFrame();
      });
      window.addEventListener('mouseup', () => { if (draggingSplit) { draggingSplit = false; el.splitResizer.classList.remove('dragging'); document.body.style.userSelect = ''; } });

      // Auto-Run Toggle + Debounced Input
      let autoRunTimer = null;
      el.autoRunToggleBtn.addEventListener('click', () => {
        state.autoRun = !state.autoRun;
        el.autoRunToggleBtn.className = state.autoRun
          ? 'nb-btn st-btn-soft px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer'
          : 'nb-btn st-btn px-2 py-1 rounded-md text-[11px] font-medium opacity-65 flex items-center gap-1 shrink-0 cursor-pointer';
        showToast(state.autoRun ? 'Auto-Run aktif' : 'Auto-Run mati');
      });
      el.codeEditor.addEventListener('input', () => {
        if (!state.autoRun) return;
        clearTimeout(autoRunTimer);
        autoRunTimer = setTimeout(() => compileAndRun(true), 850);
      });

      // Version History Popover
      el.historyBtn.addEventListener('click', () => { renderHistoryPopover(); el.historyPopover.classList.toggle('hidden'); });
      el.closeHistoryBtn.addEventListener('click', () => el.historyPopover.classList.add('hidden'));

      // 1-Click Copy AI Context
      el.copyAiContextBtn.addEventListener('click', () => {
        const assetKeys = state.assetsMeta.map((a) => `assets.${a.key}`).join(', ') || '(belum ada GLB)';
        const ctx = `Konteks Code3D Studio:\n- Format: setup + return function render(t, D, P, overlayCtx) { ... };\n- Rasio aktif: ${state.ratio} (${state.width}x${state.height}), ${state.fps} FPS, Durasi: ${activeScene().duration}s\n- SFX otomatis: /* sfx [{"t":0.5,"type":"boom|rocket|whoosh|beep|thud|knock|pop|sparkle","vol":0.8}] */\n- Audio reactive: helpers.audioLevel(t) (0..1)\n- Aset GLB terpasang: ${assetKeys}`;
        copyText(ctx, 'Konteks proyek disalin untuk AI');
      });

      // Safe Zone Toggle
      el.safeZoneBtn.addEventListener('click', () => {
        state.safeZone = !state.safeZone;
        el.safeZoneOverlay.classList.toggle('hidden', !state.safeZone);
        el.safeZoneBtn.className = state.safeZone
          ? 'nb-btn st-btn-active inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-semibold cursor-pointer'
          : 'nb-btn st-btn inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium cursor-pointer';
      });

      // Free-Cam Camera Path A -> B
      el.setCamABtn.addEventListener('click', () => {
        state.camPointA = { p: camera.position.clone(), t: orbitControls ? orbitControls.target.clone() : new THREE.Vector3() };
        el.copyCamPathBtn.classList.toggle('hidden', !(state.camPointA && state.camPointB));
        showToast('Titik Kamera A disimpan');
      });
      el.setCamBBtn.addEventListener('click', () => {
        state.camPointB = { p: camera.position.clone(), t: orbitControls ? orbitControls.target.clone() : new THREE.Vector3() };
        el.copyCamPathBtn.classList.toggle('hidden', !(state.camPointA && state.camPointB));
        showToast('Titik Kamera B disimpan');
      });
      el.copyCamPathBtn.addEventListener('click', () => {
        if (!state.camPointA || !state.camPointB) return;
        const a = state.camPointA, b = state.camPointB;
        const snippet = `const e = helpers.easeInOutCubic(helpers.clamp01(t / D));\ncamera.position.set(helpers.lerp(${a.p.x.toFixed(2)}, ${b.p.x.toFixed(2)}, e), helpers.lerp(${a.p.y.toFixed(2)}, ${b.p.y.toFixed(2)}, e), helpers.lerp(${a.p.z.toFixed(2)}, ${b.p.z.toFixed(2)}, e));\ncamera.lookAt(helpers.lerp(${a.t.x.toFixed(2)}, ${b.t.x.toFixed(2)}, e), helpers.lerp(${a.t.y.toFixed(2)}, ${b.t.y.toFixed(2)}, e), helpers.lerp(${a.t.z.toFixed(2)}, ${b.t.z.toFixed(2)}, e));`;
        copyText(snippet, 'Kode jalur kamera A→B disalin');
      });

      // Reorder Scene Left / Right
      el.moveSceneLeftBtn.addEventListener('click', () => {
        if (state.activeSceneIdx <= 0) return;
        const i = state.activeSceneIdx;
        [state.scenes[i - 1], state.scenes[i]] = [state.scenes[i], state.scenes[i - 1]];
        selectScene(i - 1);
      });
      el.moveSceneRightBtn.addEventListener('click', () => {
        if (state.activeSceneIdx >= state.scenes.length - 1) return;
        const i = state.activeSceneIdx;
        [state.scenes[i + 1], state.scenes[i]] = [state.scenes[i], state.scenes[i + 1]];
        selectScene(i + 1);
      });

      // Transition, Smart Preview & Bloom FX
      el.transitionSelect.addEventListener('change', () => { state.transition = el.transitionSelect.value; scheduleProjectAutoSave(); });
      el.lightPreviewToggle.addEventListener('change', () => { state.lightPreview = el.lightPreviewToggle.checked; applyRenderConfig(false); showToast(state.lightPreview ? 'Preview Ringan aktif' : 'Preview Full HD aktif'); });
      el.fxBloom.addEventListener('input', () => { state.fx.bloom = parseInt(el.fxBloom.value, 10); applyFxPreviewUI(); scheduleProjectAutoSave(); });

      // Audio Mixer & BGM Controls
      const syncAudioMix = () => {
        state.volVo = parseInt(el.volVo.value, 10) / 100; el.volVoVal.textContent = `${el.volVo.value}%`;
        state.volSfx = parseInt(el.volSfx.value, 10) / 100; el.volSfxVal.textContent = `${el.volSfx.value}%`;
        state.volBgm = parseInt(el.volBgm.value, 10) / 100; el.volBgmVal.textContent = `${el.volBgm.value}%`;
        el.audioPreviewEl.volume = Math.min(1, state.volVo);
        refreshSfxFromCode(activeScene().code, activeScene().duration);
      };
      el.volVo.addEventListener('input', syncAudioMix);
      el.volSfx.addEventListener('input', syncAudioMix);
      el.volBgm.addEventListener('input', syncAudioMix);
      el.bgmPresetSelect.addEventListener('change', () => { state.bgmPreset = el.bgmPresetSelect.value; state.bgmFile = null; refreshSfxFromCode(activeScene().code, activeScene().duration); showToast(`BGM: ${el.bgmPresetSelect.options[el.bgmPresetSelect.selectedIndex].text}`); });
      el.pickBgmBtn.addEventListener('click', () => el.bgmFileInput.click());
      el.bgmFileInput.addEventListener('change', () => {
        const f = el.bgmFileInput.files[0]; if (!f) return;
        state.bgmFile = f; refreshSfxFromCode(activeScene().code, activeScene().duration);
        showToast(`BGM "${f.name}" dimuat`); el.bgmFileInput.value = '';
      });
      el.autoSliceVoToggle.addEventListener('change', () => { state.autoSliceVo = el.autoSliceVoToggle.checked; syncActiveSceneAudioUI(); });
      el.autoDuckToggle.addEventListener('change', () => { state.autoDuck = el.autoDuckToggle.checked; refreshSfxFromCode(activeScene().code, activeScene().duration); });

      // Export & Import Project (.json)
      el.exportProjectBtn.addEventListener('click', () => {
        const payload = { scenes: state.scenes.map(({ voFile, voUrl, voPeaks, ...rest }) => rest), longestSide: state.longestSide, ratio: state.ratio, quality: state.quality, fps: state.fps, fx: state.fx, transition: state.transition };
        downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `proyek_code3d_${Date.now()}.json`);
        showToast('Proyek .json berhasil disimpan');
      });
      el.importProjectBtn.addEventListener('click', () => el.importProjectInput.click());
      el.importProjectInput.addEventListener('change', async () => {
        const f = el.importProjectInput.files[0]; if (!f) return;
        try {
          const data = JSON.parse(await f.text());
          if (Array.isArray(data.scenes) && data.scenes.length > 0) {
            state.scenes = data.scenes;
            if (data.ratio) { state.ratio = data.ratio; setActivePill(el.ratioGroup, 'data-ratio', state.ratio); }
            if (data.longestSide) { state.longestSide = data.longestSide; setActivePill(el.resGroup, 'data-res', state.longestSide); }
            if (data.fps) { state.fps = data.fps; setActivePill(el.fpsGroup, 'data-fps', state.fps); }
            if (data.fx) { state.fx = { bloom: 0, ...data.fx }; applyFxPreviewUI(); }
            if (data.transition) { state.transition = data.transition; el.transitionSelect.value = state.transition; }
            selectScene(0); applyRenderConfig(true); scheduleProjectAutoSave();
            showToast(`Proyek "${f.name}" (${state.scenes.length} scene) dibuka`);
          }
        } catch (_) { showToast('File proyek .json tidak valid'); }
        el.importProjectInput.value = '';
      });

      // Pre-Flight Check (Cek Semua Scene sebelum Render Panjang)
      el.preflightBtn.addEventListener('click', () => {
        const bad = [];
        state.scenes.forEach((sc) => {
          try { new Function('THREE','scene','camera','renderer','W','H','D','P','helpers','overlayCtx','assets', sc.code); }
          catch (e) { bad.push(`${sc.name}: ${e.message}`); }
        });
        if (bad.length === 0) showToast(`Semua ${state.scenes.length} scene lolos cek & siap render!`);
        else showToast(`Error di ${bad[0]}`);
      });

      // Keyboard Shortcuts (Video Editor Style)
      window.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
        if (e.code === 'Space') { e.preventDefault(); el.playPauseBtn.click(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); state.isPlaying = false; updatePlayUI(); renderSingleFrame(Math.max(0, state.currentTime - (e.shiftKey ? 1 : 1 / state.fps))); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); state.isPlaying = false; updatePlayUI(); renderSingleFrame(Math.min(activeScene().duration, state.currentTime + (e.shiftKey ? 1 : 1 / state.fps))); }
        else if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggleFocus(); }
        else if (e.key.toLowerCase() === 'm') { e.preventDefault(); el.addMarkerBtn.click(); }
      });

      window.addEventListener('resize', fitViewportFrame);
    }

    // =========================================================================
    // 8. BOOTSTRAP
    // =========================================================================
    window.addEventListener('DOMContentLoaded', async () => {
      if (window.lucide) window.lucide.createIcons();
      initThree();
      bindEvents();
      await loadSavedProject();

      setActivePill(el.resGroup, 'data-res', state.longestSide);
      setActivePill(el.ratioGroup, 'data-ratio', state.ratio);
      setActivePill(el.qualityGroup, 'data-quality', state.quality);
      setActivePill(el.fpsGroup, 'data-fps', state.fps);
      applyFxPreviewUI();
      renderAssetsUI();
      selectScene(state.activeSceneIdx);
      applyRenderConfig(true);
      updatePlayUI();
      await renderGallery();

      const codec = await checkWebCodecsSupport();
      el.encoderSupportLabel.textContent = codec ? 'WebCodecs MP4' : 'WebM Fallback';
      state.rafId = requestAnimationFrame(tick);
    });

    // ================= PASTEL EDITOR DRAWER & QUICK VO =================
    (() => {
      const card = document.getElementById('inspectorCard');
      const toggleBtn = document.getElementById('toggleInspectorBtn');
      const closeBtn = document.getElementById('closeInspectorBtn');
      const chevron = document.getElementById('inspectorChevron');
      const quickVoBtn = document.getElementById('quickVoBtn');
      const audioInput = document.getElementById('audioFileInput');
      const inspAudioBtn = document.getElementById('inspAudioBtn');
      const setDrawerOpen = (open) => {
        if (!card) return;
        card.classList.toggle('hidden', !open);
        if (chevron) chevron.style.transform = open ? 'rotate(0deg)' : 'rotate(180deg)';
        if (toggleBtn) {
          toggleBtn.classList.toggle('st-btn-soft', open);
          toggleBtn.classList.toggle('st-btn', !open);
        }
        document.querySelectorAll('[data-rail-tab]').forEach((rb) => {
          const tabName = rb.getAttribute('data-rail-tab');
          const tabBtn = document.getElementById('insp' + tabName.charAt(0).toUpperCase() + tabName.slice(1) + 'Btn');
          rb.classList.toggle('rail-active', open && tabBtn && tabBtn.classList.contains('nb-pill-active'));
        });
        window.dispatchEvent(new Event('resize'));
      };
      // Default open on desktop (>=1024px), collapsed on narrow mobile
      if (window.innerWidth < 1024) setDrawerOpen(false);

      // Wire Far-Left Activity Rail Navigation
      const railCodeBtn = document.getElementById('railCodeBtn');
      const railTimelineBtn = document.getElementById('railTimelineBtn');
      const timelineDock = document.getElementById('timelineDock');
      const focusBtnRef = document.getElementById('focusModeBtn');
      if (railCodeBtn && focusBtnRef) {
        railCodeBtn.addEventListener('click', () => {
          focusBtnRef.click();
          const editorEl = document.getElementById('editorPane');
          railCodeBtn.classList.toggle('rail-active', editorEl && !editorEl.classList.contains('hidden'));
        });
      }
      if (railTimelineBtn && timelineDock) {
        railTimelineBtn.addEventListener('click', () => {
          const nowHidden = timelineDock.classList.toggle('hidden');
          railTimelineBtn.classList.toggle('rail-active', !nowHidden);
          window.dispatchEvent(new Event('resize'));
        });
      }
      document.querySelectorAll('[data-rail-tab]').forEach((rb) => {
        rb.addEventListener('click', () => {
          const tab = rb.getAttribute('data-rail-tab');
          const tabBtn = document.getElementById('insp' + tab.charAt(0).toUpperCase() + tab.slice(1) + 'Btn');
          const wasOpen = card && !card.classList.contains('hidden');
          const wasSame = tabBtn && tabBtn.classList.contains('nb-pill-active');
          if (wasOpen && wasSame) {
            setDrawerOpen(false);
          } else {
            setDrawerOpen(true);
            if (tabBtn) tabBtn.click();
          }
        });
      });
      if (toggleBtn && card) {
        toggleBtn.addEventListener('click', () => setDrawerOpen(card.classList.contains('hidden')));
      }
      if (closeBtn) {
        closeBtn.addEventListener('click', () => setDrawerOpen(false));
      }
      if (el.viewportContainer && card) {
        el.viewportContainer.addEventListener('mousedown', () => {
          if (!card.classList.contains('hidden')) setDrawerOpen(false);
        });
      }
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && card && !card.classList.contains('hidden')) setDrawerOpen(false);
      });
      if (quickVoBtn && audioInput) {
        quickVoBtn.addEventListener('click', () => {
          audioInput.click();
        });
      }
      if (typeof ResizeObserver !== 'undefined' && el.viewportContainer) {
        new ResizeObserver(() => fitViewportFrame()).observe(el.viewportContainer);
      }
      setTimeout(() => fitViewportFrame(), 120);
    })();
  
    // Pro Studio Theme Switcher (Obsidian / Slate / Dusk) + Live Ln/Col Cursor
    (function setupProStudioEnhancements() {
      const themes = [
        { id: 'editorial-light', label: 'Light' },
        { id: 'editorial-dark', label: 'Dark' }
      ];
      let themeIdx = 0;
      try {
        const saved = localStorage.getItem('edelweiss_editorial_theme_v1');
        const found = themes.findIndex((t) => t.id === saved);
        if (found >= 0) themeIdx = found;
      } catch (_) {}

      const applyTheme = (idx) => {
        themeIdx = idx % themes.length;
        const th = themes[themeIdx];
        document.documentElement.setAttribute('data-theme', th.id);
        const lbl = document.getElementById('themeCycleLabel');
        if (lbl) lbl.textContent = th.label;
        try { localStorage.setItem('edelweiss_editorial_theme_v1', th.id); } catch (_) {}
      };
      applyTheme(themeIdx);

      const themeBtn = document.getElementById('themeCycleBtn');
      if (themeBtn) {
        themeBtn.addEventListener('click', () => {
          applyTheme(themeIdx + 1);
          const toastMsg = document.getElementById('toastMessage');
          const toastEl = document.getElementById('toast');
          if (toastMsg && toastEl) {
            toastMsg.textContent = `Tema Studio: ${themes[themeIdx].label}`;
            toastEl.classList.remove('opacity-0', 'translate-y-2');
            clearTimeout(window.__themeToastTimer);
            window.__themeToastTimer = setTimeout(() => toastEl.classList.add('opacity-0', 'translate-y-2'), 1800);
          }
        });
      }

      const ed = document.getElementById('codeEditor');
      const curEl = document.getElementById('cursorPosText');
      const updateCursor = () => {
        if (!ed || !curEl) return;
        const pos = ed.selectionStart || 0;
        const before = ed.value.slice(0, pos);
        const lines = before.split('\n');
        curEl.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
      };
      if (ed && curEl) {
        ['keyup', 'click', 'input', 'focus'].forEach((ev) => ed.addEventListener(ev, updateCursor));
        updateCursor();
      }
    })();

    // Pro NLE Workstation Enhancements (Time Ruler, Playhead Needle, Workspace Presets, Dual Resizer, Zoom, Thirds Grid)
    (function setupProNleWorkstation() {
      // 1. Editable Project Title persistence
      const titleInp = document.getElementById('projectTitleInput');
      if (titleInp) {
        try {
          const savedTitle = localStorage.getItem('edulweiss_project_title');
          if (savedTitle) titleInp.value = savedTitle;
        } catch (_) {}
        titleInp.addEventListener('input', () => {
          try { localStorage.setItem('edulweiss_project_title', titleInp.value); } catch (_) {}
        });
      }

      // 2. Time Ruler & Playhead Needle + Direct Track Scrubbing
      const rulerCanvas = document.getElementById('timeRulerCanvas');
      const needle = document.getElementById('playheadNeedle');
      const tracksArea = document.getElementById('timelineTracksArea');
      const scrubber = document.getElementById('timeScrubber');
      const v1Title = document.getElementById('v1ClipTitle');
      const v1Dur = document.getElementById('v1ClipDur');
      const footerSceneSummary = document.getElementById('footerSceneSummary');

      const drawTimeRuler = () => {
        if (!rulerCanvas || !scrubber) return;
        const rect = rulerCanvas.getBoundingClientRect();
        if (rect.width < 20) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        rulerCanvas.width = Math.floor(rect.width * dpr);
        rulerCanvas.height = Math.floor(rect.height * dpr);
        const g = rulerCanvas.getContext('2d');
        g.scale(dpr, dpr);
        g.clearRect(0, 0, rect.width, rect.height);
        const dur = Math.max(0.5, parseFloat(scrubber.max) || 5);
        const step = dur <= 10 ? 1 : dur <= 30 ? 2 : 5;
        const subSteps = 4;
        const cs = getComputedStyle(document.documentElement);
        const tickColor = cs.getPropertyValue('--border-strong').trim() || '#888';
        const textColor = cs.getPropertyValue('--text-muted').trim() || '#777';
        g.strokeStyle = tickColor;
        g.fillStyle = textColor;
        g.font = '500 9px "JetBrains Mono", monospace';
        g.textBaseline = 'top';

        for (let s = 0; s <= dur + 0.001; s += step / subSteps) {
          const x = Math.min(rect.width - 1, (s / dur) * rect.width);
          const isMajor = Math.abs(s % step) < 0.01 || Math.abs((s % step) - step) < 0.01;
          g.beginPath();
          g.moveTo(x + 0.5, rect.height);
          g.lineTo(x + 0.5, isMajor ? rect.height - 9 : rect.height - 4);
          g.stroke();
          if (isMajor && x < rect.width - 18) {
            g.fillText(`${Math.round(s)}s`, x + 3, 2);
          }
        }
      };

      const syncPlayheadAndClip = () => {
        if (!scrubber) return;
        const max = Math.max(0.1, parseFloat(scrubber.max) || 5);
        const val = Math.max(0, Math.min(max, parseFloat(scrubber.value) || 0));
        if (needle) needle.style.left = `${(val / max) * 100}%`;
        if (v1Dur) v1Dur.textContent = `${max.toFixed(1)}s`;
        const activeTab = document.querySelector('#sceneTabsContainer .scene-thumb-active');
        if (activeTab && v1Title) {
          const nm = activeTab.querySelector('.truncate');
          if (nm) v1Title.textContent = `${nm.textContent} • scene.js`;
        }
        const totalScenes = document.querySelectorAll('#sceneTabsContainer button').length || 1;
        if (footerSceneSummary) {
          const resTxt = (document.getElementById('hudResolution') || {}).textContent || '';
          const fpsTxt = (document.getElementById('hudFps') || {}).textContent || '';
          footerSceneSummary.textContent = `${totalScenes} Scene • ${resTxt} • ${fpsTxt}`;
        }
      };

      // Poll lightly via rAF while studio is visible so playhead needle stays 60fps smooth with zero core-engine edits
      let lastMax = 0;
      const tickPlayhead = () => {
        if (scrubber) {
          const curMax = parseFloat(scrubber.max) || 5;
          if (Math.abs(curMax - lastMax) > 0.01) {
            lastMax = curMax;
            drawTimeRuler();
          }
          syncPlayheadAndClip();
        }
        requestAnimationFrame(tickPlayhead);
      };
      requestAnimationFrame(tickPlayhead);
      window.addEventListener('resize', drawTimeRuler);
      setTimeout(drawTimeRuler, 250);

      // Direct click/drag scrubbing on Ruler + V1 + A1
      if (tracksArea && scrubber) {
        let scrubbing = false;
        const scrubAt = (clientX) => {
          const r = tracksArea.getBoundingClientRect();
          const pct = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
          const max = parseFloat(scrubber.max) || 5;
          scrubber.value = String((pct * max).toFixed(4));
          scrubber.dispatchEvent(new Event('input', { bubbles: true }));
        };
        tracksArea.addEventListener('mousedown', (e) => {
          if (e.target === scrubber) return;
          scrubbing = true;
          scrubAt(e.clientX);
        });
        window.addEventListener('mousemove', (e) => { if (scrubbing) scrubAt(e.clientX); });
        window.addEventListener('mouseup', () => { scrubbing = false; });
      }

      // 3. Right Inspector Flush Resizer
      const inspResizer = document.getElementById('inspectorResizer');
      const inspCard = document.getElementById('inspectorCard');
      if (inspResizer && inspCard) {
        let draggingInsp = false;
        inspResizer.addEventListener('mousedown', () => {
          draggingInsp = true;
          inspResizer.classList.add('dragging');
          document.body.style.userSelect = 'none';
        });
        window.addEventListener('mousemove', (e) => {
          if (!draggingInsp) return;
          const w = Math.max(250, Math.min(440, window.innerWidth - e.clientX));
          inspCard.style.width = `${w}px`;
          window.dispatchEvent(new Event('resize'));
        });
        window.addEventListener('mouseup', () => {
          if (draggingInsp) {
            draggingInsp = false;
            inspResizer.classList.remove('dragging');
            document.body.style.userSelect = '';
          }
        });
      }

      // 4. Viewport Zoom Selector + Rule-of-Thirds Composition Grid
      const zoomSel = document.getElementById('zoomSelect');
      const frameEl = document.getElementById('canvasFrame');
      if (zoomSel && frameEl) {
        zoomSel.addEventListener('change', () => {
          const v = zoomSel.value;
          if (v === 'fit') {
            frameEl.style.transform = '';
          } else {
            frameEl.style.transform = `scale(${parseFloat(v)})`;
          }
        });
      }
      const gridBtn = document.getElementById('gridOverlayBtn');
      const gridOverlay = document.getElementById('thirdsGridOverlay');
      if (gridBtn && gridOverlay) {
        gridBtn.addEventListener('click', () => {
          const on = gridOverlay.classList.toggle('hidden') === false;
          gridBtn.classList.toggle('st-btn-active', on);
          gridBtn.classList.toggle('st-btn', !on);
        });
      }

      // 5. Workspace Presets (Editing / Coding / FX / Audio)
      const wsBtns = document.querySelectorAll('[data-ws]');
      const footerWs = document.getElementById('footerWorkspaceLabel');
      const editorPane = document.getElementById('editorPane');
      const splitRes = document.getElementById('splitResizer');
      const inspRes = document.getElementById('inspectorResizer');
      const railCode = document.getElementById('railCodeBtn');

      let activeWsMode = 'editing';
      const updateWsIndicator = (instant = false) => {
        const ind = document.getElementById('wsPresetIndicator');
        const activeBtn = document.querySelector(`[data-ws="${activeWsMode}"]`);
        if (!ind || !activeBtn || !activeBtn.offsetWidth) return;
        if (instant) {
          const prev = ind.style.transition;
          ind.style.transition = 'none';
          ind.style.width = `${activeBtn.offsetWidth}px`;
          ind.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
          ind.offsetHeight;
          ind.style.transition = prev || '';
        } else {
          ind.style.width = `${activeBtn.offsetWidth}px`;
          ind.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
        }
      };
      window.__updateWsIndicator = updateWsIndicator;

      const applyWorkspace = (mode) => {
        activeWsMode = mode;
        wsBtns.forEach((b) => b.classList.toggle('ws-pill-active', b.getAttribute('data-ws') === mode));
        requestAnimationFrame(() => updateWsIndicator(false));
        const names = { editing: 'Editing', coding: 'Coding', fx: 'FX & Color', audio: 'Audio Mixing' };
        if (footerWs) footerWs.textContent = `Workspace: ${names[mode] || 'Editing'}`;

        if (mode === 'editing') {
          if (editorPane) { editorPane.classList.remove('hidden'); editorPane.style.flexBasis = '35%'; }
          if (splitRes) splitRes.classList.remove('lg:hidden');
          if (inspCard) inspCard.classList.remove('hidden');
          if (inspRes) inspRes.classList.remove('lg:hidden');
          if (railCode) railCode.classList.add('rail-active');
          const b = document.getElementById('inspRenderBtn'); if (b) b.click();
        } else if (mode === 'coding') {
          if (editorPane) { editorPane.classList.remove('hidden'); editorPane.style.flexBasis = '54%'; }
          if (splitRes) splitRes.classList.remove('lg:hidden');
          if (inspCard) inspCard.classList.add('hidden');
          if (inspRes) inspRes.classList.add('lg:hidden');
          if (railCode) railCode.classList.add('rail-active');
        } else if (mode === 'fx') {
          if (editorPane) editorPane.classList.add('hidden');
          if (splitRes) splitRes.classList.add('lg:hidden');
          if (inspCard) inspCard.classList.remove('hidden');
          if (inspRes) inspRes.classList.remove('lg:hidden');
          if (railCode) railCode.classList.remove('rail-active');
          const b = document.getElementById('inspFxBtn'); if (b) b.click();
        } else if (mode === 'audio') {
          if (editorPane) editorPane.classList.add('hidden');
          if (splitRes) splitRes.classList.add('lg:hidden');
          if (inspCard) inspCard.classList.remove('hidden');
          if (inspRes) inspRes.classList.remove('lg:hidden');
          if (railCode) railCode.classList.remove('rail-active');
          const b = document.getElementById('inspAudioBtn'); if (b) b.click();
        }
        window.dispatchEvent(new Event('resize'));
        setTimeout(drawTimeRuler, 60);
      };
      wsBtns.forEach((b) => b.addEventListener('click', () => applyWorkspace(b.getAttribute('data-ws'))));
    })();

    // Beranda, About Navigation, Preset Launcher & Smooth Liquid Glass Indicator Sync
    (function setupAboutAndNavPolish() {
      const navHomeBtn = document.getElementById('navHomeBtn');
      const navAboutBtn = document.getElementById('navAboutBtn');
      const heroOpenStudioBtn = document.getElementById('heroOpenStudioBtn');
      const heroOpenGalleryBtn = document.getElementById('heroOpenGalleryBtn');

      const brandHomeBtn = document.getElementById('brandHomeBtn');
      const navOpenStudioCta = document.getElementById('navOpenStudioCta');
      if (brandHomeBtn) brandHomeBtn.addEventListener('click', () => switchMainView('home'));
      if (navOpenStudioCta) navOpenStudioCta.addEventListener('click', () => switchMainView('studio'));
      if (navHomeBtn) navHomeBtn.addEventListener('click', () => switchMainView('home'));
      if (navAboutBtn) {
        navAboutBtn.addEventListener('click', () => {
          switchMainView('about');
          if (window.lucide) window.lucide.createIcons();
        });
      }
      if (heroOpenStudioBtn) heroOpenStudioBtn.addEventListener('click', () => switchMainView('studio'));
      if (heroOpenGalleryBtn) heroOpenGalleryBtn.addEventListener('click', () => switchMainView('gallery'));
      const homeTryLiveBtn = document.getElementById('homeTryLiveBtn');
      if (homeTryLiveBtn) homeTryLiveBtn.addEventListener('click', () => switchMainView('studio'));

      // Interactive Live 3D Preview on Beranda (drag-to-orbit, shape switcher, wireframe, speed + code sync)
      const liveCanvas = document.getElementById('homeLiveCanvas');
      if (liveCanvas) {
        const g = liveCanvas.getContext('2d');
        const speedSlider = document.getElementById('homeSpeedSlider');
        const speedValEl = document.getElementById('homeSpeedVal');
        const wireBtn = document.getElementById('homeWireToggle');
        const hudEl = document.getElementById('homeLiveHud');
        const codeModeVal = document.getElementById('codeModeVal');
        const codeWireVal = document.getElementById('codeWireVal');
        const codeSpeedVal = document.getElementById('codeSpeedVal');
        const openActiveTplBtn = document.getElementById('homeOpenActiveTplBtn');
        const shapeBtns = document.querySelectorAll('.home-shape-btn');

        let activeShape = 'crystal';
        let isWireframe = false;
        let rotSpeed = 1.0;
        let rotY = 0.4;
        let rotX = 0.35;
        let isDragging = false;
        let lastX = 0, lastY = 0;
        let timeSec = 0;

        const flashEl = (el) => {
          if (!el) return;
          el.style.background = 'rgba(181, 146, 91, 0.35)';
          setTimeout(() => { el.style.background = 'rgba(45, 90, 71, 0.11)'; }, 220);
        };

        shapeBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            activeShape = btn.getAttribute('data-home-shape') || 'crystal';
            shapeBtns.forEach((b) => {
              const on = b === btn;
              b.classList.toggle('bg-white/15', on);
              b.classList.toggle('text-white', on);
              b.classList.toggle('text-[#A09C93]', !on);
            });
            if (codeModeVal) { codeModeVal.textContent = `"${activeShape}"`; flashEl(codeModeVal); }
            if (openActiveTplBtn) openActiveTplBtn.setAttribute('data-launch-template', activeShape);
          });
        });

        if (wireBtn) {
          wireBtn.addEventListener('click', () => {
            isWireframe = !isWireframe;
            wireBtn.textContent = isWireframe ? 'Wireframe' : 'Solid';
            if (codeWireVal) { codeWireVal.textContent = String(isWireframe); flashEl(codeWireVal); }
          });
        }

        if (speedSlider) {
          speedSlider.addEventListener('input', () => {
            rotSpeed = parseFloat(speedSlider.value) || 0;
            if (speedValEl) speedValEl.textContent = rotSpeed.toFixed(1) + 'x';
            if (codeSpeedVal) { codeSpeedVal.textContent = rotSpeed.toFixed(1); flashEl(codeSpeedVal); }
          });
        }

        const startDrag = (x, y) => { isDragging = true; lastX = x; lastY = y; };
        const moveDrag = (x, y) => {
          if (!isDragging) return;
          rotY += (x - lastX) * 0.01;
          rotX = Math.max(-1.1, Math.min(1.1, rotX + (y - lastY) * 0.008));
          lastX = x; lastY = y;
        };
        const endDrag = () => { isDragging = false; };
        liveCanvas.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY));
        window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
        window.addEventListener('mouseup', endDrag);
        liveCanvas.addEventListener('touchstart', (e) => { if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
        liveCanvas.addEventListener('touchmove', (e) => { if (e.touches[0]) moveDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
        window.addEventListener('touchend', endDrag);

        const crystalVerts = [[0, 1.35, 0], [0, -1.35, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
        const crystalFaces = [[0, 2, 4], [0, 4, 3], [0, 3, 5], [0, 5, 2], [1, 4, 2], [1, 3, 4], [1, 5, 3], [1, 2, 5]];

        const projectPt = (x, y, z, w, h) => {
          const cy = Math.cos(rotY), sy = Math.sin(rotY);
          const cx = Math.cos(rotX), sx = Math.sin(rotX);
          const rx = x * cy - z * sy;
          const rz = x * sy + z * cy;
          const ry = y * cx - rz * sx;
          const rz2 = y * sx + rz * cx + 4.4;
          const scale = 180 / Math.max(1.2, rz2);
          return [w / 2 + rx * scale, h * 0.46 - ry * scale, rz2];
        };

        const drawLiveScene = () => {
          if (__activeMainView === 'home' && g) {
            const w = liveCanvas.width, h = liveCanvas.height;
            g.clearRect(0, 0, w, h);
            g.fillStyle = '#171F1C';
            g.fillRect(0, 0, w, h);

            // Subtle architectural floor grid
            g.strokeStyle = 'rgba(247,246,242,0.06)';
            g.lineWidth = 1;
            for (let i = -5; i <= 5; i++) {
              g.beginPath();
              g.moveTo(w / 2 + i * 26, h * 0.64);
              g.lineTo(w / 2 + i * 68, h);
              g.stroke();
            }

            if (!isDragging) rotY += 0.011 * rotSpeed;
            timeSec += 0.016 * Math.max(0.2, rotSpeed);

            if (activeShape === 'crystal') {
              const proj = crystalVerts.map(([x, y, z]) => projectPt(x, y, z, w, h));
              const sorted = crystalFaces.map((f, idx) => ({
                f, idx, z: (proj[f[0]][2] + proj[f[1]][2] + proj[f[2]][2]) / 3
              })).sort((a, b) => b.z - a.z);
              const pal = ['rgba(247,246,242,0.22)', 'rgba(45,90,71,0.58)', 'rgba(239,237,231,0.16)', 'rgba(160,156,147,0.28)'];
              sorted.forEach(({ f, idx }) => {
                g.beginPath();
                g.moveTo(proj[f[0]][0], proj[f[0]][1]);
                g.lineTo(proj[f[1]][0], proj[f[1]][1]);
                g.lineTo(proj[f[2]][0], proj[f[2]][1]);
                g.closePath();
                if (!isWireframe) { g.fillStyle = pal[idx % pal.length]; g.fill(); }
                g.strokeStyle = isWireframe ? '#B5925B' : 'rgba(247,246,242,0.68)';
                g.lineWidth = isWireframe ? 1.4 : 1.15;
                g.stroke();
              });
            } else if (activeShape === 'wave') {
              const cols = [];
              for (let ix = -2; ix <= 2; ix++) {
                for (let iz = -2; iz <= 2; iz++) {
                  const hh = 0.45 + 0.45 * Math.sin(timeSec * 2.2 + ix * 0.75 + iz * 0.65);
                  const top = projectPt(ix * 0.48, hh, iz * 0.48, w, h);
                  const bot = projectPt(ix * 0.48, -0.5, iz * 0.48, w, h);
                  cols.push({ top, bot, z: top[2], hh });
                }
              }
              cols.sort((a, b) => b.z - a.z);
              cols.forEach(({ top, bot, hh }) => {
                const bw = 20;
                const bh = Math.max(8, bot[1] - top[1]);
                if (!isWireframe) {
                  g.fillStyle = hh > 0.65 ? 'rgba(181,146,91,0.78)' : 'rgba(247,246,242,0.18)';
                  g.fillRect(top[0] - bw / 2, top[1], bw, bh);
                }
                g.strokeStyle = isWireframe ? '#B5925B' : 'rgba(247,246,242,0.55)';
                g.lineWidth = 1.1;
                g.strokeRect(top[0] - bw / 2, top[1], bw, bh);
              });
            } else if (activeShape === 'blenderEevee') {
              // Orbiting studio sphere + keylight ring
              const rings = 6, segs = 14;
              for (let r = 1; r < rings; r++) {
                const phi = (r / rings) * Math.PI - Math.PI / 2;
                const rad = Math.cos(phi) * 1.15;
                const yy = Math.sin(phi) * 1.15;
                g.beginPath();
                for (let s = 0; s <= segs; s++) {
                  const th = (s / segs) * Math.PI * 2;
                  const p = projectPt(Math.cos(th) * rad, yy, Math.sin(th) * rad, w, h);
                  if (s === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]);
                }
                g.strokeStyle = isWireframe ? '#B5925B' : 'rgba(247,246,242,0.48)';
                g.lineWidth = 1.15;
                g.stroke();
              }
              const lightP = projectPt(Math.cos(timeSec * 1.4) * 1.75, 0.85, Math.sin(timeSec * 1.4) * 1.75, w, h);
              g.beginPath();
              g.arc(lightP[0], lightP[1], 7, 0, Math.PI * 2);
              g.fillStyle = '#B5925B';
              g.fill();
            } else if (activeShape === 'robloxPorch') {
              // Minimalist 3D blocky stage + character silhouette
              const boxes = [
                { cx: 0, cy: -0.55, cz: 0, sx: 1.5, sy: 0.18, sz: 1.2, hi: false },
                { cx: -0.35, cy: 0.05, cz: 0, sx: 0.42, sy: 0.72, sz: 0.28, hi: true },
                { cx: -0.35, cy: 0.62, cz: 0, sx: 0.30, sy: 0.30, sz: 0.30, hi: false },
                { cx: 0.42, cy: 0.18, cz: -0.15, sx: 0.55, sy: 0.95, sz: 0.32, hi: false }
              ];
              boxes.forEach((b) => {
                const pts = [
                  projectPt(b.cx - b.sx/2, b.cy + b.sy/2, b.cz + b.sz/2, w, h),
                  projectPt(b.cx + b.sx/2, b.cy + b.sy/2, b.cz + b.sz/2, w, h),
                  projectPt(b.cx + b.sx/2, b.cy - b.sy/2, b.cz + b.sz/2, w, h),
                  projectPt(b.cx - b.sx/2, b.cy - b.sy/2, b.cz + b.sz/2, w, h)
                ];
                g.beginPath();
                g.moveTo(pts[0][0], pts[0][1]);
                pts.slice(1).forEach((p) => g.lineTo(p[0], p[1]));
                g.closePath();
                if (!isWireframe) { g.fillStyle = b.hi ? 'rgba(181,146,91,0.58)' : 'rgba(247,246,242,0.16)'; g.fill(); }
                g.strokeStyle = isWireframe ? '#B5925B' : 'rgba(247,246,242,0.68)';
                g.lineWidth = 1.2;
                g.stroke();
              });
            } else {
              const cards = [-0.85, 0, 0.85].map((zOff, i) => {
                const bob = Math.sin(timeSec * 1.8 + i * 1.1) * 0.12;
                const pts = [
                  projectPt(-1.05, 0.65 + bob, zOff, w, h),
                  projectPt(1.05, 0.65 + bob, zOff, w, h),
                  projectPt(1.05, -0.65 + bob, zOff, w, h),
                  projectPt(-1.05, -0.65 + bob, zOff, w, h)
                ];
                return { pts, z: pts.reduce((s, p) => s + p[2], 0) / 4, i };
              }).sort((a, b) => b.z - a.z);
              cards.forEach(({ pts, i }) => {
                g.beginPath();
                g.moveTo(pts[0][0], pts[0][1]);
                pts.slice(1).forEach((p) => g.lineTo(p[0], p[1]));
                g.closePath();
                if (!isWireframe) {
                  g.fillStyle = i === 1 ? 'rgba(45,90,71,0.55)' : 'rgba(247,246,242,0.16)';
                  g.fill();
                }
                g.strokeStyle = isWireframe ? '#B5925B' : 'rgba(247,246,242,0.68)';
                g.lineWidth = 1.25;
                g.stroke();
              });
            }

            if (hudEl) {
              hudEl.textContent = `rotY: ${(rotY % 6.28).toFixed(2)} · ${activeShape} · 60 fps`;
            }
          }
          requestAnimationFrame(drawLiveScene);
        };
        requestAnimationFrame(drawLiveScene);
      }

      // True Elastic Spring-Physics Woven Net Canvas on Hero (Forest Pine & Warm Brass)
      (function setupElasticWovenNet() {
        const wrap = document.getElementById('homeHeroWrap');
        const canvas = document.getElementById('homeWebCanvas');
        const hud = document.getElementById('homeWebHud');
        const pulseBtn = document.getElementById('homeWebPulseBtn');
        if (!wrap || !canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
        let cols = 0, rows = 0;
        const SPACING = 44;
        const pts = [];
        const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
        let tWave = 0;

        const buildGrid = () => {
          pts.length = 0;
          cols = Math.ceil(W / SPACING) + 2;
          rows = Math.ceil(H / SPACING) + 2;
          const offX = (W - (cols - 1) * SPACING) / 2;
          const offY = (H - (rows - 1) * SPACING) / 2;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const bx = offX + c * SPACING;
              const by = offY + r * SPACING;
              pts.push({
                bx, by,
                x: bx, y: by,
                vx: 0, vy: 0,
                pinned: (r === 0 || r === rows - 1 || c === 0 || c === cols - 1)
              });
            }
          }
        };

        const resize = () => {
          const rect = wrap.getBoundingClientRect();
          W = Math.max(320, Math.floor(rect.width));
          H = Math.max(360, Math.floor(rect.height));
          canvas.width = W * dpr;
          canvas.height = H * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          buildGrid();
        };

        const pluckNet = (cx, cy, strength = 14) => {
          const radius = 210;
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            if (p.pinned) continue;
            const dx = p.x - cx;
            const dy = p.y - cy;
            const d = Math.hypot(dx, dy) || 1;
            if (d < radius) {
              const f = Math.pow(1 - d / radius, 1.4) * strength;
              p.vx += (dx / d) * f;
              p.vy += (dy / d) * f;
            }
          }
        };

        wrap.addEventListener('mousemove', (e) => {
          const rect = wrap.getBoundingClientRect();
          const nx = e.clientX - rect.left;
          const ny = e.clientY - rect.top;
          mouse.vx = nx - mouse.x;
          mouse.vy = ny - mouse.y;
          mouse.x = nx;
          mouse.y = ny;
          mouse.active = true;
        });
        wrap.addEventListener('mouseleave', () => {
          mouse.active = false;
          mouse.vx = 0;
          mouse.vy = 0;
        });
        wrap.addEventListener('click', (e) => {
          if (e.target && e.target.closest('button')) return;
          const rect = wrap.getBoundingClientRect();
          pluckNet(e.clientX - rect.left, e.clientY - rect.top, 16);
        });
        wrap.addEventListener('touchmove', (e) => {
          if (!e.touches[0]) return;
          const rect = wrap.getBoundingClientRect();
          mouse.x = e.touches[0].clientX - rect.left;
          mouse.y = e.touches[0].clientY - rect.top;
          mouse.active = true;
        }, { passive: true });
        wrap.addEventListener('touchend', () => { mouse.active = false; });

        if (pulseBtn) {
          pulseBtn.addEventListener('click', () => pluckNet(W * 0.62, H * 0.46, 18));
        }

        resize();
        window.addEventListener('resize', resize);

        const tick = () => {
          if (__activeMainView === 'home') {
            if (W === 0 || H === 0) resize();
            const isDark = document.documentElement.getAttribute('data-theme') === 'editorial-dark';
            ctx.clearRect(0, 0, W, H);
            tWave += 0.018;

            const kHome = 0.048;   // spring back to grid anchor
            const kNeighbor = 0.022; // woven tension between adjacent threads
            const damp = 0.87;
            const mouseRad = 175;

            // Physics step
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const idx = r * cols + c;
                const p = pts[idx];
                if (p.pinned) continue;

                // Subtle living breeze on the net
                const breezeX = Math.sin(tWave + r * 0.35 + c * 0.25) * 0.06;
                const breezeY = Math.cos(tWave * 0.9 + c * 0.32) * 0.06;

                let fx = (p.bx - p.x) * kHome + breezeX;
                let fy = (p.by - p.y) * kHome + breezeY;

                // Woven neighbor coupling (4-way net tension)
                if (c > 0) { const q = pts[idx - 1]; fx += (q.x - p.x - (-SPACING)) * kNeighbor; fy += (q.y - p.y) * kNeighbor; }
                if (c < cols - 1) { const q = pts[idx + 1]; fx += (q.x - p.x - SPACING) * kNeighbor; fy += (q.y - p.y) * kNeighbor; }
                if (r > 0) { const q = pts[idx - cols]; fx += (q.x - p.x) * kNeighbor; fy += (q.y - p.y - (-SPACING)) * kNeighbor; }
                if (r < rows - 1) { const q = pts[idx + cols]; fx += (q.x - p.x) * kNeighbor; fy += (q.y - p.y - SPACING) * kNeighbor; }

                // Elastic cursor bend & drag
                if (mouse.active) {
                  const dx = p.x - mouse.x;
                  const dy = p.y - mouse.y;
                  const d = Math.hypot(dx, dy) || 1;
                  if (d < mouseRad) {
                    const falloff = 1 - d / mouseRad;
                    // Gentle push + follow cursor velocity like plucking a real net
                    fx += (dx / d) * falloff * 1.35 + mouse.vx * falloff * 0.085;
                    fy += (dy / d) * falloff * 1.35 + mouse.vy * falloff * 0.085;
                  }
                }

                p.vx = (p.vx + fx) * damp;
                p.vy = (p.vy + fy) * damp;
                p.x += p.vx;
                p.y += p.vy;
              }
            }
            mouse.vx *= 0.6;
            mouse.vy *= 0.6;

            // Subtle warm brass ambient spotlight following the cursor over the Deep Forest Pine stage
            if (mouse.active) {
              const glow = ctx.createRadialGradient(mouse.x, mouse.y, 4, mouse.x, mouse.y, 240);
              glow.addColorStop(0, 'rgba(200, 162, 103, 0.20)');
              glow.addColorStop(0.5, 'rgba(78, 146, 115, 0.08)');
              glow.addColorStop(1, 'rgba(16, 28, 23, 0)');
              ctx.fillStyle = glow;
              ctx.fillRect(0, 0, W, H);
            }

            // Draw woven net threads (horizontal + vertical + subtle diagonal cross-weave near cursor)
            let maxTension = 0;
            for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                const idx = r * cols + c;
                const p = pts[idx];
                const disp = Math.hypot(p.x - p.bx, p.y - p.by);
                if (disp > maxTension) maxTension = disp;
                const tension = Math.min(1, disp / 22);
                const md = mouse.active ? Math.hypot(p.x - mouse.x, p.y - mouse.y) : 9999;
                const prox = Math.max(0, 1 - md / 230);
                const energy = Math.min(1, Math.max(tension, prox * 0.85));

                const drawThread = (q, isDiag = false) => {
                  const qDisp = Math.hypot(q.x - q.bx, q.y - q.by);
                  const qmd = mouse.active ? Math.hypot(q.x - mouse.x, q.y - mouse.y) : 9999;
                  const qEnergy = Math.min(1, Math.max(qDisp / 22, Math.max(0, 1 - qmd / 230) * 0.85));
                  const t = Math.max(energy, qEnergy);

                  if (isDiag && t < 0.22) return;
                  if (t > 0.36) {
                    // Warm Brass highlight on high stretch / near pointer
                    ctx.strokeStyle = `rgba(216, 184, 130, ${0.26 + t * 0.62})`;
                    ctx.lineWidth = isDiag ? 0.65 : (0.95 + t * 0.95);
                  } else if (t > 0.10) {
                    // Luminous Sage Pine mid-tension
                    ctx.strokeStyle = `rgba(110, 186, 150, ${0.20 + t * 0.48})`;
                    ctx.lineWidth = isDiag ? 0.55 : (0.85 + t * 0.45);
                  } else {
                    // Crisp visible base woven mesh on Deep Forest Pine
                    ctx.strokeStyle = 'rgba(216, 228, 220, 0.14)';
                    ctx.lineWidth = 0.8;
                  }
                  ctx.beginPath();
                  ctx.moveTo(p.x, p.y);
                  ctx.lineTo(q.x, q.y);
                  ctx.stroke();
                };

                if (c < cols - 1) drawThread(pts[idx + 1], false);
                if (r < rows - 1) drawThread(pts[idx + cols], false);
                if (c < cols - 1 && r < rows - 1) drawThread(pts[idx + cols + 1], true);

                // Woven intersection knot
                if (energy > 0.14) {
                  ctx.beginPath();
                  ctx.arc(p.x, p.y, 1.4 + energy * 1.9, 0, Math.PI * 2);
                  ctx.fillStyle = energy > 0.42 ? '#DFC08B' : '#7BC4A2';
                  ctx.fill();
                } else if ((r + c) % 2 === 0) {
                  ctx.beginPath();
                  ctx.arc(p.x, p.y, 1.0, 0, Math.PI * 2);
                  ctx.fillStyle = 'rgba(216, 228, 220, 0.22)';
                  ctx.fill();
                }
              }
            }

            if (hud) {
              hud.textContent = mouse.active
                ? `elastic net · ${cols}×${rows} grid · tension ${Math.round(maxTension)}px · klik untuk riak`
                : `elastic net · ${cols}×${rows} grid · gerak kursor untuk melenturkan jaring · klik untuk riak`;
            }
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      })();

      // Clicking a preset card loads its real template & switches smoothly to Studio
      document.querySelectorAll('[data-launch-template]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tpl = btn.getAttribute('data-launch-template');
          const sel = document.getElementById('templateSelect');
          if (sel && tpl) {
            sel.value = tpl;
            sel.dispatchEvent(new Event('change'));
          }
          switchMainView('studio');
        });
      });

      const syncIndicators = (instant = true) => {
        const map = {
          home: document.getElementById('navHomeBtn'),
          studio: document.getElementById('navStudioBtn'),
          gallery: document.getElementById('navGalleryBtn'),
          docs: document.getElementById('navDocsBtn'),
          about: document.getElementById('navAboutBtn')
        };
        const btn = map[__activeMainView] || map.home;
        if (btn) updateMainNavIndicator(btn, instant);
        if (window.__updateWsIndicator) window.__updateWsIndicator(instant);
      };

      // Interactive Liquid Glass refraction sheen tracking pointer inside floating dock
      const navBarEl = document.getElementById('mainNavBar');
      if (navBarEl) {
        navBarEl.addEventListener('mousemove', (e) => {
          const r = navBarEl.getBoundingClientRect();
          navBarEl.style.setProperty('--gx', `${e.clientX - r.left}px`);
          navBarEl.style.setProperty('--gy', `${e.clientY - r.top}px`);
        });
      }

      // Interactive Concentric Spider Web + Procedural 8-Legged IK Spider on Tentang (#viewAbout)
      (function setupAboutSpiderWeb() {
        const section = document.getElementById('viewAbout');
        const canvas = document.getElementById('aboutSpiderCanvas');
        if (!section || !canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let W = 0, H = 0, cx = 0, cy = 0, maxR = 400;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        const SPOKES = 16;
        const RINGS = 9;
        const webNodes = []; // [ring][spoke]
        const ripples = [];
        const mouse = { x: -9999, y: -9999, active: false };

        // Procedural 8-legged spider state
        const spider = {
          x: 0, y: 0,
          vx: 0, vy: 0,
          angle: 0,
          targetX: 0, targetY: 0,
          patrolT: 0,
          legs: []
        };

        const initLegs = () => {
          spider.legs = [];
          const sideAngles = [-1.15, -0.72, -0.30, 0.28]; // 4 per side
          [-1, 1].forEach((side) => {
            sideAngles.forEach((baseA, i) => {
              const restDist = (i === 0 || i === 3) ? 34 : 30;
              spider.legs.push({
                side,
                idx: i,
                baseAngle: side * (Math.PI * 0.5 + baseA * 0.65),
                restDist,
                fx: spider.x,
                fy: spider.y,
                sx: spider.x,
                sy: spider.y,
                tx: spider.x,
                ty: spider.y,
                stepT: 1,
                group: (i + (side > 0 ? 1 : 0)) % 2
              });
            });
          });
        };

        const buildWeb = () => {
          webNodes.length = 0;
          cx = W * 0.5;
          cy = H * 0.48;
          maxR = Math.hypot(W, H) * 0.56;
          for (let r = 1; r <= RINGS; r++) {
            const ring = [];
            const rad = Math.pow(r / RINGS, 1.15) * maxR;
            for (let s = 0; s < SPOKES; s++) {
              const a = (s / SPOKES) * Math.PI * 2 + (r % 2 ? 0.02 : -0.02);
              const bx = cx + Math.cos(a) * rad;
              const by = cy + Math.sin(a) * rad;
              ring.push({ bx, by, x: bx, y: by, vx: 0, vy: 0 });
            }
            webNodes.push(ring);
          }
          if (!spider.legs.length) {
            spider.x = cx + 180;
            spider.y = cy - 90;
            spider.targetX = spider.x;
            spider.targetY = spider.y;
            initLegs();
          }
        };

        const resize = () => {
          const rect = section.getBoundingClientRect();
          if (rect.width < 10 || rect.height < 10) return;
          W = Math.floor(rect.width);
          H = Math.floor(rect.height);
          canvas.width = W * dpr;
          canvas.height = H * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          buildWeb();
        };

        const pluckWeb = (px, py, strength = 11) => {
          ripples.push({ x: px, y: py, r: 8, alpha: 0.55 });
          for (let r = 0; r < webNodes.length; r++) {
            for (let s = 0; s < SPOKES; s++) {
              const n = webNodes[r][s];
              const dx = n.x - px, dy = n.y - py;
              const d = Math.hypot(dx, dy) || 1;
              if (d < 220) {
                const f = (1 - d / 220) * strength;
                n.vx += (dx / d) * f;
                n.vy += (dy / d) * f;
              }
            }
          }
        };

        section.addEventListener('mousemove', (e) => {
          const rect = section.getBoundingClientRect();
          mouse.x = e.clientX - rect.left;
          mouse.y = e.clientY - rect.top;
          mouse.active = true;
        });
        section.addEventListener('mouseleave', () => { mouse.active = false; });
        section.addEventListener('click', (e) => {
          if (e.target && e.target.closest('button')) return;
          const rect = section.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;
          spider.targetX = px;
          spider.targetY = py;
          pluckWeb(px, py, 14);
        });
        section.addEventListener('touchmove', (e) => {
          if (!e.touches[0]) return;
          const rect = section.getBoundingClientRect();
          mouse.x = e.touches[0].clientX - rect.left;
          mouse.y = e.touches[0].clientY - rect.top;
          mouse.active = true;
        }, { passive: true });
        section.addEventListener('touchend', () => { mouse.active = false; });

        window.addEventListener('resize', () => { if (__activeMainView === 'about') resize(); });

        const tick = () => {
          if (__activeMainView === 'about') {
            if (W === 0 || H === 0 || Math.abs(section.clientWidth - W) > 4) resize();
            if (W > 0 && H > 0) {
              ctx.clearRect(0, 0, W, H);
              spider.patrolT += 0.012;

              // Decide spider destination: follow cursor with comfortable orbit offset or patrol around web
              if (mouse.active) {
                spider.targetX = mouse.x;
                spider.targetY = mouse.y;
              } else {
                const orbitR = Math.min(W, H) * 0.34;
                spider.targetX = cx + Math.cos(spider.patrolT) * orbitR;
                spider.targetY = cy + Math.sin(spider.patrolT * 1.35) * (orbitR * 0.68);
              }

              // Move spider smoothly toward target
              const tdx = spider.targetX - spider.x;
              const tdy = spider.targetY - spider.y;
              const tdist = Math.hypot(tdx, tdy);
              if (tdist > 14) {
                const desiredAngle = Math.atan2(tdy, tdx);
                let diff = desiredAngle - spider.angle;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                spider.angle += diff * 0.12;
                const spd = Math.min(3.4, tdist * 0.045);
                spider.vx = Math.cos(spider.angle) * spd;
                spider.vy = Math.sin(spider.angle) * spd;
                spider.x += spider.vx;
                spider.y += spider.vy;
              } else {
                spider.vx *= 0.8;
                spider.vy *= 0.8;
              }

              // Subtle cursor ambient glow
              if (mouse.active) {
                const glow = ctx.createRadialGradient(mouse.x, mouse.y, 4, mouse.x, mouse.y, 210);
                glow.addColorStop(0, 'rgba(216, 184, 130, 0.18)');
                glow.addColorStop(1, 'rgba(16, 28, 23, 0)');
                ctx.fillStyle = glow;
                ctx.fillRect(0, 0, W, H);
              }

              // Update spring physics on web nodes (react to cursor + spider weight)
              for (let r = 0; r < webNodes.length; r++) {
                for (let s = 0; s < SPOKES; s++) {
                  const n = webNodes[r][s];
                  let fx = (n.bx - n.x) * 0.065;
                  let fy = (n.by - n.y) * 0.065;

                  if (mouse.active) {
                    const mdx = n.x - mouse.x, mdy = n.y - mouse.y;
                    const md = Math.hypot(mdx, mdy) || 1;
                    if (md < 160) {
                      const pull = (1 - md / 160) * 1.1;
                      fx += (mdx / md) * pull;
                      fy += (mdy / md) * pull;
                    }
                  }
                  const sdx = n.x - spider.x, sdy = n.y - spider.y;
                  const sd = Math.hypot(sdx, sdy) || 1;
                  if (sd < 75) {
                    const weight = (1 - sd / 75) * 0.85;
                    fx -= (sdx / sd) * weight;
                    fy -= (sdy / sd) * weight;
                  }

                  n.vx = (n.vx + fx) * 0.86;
                  n.vy = (n.vy + fy) * 0.86;
                  n.x += n.vx;
                  n.y += n.vy;
                }
              }

              // Draw radial spokes
              for (let s = 0; s < SPOKES; s++) {
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                for (let r = 0; r < webNodes.length; r++) {
                  ctx.lineTo(webNodes[r][s].x, webNodes[r][s].y);
                }
                ctx.strokeStyle = 'rgba(216, 228, 220, 0.14)';
                ctx.lineWidth = 0.85;
                ctx.stroke();
              }

              // Draw concentric silk rings (curving slightly inward like a real orb-weaver web)
              for (let r = 0; r < webNodes.length; r++) {
                for (let s = 0; s < SPOKES; s++) {
                  const a = webNodes[r][s];
                  const b = webNodes[r][(s + 1) % SPOKES];
                  const mx = (a.x + b.x) * 0.5 + (cx - (a.x + b.x) * 0.5) * 0.06;
                  const my = (a.y + b.y) * 0.5 + (cy - (a.y + b.y) * 0.5) * 0.06;
                  const distSpider = Math.hypot(mx - spider.x, my - spider.y);
                  const distMouse = mouse.active ? Math.hypot(mx - mouse.x, my - mouse.y) : 9999;
                  const hi = Math.max(Math.max(0, 1 - distSpider / 140), Math.max(0, 1 - distMouse / 180));

                  ctx.beginPath();
                  ctx.moveTo(a.x, a.y);
                  ctx.quadraticCurveTo(mx, my, b.x, b.y);
                  ctx.strokeStyle = hi > 0.25
                    ? `rgba(216, 184, 130, ${0.18 + hi * 0.58})`
                    : 'rgba(130, 178, 154, 0.16)';
                  ctx.lineWidth = 0.75 + hi * 0.7;
                  ctx.stroke();
                }
              }

              // Draw ripples
              for (let i = ripples.length - 1; i >= 0; i--) {
                const rp = ripples[i];
                rp.r += 4.5;
                rp.alpha *= 0.94;
                if (rp.alpha < 0.02) { ripples.splice(i, 1); continue; }
                ctx.beginPath();
                ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(216, 184, 130, ${rp.alpha})`;
                ctx.lineWidth = 1.1;
                ctx.stroke();
              }

              // Faint silk dragline from web center to spider
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.lineTo(spider.x, spider.y);
              ctx.strokeStyle = 'rgba(216, 184, 130, 0.22)';
              ctx.lineWidth = 0.7;
              ctx.stroke();

              // Update & draw procedural 8-legged IK spider
              let anySteppingG0 = spider.legs.some((l) => l.group === 0 && l.stepT < 1);
              let anySteppingG1 = spider.legs.some((l) => l.group === 1 && l.stepT < 1);

              spider.legs.forEach((leg) => {
                const worldA = spider.angle + leg.baseAngle;
                const idealX = spider.x + Math.cos(worldA) * leg.restDist + spider.vx * 5;
                const idealY = spider.y + Math.sin(worldA) * leg.restDist + spider.vy * 5;
                const err = Math.hypot(idealX - leg.fx, idealY - leg.fy);
                const otherGroupBusy = leg.group === 0 ? anySteppingG1 : anySteppingG0;

                if (leg.stepT >= 1 && err > 16 && !otherGroupBusy) {
                  leg.sx = leg.fx;
                  leg.sy = leg.fy;
                  leg.tx = idealX;
                  leg.ty = idealY;
                  leg.stepT = 0;
                  if (leg.group === 0) anySteppingG0 = true; else anySteppingG1 = true;
                }

                if (leg.stepT < 1) {
                  leg.stepT = Math.min(1, leg.stepT + 0.16);
                  const e = 1 - Math.pow(1 - leg.stepT, 3);
                  leg.fx = leg.sx + (leg.tx - leg.sx) * e;
                  leg.fy = leg.sy + (leg.ty - leg.sy) * e;
                }

                // 2-segment knee joint calculation
                const rootX = spider.x + Math.cos(spider.angle) * (leg.idx < 2 ? 3 : -2);
                const rootY = spider.y + Math.sin(spider.angle) * (leg.idx < 2 ? 3 : -2);
                const midX = (rootX + leg.fx) * 0.5;
                const midY = (rootY + leg.fy) * 0.5;
                const lift = leg.stepT < 1 ? Math.sin(leg.stepT * Math.PI) * 5 : 0;
                const kneeOut = 10 + lift;
                const kneeX = midX + Math.cos(worldA) * kneeOut * 0.45;
                const kneeY = midY + Math.sin(worldA) * kneeOut * 0.45 - lift * 0.7;

                ctx.beginPath();
                ctx.moveTo(rootX, rootY);
                ctx.lineTo(kneeX, kneeY);
                ctx.lineTo(leg.fx, leg.fy);
                ctx.strokeStyle = '#DFC08B';
                ctx.lineWidth = 1.65;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.stroke();

                // Tiny foot dot
                ctx.beginPath();
                ctx.arc(leg.fx, leg.fy, 1.5, 0, Math.PI * 2);
                ctx.fillStyle = '#F7F5EF';
                ctx.fill();
              });

              // Draw spider body (abdomen + cephalothorax + brass diamond emblem + eyes)
              ctx.save();
              ctx.translate(spider.x, spider.y);
              ctx.rotate(spider.angle);

              // Abdomen (back)
              ctx.beginPath();
              ctx.ellipse(-9, 0, 9.5, 7, 0, 0, Math.PI * 2);
              ctx.fillStyle = '#14221C';
              ctx.fill();
              ctx.strokeStyle = '#DFC08B';
              ctx.lineWidth = 1.3;
              ctx.stroke();

              // Brass hourglass/diamond marking on abdomen
              ctx.beginPath();
              ctx.moveTo(-13, 0);
              ctx.lineTo(-9, -3);
              ctx.lineTo(-5, 0);
              ctx.lineTo(-9, 3);
              ctx.closePath();
              ctx.fillStyle = '#DFC08B';
              ctx.fill();

              // Cephalothorax (head)
              ctx.beginPath();
              ctx.ellipse(3.5, 0, 6, 5, 0, 0, Math.PI * 2);
              ctx.fillStyle = '#1D3329';
              ctx.fill();
              ctx.strokeStyle = '#DFC08B';
              ctx.lineWidth = 1.2;
              ctx.stroke();

              // Tiny glinting eyes
              ctx.fillStyle = '#F7F5EF';
              ctx.beginPath(); ctx.arc(8, -2, 1.1, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(8, 2, 1.1, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      })();

      requestAnimationFrame(() => syncIndicators(true));
      setTimeout(() => syncIndicators(true), 120);
      window.addEventListener('resize', () => syncIndicators(true));
    })();
