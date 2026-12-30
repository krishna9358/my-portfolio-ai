/**
 * Epoch: a small porcelain scientist in three.js. Round gold spectacles, a navy
 * roll-neck, two floating mittens, and a ring whose bead does one lap per epoch.
 * The face is a 2D canvas laid over the porcelain, so expressions are just
 * drawing code. The mouth follows the recording's loudness, the hands follow the mouth.
 */
import * as THREE from 'three';
import type { Look } from '@/content/site';

const pow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** A sphere pushed out toward a cube: round corners, soft flat faces. */
function squircle(w: number, h: number, d: number, e = 0.62, seg = 72) {
  const g = new THREE.SphereGeometry(1, seg, seg); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, pow(p.getX(i), e) * w, pow(p.getY(i), e) * h, pow(p.getZ(i), e) * d);
  g.computeVertexNormals(); return g;
}
/** What he reflects: big soft windows above, a warm floor, one quiet dark band for shape. */
function room(renderer: THREE.WebGLRenderer) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 512);
  [[0, '#ffffff'], [0.34, '#f1f1f8'], [0.5, '#b9bccd'], [0.58, '#83869c'], [0.74, '#b4aab4'], [1, '#e9dcd6']].forEach(([o, k]) => g.addColorStop(o as number, k as string));
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  const blob = (cx: number, cy: number, rx: number, ry: number, col: string, blur: number, rot = 0) => { x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fill(); x.restore(); };
  for (const dx of [0, 1024, -1024]) { blob(300 + dx, 130, 120, 52, '#fff', 6); blob(770 + dx, 110, 80, 58, '#fff', 8, 0.4); blob(620 + dx, 292, 170, 18, 'rgba(40,42,66,.6)', 14, -0.1); blob(120 + dx, 320, 140, 20, 'rgba(48,46,72,.5)', 14, 0.14); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return env;
}
/** Tints a surface toward its edges (Fresnel), which is what makes it read as pearl and keeps a white head visible on a white page. */
function pearl(m: THREE.MeshPhysicalMaterial, tint: { value: THREE.Color }, amount: number) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTint = tint; s.uniforms.uAmount = { value: amount };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTint; uniform float uAmount;')
      .replace('#include <opaque_fragment>', 'float fr = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), 2.2); outgoingLight = mix(outgoingLight, uTint * (.55 + .45 * outgoingLight), fr * uAmount);\n#include <opaque_fragment>');
  };
  return m;
}

export const FINISHES = [
  { body: '#fdf8f1', metal: 0, rough: 0.2, rim: '#b9a7e8', trim: '#e2b06a', wool: '#1d2a5b', ink: '#1a1c33', iris: '#4a63d8', bead: '#ff6f61' },
  { body: '#ffcf7a', metal: 1, rough: 0.17, rim: '#d9822b', trim: '#fff1d6', wool: '#6d1f36', ink: '#3b1708', iris: '#b4531b', bead: '#ff6f61' },
  { body: '#30355a', metal: 0.2, rough: 0.26, rim: '#8f9bff', trim: '#e2b06a', wool: '#f3e9da', ink: '#eaf0ff', iris: '#8fb2ff', bead: '#6ff0d0' },
];

/** What a tap changes him into, in order. `line` is what he says about it, in content/site.ts. */
export const LOOKS = [
  { finish: 0, wear: '', line: 'poke3' }, { finish: 0, wear: 'goggles', line: 'goggles' }, { finish: 0, wear: 'grad', line: 'grad' },
  { finish: 0, wear: 'dj', line: 'dj' }, { finish: 2, wear: '', line: 'poke2' }, { finish: 1, wear: '', line: 'poke1' },
] as const;
export type Act = 'chai' | 'docs' | 'selfie' | 'dance';

