const $ = (s) => document.querySelector(s),
  ic = () => window.lucide && lucide.createIcons();
const U = (id, w = 640) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
const POOL = [
  "photo-1506744038136-46273834b3fb",
  "photo-1469474968028-56623f02e42e",
  "photo-1507525428034-b723cf961d3e",
  "photo-1441974231531-c6227db76b6e",
  "photo-1470071459604-3b5ec3a7fe05",
  "photo-1501785888041-af3ef285b470",
  "photo-1472214103451-9374bd1c798e",
  "photo-1511895426328-dc8714191300",
  "photo-1503454537195-1dcabb73ffb9",
  "photo-1518837695005-2083093ee35b",
  "photo-1476514525535-07fb3b4ae5f1",
  "photo-1517849845537-4d257902454a",
  "photo-1543466835-00a7907e9de1",
  "photo-1529156069898-49953e39b3ac",
  "photo-1530268729831-4b0b9e170218",
  "photo-1519046904884-53103b34b206",
  "photo-1464822759023-fed622ff2c3b",
  "photo-1500530855697-b586d89ba3ee",
  "photo-1502082553048-f009c37129b9",
  "photo-1475483768296-6163e08872a1",
  "photo-1504674900247-0877df9cc836",
  "photo-1516035069371-29a1b244cc32",
  "photo-1493246507139-91e8fad9978e",
  "photo-1433086966358-54859d0ed716"
];
const MES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre"
];
const NAMES = [
  "Tarde en la orilla",
  "Primer día",
  "Tía Lucía",
  "Después de la lluvia",
  "El columpio",
  "Mirando al mar",
  "Siesta",
  "Sin título",
  "Cumpleaños",
  "Al atardecer",
  "Cerro verde",
  "Con chino y tara"
];
const TAGS = [
  "niños",
  "amigos",
  "verano",
  "playa",
  "familia",
  "mascotas",
  "montaña",
  "atardecer"
];
const COLS = [
  {
    i: "book",
    l: "Diarios",
    u: "Notas",
    t: [
      "Cuaderno de viaje",
      "Primavera",
      "Recetas de la abuela",
      "Ideas sueltas",
      "Domingo en casa",
      "Costa norte"
    ]
  },
  {
    i: "folder",
    l: "Carpetas",
    u: "Archivos",
    t: [
      "Trabajo",
      "Escuela",
      "Mascotas",
      "Cumpleaños",
      "Archivo viejo",
      "Escapadas"
    ]
  },
  { i: "heart", l: "Favoritos" },
  {
    i: "frame",
    l: "Fotos",
    u: "Fotos",
    t: [
      "Nueva familia",
      "Verano en la playa",
      "Montaña",
      "Fin de semana",
      "Con los amigos",
      "Atardecer",
      "Mascotas",
      "Escapada"
    ]
  },
  {
    i: "video",
    l: "Videos",
    u: "Videos",
    t: [
      "Fiesta de fin de año",
      "Clase de natación",
      "Bosque",
      "Paseo en bici",
      "Primer cumpleaños",
      "Viaje en tren"
    ]
  },
  {
    i: "music",
    l: "Música",
    u: "Canciones",
    t: [
      "Para manejar",
      "Tarde lenta",
      "Cantos de infancia",
      "Guitarra",
      "Mañanas",
      "Cena con amigos"
    ]
  },
  {
    i: "gamepad-2",
    l: "Juegos",
    u: "Juegos",
    t: [
      "Aventuras",
      "Carreras",
      "Rompecabezas",
      "Cooperativos",
      "Clásicos",
      "Para niños"
    ]
  }
];
const ALB = COLS.map((c, ci) =>
  ci == 2
    ? []
    : c.t.map((t, n) => ({
        t,
        ci,
        n,
        fav: false,
        date:
          ci == 3 && n == 0
            ? "22 de Agosto 2012"
            : `${((n * 5 + ci * 3) % 27) + 1} de ${
                MES[(n * 3 + ci * 2) % 12]
              } ${2010 + ((n + ci) % 5)}`,
        count: ci == 3 && n == 0 ? 17 : 6 + ((n * 7 + ci * 5) % 19),
        pics: Array.from({ length: 8 }, (_, j) => ({
          id: POOL[(n * 5 + ci * 7 + j * 3) % 24],
          name: NAMES[(n * 5 + ci * 3 + j * 7) % 12],
          tags: [
            TAGS[(j + n + 6) % 8],
            TAGS[(j + n + 7) % 8],
            TAGS[(j + n) % 8]
          ]
        }))
      }))
);
ALB[3][1].fav = ALB[4][2].fav = ALB[5][0].fav = true;

