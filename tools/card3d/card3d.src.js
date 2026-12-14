// The Speedy card in three.js. The model and its bead-blast maps come from Blender
// (tools/blender/speedy-card.py). Bundle with three 0.171:
//   npx esbuild tools/card3d/card3d.src.js --bundle --format=esm --minify --outfile=js/card3d.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Box3, Vector3, PMREMGenerator, TextureLoader,
  SRGBColorSpace, NoColorSpace, NeutralToneMapping, DirectionalLight, Mesh, PlaneGeometry, MeshBasicMaterial,
  CanvasTexture, MathUtils, Vector2,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const BASE = '/img/card3d/';

export async function mount(fig) {
  const view = fig.querySelector('.c3-view');
  const canvas = fig.querySelector('.c3-gl');
  const btn = fig.querySelector('.c3-flip');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.75;
  pmrem.dispose();

  const camera = new PerspectiveCamera(26, 1, 0.1, 100);
  camera.position.set(0, 0, 21);

  const key = new DirectionalLight(0xfff1e4, 2.2); key.position.set(-6, 7, 9); scene.add(key);
  const rim = new DirectionalLight(0xdff3ff, 1.1); rim.position.set(8, -3, 4); scene.add(rim);

  // a soft shadow on the plate behind the card; it slides as the card turns
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const g = sc.getContext('2d'); const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, 'rgba(30,77,85,0.55)'); grd.addColorStop(0.55, 'rgba(30,77,85,0.18)'); grd.addColorStop(1, 'rgba(30,77,85,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const shadow = new Mesh(new PlaneGeometry(13, 8.6), new MeshBasicMaterial({ map: new CanvasTexture(sc), transparent: true, depthWrite: false, toneMapped: false }));
  shadow.position.set(0.6, -0.9, -2.2); scene.add(shadow);

  const tl = new TextureLoader();
  const tex = (f, srgb) => new Promise((res, rej) => tl.load(BASE + f, (t) => { t.flipY = false; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); res(t); }, undefined, rej));
  const [gltf, color, rough, normal] = await Promise.all([
    new GLTFLoader().loadAsync(BASE + 'speedy-card.glb'), tex('color.webp', true), tex('rough.webp'), tex('normal.webp'),
  ]);

  const model = gltf.scene;
  model.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (m.name === 'Face') {
      m.map = color; m.roughnessMap = rough; m.normalMap = normal; m.normalScale = new Vector2(1.2, 1.2);
      m.metalness = 0.92; m.roughness = 1; m.envMapIntensity = 1.0;
    } else if (m.name === 'Edge') { m.envMapIntensity = 1.4; }
    else if (m.name === 'Gold') { m.envMapIntensity = 1.7; }
    m.needsUpdate = true;
  });
  model.rotation.x = Math.PI / 2;                 // Blender's card faces up; turn it to face the camera
  const holder = new Group(); holder.add(model);
  const c = new Box3().setFromObject(holder).getCenter(new Vector3()); model.position.sub(c);
  const card = new Group(); card.add(holder); scene.add(card);

  // ---------------------------------------------------------------- size
  function resize() {
    const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // keep the card about 62% of the width (80% on phones), and inside the height
    const share = w < 520 ? 0.8 : 0.62, fitW = 8.56 / share / camera.aspect, fitH = 5.4 / 0.74;
    camera.position.z = Math.max(fitW, fitH) / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2));
    camera.updateProjectionMatrix(); dirty = true;
  }

  // ---------------------------------------------------------------- motion
  let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;   // pointer tilt
  let spin = 0, spinTo = 0;                        // turning over: multiples of PI
  let drag = null, lastMove = -1e9, running = false, dirty = true, visible = false, last = performance.now();

  function setFace() {
    const back = Math.round(spinTo / Math.PI) % 2 !== 0;
    btn.setAttribute('aria-pressed', back ? 'true' : 'false');
    btn.textContent = back ? 'Back to the front' : 'Turn it over';
  }
  function flip(dir = 1) { spinTo = (Math.round(spinTo / Math.PI) + dir) * Math.PI; setFace(); wake(); }

  view.addEventListener('pointermove', (e) => {
    const r = view.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 2 - 1, py = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (drag) {
      const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
      spin = spinTo = drag.spin + (dx / r.width) * Math.PI * 1.4;
      drag.v = (e.clientX - drag.lx) / Math.max(1, e.timeStamp - drag.lt); drag.lx = e.clientX; drag.lt = e.timeStamp;
    }
    if (e.pointerType === 'mouse' || drag) { aimY = px * (reduce ? 0.18 : 0.42); aimX = py * (reduce ? 0.12 : 0.28); }
    lastMove = performance.now(); wake();
  });
  view.addEventListener('pointerleave', () => { if (!drag) { aimX = aimY = 0; wake(); } });
  view.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, lx: e.clientX, lt: e.timeStamp, spin, moved: 0, v: 0, t: performance.now() };
    view.setPointerCapture(e.pointerId); view.classList.add('is-grab');
  });
  const end = () => {
    if (!drag) return;
    const d = drag; drag = null; view.classList.remove('is-grab');
    if (d.moved < 6) flip(1);                       // a tap turns it over
    else {
      const turns = spin / Math.PI; let to = Math.round(turns);
      if (Math.abs(d.v) > 0.5) to = d.v > 0 ? Math.ceil(turns) : Math.floor(turns);  // a flick finishes the turn
      spinTo = to * Math.PI; setFace();
    }
    if (performance.now() - lastMove > 50) { aimX = aimY = 0; }
    wake();
  };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  btn.addEventListener('click', () => flip(1));

  // ---------------------------------------------------------------- loop: runs only while the card is on screen and moving
  function wake() { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const idle = !drag && now - lastMove > 1800 && !reduce;
    const t = now / 1000;
    const ax = idle ? Math.sin(t * 0.5) * 0.07 : aimX, ay = idle ? Math.sin(t * 0.37) * 0.22 : aimY;
    const k = 1 - Math.exp(-dt * 7), ks = 1 - Math.exp(-dt * (reduce ? 14 : 6));
    tiltX += (ax - tiltX) * k; tiltY += (ay - tiltY) * k;
    if (!drag) spin += (spinTo - spin) * ks;
    card.rotation.set(tiltX, tiltY + spin, 0);
    card.position.y = idle ? Math.sin(t * 0.8) * 0.12 : card.position.y * (1 - k);
    // the shadow follows the turn: narrower edge-on, offset against the tilt
    const edge = Math.abs(Math.cos(tiltY + spin));
    shadow.scale.set(0.35 + 0.65 * edge, 1 - Math.abs(tiltX) * 0.6, 1);
    shadow.position.x = 0.6 - tiltY * 2.2; shadow.position.y = -0.9 + tiltX * 2 - card.position.y * 0.5;
    renderer.render(scene, camera); dirty = false;
    const settled = !idle && !drag && Math.abs(spinTo - spin) < 1e-3 && Math.abs(ax - tiltX) < 1e-3 && Math.abs(ay - tiltY) < 1e-3;
    if (visible && (!settled || dirty)) requestAnimationFrame(frame); else running = false;
  }

  new ResizeObserver(() => { resize(); wake(); }).observe(view);
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) wake(); }, { rootMargin: '100px' }).observe(view);
  resize(); setFace();
  renderer.compile(scene, camera); renderer.render(scene, camera);
  fig.classList.add('is-live');
  window.__card3d = { flip, get spin() { return spin; }, get spinTo() { return spinTo; } };
  return true;
}
