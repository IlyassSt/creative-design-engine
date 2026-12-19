// Contour — a 4-second seamless loop for Isobar Type.
// Every frame is a pure function of t: seek(t) samples a terrain field (periodic in t),
// blends in a precomputed, blurred text mask of "ISOBAR", and draws iso-lines with
// marching squares. No wall clock, no Math.random, no state carried between frames.
(function () {
  'use strict';

  // ---------------------------------------------------------------- contract
  const DURATION = 4; // seconds, one 2-bar phrase at 120 BPM
  const FPS = 30; // 15 frames per beat, integer
  const BPM = 120;
  const SPB = 60 / BPM; // 0.5 s per beat
  const BEATS = DURATION / SPB; // 8

  const SIZE = 1080; // logical canvas size
  const CELL = 6; // marching-squares cell, logical px
  const N = SIZE / CELL; // 180 cells
  const P = N + 1; // 181 samples per side

  const PAPER = '#EEE7D8';
  const INK = '#161512';
  const ACCENT = '#C23A17'; // survey vermilion: beat accents only

  const LEVELS = 13; // iso-levels across the unit height range
  const DH = 1 / LEVELS;
  const INDEX_EVERY = 4; // every 4th contour is an index contour (heavier)
  const PHASE_STEP = 0.5; // contours tick half a level per beat: 8 beats = 4 levels = one index period

  // ------------------------------------------------------------- seeded PRNG
  function mulberry32(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(0x150ba4);
  const LATTICE = new Float32Array(256);
  const PERM = new Uint8Array(512);
  for (let i = 0; i < 256; i++) {
    LATTICE[i] = rand();
    PERM[i] = i;
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = PERM[i];
    PERM[i] = PERM[j];
    PERM[j] = tmp;
  }
  for (let i = 0; i < 256; i++) PERM[i + 256] = PERM[i];

  // 2D value noise with quintic interpolation, range [0, 1].
  function vnoise(x, y) {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    const xi = xf & 255;
    const yi = yf & 255;
    const tx = x - xf;
    const ty = y - yf;
    const u = tx * tx * tx * (tx * (tx * 6 - 15) + 10);
    const v = ty * ty * ty * (ty * (ty * 6 - 15) + 10);
    const a = LATTICE[PERM[PERM[xi] + yi]];
    const b = LATTICE[PERM[PERM[xi + 1] + yi]];
    const c = LATTICE[PERM[PERM[xi] + yi + 1]];
    const d = LATTICE[PERM[PERM[xi + 1] + yi + 1]];
    const ab = a + (b - a) * u;
    const cd = c + (d - c) * u;
    return ab + (cd - ab) * v;
  }

  // ------------------------------------------------------------------ easing
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  // Critically damped spring from 0 to 1 (no overshoot), normalised to land exactly at x = 1.
  function makeSpring(w) {
    const end = 1 - (1 + w) * Math.exp(-w);
    return (x) => (x <= 0 ? 0 : x >= 1 ? 1 : (1 - (1 + w * x) * Math.exp(-w * x)) / end);
  }
  const rise = makeSpring(5); // uplift: firm arrival, no overshoot
  const sink = makeSpring(3.2); // dissolve: starts at rest, so the beat-5 hold reads still
  const beatTime = (n) => n * SPB; // beat n (0-based) → seconds

  // ------------------------------------------------------ choreography (t → params)
  // Beat sheet (1-based beats, 0.5 s each):
  //   1  0.0  downbeat: survey line flashes vermilion; terrain only
  //   2  0.5  terrain breathes, contours tick
  //   3  1.0  uplift begins: letters rise out of the ground (critically damped spring)
  //   4  1.5  letter mesas steepen
  //   5  2.0  ISOBAR resolved; letter-edge contour lands in vermilion for one beat
  //   6  2.5  accent cuts back to ink; erosion begins
  //   7  3.0  letters break into islands
  //   8  3.5  ground returns to plain terrain → loops to beat 1
  function lift(t) {
    if (t < beatTime(2)) return 0;
    if (t < beatTime(4)) return rise((t - beatTime(2)) / (beatTime(4) - beatTime(2)));
    if (t < beatTime(5)) return 1;
    return 1 - sink((t - beatTime(5)) / (DURATION - beatTime(5)));
  }
  // Contour phase: a quick exponential step on every beat. 8 steps × 0.5 level = 4 levels,
  // exactly one index period, so frame 120 equals frame 0.
  function phase(t) {
    let p = 0;
    for (let n = 0; n < BEATS; n++) p += PHASE_STEP * expoOut((t - beatTime(n)) / 0.16);
    return p % INDEX_EVERY;
  }
  // Erosion (beats 6–8): letters crumble where terrain is low before they sink.
  function erosion(t) {
    if (t < beatTime(5)) return 0;
    return rise((t - beatTime(5)) / (beatTime(7) - beatTime(5)));
  }

  // ---------------------------------------------------------------- text mask
  const MASK = new Float32Array(P * P);

  // Letterforms are original geometry, not a system font, so the mask (and every
  // frame) is identical on every operating system. Units: cap height = 1, stroke S.
  // Each glyph is solid shapes minus counters; the heavy blur later softens corners.
  const S = 0.27;
  const GLYPHS = {
    I: { w: 0.34, solid: [[0, 0, 0.34, 1, 0.04]], holes: [] },
    S: {
      w: 0.78,
      solid: [[0, 0, 0.78, 1, 0.3]],
      holes: [
        [S, S, 0.78 - S, 0.5 - S * 1.5, 0],
        [0, 0.5 + S / 2, 0.78 - S, 0.5 - S * 1.5, 0],
      ],
    },
    O: { w: 0.84, solid: [[0, 0, 0.84, 1, 0.36]], holes: [[S, S, 0.84 - 2 * S, 1 - 2 * S, 0.08]] },
    B: {
      w: 0.8,
      solid: [[0, 0, 0.8, 1, [0.04, 0.3, 0.3, 0.04]]],
      holes: [
        [S, S * 0.85, 0.8 - 2 * S, 0.5 - S * 1.2, 0.06],
        [S, 0.5 + S / 2, 0.8 - 2 * S, 0.5 - S * 1.2, 0.06],
      ],
    },
    A: {
      w: 0.84,
      solid: [[0, 0, 0.84, 1, [0.38, 0.38, 0, 0]]],
      holes: [
        [S, S, 0.84 - 2 * S, 0.5 - S * 1.2, [0.12, 0.12, 0, 0]],
        [S, 0.5 + S * 0.5, 0.84 - 2 * S, 0.5, 0],
      ],
    },
    R: {
      w: 0.82,
      solid: [[0, 0, 0.82, 1, [0.04, 0.3, 0, 0]]],
      holes: [[S, S * 0.85, 0.82 - 2 * S, 0.5 - S * 1.2, 0.06]],
      cuts: [
        [
          [S, 0.5 + S / 2],
          [0.4, 0.5 + S / 2],
          [0.82 - S * 1.05, 1.001],
          [S, 1.001],
        ],
        [
          [0.4 + S * 1.1, 0.5 + S / 2],
          [0.83, 0.5 + S / 2],
          [0.83, 0.9],
        ],
      ],
    },
  };
  const TRACK = 0.12;
  const wordWidth = (word) => [...word].reduce((n, ch) => n + GLYPHS[ch].w, 0) + TRACK * (word.length - 1);

  function drawWord(g, word, x, baseline, cap) {
    for (const ch of word) {
      const gl = GLYPHS[ch];
      const top = baseline - cap;
      const rr = (r) => (Array.isArray(r) ? r.map((v) => v * cap) : r * cap);
      g.fillStyle = '#fff';
      for (const [rx, ry, rw, rh, r] of gl.solid) {
        g.beginPath();
        g.roundRect(x + rx * cap, top + ry * cap, rw * cap, rh * cap, rr(r));
        g.fill();
      }
      g.fillStyle = '#000';
      for (const [rx, ry, rw, rh, r] of gl.holes) {
        g.beginPath();
        g.roundRect(x + rx * cap, top + ry * cap, rw * cap, rh * cap, rr(r));
        g.fill();
      }
      for (const poly of gl.cuts ?? []) {
        g.beginPath();
        poly.forEach(([px, py], i) => (i ? g.lineTo : g.moveTo).call(g, x + px * cap, top + py * cap));
        g.closePath();
        g.fill();
      }
      x += (gl.w + TRACK) * cap;
    }
  }

  function buildMask() {
    const c = document.createElement('canvas');
    c.width = SIZE;
    c.height = SIZE;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000';
    g.fillRect(0, 0, SIZE, SIZE);
    const lines = ['ISO', 'BAR'];
    const left = 128;
    const maxW = SIZE - left - 112;
    const cap = Math.floor(maxW / Math.max(...lines.map(wordWidth)));
    const gap = Math.round(cap * 0.22);
    const block = cap * 2 + gap;
    const top = Math.round((SIZE - block) / 2) + 8;
    drawWord(g, lines[0], left, top + cap, cap);
    drawWord(g, lines[1], left, top + cap * 2 + gap, cap);

    // Area-average 6×6 blocks onto the sample grid.
    const px = g.getImageData(0, 0, SIZE, SIZE).data;
    const raw = new Float32Array(P * P);
    for (let gy = 0; gy < P; gy++) {
      for (let gx = 0; gx < P; gx++) {
        let sum = 0;
        let count = 0;
        const x0 = Math.max(0, gx * CELL - CELL / 2);
        const y0 = Math.max(0, gy * CELL - CELL / 2);
        const x1 = Math.min(SIZE, gx * CELL + CELL / 2);
        const y1 = Math.min(SIZE, gy * CELL + CELL / 2);
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++, count++) sum += px[(y * SIZE + x) * 4];
        raw[gy * P + gx] = count ? sum / count / 255 : 0;
      }
    }
    // Three box-blur passes ≈ Gaussian, σ ≈ 15 px: the letters become mesas with steep, even slopes.
    const tmp = new Float32Array(P * P);
    const R = 2;
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < P; y++) {
        for (let x = 0; x < P; x++) {
          let s = 0;
          for (let k = -R; k <= R; k++) s += raw[y * P + Math.min(P - 1, Math.max(0, x + k))];
          tmp[y * P + x] = s / (2 * R + 1);
        }
      }
      for (let y = 0; y < P; y++) {
        for (let x = 0; x < P; x++) {
          let s = 0;
          for (let k = -R; k <= R; k++) s += tmp[Math.min(P - 1, Math.max(0, y + k)) * P + x];
          raw[y * P + x] = s / (2 * R + 1);
        }
      }
    }
    MASK.set(raw);
  }

  // ------------------------------------------------------------ terrain field
  const H = new Float32Array(P * P);
  const TERRAIN = new Float32Array(P * P);
  const FREQ = 2.6 / SIZE;

  function fieldAt(t) {
    const th = (2 * Math.PI * t) / DURATION;
    // Two noise layers travel round circles in opposite directions: the ground morphs
    // instead of panning, and t = 4 returns to exactly the same offsets as t = 0.
    const ax = 0.34 * Math.cos(th) + 11.3;
    const ay = 0.34 * Math.sin(th) + 4.7;
    const bx = 0.42 * Math.cos(-th + 1.1) + 31.9;
    const by = 0.42 * Math.sin(-th + 1.1) + 17.2;
    const k = lift(t);
    const e = erosion(t);
    let i = 0;
    for (let gy = 0; gy < P; gy++) {
      const y = gy * CELL * FREQ;
      for (let gx = 0; gx < P; gx++, i++) {
        const x = gx * CELL * FREQ;
        let n = 0.55 * vnoise(x + ax, y + ay);
        n += 0.25 * vnoise(x * 2.03 + bx, y * 2.03 + by);
        n += 0.13 * vnoise(x * 4.11 - ay * 1.7, y * 4.11 + ax * 1.7);
        n += 0.07 * vnoise(x * 8.3 + by * 2.1, y * 8.3 - bx * 2.1);
        // stretch to roughly [0, 1]
        // soft-stretch to (0, 1): tanh instead of a hard clamp, so no flat terraces
        const T = 0.5 + 0.5 * Math.tanh((n - 0.5) * 4.2);
        TERRAIN[i] = T;
        let m = MASK[i];
        if (e > 0) {
          // crumble: low ground eats the letters first
          m = m * clamp01(1.6 - e * (2.2 - 1.4 * T));
        }
        const lm = k * m;
        // letters become mesas: high, nearly flat tops with steep packed slopes
        H[i] = T * (1 - 0.62 * k) * (1 - 0.78 * lm) + 0.96 * lm;
      }
    }
  }

  // ---------------------------------------------------------- marching squares
  // Preallocated segment buffers (scratch only; contents are rewritten every frame).
  const MAXSEG = 120000;
  const SEG_THIN = new Float32Array(MAXSEG * 4);
  const SEG_INDEX = new Float32Array(MAXSEG * 4);
  const SEG_ACCENT = new Float32Array(MAXSEG * 4);
  let nThin = 0;
  let nIndex = 0;
  let nAccent = 0;

  function push(level, accentLevel, x1, y1, x2, y2) {
    let buf;
    let n;
    if (level === accentLevel) {
      buf = SEG_ACCENT;
      n = nAccent++;
    } else if (level % INDEX_EVERY === 0) {
      buf = SEG_INDEX;
      n = nIndex++;
    } else {
      buf = SEG_THIN;
      n = nThin++;
    }
    if (n >= MAXSEG) return;
    const o = n * 4;
    buf[o] = x1;
    buf[o + 1] = y1;
    buf[o + 2] = x2;
    buf[o + 3] = y2;
  }

  function contour(ph, accentLevel) {
    nThin = nIndex = nAccent = 0;
    // level j sits at height (j - ph) * DH; j is the integer identity of the line,
    // so index lines keep their identity while the phase ticks.
    for (let gy = 0; gy < N; gy++) {
      const y0 = gy * CELL;
      const y1 = y0 + CELL;
      for (let gx = 0; gx < N; gx++) {
        const i = gy * P + gx;
        const a = H[i]; // top-left
        const b = H[i + 1]; // top-right
        const c = H[i + P + 1]; // bottom-right
        const d = H[i + P]; // bottom-left
        let lo = a;
        let hi = a;
        if (b < lo) lo = b;
        if (b > hi) hi = b;
        if (c < lo) lo = c;
        if (c > hi) hi = c;
        if (d < lo) lo = d;
        if (d > hi) hi = d;
        const jStart = Math.ceil(lo / DH + ph);
        const jEnd = Math.floor(hi / DH + ph);
        if (jEnd < jStart) continue;
        const x0 = gx * CELL;
        const x1 = x0 + CELL;
        for (let j = jStart; j <= jEnd; j++) {
          const lv = (j - ph) * DH;
          const code = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
          if (code === 0 || code === 15) continue;
          // edge crossings
          const tx = x0 + ((lv - a) / (b - a)) * CELL; // top edge
          const rx = y0 + ((lv - b) / (c - b)) * CELL; // right edge (y)
          const bx = x0 + ((lv - d) / (c - d)) * CELL; // bottom edge
          const ly = y0 + ((lv - a) / (d - a)) * CELL; // left edge (y)
          switch (code) {
            case 1:
            case 14:
              push(j, accentLevel, x0, ly, bx, y1);
              break;
            case 2:
            case 13:
              push(j, accentLevel, bx, y1, x1, rx);
              break;
            case 3:
            case 12:
              push(j, accentLevel, x0, ly, x1, rx);
              break;
            case 4:
            case 11:
              push(j, accentLevel, tx, y0, x1, rx);
              break;
            case 6:
            case 9:
              push(j, accentLevel, tx, y0, bx, y1);
              break;
            case 7:
            case 8:
              push(j, accentLevel, x0, ly, tx, y0);
              break;
            case 5:
            case 10: {
              const centerHigh = (a + b + c + d) / 4 > lv;
              if ((code === 5) === centerHigh) {
                push(j, accentLevel, x0, ly, tx, y0);
                push(j, accentLevel, bx, y1, x1, rx);
              } else {
                push(j, accentLevel, x0, ly, bx, y1);
                push(j, accentLevel, tx, y0, x1, rx);
              }
              break;
            }
          }
        }
      }
    }
  }

  function strokeSegments(ctx, buf, n, width, color) {
    if (!n) return;
    ctx.beginPath();
    for (let s = 0, o = 0; s < n; s++, o += 4) {
      ctx.moveTo(buf[o], buf[o + 1]);
      ctx.lineTo(buf[o + 2], buf[o + 3]);
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  // ------------------------------------------------------------------ canvas
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d', { alpha: false });
  const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  canvas.width = Math.round(SIZE * dpr);
  canvas.height = Math.round(SIZE * dpr);

  // Sheet labels use a single-stroke plotter alphabet drawn as polylines (grid 4 × 6,
  // y down), like the lettering guides used on survey sheets. No system font is involved.
  const O_ = [
    [1, 0],
    [3, 0],
    [4, 1],
    [4, 5],
    [3, 6],
    [1, 6],
    [0, 5],
    [0, 1],
    [1, 0],
  ];
  const P_ = [
    [0, 6],
    [0, 0],
    [3, 0],
    [4, 1],
    [4, 2],
    [3, 3],
    [0, 3],
  ];
  const STROKE_FONT = {
    A: [
      [
        [0, 6],
        [0, 2],
        [2, 0],
        [4, 2],
        [4, 6],
      ],
      [
        [0, 4],
        [4, 4],
      ],
    ],
    B: [
      [
        [0, 6],
        [0, 0],
        [3, 0],
        [4, 1],
        [4, 2],
        [3, 3],
        [0, 3],
      ],
      [
        [3, 3],
        [4, 4],
        [4, 5],
        [3, 6],
        [0, 6],
      ],
    ],
    C: [
      [
        [4, 1],
        [3, 0],
        [1, 0],
        [0, 1],
        [0, 5],
        [1, 6],
        [3, 6],
        [4, 5],
      ],
    ],
    E: [
      [
        [4, 0],
        [0, 0],
        [0, 6],
        [4, 6],
      ],
      [
        [0, 3],
        [3, 3],
      ],
    ],
    H: [
      [
        [0, 0],
        [0, 6],
      ],
      [
        [4, 0],
        [4, 6],
      ],
      [
        [0, 3],
        [4, 3],
      ],
    ],
    I: [
      [
        [1, 0],
        [3, 0],
      ],
      [
        [2, 0],
        [2, 6],
      ],
      [
        [1, 6],
        [3, 6],
      ],
    ],
    M: [
      [
        [0, 6],
        [0, 0],
        [2, 3],
        [4, 0],
        [4, 6],
      ],
    ],
    N: [
      [
        [0, 6],
        [0, 0],
        [4, 6],
        [4, 0],
      ],
    ],
    O: [O_],
    P: [P_],
    R: [
      P_,
      [
        [2, 3],
        [4, 6],
      ],
    ],
    S: [
      [
        [4, 1],
        [3, 0],
        [1, 0],
        [0, 1],
        [0, 2],
        [1, 3],
        [3, 3],
        [4, 4],
        [4, 5],
        [3, 6],
        [1, 6],
        [0, 5],
      ],
    ],
    T: [
      [
        [0, 0],
        [4, 0],
      ],
      [
        [2, 0],
        [2, 6],
      ],
    ],
    U: [
      [
        [0, 0],
        [0, 5],
        [1, 6],
        [3, 6],
        [4, 5],
        [4, 0],
      ],
    ],
    Y: [
      [
        [0, 0],
        [2, 3],
        [4, 0],
      ],
      [
        [2, 3],
        [2, 6],
      ],
    ],
    0: [
      O_,
      [
        [4, 1],
        [0, 5],
      ],
    ],
    1: [
      [
        [1, 1],
        [2, 0],
        [2, 6],
      ],
      [
        [1, 6],
        [3, 6],
      ],
    ],
    2: [
      [
        [0, 1],
        [1, 0],
        [3, 0],
        [4, 1],
        [4, 2],
        [0, 6],
        [4, 6],
      ],
    ],
    3: [
      [
        [0, 1],
        [1, 0],
        [3, 0],
        [4, 1],
        [4, 2],
        [3, 3],
        [4, 4],
        [4, 5],
        [3, 6],
        [1, 6],
        [0, 5],
      ],
      [
        [1, 3],
        [3, 3],
      ],
    ],
    4: [
      [
        [3, 6],
        [3, 0],
        [0, 4],
        [4, 4],
      ],
    ],
    5: [
      [
        [4, 0],
        [0, 0],
        [0, 3],
        [3, 3],
        [4, 4],
        [4, 5],
        [3, 6],
        [1, 6],
        [0, 5],
      ],
    ],
    6: [
      [
        [3, 0],
        [1, 0],
        [0, 1],
        [0, 5],
        [1, 6],
        [3, 6],
        [4, 5],
        [4, 4],
        [3, 3],
        [0, 3],
      ],
    ],
    7: [
      [
        [0, 0],
        [4, 0],
        [1, 6],
      ],
    ],
    8: [
      [
        [1, 3],
        [0, 2],
        [0, 1],
        [1, 0],
        [3, 0],
        [4, 1],
        [4, 2],
        [3, 3],
        [1, 3],
        [0, 4],
        [0, 5],
        [1, 6],
        [3, 6],
        [4, 5],
        [4, 4],
        [3, 3],
      ],
    ],
    9: [
      [
        [4, 3],
        [1, 3],
        [0, 2],
        [0, 1],
        [1, 0],
        [3, 0],
        [4, 1],
        [4, 5],
        [3, 6],
        [1, 6],
      ],
    ],
    '.': [
      [
        [2, 5.5],
        [2, 6],
      ],
    ],
    '+': [
      [
        [2, 1.5],
        [2, 4.5],
      ],
      [
        [0.5, 3],
        [3.5, 3],
      ],
    ],
    '/': [
      [
        [0, 6],
        [4, 0],
      ],
    ],
    '\u2014': [
      [
        [-0.5, 3],
        [4.5, 3],
      ],
    ],
    '\u00B7': [
      [
        [1.8, 3],
        [2.2, 3],
      ],
    ],
    ' ': [],
  };
  const LABEL_UNIT = 13 / 6; // 13 px cap height
  const ADVANCE = 6; // 4 units of glyph + 2 of spacing
  const measureLabel = (text) => (text.length * ADVANCE - 2) * LABEL_UNIT;

  function strokeLabel(text, x, yMiddle) {
    const u = LABEL_UNIT;
    const top = yMiddle - 3 * u;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    [...text].forEach((ch, i) => {
      for (const line of STROKE_FONT[ch] ?? []) {
        line.forEach(([px, py], j) => (j ? ctx.lineTo : ctx.moveTo).call(ctx, x + (i * ADVANCE + px) * u, top + py * u));
      }
    });
    ctx.stroke();
  }

  function sheetFrame(t, beat) {
    // Survey-sheet furniture: inset frame, ticks every 60 px, four corner labels.
    const m = 48;
    ctx.lineWidth = 1;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.rect(m + 0.5, m + 0.5, SIZE - 2 * m - 1, SIZE - 2 * m - 1);
    for (let p = 120; p < SIZE - m; p += 60) {
      const len = p % 180 === 0 ? 10 : 5;
      ctx.moveTo(p + 0.5, m);
      ctx.lineTo(p + 0.5, m + len);
      ctx.moveTo(p + 0.5, SIZE - m);
      ctx.lineTo(p + 0.5, SIZE - m - len);
      ctx.moveTo(m, p + 0.5);
      ctx.lineTo(m + len, p + 0.5);
      ctx.moveTo(SIZE - m, p + 0.5);
      ctx.lineTo(SIZE - m - len, p + 0.5);
    }
    ctx.stroke();
    // label plates keep text off the contours
    const label = (text, x, y, align) => {
      const w = measureLabel(text);
      const left = align === 'right' ? x - w : x;
      ctx.fillStyle = PAPER;
      ctx.fillRect(left - 10, y - 12, w + 20, 24);
      ctx.strokeStyle = INK;
      strokeLabel(text, left, y);
    };
    label('ISOBAR TYPE', m + 22, m, 'left');
    label('CONTOUR \u2014 SHEET 01', SIZE - m - 22, m, 'right');
    label(`120 BPM \u00B7 BEAT ${beat + 1}/8`, m + 22, SIZE - m, 'left');
    label(`T+${t.toFixed(2)} S`, SIZE - m - 22, SIZE - m, 'right');
  }

  function render(t) {
    const beat = Math.min(BEATS - 1, Math.floor(t / SPB + 1e-6));
    fieldAt(t);
    const ph = phase(t);

    // Beat accents (the only use of vermilion), each held for exactly one beat:
    //   beat 1 → the survey datum (an index contour in open terrain)
    //   beat 5 → the contour that outlines the resolved letters
    let accentLevel = -9999;
    let accentW = 0;
    if (beat === 0) {
      accentLevel = Math.round(0.5 / DH + ph);
      accentLevel -= ((accentLevel % INDEX_EVERY) + INDEX_EVERY) % INDEX_EVERY; // snap to an index line
      accentW = 1.6 + 2.4 * Math.exp(-t / 0.12);
    } else if (beat === 4) {
      accentLevel = Math.round(0.62 / DH + ph);
      accentW = 2.2 + 2.6 * Math.exp(-(t - beatTime(4)) / 0.12);
    }
    contour(ph, accentLevel);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    strokeSegments(ctx, SEG_THIN, Math.min(nThin, MAXSEG), 0.9, INK);
    strokeSegments(ctx, SEG_INDEX, Math.min(nIndex, MAXSEG), 1.9, INK);
    strokeSegments(ctx, SEG_ACCENT, Math.min(nAccent, MAXSEG), accentW, ACCENT);
    sheetFrame(t, beat);
  }

  function seek(t) {
    let tt = Number(t) || 0;
    tt = ((tt % DURATION) + DURATION) % DURATION;
    // snap to the nearest 1/1000 s so seek(t) and seek(t + 4) agree bit-for-bit
    tt = Math.round(tt * 1000) / 1000;
    if (tt >= DURATION) tt = 0;
    render(tt);
  }

  buildMask();
  window.DURATION = DURATION;
  window.FPS = FPS;
  window.seek = seek;
  window.ready = true;

  // ------------------------------------------------------------------ page UI
  const params = new URLSearchParams(location.search);
  const still = params.get('still') === '1';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const STILL_T = 2.0;

  const playBtn = document.getElementById('play');
  const playLabel = document.getElementById('play-label');
  const scrub = document.getElementById('scrub');
  const timeOut = document.getElementById('time');
  const beatOut = document.getElementById('beat-text');
  const pips = Array.from(document.querySelectorAll('.beats li'));

  let playing = false;
  let startStamp = 0;
  let offset = STILL_T;
  let current = STILL_T;
  let raf = 0;

  function show(t) {
    current = t;
    seek(t);
    const beat = Math.min(BEATS - 1, Math.floor((((t % DURATION) + DURATION) % DURATION) / SPB + 1e-6));
    scrub.value = t.toFixed(3);
    timeOut.textContent = `${t.toFixed(2)} s`;
    scrub.setAttribute('aria-valuetext', `${t.toFixed(2)} seconds, beat ${beat + 1} of 8`);
    beatOut.textContent = `Beat ${beat + 1} of 8`;
    for (let i = 0; i < pips.length; i++) pips[i].classList.toggle('on', i === beat);
  }

  function tick(now) {
    const t = (offset + (now - startStamp) / 1000) % DURATION;
    show(t);
    raf = requestAnimationFrame(tick);
  }

  function setPlaying(on) {
    if (on === playing) return;
    playing = on;
    playBtn.setAttribute('aria-pressed', String(on));
    playLabel.textContent = on ? 'Pause' : 'Play';
    if (on) {
      offset = current;
      startStamp = performance.now();
      raf = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(raf);
    }
  }

  playBtn.addEventListener('click', () => setPlaying(!playing));
  // Step to the previous / next beat line (15 frames), wrapping round the loop.
  const stepBeat = (dir) => {
    setPlaying(false);
    const target = (((dir > 0 ? Math.floor(current / SPB + 1e-6) + 1 : Math.ceil(current / SPB - 1e-6) - 1) % BEATS) + BEATS) % BEATS;
    show(target * SPB);
  };
  document.getElementById('prev').addEventListener('click', () => stepBeat(-1));
  document.getElementById('next').addEventListener('click', () => stepBeat(1));
  scrub.addEventListener('input', () => {
    setPlaying(false);
    show(Number(scrub.value));
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) {
      cancelAnimationFrame(raf);
      offset = current;
    } else if (!document.hidden && playing) {
      startStamp = performance.now();
      raf = requestAnimationFrame(tick);
    }
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) setPlaying(false);
  });

  show(STILL_T);
  if (still) {
    document.documentElement.classList.add('is-still');
  } else if (!reduce.matches) {
    offset = 0;
    current = 0;
    setPlaying(true);
  }
})();
