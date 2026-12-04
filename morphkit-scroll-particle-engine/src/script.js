(function () {
  "use strict";
  //const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const REDUCED = false;
  let N = 24000;
  const RADIUS = 1.7;
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));

  /* ===== EDIT SHAPES HERE. Last entry (Sea) renders at the footer. ===== */
  const SHAPES = [
    { name: "Sphere", color: 0x6ee7f0, build: () => primSphere() },
    { name: "Cube", color: 0xa78bfa, build: () => primCube() },
    {
      name: "Star",
      color: 0xf6c453,
      build: () =>
        svgShape(
          "M50 3 L62 38 L99 38 L69 60 L80 96 L50 73 L20 96 L31 60 L1 38 L38 38 Z"
        )
    },
    {
      name: "Heart",
      color: 0xf0a6c9,
      build: () =>
        svgShape(
          "M50 88 C10 60 4 34 24 21 C39 11 50 23 50 31 C50 23 61 11 76 21 C96 34 90 60 50 88 Z"
        )
    },
    { name: "Sea", color: 0x2fd4c4, build: () => makeSea() }
  ];
  const nShapes = SHAPES.length;
  const seaIndex = nShapes - 1;
  const initialColors = SHAPES.map((s) => s.color);

  function primSphere() {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2,
        r = Math.sqrt(1 - y * y),
        t = i * GOLDEN;
      a[i * 3] = Math.cos(t) * r * RADIUS;
      a[i * 3 + 1] = y * RADIUS;
      a[i * 3 + 2] = Math.sin(t) * r * RADIUS;
    }
    return a;
  }
  function primCube() {
    const a = new Float32Array(N * 3),
      h = RADIUS * 0.92;
    for (let i = 0; i < N; i++) {
      const f = ((i * 6) / N) | 0,
        u = (Math.random() * 2 - 1) * h,
        v = (Math.random() * 2 - 1) * h;
      let x, y, z;
      if (f === 0) {
        x = h;
        y = u;
        z = v;
      } else if (f === 1) {
        x = -h;
        y = u;
        z = v;
      } else if (f === 2) {
        y = h;
        x = u;
        z = v;
      } else if (f === 3) {
        y = -h;
        x = u;
        z = v;
      } else if (f === 4) {
        z = h;
        x = u;
        y = v;
      } else {
        z = -h;
        x = u;
        y = v;
      }
      a[i * 3] = x;
      a[i * 3 + 1] = y;
      a[i * 3 + 2] = z;
    }
    return a;
  }
  function makeSea() {
    // wide flat plane, low; waves animate in the shader
    const a = new Float32Array(N * 3);
    const W = 5.2,
      D = 5.0,
      baseY = -1.55;
    for (let i = 0; i < N; i++) {
      a[i * 3] = (Math.random() * 2 - 1) * W;
      a[i * 3 + 1] = baseY + (Math.random() * 2 - 1) * 0.03;
      a[i * 3 + 2] = (Math.random() * 2 - 1) * D - 0.5;
    }
    return a;
  }
  function svgShape(d) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.style.cssText = "position:absolute;left:-9999px;top:-9999px;";
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
    document.body.appendChild(svg);
    const bb = path.getBBox();
    const cx = bb.x + bb.width / 2,
      cy = bb.y + bb.height / 2,
      span = Math.max(bb.width, bb.height) || 1;
    const ws = (RADIUS * 2.1) / span;
    const a = new Float32Array(N * 3);
    const put = (i, sx, sy) => {
      a[i * 3] = (sx - cx) * ws;
      a[i * 3 + 1] = -(sy - cy) * ws;
      a[i * 3 + 2] = (Math.random() * 2 - 1) * 0.06;
    };
    const S = 300,
      pad = 16,
      fit = (S - pad * 2) / span;
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.canvas.width = S;
    ctx.canvas.height = S;
    const m = new DOMMatrix()
      .translate(S / 2, S / 2)
      .scale(fit)
      .translate(-cx, -cy);
    const p2d = new Path2D();
    p2d.addPath(new Path2D(d), m);
    let i = 0,
      guard = 0;
    while (i < N && guard < N * 80) {
      guard++;
      const rx = Math.random() * S,
        ry = Math.random() * S;
      if (ctx.isPointInPath(p2d, rx, ry)) {
        put(i, (rx - S / 2) / fit + cx, (ry - S / 2) / fit + cy);
        i++;
      }
    }
    if (i < N) {
      const total = path.getTotalLength();
      while (i < N) {
        const pt = path.getPointAtLength(Math.random() * total);
        put(i, pt.x, pt.y);
        i++;
      }
    }
    document.body.removeChild(svg);
    return a;
  }

  let positions = SHAPES.map((s) => s.build());
  let aRandom = new Float32Array(N),
    aSize = new Float32Array(N);
  function genAttrs() {
    aRandom = new Float32Array(N);
    aSize = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      aRandom[i] = Math.random();
      aSize[i] = 0.6 + Math.random() * 0.9;
    }
  }
  genAttrs();

  const canvas = document.getElementById("gl");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
  });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    50,
    innerWidth / innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 6);
  const group = new THREE.Group();
  scene.add(group);

  const cA = new THREE.Color(SHAPES[0].color),
    cB = new THREE.Color(SHAPES[1].color);
  const uniforms = {
    uMorph: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: 26 },
    uNoiseAmp: { value: REDUCED ? 0.18 : 0.9 },
    uAmbient: { value: REDUCED ? 0 : 0.05 },
    uStagger: { value: 0.32 },
    uGravity: { value: 0.0 },
    uMouse: { value: new THREE.Vector2(5, 5) },
    uCursorPull: { value: 0.5 },
    uCursorRadius: { value: 0.4 },
    uCursorElev: { value: 0.6 },
    uSea: { value: 0.0 },
    uWaveAmp: { value: 1.0 },
    uWaveSpeed: { value: 1.0 },
    uAspect: { value: innerWidth / innerHeight },
    uPixel: { value: Math.min(devicePixelRatio, 2) },
    uColorA: { value: new THREE.Vector3(cA.r, cA.g, cA.b) },
    uColorB: { value: new THREE.Vector3(cB.r, cB.g, cB.b) }
  };

  const vertex = `
    uniform float uMorph,uTime,uSize,uNoiseAmp,uAmbient,uStagger,uGravity,uCursorPull,uCursorRadius,uCursorElev,uSea,uWaveAmp,uWaveSpeed,uAspect,uPixel;
    uniform vec2 uMouse; uniform vec3 uColorA,uColorB;
    attribute vec3 aPositionA; attribute vec3 aPositionB; attribute float aRandom; attribute float aSize;
    varying vec3 vColor;
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
      vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy; i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
      float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.0*floor(p*ns.z*ns.z);
      vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
      vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
      vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
      return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }
    void main(){
      float pr=clamp((uMorph-aRandom*uStagger)/(1.0-uStagger),0.0,1.0); pr=smoothstep(0.0,1.0,pr);
      vec3 pos=mix(aPositionA,aPositionB,pr);
      float burst=sin(pr*3.14159265);
      vec3 nin=pos*0.9+uTime*0.06;
      vec3 disp=vec3(snoise(nin),snoise(nin+vec3(31.4,7.2,1.3)),snoise(nin+vec3(5.7,19.1,23.6)));
      pos+=disp*(burst*uNoiseAmp+uAmbient)*(0.45+aRandom*0.9);
      pos.y-=uGravity*(0.5+aRandom);
      // ---- sea waves (only when uSea > 0) ----
      float wave=0.0;
      if(uSea>0.0){
        float ts=uTime*uWaveSpeed;
        wave = sin(pos.x*1.1+ts*1.2)*0.20 + sin(pos.z*1.6-ts*0.9)*0.13 + sin((pos.x*0.7+pos.z*0.9)+ts*0.7)*0.09;
        pos.y += wave*uSea*uWaveAmp;
      }
      vColor=mix(uColorA,uColorB,pr) + vec3(0.06)*max(wave,0.0)*uSea; // foam highlight on crests
      vec4 mv=modelViewMatrix*vec4(pos,1.0);
      // ---- cursor gravity well ----
      if(uCursorPull!=0.0 || uCursorElev!=0.0){
        vec4 clip=projectionMatrix*mv; vec2 ndc=clip.xy/clip.w;
        vec2 diff=(uMouse-ndc)*vec2(uAspect,1.0);   // direction toward cursor
        float dist=length(diff);
        float f=smoothstep(uCursorRadius,0.0,dist);  // 1 near cursor -> 0 at radius
        vec2 dir = dist>0.0001 ? normalize(diff)/vec2(uAspect,1.0) : vec2(0.0);
        mv.xy += dir*f*uCursorPull*(-mv.z)*0.5;       // pull toward cursor
        mv.z  += f*uCursorElev;                       // lift toward viewer
      }
      gl_PointSize=uSize*aSize*uPixel*(1.0/-mv.z);
      gl_Position=projectionMatrix*mv;
    }`;
  const fragment = `precision mediump float; varying vec3 vColor;
    void main(){ float d=length(gl_PointCoord-vec2(0.5)); if(d>0.5) discard; gl_FragColor=vec4(vColor,smoothstep(0.5,0.08,d)); }`;

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  function makeGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "aPositionA",
      new THREE.BufferAttribute(positions[0].slice(), 3)
    );
    g.setAttribute(
      "aPositionB",
      new THREE.BufferAttribute(positions[Math.min(1, nShapes - 1)].slice(), 3)
    );
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(positions[0].slice(), 3)
    );
    g.setAttribute("aRandom", new THREE.BufferAttribute(aRandom, 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
    return g;
  }
  const points = new THREE.Points(makeGeometry(), mat);
  group.add(points);

  /* ---- anchors (one per state: 4 chapters + footer) ---- */
  let anchors = [0];
  function measure() {
    const secs = [...document.querySelectorAll("#stage .chapter")];
    anchors = secs.map((s) => s.offsetTop);
    anchors.push(document.querySelector("footer").offsetTop);
  }

  /* ---- Lenis ---- */
  let lenis = null;
  if (!REDUCED && window.Lenis)
    lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 1,
      smoothWheel: true,
      smoothTouch: false
    });

  /* ---- cursor ---- */
  addEventListener("pointermove", (e) =>
    uniforms.uMouse.value.set(
      (e.clientX / innerWidth) * 2 - 1,
      -((e.clientY / innerHeight) * 2 - 1)
    )
  );
  addEventListener("pointerleave", () => uniforms.uMouse.value.set(5, 5));

  const sideOf = (i) => (i === seaIndex ? 0 : i % 2 === 0 ? 1 : -1);
  let curIdx = -1,
    hinted = false;
  function setPair(idxA) {
    const idxB = Math.min(idxA + 1, nShapes - 1);
    points.geometry.attributes.aPositionA.copyArray(positions[idxA]);
    points.geometry.attributes.aPositionB.copyArray(positions[idxB]);
    points.geometry.attributes.aPositionA.needsUpdate = true;
    points.geometry.attributes.aPositionB.needsUpdate = true;
    const a = new THREE.Color(SHAPES[idxA].color),
      b = new THREE.Color(SHAPES[idxB].color);
    uniforms.uColorA.value.set(a.r, a.g, a.b);
    uniforms.uColorB.value.set(b.r, b.g, b.b);
  }

  /* ---- settings + dat.GUI ---- */
  const settings = {
    particles: N,
    size: 26,
    explode: REDUCED ? 0.18 : 0.9,
    shimmer: REDUCED ? 0 : 0.05,
    stagger: 0.32,
    bg: "#05060c",
    gravity: 0.0,
    slide: 1.8,
    transitionTilt: 0.6,
    scrollSmooth: 0.09,
    snap: true,
    cursorPull: 0.5,
    cursorProximity: 0.4,
    cursorElevation: 0.6,
    waveHeight: 1.0,
    waveSpeed: 1.0
  };
  const DEFAULTS = JSON.parse(JSON.stringify(settings));
  let enableSnap = settings.snap;

  function mixHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16),
      pb = parseInt(b.slice(1), 16);
    const ar = pa >> 16,
      ag = (pa >> 8) & 255,
      ab = pa & 255,
      br = pb >> 16,
      bg = (pb >> 8) & 255,
      bb = pb & 255;
    const r = Math.round(ar + (br - ar) * t),
      g = Math.round(ag + (bg - ag) * t),
      bl = Math.round(ab + (bb - ab) * t);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function applyLive() {
    uniforms.uSize.value = settings.size;
    uniforms.uNoiseAmp.value = settings.explode;
    uniforms.uAmbient.value = settings.shimmer;
    uniforms.uStagger.value = settings.stagger;
    uniforms.uGravity.value = settings.gravity;
    uniforms.uCursorPull.value = settings.cursorPull;
    uniforms.uCursorRadius.value = settings.cursorProximity;
    uniforms.uCursorElev.value = settings.cursorElevation;
    uniforms.uWaveAmp.value = settings.waveHeight;
    uniforms.uWaveSpeed.value = settings.waveSpeed;
    if (lenis) lenis.options.lerp = settings.scrollSmooth;
    document.documentElement.style.setProperty("--ink-deep", settings.bg);
    document.documentElement.style.setProperty(
      "--ink",
      mixHex(settings.bg, "#ffffff", 0.06)
    );
  }
  function rebuild(newN) {
    N = Math.max(1000, Math.floor(newN));
    genAttrs();
    positions = SHAPES.map((s) => s.build());
    const g = makeGeometry();
    points.geometry.dispose();
    points.geometry = g;
    curIdx = -1;
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 1400);
  }
  function snapshot() {
    return {
      particles: settings.particles,
      size: settings.size,
      explode: settings.explode,
      shimmer: settings.shimmer,
      stagger: settings.stagger,
      bg: settings.bg,
      gravity: settings.gravity,
      slide: settings.slide,
      transitionTilt: settings.transitionTilt,
      scrollSmooth: settings.scrollSmooth,
      snap: settings.snap,
      cursorPull: settings.cursorPull,
      cursorProximity: settings.cursorProximity,
      cursorElevation: settings.cursorElevation,
      waveHeight: settings.waveHeight,
      waveSpeed: settings.waveSpeed,
      colors: SHAPES.map((s) => "#" + s.color.toString(16).padStart(6, "0"))
    };
  }
  function copySettings() {
    const json = JSON.stringify(snapshot(), null, 2);
    const done = () => toast("Settings copied");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).then(done).catch(fb);
    } else fb();
    function fb() {
      const ta = document.createElement("textarea");
      ta.value = json;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {
        toast("Copy failed");
      }
      document.body.removeChild(ta);
    }
  }

  const gui = new dat.GUI({ width: 272 });
  const colorProxy = {};
  const ctrls = [];
  ctrls.push(
    gui
      .add(settings, "particles", 2000, 80000, 1000)
      .name("Particles")
      .onFinishChange(rebuild)
  );

  const look = gui.addFolder("Look");
  ctrls.push(
    look
      .add(settings, "size", 6, 60, 1)
      .name("Particle size")
      .onChange(applyLive)
  );
  ctrls.push(
    look
      .add(settings, "explode", 0, 2.5, 0.01)
      .name("Explode (noise)")
      .onChange(applyLive)
  );
  ctrls.push(
    look
      .add(settings, "shimmer", 0, 0.25, 0.005)
      .name("Idle shimmer")
      .onChange(applyLive)
  );
  ctrls.push(
    look
      .add(settings, "stagger", 0, 0.8, 0.01)
      .name("Stagger")
      .onChange(applyLive)
  );
  ctrls.push(
    look.addColor(settings, "bg").name("Background").onChange(applyLive)
  );

  const motion = gui.addFolder("Motion");
  ctrls.push(
    motion
      .add(settings, "gravity", 0, 2, 0.01)
      .name("Gravity (down)")
      .onChange(applyLive)
  );
  ctrls.push(motion.add(settings, "slide", 0, 3, 0.05).name("Slide distance"));
  ctrls.push(
    motion.add(settings, "transitionTilt", 0, 1.4, 0.01).name("Transition tilt")
  );
  ctrls.push(
    motion
      .add(settings, "scrollSmooth", 0.02, 0.2, 0.005)
      .name("Scroll smooth")
      .onChange(applyLive)
  );
  ctrls.push(
    motion
      .add(settings, "snap")
      .name("Scroll snap")
      .onChange((v) => (enableSnap = v))
  );

  const cursor = gui.addFolder("Cursor gravity");
  ctrls.push(
    cursor
      .add(settings, "cursorPull", -1.5, 1.5, 0.01)
      .name("Pull (+to / -from)")
      .onChange(applyLive)
  );
  ctrls.push(
    cursor
      .add(settings, "cursorProximity", 0.05, 1.0, 0.01)
      .name("Proximity")
      .onChange(applyLive)
  );
  ctrls.push(
    cursor
      .add(settings, "cursorElevation", 0, 1.5, 0.01)
      .name("Elevation")
      .onChange(applyLive)
  );
  cursor.open();

  const sea = gui.addFolder("Sea");
  ctrls.push(
    sea
      .add(settings, "waveHeight", 0, 2.5, 0.01)
      .name("Wave height")
      .onChange(applyLive)
  );
  ctrls.push(
    sea
      .add(settings, "waveSpeed", 0, 3, 0.01)
      .name("Wave speed")
      .onChange(applyLive)
  );

  const colors = gui.addFolder("Colors");
  SHAPES.forEach((s, i) => {
    colorProxy[s.name] = "#" + s.color.toString(16).padStart(6, "0");
    ctrls.push(
      colors.addColor(colorProxy, s.name).onChange((v) => {
        SHAPES[i].color = parseInt(v.replace("#", ""), 16);
        curIdx = -1;
      })
    );
  });

  gui.add({ copySettings }, "copySettings").name("Copy settings");
  gui
    .add(
      {
        reset() {
          Object.assign(settings, JSON.parse(JSON.stringify(DEFAULTS)));
          enableSnap = settings.snap;
          SHAPES.forEach((s, i) => {
            s.color = initialColors[i];
            colorProxy[s.name] = "#" + s.color.toString(16).padStart(6, "0");
          });
          ctrls.forEach((c) => c.updateDisplay());
          applyLive();
          rebuild(settings.particles);
          toast("Reset");
        }
      },
      "reset"
    )
    .name("Reset all");
  applyLive();

  /* ---- section snapping (works with Lenis) ---- */
  let idleT = null,
    snapping = false;
  function scheduleSnap() {
    if (!enableSnap) return;
    clearTimeout(idleT);
    idleT = setTimeout(snapNearest, 170);
  }
  function snapNearest() {
    if (!enableSnap || snapping) return;
    const y = window.scrollY;
    let best = anchors[0],
      bd = Infinity;
    for (const a of anchors) {
      const d = Math.abs(a - y);
      if (d < bd) {
        bd = d;
        best = a;
      }
    }
    if (bd > 3) {
      snapping = true;
      const done = () => {
        snapping = false;
      };
      if (lenis)
        lenis.scrollTo(best, {
          duration: 0.7,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          onComplete: done
        });
      else {
        scrollTo({ top: best, behavior: "smooth" });
        setTimeout(done, 600);
      }
    }
  }
  if (lenis) lenis.on("scroll", scheduleSnap);
  else addEventListener("scroll", scheduleSnap, { passive: true });

  /* ---- loop ---- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (lenis) lenis.raf(now);
    uniforms.uTime.value += dt;

    const y = window.scrollY;
    const docMax = document.body.scrollHeight - innerHeight;
    document.getElementById("prog").style.width =
      (docMax > 0 ? (y / docMax) * 100 : 0).toFixed(2) + "%";

    let idxA = 0;
    for (let k = 0; k < anchors.length - 1; k++) {
      if (y >= anchors[k]) idxA = k;
    }
    idxA = Math.min(idxA, nShapes - 2);
    const idxB = Math.min(idxA + 1, nShapes - 1);
    const segLen = Math.max(anchors[idxA + 1] - anchors[idxA], 1);
    let local = Math.max(0, Math.min(1, (y - anchors[idxA]) / segLen));
    if (idxA !== curIdx) {
      curIdx = idxA;
      setPair(idxA);
    }
    uniforms.uMorph.value = local;

    const e = local * local * (3 - 2 * local);
    const mag = innerWidth < 760 ? 0 : settings.slide;
    const baseX = (sideOf(idxA) * (1 - e) + sideOf(idxB) * e) * mag;
    const baseRotY =
      Math.sin(local * Math.PI) * settings.transitionTilt * sideOf(idxB);
    const baseRotX = Math.sin(local * Math.PI) * 0.12;
    const seaT = idxB === seaIndex ? e : 0; // how much we've become the sea
    uniforms.uSea.value = seaT;

    group.position.x = baseX * (1 - seaT);
    group.position.y = -0.6 * seaT; // drop the sea low
    group.rotation.y = baseRotY * (1 - seaT);
    group.rotation.x = baseRotX * (1 - seaT) + 0.5 * seaT; // tilt to a horizon view

    if (!hinted && y > 40) {
      hinted = true;
      document.getElementById("hint").classList.add("hide");
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    uniforms.uPixel.value = Math.min(devicePixelRatio, 2);
    uniforms.uAspect.value = innerWidth / innerHeight;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    measure();
  }
  addEventListener("resize", resize);

  const io = new IntersectionObserver(
    (es) =>
      es.forEach((en) => {
        if (en.isIntersecting) en.target.classList.add("in");
      }),
    { threshold: 0.25 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  if (window.lucide) lucide.createIcons();
  measure();
  resize();
  setPair(0);
  requestAnimationFrame((t) => {
    last = t;
    frame(t);
  });
  setTimeout(() => document.getElementById("veil").classList.add("gone"), 400);
})();
