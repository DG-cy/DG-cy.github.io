/* SHOWROOM 3D — naked deportiva 200 cc (modelo procedural) con Three.js
   Si existe assets/moto.glb se usa ese modelo real en lugar del procedural. */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

(function () {
const GLB_URL = 'assets/moto.glb';
const GLB_ROTATION_Y = 0; // si tu modelo sale de lado, prueba Math.PI / 2 o -Math.PI / 2
const TAU = Math.PI * 2;

const stage = document.getElementById('moto-stage');
const canvas = document.getElementById('moto-canvas');
const loader = document.getElementById('moto-loader');
const fallback = document.getElementById('moto-fallback');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fail() {
  if (loader) loader.hidden = true;
  if (fallback) fallback.hidden = false;
  if (canvas) canvas.style.display = 'none';
}
setTimeout(() => { if (loader && !loader.hidden) fail(); }, 12000);

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (error) { fail(); return; }

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
camera.position.set(3.4, 1.5, 4.2);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.72, 0);
controls.enableDamping = true; controls.dampingFactor = 0.06;
controls.enablePan = false; controls.enableZoom = false;
controls.minPolarAngle = 0.7; controls.maxPolarAngle = 1.5;
controls.autoRotate = !reduced; controls.autoRotateSpeed = 1.1;
let idleTimer;
controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idleTimer); });
controls.addEventListener('end', () => { idleTimer = setTimeout(() => { if (!reduced) controls.autoRotate = true; }, 2600); });

scene.add(new THREE.HemisphereLight(0xfff4ea, 0x14181a, 0.5));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(4, 6, 3); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.bias = -0.0004;
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 });
scene.add(key);
const coralL = new THREE.PointLight(0xfa6844, 30, 14); coralL.position.set(-3.4, 1.8, -2.4); scene.add(coralL);
const mintL = new THREE.PointLight(0x9fe8c5, 20, 14); mintL.position.set(3, 1.2, -3); scene.add(mintL);

/* ---------- materiales ---------- */
const std = (o) => new THREE.MeshStandardMaterial({ envMapIntensity: 0.8, ...o });
const paintMat = std({ color: 0x1d2023, metalness: 0.15, roughness: 0.42 });
const accentMat = std({ color: 0xff6a2b, metalness: 0.2, roughness: 0.4 });
const graphiteMat = std({ color: 0x3b3f45, metalness: 0.3, roughness: 0.5 });
const darkMat = std({ color: 0x15171a, metalness: 0.7, roughness: 0.5 });
const steelMat = std({ color: 0xb8bfc7, metalness: 1, roughness: 0.28 });
const chromeMat = std({ color: 0xd7dce2, metalness: 1, roughness: 0.15, envMapIntensity: 1.1 });
const rubberMat = std({ color: 0x0e0f10, roughness: 0.95, metalness: 0 });
const seatMat = std({ color: 0x16171a, roughness: 0.85, metalness: 0 });
const lightMat = std({ color: 0xfff2cf, emissive: 0xffe9b0, emissiveIntensity: 1.2, roughness: 0.2 });
const tailMat = std({ color: 0x551111, emissive: 0xff2a1a, emissiveIntensity: 1.1 });
const signalMat = std({ color: 0xffa23a, emissive: 0xff8a1a, emissiveIntensity: 0.9 });
const glassMat = std({ color: 0x0b0d0f, metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.8 });

/* ---------- ayudantes ---------- */
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
function tube(a, b, r, mat, seg = 12) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), seg), mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}
// perfil lateral (x,y) extruido a lo ancho (z), centrado
function profile(pts, depth, mat, bevel = 0.02) {
  const sh = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {
    depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return new THREE.Mesh(g, mat);
}
// anillo o tramo de anillo con grosor
function band(r0, r1, a0, a1, depth, mat) {
  const sh = new THREE.Shape();
  if (a1 - a0 >= TAU - 1e-6) {
    sh.absarc(0, 0, r1, 0, TAU, false);
    const hole = new THREE.Path(); hole.absarc(0, 0, r0, 0, TAU, true); sh.holes.push(hole);
  } else {
    sh.absarc(0, 0, r1, a0, a1, false);
    sh.absarc(0, 0, r0, a1, a0, true);
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, mat);
}
function box(w, h, d, mat, x, y, z = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.z = rz; return m;
}
function cyl(r, len, mat, axis = 'z', seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  return m;
}

/* ---------- rueda ---------- */
function wheel(x, tR, tr, wide, front) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(tR, tr, 18, 56), rubberMat);
  tire.scale.z = wide; g.add(tire);
  const rimR = tR - tr + 0.015;
  g.add(band(0.14, rimR, 0, TAU, 0.1, darkMat));
  g.add(band(rimR - 0.028, rimR + 0.003, 0, TAU, 0.108, accentMat));
  const hub = cyl(0.05, 0.15, steelMat, 'z', 18); g.add(hub);
  for (let i = 0; i < 5; i++) {
    for (const off of [-0.2, 0.2]) {
      const a = (i * TAU) / 5 + off;
      const r = (0.05 + rimR - 0.03) / 2;
      const sp = box(rimR - 0.08, 0.03, 0.045, darkMat, Math.cos(a) * r, Math.sin(a) * r, 0, a);
      g.add(sp);
    }
  }
  const disc = new THREE.Mesh(new THREE.RingGeometry(front ? 0.1 : 0.08, front ? 0.2 : 0.14, 40), steelMat.clone());
  disc.material.side = THREE.DoubleSide; disc.position.z = 0.07; g.add(disc);
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14, rr = front ? 0.16 : 0.11;
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.009, 8), darkMat);
    h.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.0715); g.add(h);
  }
  if (!front) {
    const spr = band(0.045, 0.105, 0, TAU, 0.012, steelMat); spr.position.z = -0.075; g.add(spr);
  }
  g.position.set(x, 0.405, 0);
  return g;
}