let ci = 3,
  items = [],
  ai = 0,
  pi = 2,
  rpos = 0,
  rt = 0,
  ppos = 0,
  pt = 0,
  rp = 3,
  born = 0,
  G = {},
  tiles = [],
  lns = [],
  phs = [],
  rails = [],
  moved = false;
const L = () => (ci == 2 ? ALB.flat().filter((a) => a.fav) : ALB[ci]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ring = $("#ring"),
  col = $("#col");
let tt;
function toast(m) {
  const t = $("#toast");
  t.textContent = m;
  t.classList.add("show");
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove("show"), 1800);
}
function mkImg(id, alt, w) {
  const im = new Image();
  im.src = U(id, w);
  im.alt = alt;
  im.draggable = false;
  im.onerror = () => im.remove();
  return im;
}

/* ---------- rail ---------- */
COLS.forEach((c, j) => {
  const b = document.createElement("button");
  b.className = "ri";
  b.title = c.l;
  b.setAttribute("aria-label", c.l);
  b.innerHTML = `<i data-lucide="${c.i}"></i>`;
  b.onclick = () => switchCol(j);
  $("#rail").append(b);
  rails.push(b);
});

/* ---------- state ---------- */
function switchCol(j) {
  j = clamp(j, 0, COLS.length - 1);
  if (j == ci) return;
  ci = j;
  ai = 0;
  build(true);
}
function build(reset) {
  items = L();
  ring.innerHTML = "";
  tiles = [];
  lns = [];
  items.forEach((a, i) => {
    const d = document.createElement("div");
    d.className = "tile";
    d.style.background = `hsl(${(a.n * 47 + a.ci * 83) % 360} 14% 24%)`;
    d.append(mkImg(a.pics[0].id, a.t, 640));
    d.onclick = () => {
      if (!moved) setAlbum(i);
    };
    ring.append(d);
    tiles.push(d);
  });
  for (let k = 0; k <= items.length; k++) {
    const l = document.createElement("div");
    l.className = "ln";
    ring.append(l);
    lns.push(l);
  }
  if (reset) {
    rpos = -2.5;
    born = performance.now();
  }
  ai = clamp(ai, 0, Math.max(0, items.length - 1));
  rt = ai;
  layout();
  setAlbum(ai, true);
}
function setAlbum(i, force) {
  if (!items.length) {
    document.body.classList.add("emp");
    return;
  }
  document.body.classList.remove("emp");
  i = clamp(i, 0, items.length - 1);
  if (i == ai && !force) {
    rt = ai;
    return;
  }
  ai = i;
  rt = i;
  pi = 2;
  pt = 2;
  col.innerHTML = "";
  phs = [];
  items[ai].pics.forEach((p, j) => {
    const d = document.createElement("div");
    d.className = "ph";
    d.style.background = `hsl(${(j * 41 + ai * 60) % 360} 12% 22%)`;
    d.append(mkImg(p.id, p.name, 640));
    d.onclick = () => {
      if (!moved) setPhoto(j);
    };
    col.append(d);
    phs.push(d);
  });
  ppos = pi - 1.6;
  layout();
  info();
  meta();
  const t = $("#tx");
  t.classList.remove("sw");
  void t.offsetWidth;
  t.classList.add("sw");
}
function setPhoto(j) {
  const n = items[ai].pics.length;
  pi = clamp(j, 0, n - 1);
  pt = pi;
  meta();
}
function info() {
  const a = items[ai];
  $("#ttl").textContent = a.t;
  $("#dt").textContent = a.date;
  $("#cnt").textContent = `${a.count} ${COLS[a.ci].u}`;
  $("#heart").classList.toggle("fav", a.fav);
}
function meta() {
  const p = items[ai].pics[pi];
  $("#nm").textContent = p.name;
  tags();
}
function tags(open) {
  const p = items[ai].pics[pi],
    box = $("#tags");
  box.innerHTML = "";
  p.tags.forEach((t, k) => {
    const b = document.createElement("button");
    b.className = "tg";
    b.title = "Quitar etiqueta";
    b.innerHTML = `<span></span><i data-lucide="x"></i>`;
    b.firstChild.textContent = t;
    b.onclick = () => {
      p.tags.splice(k, 1);
      tags();
    };
    box.append(b);
  });
  if (open) {
    const i = document.createElement("input");
    i.className = "tin";
    i.maxLength = 16;
    i.placeholder = "nueva";
    box.append(i);
    i.focus();
    const done = (ok) => {
      const v = i.value.trim().toLowerCase();
      if (ok && v && !p.tags.includes(v)) p.tags.push(v);
      tags();
    };
    i.onkeydown = (e) => {
      if (e.key == "Enter") {
        i.onblur = null;
        done(true);
      }
      if (e.key == "Escape") {
        i.onblur = null;
        done(false);
      }
    };
    i.onblur = () => done(true);
  }
  ic();
}
$("#add").onclick = () => {
  if (!$(".tin")) tags(true);
};
$("#nm").onkeydown = (e) => {
  if (e.key == "Enter") {
    e.preventDefault();
    e.target.blur();
  }
};
$("#nm").onblur = (e) => {
  const p = items[ai].pics[pi],
    v = e.target.textContent.trim();
  if (v) p.name = v;
  e.target.textContent = p.name;
};
$("#heart").onclick = () => {
  const a = items[ai];
  a.fav = !a.fav;
  toast(a.fav ? "Añadido a favoritos" : "Quitado de favoritos");
  if (ci == 2) build();
  else info();
};
$("#inf").onclick = () => {
  const a = items[ai];
  toast(`${a.t}: ${a.count} ${COLS[a.ci].u}, ${a.date}`);
};
$("#shr").onclick = () => {
  try {
    navigator.clipboard.writeText(
      location.href.split("#")[0] +
        "#" +
        items[ai].t.toLowerCase().replace(/\s+/g, "-")
    );
  } catch (e) {}
  toast("Enlace copiado");
};
let secs = 3,
  cast = false;