export function mountHead(cv: HTMLCanvasElement) {
  const R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.42;
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(280, 280, false);
  const S = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50); cam.position.set(0, 0, 7.9);
  S.environment = room(R);
  const key = new THREE.DirectionalLight('#fff3e4', 1.5); key.position.set(-2.4, 4.4, 5); S.add(key);

  const F0 = FINISHES[0]; const rim = { value: new THREE.Color(F0.rim) };
  const shell = pearl(new THREE.MeshPhysicalMaterial({ color: F0.body, metalness: F0.metal, roughness: F0.rough, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.4, sheenColor: new THREE.Color('#ffd9c7'), sheenRoughness: 0.5 }), rim, 0.8);
  const gold = new THREE.MeshPhysicalMaterial({ color: F0.trim, metalness: 1, roughness: 0.17, clearcoat: 0.6, envMapIntensity: 1.3 });
  const wool = new THREE.MeshPhysicalMaterial({ color: F0.wool, roughness: 0.78, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color('#8b9bea'), envMapIntensity: 0.7 });
  const root = new THREE.Group(); const head = new THREE.Group(); root.add(head); S.add(root);
  const W = 1.09, H = 0.99, D = 0.98, E = 0.88, LIFT = 0.1;
  const add = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
  add(head, squircle(W, H, D, E), shell);
  // one curl of hair, which sways like an antenna
  const ant = new THREE.Group(); ant.position.set(0, H - 0.05, 0.02);
  const curl = new THREE.CatmullRomCurve3([[0, 0, 0], [-0.03, 0.15, 0], [0.03, 0.29, 0], [0.17, 0.33, 0], [0.22, 0.22, 0], [0.13, 0.17, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  add(ant, new THREE.TubeGeometry(curl, 48, 0.034, 14), gold); add(ant, new THREE.SphereGeometry(0.05, 20, 16), gold, 0.13, 0.17, 0); head.add(ant);
  // spectacles
  const specs = new THREE.Group(); head.add(specs); const EX = 0.415, EY = -0.03;
  const lens = new THREE.MeshPhysicalMaterial({ color: '#dfe8ff', transparent: true, opacity: 0.1, roughness: 0.03, clearcoat: 1, depthWrite: false, envMapIntensity: 1.6 });
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * EX, EY, 0.955); g.rotation.y = s * 0.24; specs.add(g);
    add(g, new THREE.TorusGeometry(0.365, 0.027, 18, 72), gold); add(g, new THREE.CircleGeometry(0.36, 48), lens, 0, 0, 0.004).renderOrder = 3;
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.77, EY + 0.06, 0.86), new THREE.Vector3(s * 1.0, EY + 0.08, 0.62), new THREE.Vector3(s * 1.1, EY + 0.05, 0.1)]); add(specs, new THREE.TubeGeometry(arm, 24, 0.022, 10), gold);
  }
  add(specs, new THREE.TorusGeometry(0.075, 0.024, 12, 32, Math.PI), gold, 0, EY + 0.04, 1.035).scale.set(0.72, 0.7, 1);
  // a ribbed roll-neck, which stays put while his head turns above it
  const neck = new THREE.Group(); neck.position.set(0, -H - 0.02, 0); root.add(neck);
  { const ribs = (r: number, tube: number, y: number) => { const g = new THREE.TorusGeometry(r, tube, 22, 180), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), k = 1 + 0.018 * Math.cos(a * 44); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); const m = add(neck, g, wool, 0, y, 0, Math.PI / 2); m.scale.y = 0.9; };
    ribs(0.46, 0.13, -0.02); ribs(0.53, 0.14, -0.17); }
  const pin = add(neck, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 32), gold, 0.2, -0.17, 0.62, Math.PI / 2 - 0.1, 0, -0.3);
  // the ring, and the bead that runs round it
  const orbit = new THREE.Group(); orbit.position.set(0, -0.33, 0); orbit.rotation.set(0.42, 0, -0.13); root.add(orbit); const OR = 1.44;
  add(orbit, new THREE.TorusGeometry(OR, 0.0135, 12, 160), gold, 0, 0, 0, Math.PI / 2);
  const beadMat = new THREE.MeshPhysicalMaterial({ color: F0.bead, emissive: F0.bead, emissiveIntensity: 0.35, roughness: 0.18, clearcoat: 1 }); const bead = add(orbit, new THREE.SphereGeometry(0.085, 28, 28), beadMat);
  // mittens
  const hands = [-1, 1].map((s) => { const g = new THREE.Group(); add(g, squircle(0.155, 0.175, 0.13, 0.82, 32), shell); add(g, squircle(0.055, 0.085, 0.055, 0.9, 20), shell, -s * 0.13, 0.05, 0.03, 0, 0, s * 0.7); add(g, new THREE.TorusGeometry(0.1, 0.045, 14, 40), wool, 0, -0.16, 0, Math.PI / 2); root.add(g); return g; });

  // ── wardrobe: every hat is built once and springs on and off ──
  const cloth = (c: string, r = 0.7) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color('#aeb8ff'), envMapIntensity: 0.8 });
  const put = add;
  /** The top of the head as a shell a little larger than it, down to an angle: the part of a hat that fits. */
  const crown = (k: number, down: number, tall = 1) => { const g = new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, down), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const lip = pow(Math.cos(down), E) * H * k, y = pow(p.getY(i), E) * H * k; p.setXYZ(i, pow(p.getX(i), E) * W * k, lip + (y - lip) * tall, pow(p.getZ(i), E) * D * k); } g.computeVertexNormals(); return g; };
  const hats: Record<string, { g: THREE.Group; k: number; v: number }> = {};
  const hat = (n: string) => { const g = new THREE.Group(); g.visible = false; head.add(g); hats[n] = { g, k: 0, v: 0 }; return g; };
  const navy = cloth('#10142e', 0.6), brass = new THREE.MeshPhysicalMaterial({ color: '#f0bf62', metalness: 1, roughness: 0.25 });
  const tassel = new THREE.Group();
  { const g = hat('grad'); navy.side = THREE.DoubleSide; put(g, crown(1.015, 0.74, 1.15), navy); const top = new THREE.Group(); top.position.set(0, H + 0.17, 0.02); top.rotation.set(0.52, 0, -0.06); g.add(top);
    put(top, new THREE.BoxGeometry(1.42, 0.055, 1.42), navy, 0, 0, 0, 0, Math.PI / 4); put(top, new THREE.SphereGeometry(0.07, 20, 14), brass, 0, 0.05, 0);
    put(top, new THREE.CylinderGeometry(0.018, 0.018, 0.78, 8), brass, 0.38, 0.045, 0.1, 0, -0.26, Math.PI / 2); tassel.position.set(0.76, 0.03, 0.2); top.add(tassel); put(tassel, new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), brass, 0, -0.17, 0); put(tassel, new THREE.CylinderGeometry(0.035, 0.075, 0.2, 14), brass, 0, -0.42, 0); }
  { const g = hat('goggles'); const rubber = new THREE.MeshPhysicalMaterial({ color: '#ff8a5c', roughness: 0.35, clearcoat: 0.8 }), pane = new THREE.MeshPhysicalMaterial({ color: '#8fe3ff', transparent: true, opacity: 0.26, roughness: 0.03, clearcoat: 1, depthWrite: false, envMapIntensity: 1.8 });
    for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.43, EY, 0.96); e.rotation.y = s * 0.26; g.add(e); put(e, new THREE.TorusGeometry(0.4, 0.075, 20, 64), rubber); put(e, new THREE.CircleGeometry(0.39, 48), pane, 0, 0, 0.03).renderOrder = 3; }
    const strap = put(g, new THREE.TorusGeometry(1, 0.06, 14, 96), cloth('#1d2a5b', 0.6), 0, EY + 0.02, 0, Math.PI / 2); strap.scale.set(W * 1.005, D * 0.93, 1.5); }
  { const g = hat('dj'); const dark = cloth('#1d2a5b', 0.4), coral = new THREE.MeshPhysicalMaterial({ color: '#ff6f61', roughness: 0.25, clearcoat: 1 }); const band = put(g, new THREE.TorusGeometry(1.1, 0.07, 18, 72, Math.PI), dark, 0, -0.02, -0.06); band.scale.set(1.06, 1.02, 1.3);
    for (const s of [-1, 1]) { put(g, squircle(0.17, 0.36, 0.36, 0.75, 36), dark, s * (W + 0.07), -0.06, 0); put(g, new THREE.TorusGeometry(0.2, 0.04, 14, 48), coral, s * (W + 0.235), -0.06, 0, 0, Math.PI / 2); } }
  let wearing = '', shades = 0;

  // ── things he keeps himself busy with: they float up in front of him, since he has no arms ──
  const props: Record<string, { g: THREE.Group; k: number; v: number }> = {};
  const prop = (n: string) => { const g = new THREE.Group(); g.visible = false; root.add(g); props[n] = { g, k: 0, v: 0 }; return g; };
  const steam: THREE.Sprite[] = [];
  { // chai, in a clay kulhad
    const g = prop('chai'); const clay = new THREE.MeshPhysicalMaterial({ color: '#c06a3c', roughness: 0.78, side: THREE.DoubleSide });
    put(g, new THREE.LatheGeometry([[0, 0], [0.2, 0], [0.225, 0.03], [0.3, 0.4], [0.335, 0.5], [0.305, 0.52], [0.27, 0.42], [0.2, 0.06]].map(([x, y]) => new THREE.Vector2(x, y)), 48), clay); put(g, new THREE.CircleGeometry(0.275, 36), new THREE.MeshPhysicalMaterial({ color: '#b97a45', roughness: 0.25 }), 0, 0.43, 0, -Math.PI / 2);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, gr = x.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(150,152,170,.85)'); gr.addColorStop(1, 'rgba(150,152,170,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const puff = new THREE.CanvasTexture(c);
    for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false })); g.add(s); steam.push(s); } }
  { const g = prop('docs'); const cover = cloth('#2f3fe0', 0.45), paper = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.9 }), label = new THREE.MeshStandardMaterial({ color: '#ffe8a8', roughness: 0.7 });
    for (const s of [-1, 1]) { const h = new THREE.Group(); h.rotation.y = s * 0.42; g.add(h); put(h, new THREE.BoxGeometry(0.6, 0.72, 0.035), cover, s * 0.3, 0, 0); put(h, new THREE.BoxGeometry(0.55, 0.67, 0.07), paper, s * 0.285, 0.015, -0.05); if (s > 0) put(h, new THREE.BoxGeometry(0.34, 0.2, 0.01), label, 0.32, 0.1, 0.022); } }
  { const g = prop('selfie'); const body = new THREE.MeshPhysicalMaterial({ color: '#20222f', roughness: 0.3, clearcoat: 1 }), lens = new THREE.MeshPhysicalMaterial({ color: '#0a0b12', roughness: 0.05, clearcoat: 1 });
    put(g, squircle(0.25, 0.46, 0.04, 0.3, 40), body); put(g, squircle(0.11, 0.15, 0.03, 0.4, 24), brass, -0.09, 0.25, 0.04); for (const y of [0.19, 0.31]) put(g, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 24), lens, -0.09, y, 0.075, Math.PI / 2); }
  let act: Act | '' = '', actAt = 0, actFor = 0, dance = 0, flash = 0, flashed = true, asleep = false, nap = 0, state = 0;
  const pop = (o: { g: THREE.Group; k: number; v: number }, on: boolean, dt: number) => { o.v += (((on ? 1 : 0) - o.k) * 190 - o.v * 17) * dt; o.k += o.v * dt; o.g.visible = o.k > 0.02; if (o.g.visible) o.g.scale.setScalar(Math.max(0.02, o.k)); };

  // the face: a plane wrapped onto the front of the head
  const FW = 1.78, FH = 1.6, PX = 288, fc = document.createElement('canvas'); fc.width = Math.round(FW * PX); fc.height = Math.round(FH * PX); const f = fc.getContext('2d')!, CX = fc.width / 2, CY = fc.height / 2;
  const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8;
  const vg = new THREE.PlaneGeometry(FW, FH, 56, 48); const vp = vg.attributes.position;
  for (let i = 0; i < vp.count; i++) { const q = 2 / E, rest = 1 - Math.pow(Math.abs(vp.getX(i) / W), q) - Math.pow(Math.abs(vp.getY(i) / H), q); vp.setZ(i, Math.pow(Math.max(rest, 0.02), E / 2) * D + 0.012); }
  const skin = new THREE.Mesh(vg, new THREE.MeshBasicMaterial({ map: ft, transparent: true, toneMapped: false, depthWrite: false })); skin.renderOrder = 1; head.add(skin);

  let look: Look = 'idle', lookUntil = 0, talking = false, amp = 0, blinkAt = 1500, shut = 0, ink = F0.ink, iris = F0.iris, finish = 0, level = -1, tiltTo = 0, tiltNow = 0, tiltAt = 4000, nodAt = -9;
  const gaze = { x: 0, y: 0, tx: 0, ty: 0, until: 0 }; const mouse = { x: 0, y: 0 };
  const travel = { x: 0, y: 0 }; let lap = 0, waveUntil = 0; let hopV = 0, hopY = 0, squash = 0, squashV = 0, spin = 0, spinTo = 0, ax = 0, av = 0;

  const face = (t: number) => {
    f.clearRect(0, 0, fc.width, fc.height); f.lineCap = 'round'; f.lineJoin = 'round';
    const now = look, gx = gaze.x * 15, gy = gaze.y * 13, cy = CY - EY * PX, L = CX - EX * PX, Rr = CX + EX * PX, night = finish === 2;
    const blush = now === 'shy' ? 0.75 : now === 'happy' || now === 'wink' || now === 'starry' ? 0.55 : 0.34;
    for (const x of [L - 62, Rr + 62]) { const b = f.createRadialGradient(x, cy + 116, 2, x, cy + 116, 44); b.addColorStop(0, `rgba(255,118,112,${blush})`); b.addColorStop(1, 'rgba(255,118,112,0)'); f.fillStyle = b; f.fillRect(x - 46, cy + 70, 92, 92); }
    // big wet eyes: ink on top, a glow of colour below, two highlights
    const eyeAt = (x: number, w = 84, h = 104, bright = true) => {
      const hh = Math.max(9, h * (1 - shut)), X = x + gx, Y = cy + gy;
      if (hh < 14) { f.strokeStyle = ink; f.lineWidth = 9; f.beginPath(); f.moveTo(X - w * 0.42, Y); f.quadraticCurveTo(X, Y + 9, X + w * 0.42, Y); f.stroke(); return; }
      f.save(); f.beginPath(); f.ellipse(X, Y, w / 2, hh / 2, 0, 0, 7); f.fillStyle = ink; f.fill(); f.clip();
      const g = f.createRadialGradient(X, Y + hh * 0.42, 2, X, Y + hh * 0.3, w * 0.62); g.addColorStop(0, iris); g.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = g; f.fillRect(X - w, Y - hh, w * 2, hh * 2);
      if (bright && hh > h * 0.55) { f.fillStyle = night ? '#1b2145' : '#fff'; f.beginPath(); f.ellipse(X - w * 0.16 + gaze.x * 4, Y - hh * 0.2, w * 0.19, w * 0.22, 0, 0, 7); f.fill(); f.beginPath(); f.arc(X + w * 0.2, Y + hh * 0.16, w * 0.085, 0, 7); f.fill(); }
      f.restore();
    };
    const brow = (x: number, y: number, tilt: number) => { f.strokeStyle = ink; f.globalAlpha = 0.8; f.lineWidth = 8; f.beginPath(); f.moveTo(x - 21, y + tilt); f.quadraticCurveTo(x, y - 9, x + 21, y - tilt); f.stroke(); f.globalAlpha = 1; };
    const arc = (x: number, up = true) => { f.strokeStyle = ink; f.lineWidth = 13; f.beginPath(); f.arc(x + gx * 0.6, cy + (up ? 20 : -14), 34, up ? Math.PI * 1.13 : Math.PI * 0.14, up ? Math.PI * 1.87 : Math.PI * 0.86); f.stroke(); };
    const star = (x: number) => { const k = 1 + Math.sin(t * 6) * 0.07; f.fillStyle = f.strokeStyle = '#f2a93b'; f.lineWidth = 9; f.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(t * 3) * 0.12, r = (i % 2 ? 22 : 44) * k; f.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); } f.closePath(); f.fill(); f.stroke(); };
    const swirl = (x: number, d: number) => { f.strokeStyle = ink; f.lineWidth = 8; f.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = a * 2.9; f.lineTo(x + Math.cos(a * d + t * 5 * d) * r, cy + Math.sin(a * d + t * 5 * d) * r); } f.stroke(); };
    if (now === 'happy') { arc(L); arc(Rr); }
    else if (now === 'wink') { eyeAt(L); arc(Rr); brow(L, cy - 116, 4); }
    else if (now === 'smug') { for (const x of [L, Rr]) { f.save(); f.beginPath(); f.rect(x - 70, cy - 12, 140, 100); f.clip(); eyeAt(x, 84, 100, false); f.fillStyle = night ? '#1b2145' : '#fff'; f.beginPath(); f.arc(x - 12 + gx, cy + 6 + gy, 9, 0, 7); f.fill(); f.restore(); f.strokeStyle = ink; f.lineWidth = 9; f.beginPath(); f.moveTo(x - 43, cy - 12); f.lineTo(x + 43, cy - 12); f.stroke(); } brow(Rr, cy - 126, -5); }
    else if (now === 'starry') { star(L); star(Rr); }
    else if (now === 'dizzy') { swirl(L, 1); swirl(Rr, -1); }
    else if (now === 'surprised') { eyeAt(L, 90, 112); eyeAt(Rr, 90, 112); brow(L, cy - 128, 3); brow(Rr, cy - 128, -3); }
    else if (now === 'sleepy') { arc(L, false); arc(Rr, false); }
    else if (now === 'shy') { eyeAt(L, 74, 86); eyeAt(Rr, 74, 86); brow(L, cy - 114, 9); brow(Rr, cy - 114, -9); }
    else { eyeAt(L); eyeAt(Rr); }
    if (nap > 0.3) for (let i = 0; i < 3; i++) { const q = (t * 0.32 + i / 3) % 1; f.globalAlpha = Math.sin(q * Math.PI) * nap; f.fillStyle = iris; f.font = `700 ${26 + q * 26}px ui-rounded, system-ui, sans-serif`; f.fillText('z', CX + 70 + q * 60 + Math.sin(q * 7) * 8, 92 - q * 62); } f.globalAlpha = 1;
    // a small mouth: a smile at rest, an open one that follows the voice
    const mx = CX + gx * 0.7, my = cy + 124 + gy * 0.7;
    if (amp > 0.06) {
      const w = 19 + amp * 13, h = 6 + amp * 32; f.fillStyle = night ? '#eaf0ff' : '#5b1f2b'; f.beginPath(); f.moveTo(mx - w, my); f.quadraticCurveTo(mx, my + 4, mx + w, my); f.bezierCurveTo(mx + w * 0.92, my + h * 1.3, mx - w * 0.92, my + h * 1.3, mx - w, my); f.fill();
      if (h > 15) { f.save(); f.clip(); f.fillStyle = '#ff8b86'; f.beginPath(); f.ellipse(mx, my + h * 1.05, w * 0.62, h * 0.45, 0, 0, 7); f.fill(); f.restore(); }
    } else { f.strokeStyle = ink; f.lineWidth = 7.5; f.beginPath(); if (now === 'smug') { f.moveTo(mx - 15, my + 5); f.quadraticCurveTo(mx + 6, my + 13, mx + 22, my - 5); } else if (now === 'surprised') { f.ellipse(mx, my + 7, 8, 10, 0, 0, 7); } else f.arc(mx, my - 11, 22, Math.PI * 0.17, Math.PI * 0.83); f.stroke(); }
    ft.needsUpdate = true;
  };

  let raf = 0, last = performance.now(), active = true, dead = false;
  const tick = (ms: number) => {
    raf = 0; if (dead || !active) return; raf = requestAnimationFrame(tick);
    const dt = Math.min((ms - last) / 1000, 1 / 30); last = ms; const t = ms / 1000;
    if (look !== 'idle' && lookUntil && ms > lookUntil) { look = 'idle'; lookUntil = 0; }
    if (ms > blinkAt) { shut = 1; if (ms > blinkAt + 95) { shut = 0; blinkAt = ms + 1800 + Math.random() * 3200; } }
    const mouth = !talking ? 0 : level >= 0 ? level : 0.35 + 0.5 * Math.abs(Math.sin(t * 9) * Math.sin(t * 5.3)); amp += (mouth - amp) * Math.min(1, dt * 26);
    // now and then he tilts his head, like something small that heard its name
    if (ms > tiltAt) { tiltTo = tiltTo ? 0 : (Math.random() < 0.5 ? -1 : 1) * 0.13; tiltAt = ms + (tiltTo ? 1500 : 3500 + Math.random() * 4000); } tiltNow += (tiltTo - tiltNow) * Math.min(1, dt * 5);
    const nod = t - nodAt < 1.1 ? Math.sin((t - nodAt) / 1.1 * Math.PI * 4) * 0.16 * (1 - (t - nodAt) / 1.1) : 0;
    // hats, props and moods
    for (const n in hats) pop(hats[n], wearing === n, dt); shades += ((wearing === 'dj' ? 1 : 0) - shades) * Math.min(1, dt * 7); lens.opacity = 0.1 + shades * 0.84; lens.color.setRGB(0.74 - shades * 0.66, 0.81 - shades * 0.76, 1 - shades * 0.72); specs.scale.setScalar(Math.max(0.01, 1 - Math.min(1, hats.goggles.k))); tassel.rotation.z = ax * 1.6 + Math.sin(t * 1.9) * 0.06;
    if (act && ms > actAt + actFor) act = ''; const at = (ms - actAt) / 1000; for (const n in props) pop(props[n], act === n, dt);
    dance += ((act === 'dance' ? 1 : 0) - dance) * Math.min(1, dt * 6); nap += ((asleep ? 1 : 0) - nap) * Math.min(1, dt * 2.2);
    if (props.chai.g.visible) { const sip = Math.max(0, Math.sin((at - 0.9) * 2.2)) ** 0.7 * (at > 0.9 && at < 3.7 ? 1 : 0); props.chai.g.position.set(0.74 - sip * 0.4, -1.12 + sip * 0.34 + Math.sin(t * 2) * 0.02, 1.28); props.chai.g.rotation.set(0.25 - sip * 0.1, 0, sip * 0.55); steam.forEach((s, i) => { const q = (t * 0.55 + i / 4) % 1; s.position.set(Math.sin(q * 5 + i * 2) * 0.07, 0.55 + q * 0.55, 0); s.scale.setScalar(0.16 + q * 0.26); s.material.opacity = Math.sin(q * Math.PI) * 0.42 * (1 - sip); }); }
    if (props.docs.g.visible) { props.docs.g.position.set(0, -1.0 + Math.sin(t * 1.6) * 0.02, 1.32); props.docs.g.rotation.set(-0.42, Math.sin(t * 0.8) * 0.06, 0); }
    if (props.selfie.g.visible) { props.selfie.g.position.set(1.17, 0.5 + Math.sin(t * 2.2) * 0.02, 1.25); props.selfie.g.rotation.set(0.12, 0.5, -0.16); if (!flashed && at > 1.15) { flashed = true; flash = 1; } }
    flash *= Math.exp(-dt * 5.5); R.toneMappingExposure = 1.42 + flash * 2.6;
    if (ms > gaze.until) { gaze.tx = mouse.x; gaze.ty = mouse.y; }
    gaze.x += (gaze.tx - gaze.x) * Math.min(1, dt * 7); gaze.y += (gaze.ty - gaze.y) * Math.min(1, dt * 7);
    // springs: a hop, the squash when it lands, the antenna's sway
    hopV += (-hopY * 210 - hopV * 13) * dt; hopY += hopV * dt;
    squashV += (-squash * 300 - squashV * 15) * dt; squash += squashV * dt;
    const lean = THREE.MathUtils.clamp(travel.x / 1700, -0.55, 0.55), tilt = THREE.MathUtils.clamp(travel.y / 2200, -0.4, 0.4);
    av += (-(ax + lean * 1.4 + gaze.x * 0.2) * 130 - av * 7) * dt; ax += av * dt; ant.rotation.z = ax; ant.scale.setScalar(Math.max(0.01, 1 - Math.min(1, hats.grad.k + hats.dj.k)));
    spin += (spinTo - spin) * Math.min(1, dt * 6);
    head.rotation.set(gaze.y * 0.3 + tilt + Math.sin(t * 1.3) * 0.03 + nod, gaze.x * 0.5 + spin, -lean * 0.6 + Math.sin(t * 0.9) * 0.03 + tiltNow + Math.sin(t * Math.PI * 2) * 0.24 * dance); head.rotation.x += nap * (0.17 + Math.sin(t * 1.1) * 0.03); neck.rotation.z = -tiltNow * 0.2 + ax * 0.12; neck.scale.set(1 + squash * 0.3, 1 - squash * 0.2, 1 + squash * 0.3);
    root.position.y = LIFT + hopY + Math.sin(t * 1.7) * 0.035 + (Math.abs(Math.sin(t * Math.PI * 2)) * 0.13 - 0.05) * dance - nap * 0.05; root.position.x = Math.sin(t * Math.PI * 2) * 0.13 * dance;
    const talk = amp * 0.012 * Math.sin(t * 15); root.scale.set(1 + squash * 0.5 - talk, 1 - squash + talk, 1 + squash * 0.5);
    beadMat.emissiveIntensity = 0.3 + amp * 1.1;
    // one lap is one epoch: quicker while he talks or flies
    lap += dt * (0.9 + amp * 3.2 + Math.min(4, Math.abs(travel.x) / 500) + dance * 4 - nap * 0.6); bead.position.set(Math.cos(lap) * OR, 0, Math.sin(lap) * OR); orbit.rotation.z = -0.13 + ax * 0.35 + Math.sin(t * 0.7) * 0.03;
    const wave = ms < waveUntil ? Math.min(1, (waveUntil - ms) / 260, 1 - Math.max(0, (waveUntil - 1700 - ms) / 260)) : 0;
    hands.forEach((h, i) => { const s = i ? 1 : -1, w = i ? wave : 0, hold = act === 'chai' || act === 'selfie' ? (i ? 1 : 0) : act === 'docs' ? 1 : 0, bob = Math.sin(t * 1.9 + i * 2.1) * 0.035, talkUp = amp * 0.17 * (0.6 + 0.4 * Math.sin(t * 6 + i * 2.4));
      const P = hold ? (act === 'docs' ? props.docs.g.position : act === 'chai' ? props.chai.g.position : props.selfie.g.position) : null;
      const tx = P ? P.x + (act === 'docs' ? s * 0.52 : act === 'chai' ? 0.3 : 0.2) : s * (1.05 + dance * 0.12) + w * 0.2, ty = P ? P.y + (act === 'chai' ? 0.16 : act === 'docs' ? -0.16 : -0.24) : -1.02 + bob + talkUp + w * 0.86 + dance * (0.5 + Math.sin(t * Math.PI * 4 + i * Math.PI) * 0.22) - nap * 0.06, tz = P ? P.z - 0.02 : 0.62;
      const k = Math.min(1, dt * 11); h.position.x += (tx - h.position.x) * k; h.position.y += (ty - h.position.y) * k; h.position.z += (tz - h.position.z) * k; h.rotation.z = -s * (0.32 + talkUp) + w * (0.3 + Math.sin(t * 15) * 0.42) + dance * s * 0.4; });
    pin.rotation.y = Math.sin(t * 0.8) * 0.2;
    face(t); R.render(S, cam);
  };
  const onMouse = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = THREE.MathUtils.clamp((e.clientX - r.left - r.width / 2) / 520, -1, 1); mouse.y = THREE.MathUtils.clamp((e.clientY - r.top - r.height / 2) / 460, -1, 1); };
  addEventListener('pointermove', onMouse, { passive: true });
  raf = requestAnimationFrame(tick);

  return {
    express(l: Look, ms = 1600) { if (asleep) return; look = l; lookUntil = ms ? performance.now() + ms : 0; },
    talk(on: boolean) { talking = on; if (!on) level = -1; },
    /** How loud the recording is right now, 0 to 1. */
    voice(v: number) { level = v; },
    nod() { nodAt = performance.now() / 1000; },
    /** Hello, with the right hand. */
    wave() { waveUntil = performance.now() + 1700; },
    lookToward(x: number, y: number, ms = 800) { gaze.tx = x; gaze.ty = y; gaze.until = performance.now() + ms; },
    hop(v = 2.6) { hopV += v; }, land() { squashV += 3.4; },
    setTravel(x: number, y: number) { travel.x = x; travel.y = y; },
    /** Starts one of his little habits; '' puts everything away. */
    act(n: Act | '', ms = 4200) { act = n; if (n) waveUntil = 0; actAt = performance.now(); actFor = ms; flashed = false; },
    sleep(on: boolean) { asleep = on; look = on ? 'sleepy' : 'idle'; lookUntil = 0; },
    /** Spins into the next outfit and returns the id of his line about it. */
    change() { state = (state + 1) % LOOKS.length; const w = LOOKS[state]; finish = w.finish; spinTo += Math.PI * 2; setTimeout(() => { const n = FINISHES[finish]; shell.color.set(n.body); shell.metalness = n.metal; shell.roughness = n.rough; rim.value.set(n.rim); gold.color.set(n.trim); wool.color.set(n.wool); beadMat.color.set(n.bead); beadMat.emissive.set(n.bead); ink = n.ink; iris = n.iris; wearing = w.wear; }, 170); return w.line; },
    setActive(on: boolean) { if (on === active) return; active = on; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } },
    destroy() { dead = true; cancelAnimationFrame(raf); removeEventListener('pointermove', onMouse); R.dispose(); },
  };
}
export type Head = ReturnType<typeof mountHead>;