/* ---------- moto procedural ---------- */
function buildProcedural() {
  const moto = new THREE.Group();
  const rear = wheel(-0.68, 0.315, 0.09, 1.3, false);
  const front = wheel(0.7, 0.33, 0.075, 1.0, true);
  moto.add(rear, front);

  // horquilla (eje de dirección inclinado)
  const T = V(0.4, 1.3), A = V(0.7, 0.405);
  const fp = (t, z = 0) => V(T.x + (A.x - T.x) * t, T.y + (A.y - T.y) * t, z);
  [-0.085, 0.085].forEach((z) => {
    moto.add(tube(fp(0.02, z), fp(0.52, z), 0.03, darkMat));
    moto.add(tube(fp(0.5, z), fp(1, z), 0.023, steelMat));
  });
  moto.add(box(0.07, 0.04, 0.22, darkMat, 0.41, 1.28));
  moto.add(box(0.06, 0.04, 0.2, darkMat, 0.455, 1.145));
  moto.add(tube(V(0.7, 0.405, -0.1), V(0.7, 0.405, 0.1), 0.018, steelMat));
  moto.add(tube(V(0.485, 1.18), V(0.52, 1.03), 0.05, darkMat));

  // pinza de freno
  const cal = box(0.07, 0.1, 0.035, accentMat, 0.7 + 0.17, 0.405 - 0.08, 0.1, -0.5);
  moto.add(cal);

  // guardabarros delantero
  const fFend = band(0.418, 0.438, 0.1, 2.15, 0.14, paintMat);
  fFend.position.set(0.7, 0.405, 0); moto.add(fFend);

  // chasis perimetral
  [-1, 1].forEach((s) => {
    moto.add(tube(V(0.5, 1.1, s * 0.095), V(-0.2, 0.62, s * 0.1), 0.028, darkMat));
    moto.add(tube(V(0.48, 1.0, s * 0.07), V(0.25, 0.5, s * 0.09), 0.026, darkMat));
    moto.add(tube(V(0.25, 0.5, s * 0.09), V(-0.2, 0.44, s * 0.1), 0.026, darkMat));
    moto.add(tube(V(-0.12, 0.96, s * 0.09), V(-0.8, 1.02, s * 0.085), 0.024, darkMat));
    moto.add(tube(V(-0.2, 0.62, s * 0.1), V(-0.55, 0.99, s * 0.09), 0.024, darkMat));
    // basculante
    moto.add(tube(V(-0.22, 0.6, s * 0.115), V(-0.68, 0.405, s * 0.115), 0.032, graphiteMat));
  });
  moto.add(tube(V(-0.22, 0.6, -0.115), V(-0.22, 0.6, 0.115), 0.035, darkMat));
  moto.add(tube(V(-0.45, 0.5, -0.115), V(-0.45, 0.5, 0.115), 0.022, graphiteMat));

  // amortiguador trasero
  moto.add(tube(V(-0.14, 0.97), V(-0.3, 0.52), 0.028, darkMat));
  moto.add(tube(V(-0.17, 0.88), V(-0.26, 0.62), 0.045, steelMat, 14));

  // motor
  moto.add(box(0.36, 0.26, 0.24, darkMat, -0.03, 0.56));
  const clutch = cyl(0.095, 0.03, graphiteMat); clutch.position.set(-0.04, 0.56, 0.135); moto.add(clutch);
  const gen = cyl(0.07, 0.03, graphiteMat); gen.position.set(0.11, 0.52, 0.135); moto.add(gen);
  const cylGroup = new THREE.Group();
  cylGroup.position.set(0.11, 0.78, 0); cylGroup.rotation.z = -0.25;
  cylGroup.add(box(0.14, 0.3, 0.14, darkMat, 0, 0));
  for (let i = 0; i < 7; i++) cylGroup.add(box(0.2, 0.012, 0.2, graphiteMat, 0, -0.13 + i * 0.04));
  cylGroup.add(box(0.19, 0.09, 0.19, darkMat, 0, 0.19));
  cylGroup.add(box(0.2, 0.025, 0.2, graphiteMat, 0, 0.245));
  moto.add(cylGroup);
  moto.add(box(0.04, 0.24, 0.17, darkMat, 0.3, 0.76, 0, -0.1)); // radiador

  // escape
  const hdr = new THREE.CatmullRomCurve3([V(0.2, 0.9, 0.06), V(0.3, 0.72, 0.11), V(0.24, 0.52, 0.13), V(0.02, 0.4, 0.14), V(-0.22, 0.42, 0.16)]);
  const header = new THREE.Mesh(new THREE.TubeGeometry(hdr, 36, 0.025, 10), chromeMat); moto.add(header);
  const muff = box(0.56, 0.115, 0.12, darkMat, -0.47, 0.5, 0.17, 0.1); moto.add(muff);
  moto.add(box(0.32, 0.075, 0.012, steelMat, -0.43, 0.51, 0.232, 0.1));
  const cap = cyl(0.045, 0.04, chromeMat, 'x', 14); cap.position.set(-0.77, 0.535, 0.17); moto.add(cap);
  moto.add(box(0.05, 0.08, 0.05, darkMat, -0.3, 0.45, 0.14));

  // cubre cárter
  const belly = profile([[0.3, 0.58], [0.22, 0.4], [0.0, 0.34], [-0.1, 0.42], [0.0, 0.5]], 0.2, graphiteMat, 0.015);
  moto.add(belly);

  // depósito + acentos laterales
  const tank = profile([[0.48, 1.02], [0.46, 1.2], [0.3, 1.29], [0.05, 1.27], [-0.14, 1.16], [-0.12, 1.05], [0.15, 1.0]], 0.24, paintMat, 0.035);
  moto.add(tank);
  [-1, 1].forEach((s) => {
    const a = profile([[0.4, 1.06], [0.36, 1.2], [0.25, 1.09]], 0.012, accentMat, 0);
    a.position.z = s * 0.157; moto.add(a);
    const b = profile([[0.1, 1.2], [0.0, 1.19], [0.06, 1.1]], 0.012, accentMat, 0);
    b.position.z = s * 0.157; moto.add(b);
    // carenados laterales bajo el asiento
    const side = profile([[-0.08, 1.02], [-0.5, 1.0], [-0.6, 0.9], [-0.22, 0.78], [-0.08, 0.86]], 0.19, paintMat, 0.015);
    side.position.z = s * 0.0; if (s > 0) moto.add(side);
    const ac = profile([[-0.44, 1.0], [-0.58, 0.95], [-0.5, 0.9]], 0.01, accentMat, 0);
    ac.position.z = s * 0.1; moto.add(ac);
  });

  // asientos y cola
  moto.add(profile([[-0.08, 1.1], [-0.3, 1.12], [-0.45, 1.17], [-0.8, 1.21], [-0.84, 1.16], [-0.55, 1.07], [-0.1, 1.03]], 0.25, seatMat, 0.025));
  moto.add(profile([[-0.45, 1.07], [-0.86, 1.14], [-0.9, 1.06], [-0.62, 0.95]], 0.17, paintMat, 0.015));
  moto.add(box(0.03, 0.05, 0.14, tailMat, -0.9, 1.1, 0));
  moto.add(tube(V(-0.78, 0.98), V(-0.98, 0.8), 0.02, darkMat));
  moto.add(box(0.015, 0.11, 0.2, darkMat, -1.0, 0.78, 0, 0.35));
  [-1, 1].forEach((s) => {
    moto.add(tube(V(-0.88, 1.02, s * 0.06), V(-0.92, 0.98, s * 0.14), 0.01, darkMat));
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), signalMat); l.position.set(-0.93, 0.98, s * 0.15); moto.add(l);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), signalMat); f.position.set(0.55, 1.05, s * 0.2); moto.add(f);
    moto.add(tube(V(0.5, 1.07, s * 0.1), V(0.55, 1.05, s * 0.2), 0.01, darkMat));
  });

  // carenado frontal, faro y visera
  moto.add(profile([[0.5, 1.38], [0.62, 1.34], [0.68, 1.22], [0.63, 1.1], [0.52, 1.13]], 0.17, graphiteMat, 0.025));
  const lens = box(0.02, 0.1, 0.17, lightMat, 0.685, 1.2, 0, 0.22); moto.add(lens);
  [-1, 1].forEach((s) => moto.add(box(0.03, 0.09, 0.03, accentMat, 0.6, 1.2, s * 0.115, 0.2)));
  moto.add(box(0.03, 0.14, 0.15, glassMat, 0.5, 1.46, 0, -0.55));

  // manubrio, manetas, espejos y tablero
  moto.add(tube(V(0.4, 1.34, -0.3), V(0.4, 1.34, 0.3), 0.017, darkMat));
  [-1, 1].forEach((s) => {
    const grip = cyl(0.03, 0.13, rubberMat, 'z', 12); grip.position.set(0.4, 1.34, s * 0.3); moto.add(grip);
    moto.add(tube(V(0.4, 1.34, s * 0.22), V(0.52, 1.33, s * 0.31), 0.008, steelMat));
    moto.add(tube(V(0.38, 1.36, s * 0.25), V(0.3, 1.58, s * 0.35), 0.011, darkMat));
    moto.add(box(0.025, 0.1, 0.15, darkMat, 0.29, 1.61, s * 0.36, 0.25));
  });
  moto.add(box(0.07, 0.07, 0.14, darkMat, 0.34, 1.38, 0, -0.4));

  // estriberas
  [-1, 1].forEach((s) => {
    moto.add(tube(V(-0.12, 0.46, s * 0.12), V(-0.12, 0.4, s * 0.25), 0.014, darkMat));
    const peg = cyl(0.018, 0.1, steelMat, 'z', 10); peg.position.set(-0.12, 0.4, s * 0.27); moto.add(peg);
  });

  // cadena
  [0.405 + 0.105, 0.405 - 0.105].forEach((y, i) => {
    const eng = V(-0.14, i ? 0.46 : 0.58, -0.085);
    moto.add(tube(V(-0.68, y, -0.075), eng, 0.006, steelMat, 6));
  });

  moto.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  return { group: moto, rear, front };
}

