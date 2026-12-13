// Draws the world for HyperFrames. Setup is one buildReady promise; every hf-seek draws the
// frame for its time and nothing runs between seeks.
//
// v3 look (10 Dec 2026): the scene is drawn into an off-screen target and finished by a lens pass, as if filmed with a
// macro lens on a toy set: depth of field focused on what the shot looks at, a warm grade and fine film grain. Title words listed in beats.js BEHIND are laid into the picture BEHIND the dolls:
// they show only where the set is further away than the subject, so a doll's head and crown pass in front of them.
import { THREE } from "./kit.js";
import { createWorld, DURATION, READY } from "./story.js";
import { BEHIND } from "./beats.js";
import { reset, setEyes } from "./stage.js";

const READY_KEY = READY;
const root = document.querySelector("[data-composition-id='main']");
const canvas = document.getElementById("world");
const W = Number(root.dataset.width);
const H = Number(root.dataset.height);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Seed Math.random while the scene is built, so every render worker builds the same world.
function seeded(seed, build) {
  const native = Math.random;
  let s = seed >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return build();
  } finally {
    Math.random = native;
  }
}

const world = seeded(1, () => {
  const w = createWorld({ aspect: W / H });
  // A photo studio to reflect in the lacquer: a big warm softbox overhead, a strip box on each side, a white card in
  // front and a deep red bounce below, so every turned surface carries long soft highlights and the grooves read.
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x2a1c18);
  const card = (hex, k, x, y, z, sx, sy, sz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) }));
    m.position.set(x, y, z);
    env.add(m);
  };
  card(0xfff0d8, 3.2, 0, 9, 1, 9, 0.2, 7); // softbox above
  card(0xffd6a8, 3.2, -9, 2.5, 3, 0.2, 8, 3); // warm strip, left
  card(0xd6e2ff, 2.2, 9, 2.5, -1, 0.2, 8, 3); // cool strip, right
  card(0xffffff, 1.4, 0, 2, 9, 6, 4, 0.2); // fill card behind the camera
  card(0x8a1a1a, 1.0, 0, -3, 0, 20, 0.2, 20); // red bounce from the floor
  const pmrem = new THREE.PMREMGenerator(renderer);
  w.scene.environment = pmrem.fromScene(env, 0.03).texture;
  w.scene.environmentIntensity = 0.55;
  pmrem.dispose();
  return w;
});

