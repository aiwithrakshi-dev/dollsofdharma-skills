// Draws the world for HyperFrames. Setup is one buildReady promise; every hf-seek draws the
// frame for its time and nothing runs between seeks.
import { THREE } from "./kit.js";
import { createWorld, DURATION, READY } from "./story.js";

const READY_KEY = READY;
const root = document.querySelector("[data-composition-id='main']");
const canvas = document.getElementById("world");
const W = Number(root.dataset.width);
const H = Number(root.dataset.height);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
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
  // A small studio to reflect in the lacquer: one warm strip above, a warm and a cool side.
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x4a3a30);
  const strip = (hex, k, x, y, z, sx, sy, sz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) }));
    m.position.set(x, y, z);
    env.add(m);
  };
  strip(0xfff0d8, 5, 0, 9, 0, 12, 0.2, 12);
  strip(0xffd6a8, 3, -9, 2, 2, 0.2, 7, 10);
  strip(0xbcd4ff, 2, 9, 2, -2, 0.2, 7, 10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  w.scene.environment = pmrem.fromScene(env, 0.04).texture;
  pmrem.dispose();
  return w;
});

window.__world = { world, renderer }; // handy in the browser console
const pixel = new Uint8Array(4);
// Reading a pixel back makes a software GPU finish the frame before it is captured.
function finish() {
  const gl = renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
}

let shown = null;
function draw(time) {
  const t = Math.min(DURATION - 1 / 60, Math.max(0, time));
  if (t === shown) return;
  world.poseAt(t);
  renderer.render(world.scene, world.camera);
  finish();
  shown = t;
}

async function setup() {
  world.poseAt(0);
  await renderer.compileAsync(world.scene, world.camera);
  // One throwaway frame warms every shader.
  renderer.render(world.scene, world.camera);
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
