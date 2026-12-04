const $ = (id) => document.getElementById(id);
const audio = $("audio"),
  pp = $("pp"),
  seek = $("seek"),
  hint = $("hint");
const mobile = matchMedia("(max-width:700px)").matches;
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- settings ---------- */
const S = {
  sensitivity: 1.3,
  smoothing: 0.78,
  displacement: 0.5,
  noiseScale: 2.2,
  scatter: 0.9,
  bassPulse: 1.0,
  pointSize: 1.9,
  rotation: reduce ? 0 : 0.1,
  top: "#4db8ff",
  mid: "#c0479d",
  bottom: "#ff9a3c",
  volume: 1
};

/* ---------- three ---------- */
const renderer = new THREE.WebGLRenderer({
  canvas: $("gl"),
  antialias: false,
  alpha: false
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
const group = new THREE.Group();
scene.add(group);

/* latitude rings with evenly spaced dots, like the reference grid */
const R = mobile ? 95 : 150,
  P = [],
  Sd = [];
for (let i = 0; i <= R; i++) {
  const lat = -Math.PI / 2 + (Math.PI * i) / R,
    c = Math.cos(lat),
    m = Math.max(1, Math.round(2 * R * c));
  for (let j = 0; j < m; j++) {
    const lon = (2 * Math.PI * j) / m;
    P.push(Math.cos(lon) * c, Math.sin(lat), Math.sin(lon) * c);
    Sd.push(Math.random(), Math.random());
  }
}
const pos = new Float32Array(P),
  seed = new Float32Array(Sd);
const geo = new THREE.BufferGeometry();
geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 2));

const SPEC = 256,
  specData = new Uint8Array(SPEC);
const specTex = new THREE.DataTexture(
  specData,
  SPEC,
  1,
  THREE.LuminanceFormat,
  THREE.UnsignedByteType
);
specTex.minFilter = specTex.magFilter = THREE.LinearFilter;
specTex.needsUpdate = true;