// ---- the lens pass -----------------------------------------------------------------------------------------------
const target = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
target.depthTexture = new THREE.DepthTexture(W, H);
target.depthTexture.type = THREE.FloatType;
const half = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { type: THREE.HalfFloatType });
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quadGeo = new THREE.PlaneGeometry(2, 2);
const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const DEPTH = `
uniform float near; uniform float far;
float viewZ(float d){ return (near * far) / (far - d * (far - near)); }
`;
const common = { tColor: { value: target.texture }, tDepth: { value: target.depthTexture }, near: { value: 0.3 }, far: { value: 1500 }, focus: { value: 10 }, aperture: { value: 1 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } };
// pass 1, half size: a 16-tap disc blur where each tap is weighted by its own blur size. Alpha carries the blur size.
const blurMat = new THREE.ShaderMaterial({
  uniforms: common,
  vertexShader: VERT,
  fragmentShader: `
varying vec2 vUv; uniform sampler2D tColor; uniform sampler2D tDepth; uniform float focus; uniform float aperture; uniform vec2 px;
${DEPTH}
float coc(float z){ return clamp(aperture * 12.0 * abs(z - focus) / max(z, 0.001) , 0.0, 14.0); }
void main(){
  float zc = viewZ(texture2D(tDepth, vUv).r);
  float cc = coc(zc);
  vec3 acc = vec3(0.0); float wsum = 0.0;
  for (int i = 0; i < 16; i++) {
    float fi = float(i) + 0.5;
    float r = sqrt(fi / 16.0);
    float a = fi * 2.39996323;
    vec2 o = vec2(cos(a), sin(a)) * r;
    vec2 uv = vUv + o * px * 18.0;
    vec3 c = texture2D(tColor, uv).rgb;
    float zs = viewZ(texture2D(tDepth, uv).r);
    float cs = coc(zs);
    // a tap counts if its blur reaches this pixel; a sharp tap behind a blurred one does not bleed forward
    float reach = smoothstep(r * 18.0 - 2.5, r * 18.0 + 0.5, (zs < zc ? cs : min(cs, cc)) + 0.75);
    float w = (i == 0) ? 1.0 : reach;
    acc += c * w; wsum += w;
  }
  gl_FragColor = vec4(acc / max(wsum, 0.001), cc);
}`,
});
// pass 2, full size: sharp picture mixed with the blurred one by blur size, the words laid behind the subject, then
// the grade, the grain and a soft vignette.
const finishMat = new THREE.ShaderMaterial({
  uniforms: {
    ...common,
    tHalf: { value: half.texture },
    tText: { value: null },
    textOn: { value: 0 },
    textA: { value: 0 },
    textY: { value: 0 },
    seed: { value: 0 },
  },
  vertexShader: VERT,
  fragmentShader: `
varying vec2 vUv; uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tHalf; uniform sampler2D tText;
uniform float focus; uniform float aperture; uniform vec2 px; uniform float textOn; uniform float textA; uniform float textY; uniform float seed;
${DEPTH}
float coc(float z){ return clamp(aperture * 12.0 * abs(z - focus) / max(z, 0.001), 0.0, 14.0); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec3 sharp = texture2D(tColor, vUv).rgb;
  float z = viewZ(texture2D(tDepth, vUv).r);
  vec4 soft = texture2D(tHalf, vUv);
  float k = smoothstep(1.2, 4.5, coc(z));
  vec3 col = mix(sharp, soft.rgb, k);
  if (textOn > 0.5) {
    vec4 tx = texture2D(tText, vec2(vUv.x, vUv.y - textY));
    // the subject's edge: the nearest depth in a small cross, so the words never show through a doll's outline
    float zn = z;
    zn = min(zn, viewZ(texture2D(tDepth, vUv + vec2(px.x * 2.0, 0.0)).r));
    zn = min(zn, viewZ(texture2D(tDepth, vUv - vec2(px.x * 2.0, 0.0)).r));
    zn = min(zn, viewZ(texture2D(tDepth, vUv + vec2(0.0, px.y * 2.0)).r));
    zn = min(zn, viewZ(texture2D(tDepth, vUv - vec2(0.0, px.y * 2.0)).r));
    float behind = smoothstep(focus * 1.04, focus * 1.16, zn);
    col = mix(col, tx.rgb, tx.a * textA * behind);
  }
  // grade: a gentle S-curve, warm highlights, slightly richer colour
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, 1.08);
  col *= vec3(1.02, 1.0, 0.97);
  col = col / (1.0 + 0.03 * col);
  vec2 q = vUv - 0.5; q.y *= 1.1;
  col *= 1.0 - 0.32 * smoothstep(0.42, 0.95, length(q) * 1.25);
  col *= 1.0 + (h21(vUv * vec2(1080.0, 1920.0) + seed) - 0.5) * 0.07;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
});
finishMat.toneMapped = true;
blurMat.toneMapped = false;
const blurQuad = new THREE.Mesh(quadGeo, blurMat);
const finishQuad = new THREE.Mesh(quadGeo, finishMat);
const blurScene = new THREE.Scene().add(blurQuad);
const finishScene = new THREE.Scene().add(finishQuad);

// ---- the words behind the subject ---------------------------------------------------------------------------------
// One canvas per entry, drawn once at setup: big rows in Anton, cream with a gold second row, a dark soft shadow.
const behind = (BEHIND || []).map((b) => ({ ...b, tex: null }));
async function drawBehind() {
  if (!behind.length) return;
  try {
    const f = new FontFace("DodTitle", "url(assets/fonts/Anton-Regular.ttf)");
    await f.load();
    document.fonts.add(f);
  } catch (e) {
    /* falls back to a system face */
  }
  for (const b of behind) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d");
    x.textAlign = "center";
    x.textBaseline = "alphabetic";
    const sizes = b.sizes || (b.rows.length === 1 ? [250] : [250, 128]);
    let y = b.y || 600;
    b.rows.forEach((row, r) => {
      let size = sizes[r] || sizes[sizes.length - 1];
      x.font = `${size}px DodTitle, Impact, sans-serif`;
      const w = x.measureText(row).width;
      if (w > W * 0.9) { size = Math.floor((size * W * 0.9) / w); x.font = `${size}px DodTitle, Impact, sans-serif`; }
      y += size * 0.95;
      x.save();
      x.shadowColor = "rgba(20,6,4,0.55)";
      x.shadowBlur = 26;
      x.shadowOffsetY = 10;
      x.fillStyle = r === 0 ? (b.c0 || "#fff4dc") : (b.c1 || "#ffc83a");
      x.fillText(row, W / 2, y);
      x.restore();
      y += size * 0.08;
    });
    b.tex = new THREE.CanvasTexture(c);
    b.tex.colorSpace = THREE.SRGBColorSpace;
    b.tex.flipY = true;
  }
}

window.__world = { world, renderer }; // handy in the browser console
// ---- character sheets (index.html?cast) ---------------------------------------------------------------------------
// Pre-production (owner's rule, 10 Dec 2026): before any reel is narrated or rendered, every character is shown alone,
// front, three-quarter, side and back, in a red niche with a gold arch like the profile doll, so its form can be checked
// against the deity's traditional image. A story lists its cast as `cast: [[name, doll], ...]` in what createWorld returns.
let castStudio = null;
function makeCastStudio() {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(0x5a0c12);
  sc.environment = world.scene.environment;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x7a1420, roughness: 0.8 }));
  wall.position.set(0, 6, -3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x6a1018, roughness: 0.75 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.05, 10, 60, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd9a030, metalness: 0.8, roughness: 0.35 }));
  arch.position.set(0, 3.2, -2.9);
  const legs = [-1, 1].map((sx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.2, 0.1), arch.material); m.position.set(sx * 2.4, 1.6, -2.9); return m; });
  const key = new THREE.DirectionalLight(0xfff0dc, 2.6); key.position.set(3, 6, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const fill = new THREE.DirectionalLight(0xffe6d0, 0.9); fill.position.set(-4, 3, 5);
  const rim = new THREE.DirectionalLight(0xffd0a0, 1.2); rim.position.set(-2, 5, -5);
  const hemi = new THREE.HemisphereLight(0xfff0e0, 0x3a0a10, 0.6);
  sc.add(wall, floor, arch, ...legs, key, fill, rim, hemi);
  return sc;
}
const VIEWS = [0, 0.75, Math.PI / 2, Math.PI];
window.__cast = (i, v) => {
  const cast = world.cast || [];
  if (!cast[i]) return null;
  castStudio = castStudio || makeCastStudio();
  const [name, d] = cast[i];
  const parent = d.root.parent, pos = d.root.position.clone(), rot = d.root.rotation.clone(), vis = d.root.visible;
  if (d.rest) d.rest(); else if (d.tilt && d.squash) { reset(d); setEyes(d, 1); } // animals (an elephant, a crocodile) have rest()
  castStudio.add(d.root);
  d.root.position.set(0, 0, 0); d.root.rotation.set(0, VIEWS[v] || 0, 0); d.root.visible = true;
  d.root.updateMatrixWorld(true);
  d.root.rotation.y = 0;
  d.root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  d.root.traverseVisible((o) => { if (o.isMesh && !o.isSprite) box.expandByObject(o); });
  const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  d.root.rotation.y = VIEWS[v] || 0;
  d.root.updateMatrixWorld(true);
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
  if (v === 4) {
    // the face, close: the head and whatever hangs from it (a trunk, a beard), straight on
    const hp = (d.head || d.root).getWorldPosition(new THREE.Vector3()), s = d.scale || d.s || 1;
    cam.position.set(0, hp.y - 0.15 * s, hp.z + 3.4 * s); cam.lookAt(0, hp.y - 0.15 * s, 0);
  } else {
    // the widest the figure gets as it turns (a serpent or a crocodile is long in z), and the camera stands outside its box
    const wide = Math.max(size.x, size.z);
    const dist = Math.max((size.y * 0.5) / Math.tan((15 * Math.PI) / 180), (wide * 0.5) / (Math.tan((15 * Math.PI) / 180) * (W / H))) * 1.25;
    cam.position.set(0, c.y + size.y * 0.04, c.z + Math.max(0, size.z * 0.5 - size.x * 0.5) + dist); cam.lookAt(0, c.y, c.z);
  }
  renderer.setRenderTarget(null);
  renderer.render(castStudio, cam);
  finish();
  if (parent) parent.add(d.root); else castStudio.remove(d.root);
  d.root.position.copy(pos); d.root.rotation.copy(rot); d.root.visible = vis;
  shown = null;
  return name;
};
window.__castNames = () => (world.cast || []).map((c) => c[0]);

const pixel = new Uint8Array(4);
// Reading a pixel back makes a software GPU finish the frame before it is captured.
function finish() {
  const gl = renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
}
const ease = (u) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);

let shown = null;
function draw(time) {
  const t = Math.min(DURATION - 1 / 60, Math.max(0, time));
  if (t === shown) return;
  world.poseAt(t);
  if (window.__noCast) for (const [, d] of world.cast || []) d.root.visible = false; // visual sheet: sets alone
  const cam = world.camera;
  common.near.value = cam.near;
  common.far.value = cam.far;
  common.focus.value = cam.userData.focus || 10;
  common.aperture.value = cam.userData.dof === undefined ? 1 : cam.userData.dof;
  renderer.setRenderTarget(target);
  renderer.render(world.scene, cam);
  renderer.setRenderTarget(half);
  renderer.render(blurScene, quadCam);
  // words behind the subject
  const b = behind.find((e) => t >= e.t0 && t < e.t1 && e.tex);
  finishMat.uniforms.textOn.value = b ? 1 : 0;
  if (b) {
    finishMat.uniforms.tText.value = b.tex;
    const a = (b.t0 <= 0.01 ? 1 : ease((t - b.t0) / 0.5)) * (1 - ease((t - (b.t1 - 0.35)) / 0.35));
    finishMat.uniforms.textA.value = a;
    finishMat.uniforms.textY.value = -0.03 * (1 - ease((t - b.t0) / 0.6));
  }
  finishMat.uniforms.seed.value = Math.floor(t * 30) * 7.13;
  renderer.setRenderTarget(null);
  renderer.render(finishScene, quadCam);
  finish();
  shown = t;
}

async function setup() {
  await drawBehind();
  world.poseAt(0);
  await renderer.compileAsync(world.scene, world.camera);
  // One throwaway frame warms every shader.
  draw(0.0001);
  shown = null;
  finish();
}

const ready = setup();
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady[READY_KEY] = ready;

let queue = ready;
window.addEventListener("hf-seek", (event) => {
  const { time } = event.detail;
  queue = queue
    .catch(() => {})
    .then(() => ready)
    .then(() => draw(time));
  event.detail.waitUntil(queue);
});
ready.then(() => draw(0));