$("#tmr").onclick = () => {
  secs = secs == 3 ? 5 : secs == 5 ? 8 : 3;
  $("#tl").textContent = secs + " s";
  toast(`Cada foto dura ${secs} segundos`);
};
$("#cast").onclick = (e) => {
  cast = !cast;
  e.currentTarget.classList.toggle("on", cast);
  toast(cast ? "Transmitiendo a la sala" : "Transmisión detenida");
};

/* ---------- layout ---------- */
function layout() {
  const W = innerWidth,
    H = innerHeight,
    Rin = 0.8 * H,
    T = 0.13 * H,
    Rout = Rin + T,
    sr = (9.5 * Math.PI) / 180;
  const cy = H / 2,
    innerX = 0.145 * W,
    cx = innerX - Rin,
    hT = Rout * sr,
    th = hT * 0.965,
    pop = 0.022 * H,
    nw = Math.max(28, 0.035 * W);
  const colL = 0.582 * W,
    colW = 0.236 * W,
    ph = colW * 0.75,
    x0 = cx + Rout + pop;
  G = {
    W,
    H,
    Rin,
    T,
    Rout,
    cx,
    cy,
    innerX,
    hT,
    th,
    pop,
    colL,
    colW,
    ph,
    gap: 4,
    Rm: Rin + T / 2,
    sr,
    rI: Rin - 0.075 * H,
    is: Math.max(34, Math.min(62, 0.044 * H)),
    x0
  };
  const disk = (el, R) => {
    const s = el.style;
    s.width = s.height = 2 * R + "px";
    s.left = cx - R + "px";
    s.top = cy - R + "px";
  };
  disk($("#d1"), Rout);
  disk($("#d2"), Rin);
  const a = ((1 - Rin / Rout) / 2) * 100,
    cp = `polygon(0 ${a}%,100% 0,100% 100%,0 ${100 - a}%)`;
  tiles.forEach((d) => {
    d.style.width = T + "px";
    d.style.height = th + "px";
    d.style.clipPath = cp;
  });
  lns.forEach((l) => (l.style.width = 0.42 * W + "px"));
  rails.forEach((r) => {
    r.style.width = r.style.height = G.is + "px";
  });
  const set = (el, o) => Object.assign(el.style, o);
  set($("#notch"), {
    left: x0 + "px",
    top: cy - hT / 2 + "px",
    width: nw + "px",
    height: hT + "px"
  });
  set($("#bar"), {
    left: x0 + nw + "px",
    top: cy - hT / 2 + "px",
    height: hT + "px"
  });
  const cX = x0 + nw + 6 + 0.016 * W;
  set($("#info"), {
    left: cX + "px",
    top: cy - hT / 2 + "px",
    width: Math.max(220, colL - cX - 0.02 * W) + "px",
    height: hT + "px"
  });
  set($("#empty"), { left: cX + "px", top: cy - 30 + "px" });
  const mL = colL + colW + 0.018 * W;
  set($("#meta"), {
    left: mL + "px",
    top: cy - ph / 2 + 0.012 * H + "px",
    width: Math.max(0, W - mL - 0.02 * W) + "px"
  });
  set($("#hint"), { left: x0 + nw + "px" });
  phs.forEach((d) => {
    d.style.width = colW + "px";
    d.style.height = ph + "px";
  });
}
addEventListener("resize", layout);

