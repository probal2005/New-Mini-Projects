(function () {
  "use strict";

  /* =================================================================
         1. STORY CHAPTERS (PROTOCOL: NEON HORIZON)
         ================================================================= */
  const CHAPTERS = [
    {
      label: "PROTOCOL: NEON HORIZON // CH.01 ORBITAL AWAKENING",
      text: "The orbital relay flickers to life above the silent midnight clouds. Translucent polycarbonate switches hum with warm amber telemetry as you synchronize the deep-space uplink and awaken the sleeping starship core."
    },
    {
      label: "PROTOCOL: NEON HORIZON // CH.02 THE GLASS CITADEL",
      text: "A rhythmic pulse echoes from beyond the Kuiper belt. The quantum decoder translates the alien carrier wave into glowing cyan coordinates. Every clean keystroke stabilizes the frequency matrix and opens the corridor."
    },
    {
      label: "PROTOCOL: NEON HORIZON // CH.03 SIGNAL OVERRIDE",
      text: "Gravity wells surge across the hull as the jump drive reaches critical charge. Override the safety interlocks, route plasma through the primary conduits, and engage the neon horizon protocol into open space."
    }
  ];

  /* =================================================================
         2. EXACT 64-COLUMN 65% KEYBOARD LAYOUT
            Every row sums to EXACTLY 64 columns.
         ================================================================= */
  const KEY_LAYOUT = [
    // ROW 1: 4 + (10*4) + 4 + 4 + 8 + 4 = 64
    {
      code: "Escape",
      span: 4,
      row: 0,
      col: 0,
      html: '<span class="circle-icon">&#8598;</span>'
    },
    { code: "Digit1", span: 4, row: 0, col: 1, key: "1", shift: "!" },
    { code: "Digit2", span: 4, row: 0, col: 2, key: "2", shift: "@" },
    { code: "Digit3", span: 4, row: 0, col: 3, key: "3", shift: "#" },
    { code: "Digit4", span: 4, row: 0, col: 4, key: "4", shift: "$" },
    { code: "Digit5", span: 4, row: 0, col: 5, key: "5", shift: "%" },
    { code: "Digit6", span: 4, row: 0, col: 6, key: "6", shift: "^" },
    { code: "Digit7", span: 4, row: 0, col: 7, key: "7", shift: "&" },
    { code: "Digit8", span: 4, row: 0, col: 8, key: "8", shift: "*" },
    { code: "Digit9", span: 4, row: 0, col: 9, key: "9", shift: "(" },
    { code: "Digit0", span: 4, row: 0, col: 10, key: "0", shift: ")" },
    { code: "Minus", span: 4, row: 0, col: 11, key: "-", shift: "_" },
    { code: "Equal", span: 4, row: 0, col: 12, key: "=", shift: "+" },
    {
      code: "Backspace",
      span: 8,
      row: 0,
      col: 13,
      stab: true,
      html: '<span class="key-quote key-orange">"N&Oslash;T"</span><span class="key-sub-tiny key-orange">FOR RESALE</span>'
    },
    {
      code: "Home",
      span: 4,
      row: 0,
      col: 14,
      html: '<span class="key-quote">"HO"</span><span class="key-sub-tiny">ME</span>'
    },

    // ROW 2: 6 + (10*4) + 4 + 4 + 6 + 4 = 64
    {
      code: "Tab",
      span: 6,
      row: 1,
      col: 0,
      stab: true,
      html: '<span class="key-quote">"TAB"</span>'
    },
    { code: "KeyQ", span: 4, row: 1, col: 1, key: "q", shift: "Q" },
    { code: "KeyW", span: 4, row: 1, col: 2, key: "w", shift: "W" },
    { code: "KeyE", span: 4, row: 1, col: 3, key: "e", shift: "E" },
    { code: "KeyR", span: 4, row: 1, col: 4, key: "r", shift: "R" },
    { code: "KeyT", span: 4, row: 1, col: 5, key: "t", shift: "T" },
    { code: "KeyY", span: 4, row: 1, col: 6, key: "y", shift: "Y" },
    { code: "KeyU", span: 4, row: 1, col: 7, key: "u", shift: "U" },
    { code: "KeyI", span: 4, row: 1, col: 8, key: "i", shift: "I" },
    { code: "KeyO", span: 4, row: 1, col: 9, key: "o", shift: "O" },
    { code: "KeyP", span: 4, row: 1, col: 10, key: "p", shift: "P" },
    { code: "BracketLeft", span: 4, row: 1, col: 11, key: "[", shift: "{" },
    { code: "BracketRight", span: 4, row: 1, col: 12, key: "]", shift: "}" },
    { code: "Backslash", span: 6, row: 1, col: 13, key: "\\", shift: "|" },
    {
      code: "PageUp",
      span: 4,
      row: 1,
      col: 14,
      frosted: true,
      html: '<span class="key-quote">&times;</span>'
    },

    // ROW 3: 7 + (9*4) + 4 + 4 + 9 + 4 = 64
    {
      code: "CapsLock",
      span: 7,
      row: 2,
      col: 0,
      stab: true,
      html: '<span class="key-quote">"CAPS"</span><span class="key-sub-tiny">LOCK</span>'
    },
    { code: "KeyA", span: 4, row: 2, col: 1, key: "a", shift: "A" },
    { code: "KeyS", span: 4, row: 2, col: 2, key: "s", shift: "S" },
    { code: "KeyD", span: 4, row: 2, col: 3, key: "d", shift: "D" },
    { code: "KeyF", span: 4, row: 2, col: 4, key: "f", shift: "F" },
    { code: "KeyG", span: 4, row: 2, col: 5, key: "g", shift: "G" },
    { code: "KeyH", span: 4, row: 2, col: 6, key: "h", shift: "H" },
    { code: "KeyJ", span: 4, row: 2, col: 7, key: "j", shift: "J" },
    { code: "KeyK", span: 4, row: 2, col: 8, key: "k", shift: "K" },
    { code: "KeyL", span: 4, row: 2, col: 9, key: "l", shift: "L" },
    { code: "Semicolon", span: 4, row: 2, col: 10, key: ";", shift: ":" },
    { code: "Quote", span: 4, row: 2, col: 11, key: "'", shift: '"' },
    {
      code: "Enter",
      span: 9,
      row: 2,
      col: 12,
      stab: true,
      html: '<span class="enter-badge">"L&Oslash;G&Oslash;"</span>'
    },
    {
      code: "PageDown",
      span: 4,
      row: 2,
      col: 14,
      frosted: true,
      html: '<span class="key-quote">&#8963;</span>'
    },

    // ROW 4: 9 + (7*4) + 4 + 4 + 4 + 7 + 4 + 4 = 64
    {
      code: "ShiftLeft",
      span: 9,
      row: 3,
      col: 0,
      stab: true,
      html: '<span class="key-quote">"SHIFT"</span>'
    },
    { code: "KeyZ", span: 4, row: 3, col: 1, key: "z", shift: "Z" },
    { code: "KeyX", span: 4, row: 3, col: 2, key: "x", shift: "X" },
    { code: "KeyC", span: 4, row: 3, col: 3, key: "c", shift: "C" },
    { code: "KeyV", span: 4, row: 3, col: 4, key: "v", shift: "V" },
    { code: "KeyB", span: 4, row: 3, col: 5, key: "b", shift: "B" },
    { code: "KeyN", span: 4, row: 3, col: 6, key: "n", shift: "N" },
    { code: "KeyM", span: 4, row: 3, col: 7, key: "m", shift: "M" },
    { code: "Comma", span: 4, row: 3, col: 8, key: ",", shift: "<" },
    { code: "Period", span: 4, row: 3, col: 9, key: ".", shift: ">" },
    { code: "Slash", span: 4, row: 3, col: 10, key: "/", shift: "?" },
    {
      code: "ShiftRight",
      span: 7,
      row: 3,
      col: 11,
      stab: true,
      html: '<span class="key-quote">"SHIFT"</span>'
    },
    {
      code: "ArrowUp",
      span: 4,
      row: 3,
      col: 13,
      html: '<span class="circle-icon">&#8593;</span>'
    },
    {
      code: "End",
      span: 4,
      row: 3,
      col: 14,
      frosted: true,
      html: '<span class="key-quote">&#8964;</span>'
    },

    // ROW 5: 5 + 5 + 5 + 25 + 4 + 4 + 4 + 4 + 4 + 4 = 64
    {
      code: "ControlLeft",
      span: 5,
      row: 4,
      col: 0,
      html: '<span class="key-quote">"CTRL"</span>'
    },
    {
      code: "MetaLeft",
      span: 5,
      row: 4,
      col: 1,
      html: '<span class="key-quote key-orange">"N&Oslash;"</span><span class="key-sub-tiny key-orange">PHOTO</span>'
    },
    {
      code: "AltLeft",
      span: 5,
      row: 4,
      col: 2,
      html: '<span class="key-quote">"ALT"</span>'
    },
    {
      code: "Space",
      span: 25,
      row: 4,
      col: 6,
      key: " ",
      shift: " ",
      stab: true,
      html: '<span class="space-legend">"DESIGNED BY SOHRAB"</span>'
    },
    {
      code: "Fn",
      span: 4,
      row: 4,
      col: 9,
      html: '<span class="key-quote">"FN"</span>'
    },
    {
      code: "AltRight",
      span: 4,
      row: 4,
      col: 10,
      html: '<span class="key-quote">"BT"</span>'
    },
    {
      code: "ControlRight",
      span: 4,
      row: 4,
      col: 11,
      html: '<span class="key-quote">"CT"</span><span class="key-sub-tiny">RL</span>'
    },
    {
      code: "ArrowLeft",
      span: 4,
      row: 4,
      col: 12,
      html: '<span class="key-main">&#8592;</span>'
    },
    {
      code: "ArrowDown",
      span: 4,
      row: 4,
      col: 13,
      html: '<span class="key-main">&#8595;</span>'
    },
    {
      code: "ArrowRight",
      span: 4,
      row: 4,
      col: 14,
      html: '<span class="key-main">&#8594;</span>'
    }
  ];

  /* =================================================================
         3. WEB AUDIO MECHANICAL SWITCH SYNTHESIZER
         ================================================================= */
  const SoundEngine = {
    ctx: null,
    profiles: ["THOCK", "CLICK", "MUTE"],
    profileIdx: 0,

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },

    getMode() {
      return this.profiles[this.profileIdx];
    },

    cycle() {
      this.profileIdx = (this.profileIdx + 1) % this.profiles.length;
      return this.getMode();
    },

    playDown(isStabilized) {
      const mode = this.getMode();
      if (mode === "MUTE") return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const jitter = (Math.random() - 0.5) * 22;

      // Polycarbonate body resonance
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = mode === "THOCK" ? "triangle" : "sawtooth";
      const baseFreq = isStabilized ? 112 : mode === "THOCK" ? 172 : 330;
      osc.frequency.setValueAtTime(baseFreq + jitter, now);
      osc.frequency.exponentialRampToValueAtTime(46, now + 0.055);

      gain.gain.setValueAtTime(mode === "THOCK" ? 0.24 : 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);

      // Tactile switch snap transient
      const bufLen = Math.floor(this.ctx.sampleRate * 0.024);
      const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.22));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(
        mode === "CLICK" ? 3700 : isStabilized ? 920 : 1580,
        now
      );
      filter.Q.setValueAtTime(mode === "CLICK" ? 2.5 : 1.1, now);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(mode === "CLICK" ? 0.3 : 0.17, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
    },

    playUp() {
      if (
        this.getMode() === "MUTE" ||
        !this.ctx ||
        this.ctx.state !== "running"
      )
        return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(510 + Math.random() * 70, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.018);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.022);
    },

    playError() {
      if (this.getMode() === "MUTE") return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(108, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.1);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.115);
    }
  };

  /* =================================================================
         4. STATE & DOM REFERENCES
         ================================================================= */
  const state = {
    mode: "STORY", // 'STORY' | 'FREE'
    chapterIdx: 0,
    durations: [60, 90, 120],
    durationIdx: 0,
    timeLeft: 60,
    timerId: null,
    started: false,
    finished: false,
    startTime: null,

    storyText: CHAPTERS[0].text,
    charIdx: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctHits: 0,
    totalHits: 0,

    freeText: "",
    freeKeystrokes: 0,

    ledModes: ["REACTIVE", "WAVE", "PULSE", "MATRIX"],
    ledIdx: 0
  };

  const elGrid = document.getElementById("kb-grid");
  const elTerminalCard = document.getElementById("terminal-card");
  const elTerminalChapter = document.getElementById("terminal-chapter-label");
  const elTerminalBody = document.getElementById("terminal-body");
  const elProgressFill = document.getElementById("progress-fill");

  const elScore = document.getElementById("stat-score");
  const elCombo = document.getElementById("stat-combo");
  const elWpm = document.getElementById("stat-wpm");
  const elAcc = document.getElementById("stat-acc");
  const elTimer = document.getElementById("stat-timer");

  const elFocusBadge = document.getElementById("focus-badge");
  const elFocusText = document.getElementById("focus-text");

  const elTabStory = document.getElementById("tab-story");
  const elTabFree = document.getElementById("tab-free");
  const elChapterDivider = document.getElementById("chapter-divider");
  const elChapterTabs = document.getElementById("chapter-tabs");
  const chapterTabBtns = Array.from(
    elChapterTabs.querySelectorAll("[data-chapter]")
  );

  const elValTimerOpt = document.getElementById("val-timer-opt");
  const elValAudioOpt = document.getElementById("val-audio-opt");
  const elValLedOpt = document.getElementById("val-led-opt");

  const elModal = document.getElementById("result-modal");
  const elModalTag = document.getElementById("modal-tag");
  const elModalTitle = document.getElementById("modal-title");
  const elResScore = document.getElementById("res-score");
  const elResWpm = document.getElementById("res-wpm");
  const elResAcc = document.getElementById("res-acc");
  const elResCombo = document.getElementById("res-combo");

  const keyMap = new Map();

  /* =================================================================
         5. BUILD 65% KEYBOARD DOM
         ================================================================= */
  function buildKeyboard() {
    elGrid.innerHTML = "";
    keyMap.clear();

    KEY_LAYOUT.forEach((def) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "keycap" + (def.frosted ? " key-frosted" : "");
      btn.style.gridColumn = `span ${def.span}`;
      btn.dataset.code = def.code;
      btn.setAttribute("tabindex", "-1");

      const inner = document.createElement("div");
      inner.className = "key-content";

      if (def.html) {
        inner.innerHTML = def.html;
      } else if (def.key && def.shift && def.key.toUpperCase() === def.shift) {
        inner.innerHTML = `<span class="key-main">${def.shift}</span>`;
      } else if (def.key && def.shift) {
        inner.innerHTML = `<span class="key-dual"><span>${escapeHtml(
          def.key
        )}</span><span class="sub">${escapeHtml(def.shift)}</span></span>`;
      }

      btn.appendChild(inner);

      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        SoundEngine.init();
        btn.classList.add("pressed");
        handleVirtualKeyPress(def);
      });

      const release = () => {
        if (btn.classList.contains("pressed")) {
          btn.classList.remove("pressed");
          SoundEngine.playUp();
        }
      };
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointerleave", release);

      elGrid.appendChild(btn);
      keyMap.set(def.code, { el: btn, def });
    });
  }

  /* =================================================================
         6. FX CANVAS: SHARP GEOMETRIC SHOCKWAVE, MICRO-SPARKS & POPUPS
         ================================================================= */
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  const particles = [];
  const shockwaves = [];
  const popups = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function spawnFX(x, y, color, popupText) {
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.35;
      const speed = 1.9 + Math.random() * 3.4;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.7,
        size: 2 + Math.random() * 2,
        life: 1,
        decay: 0.032 + Math.random() * 0.02,
        color
      });
    }
    // Crisp geometric square shockwave
    shockwaves.push({ x, y, size: 14, maxSize: 54, life: 1, color });

    if (popupText) {
      popups.push({
        x,
        y: y - 10,
        vy: -1.3,
        text: popupText,
        life: 1,
        color
      });
    }
  }

  function animateFX(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.size += (s.maxSize - s.size) * 0.2;
      s.life -= 0.05;
      if (s.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = s.life * 0.75;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      ctx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y += pop.vy;
      pop.life -= 0.026;
      if (pop.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = pop.life;
      ctx.font = "800 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    // Continuous LED Modes
    const ledMode = state.ledModes[state.ledIdx];
    if (ledMode !== "REACTIVE") {
      const t = (time || 0) * 0.0025;
      keyMap.forEach(({ el, def }) => {
        if (
          el.classList.contains("key-target") ||
          el.classList.contains("hit-ok") ||
          el.classList.contains("hit-err")
        ) {
          el.style.borderColor = "";
          return;
        }
        if (ledMode === "WAVE") {
          const hue =
            (((def.col * 18 + def.row * 14 - t * 90) % 360) + 360) % 360;
          el.style.borderColor = `hsla(${hue}, 88%, 58%, 0.65)`;
        } else if (ledMode === "PULSE") {
          const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2));
          el.style.borderColor = `rgba(255, 90, 31, ${a.toFixed(2)})`;
        } else if (ledMode === "MATRIX") {
          const wave = Math.sin(t * 3.5 - def.row * 1.1 + def.col * 0.7);
          const a = wave > 0.35 ? 0.8 : 0.16;
          el.style.borderColor = `rgba(16, 185, 129, ${a})`;
        }
      });
    }

    requestAnimationFrame(animateFX);
  }

  function triggerRipple(originDef, isError) {
    const color = isError
      ? "rgba(255, 59, 92, 0.8)"
      : "rgba(255, 90, 31, 0.75)";
    keyMap.forEach(({ el, def }) => {
      const dist = Math.hypot(def.col - originDef.col, def.row - originDef.row);
      if (dist > 0 && dist <= 3.1) {
        setTimeout(() => {
          if (state.ledModes[state.ledIdx] === "REACTIVE") {
            el.style.borderColor = color;
            setTimeout(() => {
              if (state.ledModes[state.ledIdx] === "REACTIVE") {
                el.style.borderColor = "";
              }
            }, 160);
          }
        }, dist * 36);
      }
    });
  }

  /* =================================================================
         7. TERMINAL RENDERING & NEXT-KEY GUIDANCE
         ================================================================= */
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function clearTargetHighlights() {
    keyMap.forEach(({ el }) => el.classList.remove("key-target"));
  }

  function highlightNextKey(expectedChar) {
    clearTargetHighlights();
    if (!expectedChar || state.mode !== "STORY" || state.finished) return;

    let needsShift = false;
    let targetCode = null;

    for (const [code, { def }] of keyMap.entries()) {
      if (def.key === expectedChar) {
        targetCode = code;
        break;
      }
      if (def.shift === expectedChar) {
        targetCode = code;
        needsShift = expectedChar !== " ";
        break;
      }
    }

    if (targetCode && keyMap.has(targetCode)) {
      keyMap.get(targetCode).el.classList.add("key-target");
    }
    if (needsShift) {
      if (keyMap.has("ShiftLeft"))
        keyMap.get("ShiftLeft").el.classList.add("key-target");
      if (keyMap.has("ShiftRight"))
        keyMap.get("ShiftRight").el.classList.add("key-target");
    }
  }

  function renderTerminal(errorFlash) {
    if (state.mode === "FREE") {
      const safe = escapeHtml(state.freeText);
      elTerminalBody.innerHTML =
        `<span class="char-typed">${safe}</span><span class="free-cursor"></span>` +
        (state.freeText.length === 0
          ? '<span class="char-upcoming"> Type freely on your physical keyboard...</span>'
          : "");
      elProgressFill.style.width = "100%";
      clearTargetHighlights();
      return;
    }

    const text = state.storyText;
    const idx = state.charIdx;
    const typed = escapeHtml(text.slice(0, idx));
    const current = idx < text.length ? escapeHtml(text[idx]) : "";
    const upcoming = idx < text.length ? escapeHtml(text.slice(idx + 1)) : "";

    elTerminalBody.innerHTML =
      `<span class="char-typed">${typed}</span>` +
      (current
        ? `<span class="char-current${
            errorFlash ? " char-err" : ""
          }">${current}</span>`
        : "") +
      `<span class="char-upcoming">${upcoming}</span>`;

    const pct = Math.min(100, Math.round((idx / text.length) * 100));
    elProgressFill.style.width = `${pct}%`;

    highlightNextKey(text[idx]);
  }

  /* =================================================================
         8. HUD & TIMER LOGIC
         ================================================================= */
  function updateHUD() {
    elScore.textContent = state.score.toLocaleString();
    elCombo.textContent = state.combo;

    if (state.mode === "FREE") {
      elTimer.textContent = "FREE";
      elTimer.classList.remove("urgent");
      const mins = state.startTime
        ? Math.max(0.05, (Date.now() - state.startTime) / 60000)
        : 0;
      elWpm.textContent = state.startTime
        ? Math.round(state.freeKeystrokes / 5 / mins)
        : 0;
      elAcc.textContent = "100%";
      return;
    }

    elTimer.textContent = `${state.timeLeft}s`;
    if (state.timeLeft <= 10 && state.started && !state.finished) {
      elTimer.classList.add("urgent");
    } else {
      elTimer.classList.remove("urgent");
    }

    const mins = state.startTime
      ? Math.max(0.05, (Date.now() - state.startTime) / 60000)
      : 0;
    const wpm = state.startTime ? Math.round(state.correctHits / 5 / mins) : 0;
    const acc =
      state.totalHits > 0
        ? Math.round((state.correctHits / state.totalHits) * 100)
        : 100;

    elWpm.textContent = wpm;
    elAcc.textContent = `${acc}%`;
  }

  function startTimerIfNeeded() {
    if (state.started || state.mode !== "STORY") return;
    state.started = true;
    state.startTime = Date.now();

    state.timerId = setInterval(() => {
      state.timeLeft--;
      updateHUD();
      if (state.timeLeft <= 0) {
        finishRound(false);
      }
    }, 1000);
  }

  function finishRound(completed) {
    clearInterval(state.timerId);
    state.finished = true;
    clearTargetHighlights();

    const mins = state.startTime
      ? Math.max(0.05, (Date.now() - state.startTime) / 60000)
      : 0.05;
    const wpm = Math.round(state.correctHits / 5 / mins);
    const acc =
      state.totalHits > 0
        ? Math.round((state.correctHits / state.totalHits) * 100)
        : 100;

    elModalTag.textContent = completed
      ? "TRANSMISSION COMPLETE"
      : "TIME EXPIRED";
    elModalTitle.textContent = completed
      ? "CHAPTER SYNCHRONIZED"
      : "SIGNAL INTERRUPTED";
    elResScore.textContent = state.score.toLocaleString();
    elResWpm.textContent = wpm;
    elResAcc.textContent = `${acc}%`;
    elResCombo.textContent = state.maxCombo;

    elModal.classList.add("open");
  }

  function syncNavState() {
    const isStory = state.mode === "STORY";
    elTabStory.classList.toggle("active", isStory);
    elTabStory.setAttribute("aria-selected", String(isStory));
    elTabFree.classList.toggle("active", !isStory);
    elTabFree.setAttribute("aria-selected", String(!isStory));

    elChapterDivider.style.display = isStory ? "" : "none";
    elChapterTabs.classList.toggle("hidden", !isStory);

    chapterTabBtns.forEach((btn, i) => {
      btn.classList.toggle("active", i === state.chapterIdx);
    });
  }

  function resetGame() {
    clearInterval(state.timerId);
    state.storyText = CHAPTERS[state.chapterIdx].text;
    state.charIdx = 0;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctHits = 0;
    state.totalHits = 0;
    state.freeText = "";
    state.freeKeystrokes = 0;
    state.timeLeft = state.durations[state.durationIdx];
    state.started = false;
    state.finished = false;
    state.startTime = null;

    elTerminalChapter.textContent =
      state.mode === "FREE"
        ? "SANDBOX TERMINAL // FREE TYPE MODE"
        : CHAPTERS[state.chapterIdx].label;

    elModal.classList.remove("open");
    syncNavState();
    updateHUD();
    renderTerminal(false);
  }

  /* =================================================================
         9. CORE TYPING EVALUATION
         ================================================================= */
  function resolveKey(code) {
    if (keyMap.has(code)) return keyMap.get(code);
    if (code === "Backquote") return keyMap.get("Escape");
    if (code === "ContextMenu") return keyMap.get("Fn");
    if (code === "MetaRight") return keyMap.get("AltRight");
    if (code === "Delete") return keyMap.get("PageUp");
    return null;
  }

  function handleCharacterInput(char, code) {
    const keyObj = resolveKey(code);

    if (state.mode === "FREE") {
      if (!state.startTime) state.startTime = Date.now();
      if (char === "Backspace") {
        state.freeText = state.freeText.slice(0, -1);
        SoundEngine.playDown(true);
      } else if (char === "Enter") {
        state.freeText += "\n";
        state.freeKeystrokes++;
        SoundEngine.playDown(true);
      } else if (char === "Tab") {
        state.freeText += "  ";
        state.freeKeystrokes++;
        SoundEngine.playDown(true);
      } else if (char.length === 1) {
        state.freeText += char;
        state.freeKeystrokes++;
        state.score += 10;
        SoundEngine.playDown(keyObj ? !!keyObj.def.stab : false);
        if (keyObj) {
          const rect = keyObj.el.getBoundingClientRect();
          spawnFX(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            "#00d2e6",
            null
          );
        }
      }

      if (keyObj) {
        keyObj.el.classList.add("hit-ok");
        setTimeout(() => keyObj.el.classList.remove("hit-ok"), 150);
        if (state.ledModes[state.ledIdx] === "REACTIVE") {
          triggerRipple(keyObj.def, false);
        }
      }
      renderTerminal(false);
      updateHUD();
      return;
    }

    // STORY MODE
    if (state.finished) return;
    startTimerIfNeeded();

    const expected = state.storyText[state.charIdx];
    state.totalHits++;

    if (char === expected) {
      state.correctHits++;
      state.combo++;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      const mult =
        state.combo >= 30
          ? 4
          : state.combo >= 15
          ? 3
          : state.combo >= 5
          ? 2
          : 1;
      const pts = 10 * mult;
      state.score += pts;
      state.charIdx++;

      SoundEngine.playDown(keyObj ? !!keyObj.def.stab : false);

      if (keyObj) {
        keyObj.el.classList.add("hit-ok");
        setTimeout(() => keyObj.el.classList.remove("hit-ok"), 150);
        const rect = keyObj.el.getBoundingClientRect();
        const label =
          mult > 1 && state.combo % 5 === 0 ? `x${mult}` : `+${pts}`;
        spawnFX(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
          mult > 1 ? "#ff5a1f" : "#00d2e6",
          label
        );
        if (state.ledModes[state.ledIdx] === "REACTIVE") {
          triggerRipple(keyObj.def, false);
        }
      }

      renderTerminal(false);
      updateHUD();

      if (state.charIdx >= state.storyText.length) {
        finishRound(true);
      }
    } else {
      state.combo = 0;
      SoundEngine.playError();

      elTerminalCard.classList.remove("error-shake");
      void elTerminalCard.offsetWidth;
      elTerminalCard.classList.add("error-shake");
      setTimeout(() => elTerminalCard.classList.remove("error-shake"), 220);

      if (keyObj) {
        keyObj.el.classList.add("hit-err");
        setTimeout(() => keyObj.el.classList.remove("hit-err"), 210);
        if (state.ledModes[state.ledIdx] === "REACTIVE") {
          triggerRipple(keyObj.def, true);
        }
      }

      renderTerminal(true);
      updateHUD();
    }
  }

  function handleVirtualKeyPress(def) {
    if (def.code === "Fn") {
      cycleLedMode();
      SoundEngine.playDown(false);
      return;
    }
    if (state.mode === "FREE") {
      if (
        def.code === "Backspace" ||
        def.code === "Enter" ||
        def.code === "Tab"
      ) {
        handleCharacterInput(def.code, def.code);
      } else if (def.key) {
        handleCharacterInput(def.key, def.code);
      } else {
        SoundEngine.playDown(!!def.stab);
      }
      return;
    }
    const expected = state.storyText[state.charIdx];
    if (def.key) {
      if (expected && (expected === def.key || expected === def.shift)) {
        handleCharacterInput(expected, def.code);
      } else {
        handleCharacterInput(def.key, def.code);
      }
    } else {
      SoundEngine.playDown(!!def.stab);
    }
  }

  /* =================================================================
         10. PHYSICAL KEYBOARD LISTENERS & FOCUS MANAGEMENT
         ================================================================= */
  const PREVENT_CODES = new Set([
    "Space",
    "Tab",
    "Backspace",
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "Slash"
  ]);
  const MODIFIER_KEYS = new Set([
    "Shift",
    "Control",
    "Alt",
    "Meta",
    "CapsLock"
  ]);

  function updateFocusBadge() {
    if (document.hasFocus()) {
      elFocusBadge.classList.remove("unfocused");
      elFocusText.textContent = "LIVE";
    } else {
      elFocusBadge.classList.add("unfocused");
      elFocusText.textContent = "CLICK TO FOCUS";
    }
  }

  window.addEventListener("focus", updateFocusBadge);
  window.addEventListener("blur", updateFocusBadge);
  window.addEventListener("pointerdown", () => {
    SoundEngine.init();
    window.focus();
    updateFocusBadge();
  });

  window.addEventListener("keydown", (e) => {
    SoundEngine.init();

    if (PREVENT_CODES.has(e.code)) {
      e.preventDefault();
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const keyObj = resolveKey(e.code);
    if (keyObj) {
      keyObj.el.classList.add("pressed");
    }

    if (MODIFIER_KEYS.has(e.key)) {
      if (!e.repeat) {
        SoundEngine.playDown(keyObj ? !!keyObj.def.stab : true);
      }
      return;
    }

    if (state.mode === "FREE") {
      if (
        e.key === "Backspace" ||
        e.key === "Enter" ||
        e.key === "Tab" ||
        e.key.length === 1
      ) {
        handleCharacterInput(e.key, e.code);
      } else if (keyObj && !e.repeat) {
        SoundEngine.playDown(!!keyObj.def.stab);
      }
      return;
    }

    if (e.key.length === 1) {
      handleCharacterInput(e.key, e.code);
    } else if (keyObj && !e.repeat) {
      SoundEngine.playDown(!!keyObj.def.stab);
    }
  });

  window.addEventListener("keyup", (e) => {
    const keyObj = resolveKey(e.code);
    if (keyObj) {
      keyObj.el.classList.remove("pressed");
      SoundEngine.playUp();
    }
  });

  /* =================================================================
         11. MINIMAL NAV CONTROLS BINDING
         ================================================================= */
  function cycleLedMode() {
    state.ledIdx = (state.ledIdx + 1) % state.ledModes.length;
    const mode = state.ledModes[state.ledIdx];
    elValLedOpt.textContent = mode;
    if (mode === "REACTIVE") {
      keyMap.forEach(({ el }) => {
        el.style.borderColor = "";
      });
    }
  }

  elTabStory.addEventListener("click", (e) => {
    state.mode = "STORY";
    resetGame();
    e.currentTarget.blur();
  });

  elTabFree.addEventListener("click", (e) => {
    state.mode = "FREE";
    resetGame();
    e.currentTarget.blur();
  });

  chapterTabBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      state.chapterIdx = parseInt(btn.dataset.chapter, 10) || 0;
      state.mode = "STORY";
      resetGame();
      e.currentTarget.blur();
    });
  });

  document.getElementById("btn-timer").addEventListener("click", (e) => {
    state.durationIdx = (state.durationIdx + 1) % state.durations.length;
    elValTimerOpt.textContent = `${state.durations[state.durationIdx]}s`;
    resetGame();
    e.currentTarget.blur();
  });

  document.getElementById("btn-audio").addEventListener("click", (e) => {
    const mode = SoundEngine.cycle();
    elValAudioOpt.textContent = mode;
    SoundEngine.playDown(false);
    e.currentTarget.blur();
  });

  document.getElementById("btn-led").addEventListener("click", (e) => {
    cycleLedMode();
    e.currentTarget.blur();
  });

  document.getElementById("btn-reset").addEventListener("click", (e) => {
    resetGame();
    e.currentTarget.blur();
  });

  document.getElementById("btn-replay").addEventListener("click", (e) => {
    resetGame();
    e.currentTarget.blur();
  });

  document.getElementById("btn-next-chapter").addEventListener("click", (e) => {
    state.chapterIdx = (state.chapterIdx + 1) % CHAPTERS.length;
    resetGame();
    e.currentTarget.blur();
  });

  /* =================================================================
         12. INITIALIZE ON LOAD
         ================================================================= */
  window.onload = function () {
    buildKeyboard();
    resetGame();
    updateFocusBadge();
    window.focus();
    requestAnimationFrame(animateFX);
  };
})();