const U = {
  uTime: { value: 0 },
  uBass: { value: 0 },
  uMid: { value: 0 },
  uHigh: { value: 0 },
  uSpec: { value: specTex },
  uDisp: { value: S.displacement },
  uNoise: { value: S.noiseScale },
  uScatter: { value: S.scatter },
  uSize: { value: S.pointSize },
  uPR: { value: renderer.getPixelRatio() },
  uSens: { value: S.sensitivity },
  uPulse: { value: S.bassPulse },
  uRef: { value: 1 },
  uCam: { value: 5 },
  uC1: { value: new THREE.Color(S.top) },
  uC2: { value: new THREE.Color(S.mid) },
  uC3: { value: new THREE.Color(S.bottom) }
};
const mat = new THREE.ShaderMaterial({
  uniforms: U,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec2 aSeed;
    uniform float uTime,uBass,uMid,uHigh,uDisp,uNoise,uScatter,uSize,uPR,uSens,uPulse,uRef,uCam;
    uniform sampler2D uSpec; uniform vec3 uC1,uC2,uC3;
    varying vec3 vCol; varying float vA;
    float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
      return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){
      vec3 n=normalize(position);
      float lat=n.y*.5+.5;
      float tt=uTime*.12;
      float f=vn(n*uNoise+tt)-.5;
      float rg=1.-abs(vn(n*uNoise*2.1-tt*1.7)*2.-1.); rg*=rg;
      float bin=clamp(lat*.72+.25*f,0.,1.);
      float spec=texture2D(uSpec,vec2(bin,.5)).r*uSens;
      float d=f*uDisp*.5+rg*uDisp*.22*(.5+uMid*2.)+spec*uDisp*.9+uBass*.12*uPulse;
      float sc=step(.5,aSeed.x)*pow(aSeed.y,2.5);
      d+=sc*uScatter*(.1+spec*.9+uHigh*1.1);
      vec3 p=n*(1.+d);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float nz=abs(normalize(normalMatrix*n).z);
      float rim=1.-nz;
      vec3 c=lat<.5?mix(uC3,uC2,lat*2.):mix(uC2,uC1,(lat-.5)*2.);
      c=mix(c,vec3(.05,.2,.32),pow(nz,2.5)*.75);
      vCol=c*(.8+spec*.9);
      vA=(.2+.8*pow(rim,1.6)+spec*.3)*(1.-.5*sc);
      float star=step(.99,fract(aSeed.x*37.7));
      float tw=.5+.5*sin(uTime*2.+aSeed.x*60.);
      vCol=mix(vCol,vec3(1.),star); vA=mix(vA,.35+.65*tw,star);
      gl_PointSize=uSize*uPR*uRef*(1.+spec*.9+star*.8)*(uCam/-mv.z);
    }`,
  fragmentShader: `
    varying vec3 vCol; varying float vA;
    void main(){
      float d=length(gl_PointCoord-.5); if(d>.5) discard;
      gl_FragColor=vec4(vCol,smoothstep(.5,.12,d)*vA);
    }`
});
group.add(new THREE.Points(geo, mat));

function resize() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.position.z = 4.2 / Math.min(1, camera.aspect);
  U.uCam.value = camera.position.z;
  U.uRef.value = Math.min(w, h) / 720;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

/* ---------- audio ---------- */
let ctx,
  analyser,
  freq,
  ready = false;
function initAudio() {
  if (ready) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = S.smoothing;
  freq = new Uint8Array(analyser.frequencyBinCount);
  const src = ctx.createMediaElementSource(audio);
  src.connect(analyser);
  analyser.connect(ctx.destination);
  ready = true;
}
const fmt = (s) =>
  isFinite(s)
    ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0")
    : "0:00";
function setIcon(btn, name) {
  btn.innerHTML = `<i data-lucide="${name}"></i>`;
  lucide.createIcons();
}

function loadFile(file) {
  if (!file) return;
  if (
    !file.type.startsWith("audio/") &&
    !/\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i.test(file.name)
  ) {
    hint.textContent = "That is not an audio file. Try MP3, WAV, AAC or OGG.";
    hint.classList.remove("off");
    return;
  }
  initAudio();
  if (audio.src) URL.revokeObjectURL(audio.src);
  audio.src = URL.createObjectURL(file);
  $("name").textContent = file.name;
  ctx.resume();
  audio.play().catch(() => {});
}
audio.addEventListener("loadedmetadata", () => {
  $("dur").textContent = fmt(audio.duration);
  pp.disabled = seek.disabled = false;
});
audio.addEventListener("play", () => {
  setIcon(pp, "pause");
  pp.setAttribute("aria-label", "Pause");
  hint.classList.add("off");
});
audio.addEventListener("pause", () => {
  setIcon(pp, "play");
  pp.setAttribute("aria-label", "Play");
});
audio.addEventListener("error", () => {
  hint.textContent = "This file could not be decoded. Try another format.";
  hint.classList.remove("off");
  pp.disabled = seek.disabled = true;
});
audio.addEventListener("timeupdate", () => {
  if (seeking) return;
  $("cur").textContent = fmt(audio.currentTime);
  const p = audio.duration ? (audio.currentTime / audio.duration) * 1000 : 0;
  seek.value = p;
  seek.style.setProperty("--p", p / 10 + "%");
});
let seeking = false;
seek.addEventListener("input", () => {
  seeking = true;
  seek.style.setProperty("--p", seek.value / 10 + "%");
  $("cur").textContent = fmt((seek.value / 1000) * audio.duration);
});
seek.addEventListener("change", () => {
  audio.currentTime = (seek.value / 1000) * audio.duration;
  seeking = false;
});
function toggle() {
  if (pp.disabled) return;
  if (ctx) ctx.resume();
  audio.paused ? audio.play() : audio.pause();
}
pp.onclick = toggle;
$("up").onclick = () => $("file").click();
$("file").onchange = (e) => {
  loadFile(e.target.files[0]);
  e.target.value = "";
};
addEventListener("keydown", (e) => {
  if (e.code === "Space" && !/INPUT|SELECT/.test(e.target.tagName)) {
    e.preventDefault();
    toggle();
  }
});

const drop = $("drop");
["dragenter", "dragover"].forEach((t) =>
  addEventListener(t, (e) => {
    e.preventDefault();
    drop.classList.add("on");
  })
);
["dragleave", "drop"].forEach((t) =>
  addEventListener(t, (e) => {
    e.preventDefault();
    if (
      t === "drop" ||
      e.target === document.documentElement ||
      !e.relatedTarget
    )
      drop.classList.remove("on");
  })
);
addEventListener("drop", (e) => loadFile(e.dataTransfer.files[0]));

/* ---------- settings panel ---------- */
const gui = new dat.GUI({ width: 270 });
const upd = () => {
  U.uDisp.value = S.displacement;
  U.uNoise.value = S.noiseScale;
  U.uScatter.value = S.scatter;
  U.uSize.value = S.pointSize;
  U.uSens.value = S.sensitivity;
  U.uPulse.value = S.bassPulse;
  if (analyser) analyser.smoothingTimeConstant = S.smoothing;
};
const a = gui.addFolder("Response");
a.add(S, "sensitivity", 0.2, 3, 0.05).name("Sensitivity").onChange(upd);
a.add(S, "smoothing", 0, 0.95, 0.01).name("Smoothing").onChange(upd);
a.add(S, "bassPulse", 0, 3, 0.05).name("Bass pulse").onChange(upd);
a.open();
const b = gui.addFolder("Shape");
b.add(S, "displacement", 0, 1, 0.01).name("Displacement").onChange(upd);
b.add(S, "noiseScale", 0.4, 5, 0.05).name("Noise scale").onChange(upd);
b.add(S, "scatter", 0, 3, 0.05).name("Scatter").onChange(upd);
b.add(S, "pointSize", 0.5, 4, 0.05).name("Point size").onChange(upd);
b.add(S, "rotation", 0, 1, 0.01).name("Rotation");
const c = gui.addFolder("Color");
c.addColor(S, "top")
  .name("Top")
  .onChange((v) => U.uC1.value.set(v));
c.addColor(S, "mid")
  .name("Middle")
  .onChange((v) => U.uC2.value.set(v));
c.addColor(S, "bottom")
  .name("Bottom")
  .onChange((v) => U.uC3.value.set(v));
gui
  .add(S, "volume", 0, 1, 0.01)
  .name("Volume")
  .onChange((v) => (audio.volume = v));
gui.close();

/* ---------- loop ---------- */
let bass = 0,
  mid = 0,
  high = 0,
  rot = 0;
const clock = new THREE.Clock();
const avg = (arr, i, j) => {
  let s = 0;
  for (let k = i; k < j; k++) s += arr[k];
  return s / (j - i) / 255;
};
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05),
    t = clock.elapsedTime;
  const live = ready && !audio.paused && !audio.ended;
  if (live) {
    analyser.getByteFrequencyData(freq);
    for (let i = 0; i < SPEC; i++)
      specData[i] = Math.max(freq[i], specData[i] * 0.86);
  } else {
    for (let i = 0; i < SPEC; i++) {
      const idle = (0.5 + 0.5 * Math.sin(i * 0.045 - t * 0.9)) * 26 + 6;
      specData[i] += (idle - specData[i]) * 0.05;
    }
  }
  specTex.needsUpdate = true;
  const tb = avg(specData, 0, 7),
    tm = avg(specData, 7, 40),
    th = avg(specData, 40, 200);
  const k = (cur, tgt) => cur + (tgt - cur) * (tgt > cur ? 0.5 : 0.12);
  bass = k(bass, tb);
  mid = k(mid, tm);
  high = k(high, th);
  U.uBass.value = bass;
  U.uMid.value = mid;
  U.uHigh.value = high;
  U.uTime.value = t;
  rot += dt * S.rotation * (1 + bass * 2.5);
  group.rotation.y = rot;
  group.rotation.x = 0.1 + Math.sin(t * 0.2) * 0.04;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
lucide.createIcons();
/* UI fades out while music plays so only the sphere remains */
let qt;
const wake = () => {
  document.body.classList.remove("quiet");
  clearTimeout(qt);
  qt = setTimeout(() => {
    if (!audio.paused) document.body.classList.add("quiet");
  }, 3000);
};
["pointermove", "pointerdown", "keydown"].forEach((e) =>
  addEventListener(e, wake)
);
audio.addEventListener("play", wake);
frame();