/* ---------- animation loop ---------- */
function frame(t) {
  rpos += (rt - rpos) * 0.14;
  ppos += (pt - ppos) * 0.16;
  rp += (ci - rp) * 0.16;
  const { cx, cy, Rin, Rout, hT, th, pop, colL, ph, gap, rI, is } = G,
    step = 9.5;
  tiles.forEach((d, i) => {
    const dd = i - rpos,
      ad = Math.abs(dd),
      p = pop * Math.max(0, 1 - ad),
      fade = clamp((t - born) / 380 - i * 0.05, 0, 1);
    d.style.transform = `translate(${cx}px,${cy}px) rotate(${
      dd * step
    }deg) translate(${Rin + p}px,${-th / 2}px)`;
    d.style.opacity = Math.max(0.32, 1 - 0.2 * ad) * fade;
  });
  lns.forEach((l, k) => {
    const dd = k - 0.5 - rpos;
    l.style.transform = `translate(${cx}px,${cy}px) rotate(${
      dd * step
    }deg) translate(${Rout + pop}px,0)`;
    l.style.opacity = Math.max(0, 1 - Math.abs(dd) / 4.5);
  });
  rails.forEach((r, j) => {
    const dd = j - rp,
      a = (dd * 7.2 * Math.PI) / 180,
      x = cx + rI * Math.cos(a),
      y = cy + rI * Math.sin(a),
      s = 1 + 0.22 * Math.max(0, 1 - Math.abs(dd));
    r.style.transform = `translate(${x - is / 2}px,${
      y - is / 2
    }px) scale(${s})`;
    r.style.opacity = Math.max(0.25, 1 - 0.17 * Math.abs(dd));
    r.classList.toggle("on", j == ci);
  });
  phs.forEach((d, j) => {
    const dd = j - ppos,
      y = cy + dd * (ph + gap) - ph / 2;
    d.style.transform = `translate(${colL}px,${y}px)`;
    d.style.opacity =
      Math.max(0.16, 1 - 0.52 * Math.abs(dd)) * clamp((t - born) / 380, 0, 1);
  });
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
const stage = $("#stage");
let wa = 0,
  wl = 0;
stage.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const now = performance.now();
    if (now - wl < 110) return;
    wa += e.deltaY;
    if (Math.abs(wa) < 40) return;
    const s = Math.sign(wa);
    wa = 0;
    wl = now;
    if (e.clientX < G.innerX) switchCol(ci + s);
    else if (e.clientX < G.colL - 20) setAlbum(ai + s);
    else setPhoto(pi + s);
  },
  { passive: false }
);
let dr = null;
stage.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button,#nm,input") || !items.length) return;
  const x = e.clientX,
    z =
      x < G.innerX
        ? null
        : x < G.colL - 20
        ? "ring"
        : x < G.colL + G.colW
        ? "col"
        : null;
  if (!z) return;
  dr = { z, y: e.clientY, base: z == "ring" ? rt : pt, m: false };
});
addEventListener("pointermove", (e) => {
  if (!dr) return;
  const dy = e.clientY - dr.y;
  if (Math.abs(dy) > 6) dr.m = true;
  if (!dr.m) return;
  if (dr.z == "ring")
    rpos = rt = clamp(dr.base - dy / (G.Rm * G.sr), -0.3, items.length - 0.7);
  else
    ppos = pt = clamp(
      dr.base - dy / (G.ph + G.gap),
      -0.3,
      items[ai].pics.length - 0.7
    );
});
addEventListener("pointerup", () => {
  if (!dr) return;
  const d = dr;
  dr = null;
  if (d.m) {
    moved = true;
    setTimeout(() => (moved = false), 60);
    if (d.z == "ring") setAlbum(Math.round(rt));
    else setPhoto(Math.round(pt));
  }
});
addEventListener("keydown", (e) => {
  const k = e.key;
  if ($("#vw").classList.contains("on")) {
    if (k == "Escape") vclose();
    else if (k == "ArrowRight") vshow(vi + 1);
    else if (k == "ArrowLeft") vshow(vi - 1);
    else if (k == " ") {
      e.preventDefault();
      vtoggle();
    }
    return;
  }
  if (e.target.closest("input,[contenteditable]")) return;
  if (k == "ArrowDown") {
    e.preventDefault();
    setAlbum(ai + 1);
  } else if (k == "ArrowUp") {
    e.preventDefault();
    setAlbum(ai - 1);
  } else if (k == "ArrowRight" && items.length) setPhoto(pi + 1);
  else if (k == "ArrowLeft" && items.length) setPhoto(pi - 1);
  else if (k == "Enter" && items.length && !e.target.closest("button")) vopen();
  else if (/^[1-7]$/.test(k)) switchCol(+k - 1);
});

