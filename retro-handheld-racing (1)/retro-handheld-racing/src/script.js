(() => {
  "use strict";

  /* ========================================================================
         1. HARDWARE DECORATION INITIALIZATION
         ======================================================================== */
  const speakerGrid = document.getElementById("speakerGrid");
  for (let i = 0; i < 24; i++) {
    const hole = document.createElement("span");
    hole.className = "speaker-hole";
    speakerGrid.appendChild(hole);
  }

  /* ========================================================================
         2. RETRO 8-BIT WEB AUDIO SYNTHESIZER (Zero external audio files)
         ======================================================================== */
  class RetroAudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
    }

    /** Lazily initializes and resumes AudioContext on first user gesture */
    ensureContext() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          this.ctx = new AudioCtx();
          this._createNoiseBuffer();
        }
        if (this.ctx.state === "suspended") {
          this.ctx.resume();
        }
        return this.ctx;
      } catch (err) {
        return null;
      }
    }

    _createNoiseBuffer() {
      if (!this.ctx) return;
      const length = this.ctx.sampleRate * 0.5;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    setMuted(muted) {
      this.muted = muted;
    }

    /** Tactile mechanical switch click sound */
    playSwitchClick(heavy = false) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Subtle low-end switch housing thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(heavy ? 180 : 240, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.022);

      gain.gain.setValueAtTime(heavy ? 0.12 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.026);

      // Tiny high-frequency contact snap
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.setValueAtTime(2200, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.05, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.014);
      }
    }

    /** Crisp lane-shift retro piezo blip */
    playMove() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.setValueAtTime(700, now + 0.018);

      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    }

    /** Countdown 3-2-1-GO beeps */
    playCountdown(isGo = false) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(isGo ? 880 : 440, now);

      const duration = isGo ? 0.22 : 0.095;
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    /** Subtle tick when cleanly passing an enemy vehicle */
    playPass() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1046, now);

      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.028);
    }

    /** Celebratory 8-bit level-up arpeggio */
    playLevelUp() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5];
      const now = ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.065;
        const dur = idx === notes.length - 1 ? 0.16 : 0.06;

        osc.type = "square";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.065, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.01);
      });
    }

    /** Classic 8-bit car crash explosion (noise burst + descending pitch) */
    playCrash() {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Filtered noise burst
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(140, now + 0.42);

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.18, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.45);
      }

      // Low descending sawtooth buzz
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.4);

      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.43);
    }

    /** Pause / Resume dual-tone chime */
    playPause(isPausing) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const freqs = isPausing ? [660, 440] : [440, 660];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.055;
        osc.type = "square";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.055);
      });
    }
  }

  const audio = new RetroAudioEngine();

  /* ========================================================================
         3. CANVAS & MONOCHROME BRICK-MATRIX LCD CONFIGURATION
         ======================================================================== */
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // Logical LCD resolution (crisp wide monochrome matrix)
  const LCD_W = 316;
  const LCD_H = 232;

  // Brick-matrix road grid geometry:
  // 17 cols = [wall(1)] + [lane0(3)] + [gap(1)] + [lane1(3)] + [gap(1)] + [lane2(3)] + [gap(1)] + [lane3(3)] + [wall(1)]
  const GRID_COLS = 17;
  const GRID_ROWS = 20;
  const CELL_SIZE = 10;
  const CELL_PITCH = 11; // 10px brick + 1px LCD gap
  const GRID_ORIGIN_X = 7;
  const GRID_ORIGIN_Y = 6;

  // Lane X-start positions on the 17-column road grid
  const LANE_X = [1, 5, 9, 13];
  const NUM_LANES = 4;
  const PLAYER_ROW = 15; // Occupies rows 15..18

  // LCD Palette
  const LCD_INK = "#1d2417";
  const LCD_SHADOW = "rgba(29, 36, 23, 0.16)";
  const LCD_GHOST = "rgba(29, 36, 23, 0.085)";
  const LCD_BG_FLAT = "#9aa982";

  // Classic 3x4 Brick Game race car bitmap
  const CAR_SHAPE = [
    [0, 1, 0],
    [1, 1, 1],
    [0, 1, 0],
    [1, 0, 1]
  ];

  // Classic 2-frame Brick Game crash explosion bitmaps (4x4)
  const EXPLOSION_FRAMES = [
    [
      [1, 0, 0, 1],
      [0, 1, 1, 0],
      [0, 1, 1, 0],
      [1, 0, 0, 1]
    ],
    [
      [0, 1, 1, 0],
      [1, 0, 0, 1],
      [1, 0, 0, 1],
      [0, 1, 1, 0]
    ]
  ];

  // 3x5 Pixel Bitmap Font for crisp LCD countdown & banners
  const BIG_DIGITS = {
    3: [
      [1, 1, 1],
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 1],
      [1, 1, 1]
    ],
    2: [
      [1, 1, 1],
      [0, 0, 1],
      [1, 1, 1],
      [1, 0, 0],
      [1, 1, 1]
    ],
    1: [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
      [1, 1, 1]
    ],
    G: [
      [1, 1, 1],
      [1, 0, 0],
      [1, 0, 1],
      [1, 0, 1],
      [1, 1, 1]
    ],
    O: [
      [1, 1, 1],
      [1, 0, 1],
      [1, 0, 1],
      [1, 0, 1],
      [1, 1, 1]
    ]
  };

  /** Configures crisp HiDPI scaling for the LCD Canvas */
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = LCD_W * dpr;
    canvas.height = LCD_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ========================================================================
         4. GAME STATE & CORE RACING ENGINE
         ======================================================================== */
  const HIGH_SCORE_KEY = "br01_racing_highscore_v1";

  function loadHighScore() {
    try {
      const val = parseInt(localStorage.getItem(HIGH_SCORE_KEY), 10);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveHighScore(score) {
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(score));
    } catch (e) {
      // Ignore storage quota / privacy mode errors
    }
  }

  const GAME_STATE = {
    TITLE: "TITLE",
    COUNTDOWN: "COUNTDOWN",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    CRASHING: "CRASHING",
    GAMEOVER: "GAMEOVER"
  };

  const state = {
    mode: GAME_STATE.TITLE,
    playerLane: 1,
    enemies: [], // { lane: 0..3, y: row (can start at -4) }
    roadOffset: 0,
    score: 0,
    highScore: loadHighScore(),
    isNewHigh: false,
    level: 1,
    speedRank: 1,

    // Timing accumulators (delta-time driven for refresh-rate independence)
    stepAccum: 0,
    titleAnimAccum: 0,
    rowsSinceSpawn: 0,

    // Countdown state
    countdownStage: 0, // 0='3', 1='2', 2='1', 3='GO'
    countdownTimer: 0,

    // Level-up flash & banner
    levelUpTimer: 0,

    // Crash animation state
    crashTimer: 0,
    crashX: 0,
    crashY: 0,

    // Blink timer for LCD indicators
    blinkTimer: 0
  };

  /** Returns seconds per discrete vertical road step based on current level */
  function getStepInterval() {
    // Starts comfortable (0.155s/row) and scales smoothly to intense (0.055s/row)
    return Math.max(0.055, 0.155 - (state.level - 1) * 0.0095);
  }

  /** Returns minimum vertical row spacing between enemy waves */
  function getSpawnGap() {
    // Always leaves generous room (>= 7 rows) to weave across 4 lanes cleanly
    return Math.max(7, 10 - Math.floor((state.level - 1) / 3));
  }

  /** Resets to Ready/Title screen */
  function resetToTitle() {
    state.mode = GAME_STATE.TITLE;
    state.playerLane = 1;
    state.enemies = [];
    state.roadOffset = 0;
    state.score = 0;
    state.isNewHigh = false;
    state.level = 1;
    state.speedRank = 1;
    state.stepAccum = 0;
    state.rowsSinceSpawn = 0;
    state.levelUpTimer = 0;
    state.crashTimer = 0;
  }

  /** Begins a fresh run with the 3-2-1-GO countdown */
  function startNewRun() {
    state.mode = GAME_STATE.COUNTDOWN;
    state.playerLane = 1;
    state.enemies = [];
    state.roadOffset = 0;
    state.score = 0;
    state.isNewHigh = false;
    state.level = 1;
    state.speedRank = 1;
    state.stepAccum = 0;
    state.rowsSinceSpawn = 6; // First wave appears promptly after GO
    state.levelUpTimer = 0;
    state.crashTimer = 0;

    state.countdownStage = 0;
    state.countdownTimer = 0;
    audio.playCountdown(false);
  }

  /** Handles START / PAUSE button press */
  function handleStartPause() {
    audio.playSwitchClick(false);
    if (state.mode === GAME_STATE.TITLE || state.mode === GAME_STATE.GAMEOVER) {
      startNewRun();
    } else if (state.mode === GAME_STATE.PLAYING) {
      state.mode = GAME_STATE.PAUSED;
      audio.playPause(true);
    } else if (state.mode === GAME_STATE.PAUSED) {
      state.mode = GAME_STATE.PLAYING;
      audio.playPause(false);
    }
  }

  /** Handles RESET button press */
  function handleReset() {
    audio.playSwitchClick(false);
    resetToTitle();
  }

  /** Handles LEFT / RIGHT lane switching */
  function movePlayer(delta) {
    audio.playSwitchClick(true);

    if (state.mode === GAME_STATE.TITLE) {
      // Allow playful car shifting on the title screen before starting
      const next = Math.max(
        0,
        Math.min(NUM_LANES - 1, state.playerLane + delta)
      );
      if (next !== state.playerLane) {
        state.playerLane = next;
        audio.playMove();
      }
      return;
    }

    if (
      state.mode !== GAME_STATE.PLAYING &&
      state.mode !== GAME_STATE.COUNTDOWN
    ) {
      return;
    }

    const nextLane = Math.max(
      0,
      Math.min(NUM_LANES - 1, state.playerLane + delta)
    );
    if (nextLane !== state.playerLane) {
      state.playerLane = nextLane;
      audio.playMove();

      // Check immediate side-collision during active gameplay
      if (state.mode === GAME_STATE.PLAYING) {
        checkCollision();
      }
    }
  }

  /** Spawns a guaranteed-passable wave of 1..3 enemy brick cars */
  function spawnEnemyWave() {
    const lanes = [0, 1, 2, 3];
    // Shuffle lanes (Fisher-Yates)
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }

    // Determine wave density based on level (always <= 3 cars so >= 1 lane stays open)
    let count = 1;
    const r = Math.random();
    if (state.level >= 5) {
      count = r < 0.38 ? 3 : r < 0.85 ? 2 : 1;
    } else if (state.level >= 3) {
      count = r < 0.22 ? 3 : r < 0.78 ? 2 : 1;
    } else if (state.level >= 2) {
      count = r < 0.6 ? 2 : 1;
    } else {
      count = r < 0.35 ? 2 : 1;
    }

    for (let i = 0; i < count; i++) {
      state.enemies.push({
        lane: lanes[i],
        y: -4
      });
    }
  }

  /** Checks AABB overlap on the brick grid between player car and enemies */
  function checkCollision() {
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (e.lane === state.playerLane) {
        // Both cars are 4 rows tall: overlap occurs if |e.y - PLAYER_ROW| < 4
        if (e.y + 3 >= PLAYER_ROW && e.y <= PLAYER_ROW + 3) {
          triggerCrash(e);
          return true;
        }
      }
    }
    return false;
  }

  /** Triggers brick explosion animation & transitions toward Game Over */
  function triggerCrash(enemy) {
    state.mode = GAME_STATE.CRASHING;
    state.crashTimer = 0;
    state.crashX = LANE_X[state.playerLane];
    state.crashY = Math.max(
      0,
      Math.min(GRID_ROWS - 4, Math.floor((PLAYER_ROW + enemy.y) / 2))
    );

    if (state.score > state.highScore) {
      state.highScore = state.score;
      state.isNewHigh = true;
      saveHighScore(state.highScore);
    }
    audio.playCrash();
  }

  /** Awards points and checks for level milestones */
  function addScore(points) {
    state.score += points;

    if (state.score > state.highScore) {
      state.highScore = state.score;
      state.isNewHigh = true;
      saveHighScore(state.highScore);
    }

    // Level up every 150 points
    const newLevel = Math.floor(state.score / 150) + 1;
    if (newLevel > state.level) {
      state.level = newLevel;
      state.speedRank = Math.min(10, state.level);
      state.levelUpTimer = 1.15;
      audio.playLevelUp();
    }
  }

  /** Advances the road and enemy cars by one discrete LCD grid row */
  function stepWorld() {
    state.roadOffset = (state.roadOffset + 1) % 4;

    // Move enemies downward
    let passedCount = 0;
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      state.enemies[i].y += 1;
      if (state.enemies[i].y >= GRID_ROWS) {
        state.enemies.splice(i, 1);
        passedCount++;
      }
    }

    // Survival point + pass bonus
    addScore(1 + passedCount * 10);
    if (passedCount > 0) {
      audio.playPass();
    }

    // Spawn next enemy wave when spacing threshold is met
    state.rowsSinceSpawn++;
    if (state.rowsSinceSpawn >= getSpawnGap()) {
      spawnEnemyWave();
      state.rowsSinceSpawn = 0;
    }

    checkCollision();
  }

  /** Main fixed-timestep-friendly update function driven by requestAnimationFrame */
  function update(dt) {
    state.blinkTimer += dt;

    if (state.levelUpTimer > 0) {
      state.levelUpTimer = Math.max(0, state.levelUpTimer - dt);
    }

    switch (state.mode) {
      case GAME_STATE.TITLE: {
        // Subtle idle road animation on the ready screen
        state.titleAnimAccum += dt;
        if (state.titleAnimAccum >= 0.24) {
          state.titleAnimAccum -= 0.24;
          state.roadOffset = (state.roadOffset + 1) % 4;
        }
        break;
      }

      case GAME_STATE.COUNTDOWN: {
        state.countdownTimer += dt;
        const stageDuration = state.countdownStage === 3 ? 0.45 : 0.62;
        if (state.countdownTimer >= stageDuration) {
          state.countdownTimer -= stageDuration;
          state.countdownStage++;
          if (state.countdownStage === 3) {
            audio.playCountdown(true);
          } else if (state.countdownStage < 3) {
            audio.playCountdown(false);
          } else {
            state.mode = GAME_STATE.PLAYING;
            state.stepAccum = 0;
          }
        }
        break;
      }

      case GAME_STATE.PLAYING: {
        state.stepAccum += dt;
        const interval = getStepInterval();
        // Process steps safely even if frame lagged slightly
        while (
          state.stepAccum >= interval &&
          state.mode === GAME_STATE.PLAYING
        ) {
          state.stepAccum -= interval;
          stepWorld();
        }
        break;
      }

      case GAME_STATE.CRASHING: {
        state.crashTimer += dt;
        if (state.crashTimer >= 0.92) {
          state.mode = GAME_STATE.GAMEOVER;
        }
        break;
      }

      default:
        break;
    }
  }

  /* ========================================================================
         5. AUTHENTIC BRICK-MATRIX MONOCHROME LCD RENDERER
         ======================================================================== */

  /** Draws a single authentic Brick Game LCD pixel cell (outer frame + inner square) */
  function drawBrickCell(col, row, active) {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return;

    const x = GRID_ORIGIN_X + col * CELL_PITCH;
    const y = GRID_ORIGIN_Y + row * CELL_PITCH;

    if (!active) {
      // Faint ghosted inactive LCD brick segment
      ctx.strokeStyle = LCD_GHOST;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      ctx.fillStyle = LCD_GHOST;
      ctx.fillRect(x + 2.5, y + 2.5, CELL_SIZE - 5, CELL_SIZE - 5);
      return;
    }

    // Subtle LCD glass shadow offset (depth over reflective backing)
    ctx.fillStyle = LCD_SHADOW;
    ctx.fillRect(x + 1.5, y + 1.5, CELL_SIZE, CELL_SIZE);

    // Crisp active outer square + inner solid brick
    ctx.strokeStyle = LCD_INK;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 0.6, y + 0.6, CELL_SIZE - 1.2, CELL_SIZE - 1.2);

    ctx.fillStyle = LCD_INK;
    ctx.fillRect(x + 2.6, y + 2.6, CELL_SIZE - 5.2, CELL_SIZE - 5.2);
  }

  /** Stamps a 2D bitmap shape into the road grid buffer */
  function stampShape(grid, shape, startCol, startRow) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const gx = startCol + c;
          const gy = startRow + r;
          if (gx >= 0 && gx < GRID_COLS && gy >= 0 && gy < GRID_ROWS) {
            grid[gy][gx] = 1;
          }
        }
      }
    }
  }

  /** Draws the right-side monochrome LCD HUD panel */
  function drawHUD() {
    const hudX = GRID_ORIGIN_X + GRID_COLS * CELL_PITCH + 8;
    const hudW = LCD_W - hudX - 7;

    // Vertical LCD divider line
    ctx.fillStyle = "rgba(29, 36, 23, 0.35)";
    ctx.fillRect(hudX - 4, 6, 1.5, LCD_H - 12);

    ctx.textBaseline = "top";
    ctx.fillStyle = LCD_INK;

    // --- SCORE ---
    ctx.font = "bold 9px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("SCORE", hudX, 8);
    drawLcdNumber(String(state.score).padStart(6, "0"), hudX, 20, 15);

    // --- HIGH SCORE ---
    ctx.font = "bold 9px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("HI-SCORE", hudX, 46);
    drawLcdNumber(String(state.highScore).padStart(6, "0"), hudX, 58, 15);

    // Horizontal subtle separator
    ctx.fillStyle = "rgba(29, 36, 23, 0.25)";
    ctx.fillRect(hudX, 82, hudW, 1);

    // --- LEVEL ---
    ctx.fillStyle = LCD_INK;
    ctx.font = "bold 9px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("LEVEL", hudX, 90);
    drawLcdNumber(
      String(state.level).padStart(2, "0"),
      hudX + hudW - 22,
      87,
      14
    );

    // Level progress micro-brick bar (towards next 150-point milestone)
    const progress = (state.score % 150) / 150;
    const segCount = 10;
    const filledSegs = Math.floor(progress * segCount);
    const segW = 8;
    const segGap = 2;
    for (let i = 0; i < segCount; i++) {
      const sx = hudX + i * (segW + segGap);
      ctx.fillStyle = i < filledSegs ? LCD_INK : LCD_GHOST;
      ctx.fillRect(sx, 106, segW, 6);
    }

    // --- SPEED ---
    ctx.fillStyle = LCD_INK;
    ctx.font = "bold 9px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("SPEED", hudX, 122);
    drawLcdNumber(
      String(state.speedRank).padStart(2, "0"),
      hudX + hudW - 22,
      119,
      14
    );

    // Speed meter bars (stepped height)
    for (let i = 0; i < 10; i++) {
      const bx = hudX + i * 10;
      const bh = 4 + Math.floor(i * 1.1);
      const by = 152 - bh;
      ctx.fillStyle = i < state.speedRank ? LCD_INK : LCD_GHOST;
      ctx.fillRect(bx, by, 7, bh);
    }

    // Horizontal subtle separator
    ctx.fillStyle = "rgba(29, 36, 23, 0.25)";
    ctx.fillRect(hudX, 161, hudW, 1);

    // --- STATUS INDICATOR ---
    ctx.fillStyle = LCD_INK;
    ctx.font = "bold 8.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("STATUS", hudX, 169);

    let statusText = "READY";
    if (state.mode === GAME_STATE.PLAYING) statusText = "PLAY";
    else if (state.mode === GAME_STATE.COUNTDOWN) statusText = "START";
    else if (state.mode === GAME_STATE.PAUSED) statusText = "PAUSE";
    else if (
      state.mode === GAME_STATE.CRASHING ||
      state.mode === GAME_STATE.GAMEOVER
    )
      statusText = "OVER";

    // Inverted retro LCD pill for status
    const pillY = 182;
    ctx.fillStyle = LCD_INK;
    ctx.fillRect(hudX, pillY, hudW, 18);
    ctx.fillStyle = LCD_BG_FLAT;
    ctx.font = "bold 11px ui-monospace, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(statusText, hudX + hudW / 2, pillY + 3.5);
    ctx.textAlign = "left";

    // --- SOUND ICON & STATE AT BOTTOM OF HUD ---
    const footY = 208;
    ctx.fillStyle = audio.muted ? LCD_GHOST : LCD_INK;
    // Tiny pixel speaker glyph
    ctx.fillRect(hudX, footY + 3, 3, 5);
    ctx.fillRect(hudX + 3, footY + 2, 2, 7);
    ctx.fillRect(hudX + 5, footY + 1, 2, 9);
    if (!audio.muted) {
      ctx.fillRect(hudX + 9, footY + 3, 1.5, 5);
      ctx.fillRect(hudX + 12, footY + 1, 1.5, 9);
    } else {
      ctx.fillStyle = LCD_INK;
      ctx.fillRect(hudX + 9, footY + 4, 6, 1.5);
    }

    ctx.fillStyle = LCD_INK;
    ctx.font = "bold 8.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(audio.muted ? "MUTE" : "SFX ON", hudX + 18, footY + 1.5);
  }

  /** Draws LCD-style numerals with subtle ghosted "888888" backing */
  function drawLcdNumber(str, x, y, size) {
    ctx.font = `bold ${size}px ui-monospace, Menlo, Consolas, monospace`;
    const ghost = "8".repeat(str.length);
    ctx.fillStyle = LCD_GHOST;
    ctx.fillText(ghost, x, y);
    ctx.fillStyle = LCD_INK;
    ctx.fillText(str, x, y);
  }

  /** Draws clean retro LCD overlay banners over the road for Title / Pause / Game Over / Level Up */
  function drawRoadOverlay() {
    const roadCenterX = GRID_ORIGIN_X + (GRID_COLS * CELL_PITCH) / 2;
    const roadW = GRID_COLS * CELL_PITCH;

    if (state.mode === GAME_STATE.TITLE) {
      const boxH = 74;
      const boxY = 58;
      ctx.fillStyle = LCD_BG_FLAT;
      ctx.fillRect(GRID_ORIGIN_X + 10, boxY, roadW - 20, boxH);
      ctx.strokeStyle = LCD_INK;
      ctx.lineWidth = 2;
      ctx.strokeRect(GRID_ORIGIN_X + 10, boxY, roadW - 20, boxH);

      ctx.fillStyle = LCD_INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "bold 14px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("BR-01 RACE", roadCenterX, boxY + 12);

      ctx.font = "bold 9px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("4-LANE DODGE", roadCenterX, boxY + 32);

      // Blinking start prompt
      if (Math.floor(state.blinkTimer * 2.2) % 2 === 0) {
        ctx.fillStyle = LCD_INK;
        ctx.fillRect(GRID_ORIGIN_X + 26, boxY + 49, roadW - 52, 16);
        ctx.fillStyle = LCD_BG_FLAT;
        ctx.font = "bold 9.5px ui-monospace, Menlo, Consolas, monospace";
        ctx.fillText("PRESS START", roadCenterX, boxY + 52);
      }
      ctx.textAlign = "left";
    } else if (state.mode === GAME_STATE.PAUSED) {
      const boxH = 48;
      const boxY = 82;
      ctx.fillStyle = LCD_BG_FLAT;
      ctx.fillRect(GRID_ORIGIN_X + 22, boxY, roadW - 44, boxH);
      ctx.strokeStyle = LCD_INK;
      ctx.lineWidth = 2;
      ctx.strokeRect(GRID_ORIGIN_X + 22, boxY, roadW - 44, boxH);

      ctx.fillStyle = LCD_INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "bold 14px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("PAUSED", roadCenterX, boxY + 10);
      ctx.font = "bold 8.5px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("START TO RESUME", roadCenterX, boxY + 30);
      ctx.textAlign = "left";
    } else if (state.mode === GAME_STATE.GAMEOVER) {
      const boxH = 104;
      const boxY = 50;
      ctx.fillStyle = LCD_BG_FLAT;
      ctx.fillRect(GRID_ORIGIN_X + 10, boxY, roadW - 20, boxH);
      ctx.strokeStyle = LCD_INK;
      ctx.lineWidth = 2;
      ctx.strokeRect(GRID_ORIGIN_X + 10, boxY, roadW - 20, boxH);

      ctx.fillStyle = LCD_INK;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "bold 14px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText("GAME OVER", roadCenterX, boxY + 11);

      ctx.font = "bold 10px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(
        `SCORE  ${String(state.score).padStart(5, "0")}`,
        roadCenterX,
        boxY + 34
      );
      ctx.fillText(
        `BEST   ${String(state.highScore).padStart(5, "0")}`,
        roadCenterX,
        boxY + 49
      );

      if (state.isNewHigh && Math.floor(state.blinkTimer * 4) % 2 === 0) {
        ctx.font = "bold 9px ui-monospace, Menlo, Consolas, monospace";
        ctx.fillText("* NEW HI-SCORE *", roadCenterX, boxY + 65);
      }

      if (Math.floor(state.blinkTimer * 2.2) % 2 === 0) {
        ctx.fillStyle = LCD_INK;
        ctx.fillRect(GRID_ORIGIN_X + 26, boxY + 80, roadW - 52, 16);
        ctx.fillStyle = LCD_BG_FLAT;
        ctx.font = "bold 9.5px ui-monospace, Menlo, Consolas, monospace";
        ctx.fillText("PRESS START", roadCenterX, boxY + 83);
      }
      ctx.textAlign = "left";
    } else if (state.mode === GAME_STATE.PLAYING && state.levelUpTimer > 0) {
      // Brief unobtrusive Level-Up toast at top of road
      if (Math.floor(state.levelUpTimer * 10) % 2 === 0) {
        ctx.fillStyle = LCD_INK;
        ctx.fillRect(GRID_ORIGIN_X + 34, 16, roadW - 68, 18);
        ctx.fillStyle = LCD_BG_FLAT;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.font = "bold 10.5px ui-monospace, Menlo, Consolas, monospace";
        ctx.fillText(`LEVEL ${state.level}!`, roadCenterX, 19.5);
        ctx.textAlign = "left";
      }
    }
  }

  /** Main render loop: clears LCD, builds brick matrix, draws HUD & overlays */
  function render() {
    ctx.clearRect(0, 0, LCD_W, LCD_H);

    // Build 20x17 active brick buffer
    const grid = Array.from(
      { length: GRID_ROWS },
      () => new Uint8Array(GRID_COLS)
    );

    // 1. Moving dashed road borders on left (col 0) and right (col 16)
    for (let r = 0; r < GRID_ROWS; r++) {
      const dashOn = (((r - state.roadOffset) % 4) + 4) % 4 !== 3;
      if (dashOn) {
        grid[r][0] = 1;
        grid[r][GRID_COLS - 1] = 1;
      }
    }

    // 2. Enemy cars
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      stampShape(grid, CAR_SHAPE, LANE_X[e.lane], e.y);
    }

    // 3. Player car (or explosion during CRASHING)
    if (state.mode === GAME_STATE.CRASHING) {
      const frameIdx = Math.floor(state.crashTimer * 10) % 2;
      stampShape(
        grid,
        EXPLOSION_FRAMES[frameIdx],
        Math.max(1, state.crashX - 0),
        state.crashY
      );
    } else {
      stampShape(grid, CAR_SHAPE, LANE_X[state.playerLane], PLAYER_ROW);
    }

    // 4. Countdown brick-matrix digits ("3", "2", "1", "GO")
    if (state.mode === GAME_STATE.COUNTDOWN) {
      if (state.countdownStage < 3) {
        const label = String(3 - state.countdownStage);
        stampShape(grid, BIG_DIGITS[label], 7, 5);
      } else {
        stampShape(grid, BIG_DIGITS["G"], 5, 5);
        stampShape(grid, BIG_DIGITS["O"], 9, 5);
      }
    }

    // Render every cell in the 17x20 LCD brick matrix (ghosted + active)
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        drawBrickCell(c, r, grid[r][c] === 1);
      }
    }

    // Render LCD HUD panel on the right
    drawHUD();

    // Render LCD overlays (Title, Pause, Game Over, Level Up)
    drawRoadOverlay();
  }

  /* ========================================================================
         6. PHYSICAL BUTTONS, HAPTIC-INSPIRED FEEDBACK & INPUT BINDING
         ======================================================================== */
  const btnLeft = document.getElementById("btnLeft");
  const btnRight = document.getElementById("btnRight");
  const btnStart = document.getElementById("btnStart");
  const btnReset = document.getElementById("btnReset");
  const btnMute = document.getElementById("btnMute");
  const soundLed = document.getElementById("soundLed");
  const soundIconOn = document.getElementById("soundIconOn");
  const soundIconOff = document.getElementById("soundIconOff");

  function triggerClickPulse(btn) {
    btn.classList.remove("click-pulse");
    // Force reflow so rapid presses cleanly retrigger the micro-ripple
    void btn.offsetWidth;
    btn.classList.add("click-pulse");
  }

  function toggleMute() {
    const nextMuted = !audio.muted;
    audio.setMuted(nextMuted);
    btnMute.setAttribute("aria-pressed", String(nextMuted));
    soundLed.classList.toggle("muted", nextMuted);
    soundIconOn.style.display = nextMuted ? "none" : "block";
    soundIconOff.style.display = nextMuted ? "block" : "none";

    if (!nextMuted) {
      audio.playSwitchClick(false);
    }
  }

  /**
   * Binds pointer events to a physical-style mechanical switch with
   * immediate tactile depression, click ripple, and spring release.
   */
  function bindMechanicalButton(btn, onPress) {
    const pressDown = (e) => {
      e.preventDefault();
      audio.ensureContext();
      btn.classList.add("is-pressed");
      triggerClickPulse(btn);
      onPress();
    };

    const releaseUp = () => {
      btn.classList.remove("is-pressed");
    };

    btn.addEventListener("pointerdown", pressDown);
    btn.addEventListener("pointerup", releaseUp);
    btn.addEventListener("pointerleave", releaseUp);
    btn.addEventListener("pointercancel", releaseUp);
  }

  bindMechanicalButton(btnLeft, () => movePlayer(-1));
  bindMechanicalButton(btnRight, () => movePlayer(1));
  bindMechanicalButton(btnStart, handleStartPause);
  bindMechanicalButton(btnReset, handleReset);
  bindMechanicalButton(btnMute, toggleMute);

  // Keyboard controls synchronized with physical button visuals
  const keyMap = {
    ArrowLeft: { btn: btnLeft, action: () => movePlayer(-1) },
    KeyA: { btn: btnLeft, action: () => movePlayer(-1) },
    ArrowRight: { btn: btnRight, action: () => movePlayer(1) },
    KeyD: { btn: btnRight, action: () => movePlayer(1) },
    Space: { btn: btnStart, action: handleStartPause },
    Enter: { btn: btnStart, action: handleStartPause },
    KeyR: { btn: btnReset, action: handleReset },
    KeyM: { btn: btnMute, action: toggleMute }
  };

  window.addEventListener("keydown", (e) => {
    const binding = keyMap[e.code];
    if (!binding) return;

    // Prevent browser scrolling on Space / Arrow keys
    if (
      e.code === "Space" ||
      e.code === "ArrowLeft" ||
      e.code === "ArrowRight" ||
      e.code === "ArrowUp" ||
      e.code === "ArrowDown"
    ) {
      e.preventDefault();
    }

    if (e.repeat) return;

    audio.ensureContext();
    binding.btn.classList.add("is-pressed");
    triggerClickPulse(binding.btn);
    binding.action();
  });

  window.addEventListener("keyup", (e) => {
    const binding = keyMap[e.code];
    if (binding) {
      binding.btn.classList.remove("is-pressed");
    }
  });

  // Clear stuck visual pressed states if window loses focus
  window.addEventListener("blur", () => {
    [btnLeft, btnRight, btnStart, btnReset, btnMute].forEach((b) => {
      b.classList.remove("is-pressed");
    });
  });

  /* ========================================================================
         7. ANIMATION LOOP (DELTA-TIME NORMALIZED REQUESTANIMATIONFRAME)
         ======================================================================== */
  let lastTime = 0;

  function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    // Clamp delta-time to prevent huge jumps after tab switching
    const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    render();
  });

  window.onload = () => {
    resizeCanvas();
    render();
    requestAnimationFrame(gameLoop);
  };
})();