/* ---------- escena ---------- */
let rear, front, glb = null;
const proc = buildProcedural();
rear = proc.rear; front = proc.front;
scene.add(proc.group);

const disc = new THREE.Mesh(new THREE.CircleGeometry(1.55, 56), new THREE.MeshStandardMaterial({ color: 0x1b1f22, roughness: 0.9 }));
disc.rotation.x = -Math.PI / 2; disc.position.y = 0.001; disc.receiveShadow = true; scene.add(disc);
const catcher = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), new THREE.ShadowMaterial({ opacity: 0.4 }));
catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; scene.add(catcher);

/* ---------- modelo real opcional (assets/moto.glb) ---------- */
new GLTFLoader().loadAsync(GLB_URL).then((gltf) => {
  const model = gltf.scene;
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m, i) => {
      if (m && /paint|body|tank|pintura|carroceria|fairing/i.test(m.name || '')) {
        if (Array.isArray(o.material)) o.material[i] = paintMat; else o.material = paintMat;
      }
    });
  });
  const wrap = new THREE.Group();
  wrap.add(model);
  model.rotation.y = GLB_ROTATION_Y;
  const box3 = new THREE.Box3().setFromObject(model);
  const size = box3.getSize(new THREE.Vector3());
  const k = 2.0 / Math.max(size.x, size.z);
  model.scale.setScalar(k);
  box3.setFromObject(model);
  const c = box3.getCenter(new THREE.Vector3());
  model.position.sub(new THREE.Vector3(c.x, box3.min.y, c.z));
  scene.remove(proc.group);
  scene.add(wrap);
  glb = wrap; rear = front = null;
}).catch(() => { /* sin .glb: se queda el modelo procedural */ });

/* ---------- color de pintura ---------- */
const startSwatch = document.querySelector('.paint-swatches .swatch.is-active');
let targetColor = new THREE.Color(startSwatch ? startSwatch.dataset.paint : 0x1d2023);
paintMat.color.copy(targetColor);
document.querySelectorAll('.paint-swatches .swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.paint-swatches .swatch').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    targetColor = new THREE.Color(btn.dataset.paint);
  });
});

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();

let running = true, first = true;
new IntersectionObserver(([e]) => {
  const was = running; running = e.isIntersecting;
  if (running && !was) tick();
}, { threshold: 0.05 }).observe(stage);

const clock = new THREE.Clock();
function tick() {
  if (!running) return;
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  controls.update();
  if (!reduced && rear && front) { rear.rotation.z -= dt * 1.2; front.rotation.z -= dt * 1.2; }
  paintMat.color.lerp(targetColor, 0.08);
  renderer.render(scene, camera);
  if (first) { first = false; if (loader) loader.hidden = true; }
}
tick();
})();