/* ---------- viewer ---------- */
let vi = 0,
  vt,
  vplay = true;
function vopen() {
  vplay = true;
  $("#vw").classList.add("on");
  vicon();
  vshow(pi);
}
function vclose() {
  clearTimeout(vt);
  $("#vw").classList.remove("on");
  setPhoto(vi);
}
function vicon() {
  $("#vpp").innerHTML = `<i data-lucide="${vplay ? "pause" : "play"}"></i>`;
  ic();
}
function vtoggle() {
  vplay = !vplay;
  vicon();
  vshow(vi);
}
function vshow(j) {
  const al = items[ai],
    n = al.pics.length;
  vi = (j + n) % n;
  const p = al.pics[vi];
  $("#vi").src = U(p.id, 1600);
  $("#vcap").textContent = `${al.t}: ${p.name}`;
  $("#vct").textContent = `Foto ${vi + 1} de ${n}`;
  clearTimeout(vt);
  const pr = $("#vpr");
  pr.style.transition = "none";
  pr.style.width = "0";
  if (vplay) {
    void pr.offsetWidth;
    pr.style.transition = `width ${secs}s linear`;
    pr.style.width = "100%";
    vt = setTimeout(() => vshow(vi + 1), secs * 1000);
  }
}
$("#play").onclick = vopen;
$("#vx").onclick = vclose;
$("#vpv").onclick = () => vshow(vi - 1);
$("#vnx").onclick = () => vshow(vi + 1);
$("#vpp").onclick = vtoggle;

born = performance.now();
rpos = -2.5;
build();
ic();
requestAnimationFrame(frame);
