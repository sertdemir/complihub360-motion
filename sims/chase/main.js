// Chasing Tuesday · Lauf-Probe v2: echte Bewegungsdaten (CMU Motion Capture, Seitenansicht)
// auf einer gezeichneten Vektor-Figur mit Gesichtsebenen. render(t) ist rein in t.
import serifUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-600-normal.woff2';
import {C, clamp01, easeInOut, easeOut, prog, loadFont, boot} from '../trailer-kit/kit.js';
import TL from './timeline.json';
import MC from './mocap.json';

const E = TL.ev;
const W = 1920, H = 1080, GROUND = 930, HP = 600;
const JI = Object.fromEntries(MC.joints.map((n, i) => [n, i]));
const rnd = (i, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const back = (x) => {
  x = clamp01(x);
  return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
};
const SKIN = '#e8b792', SKIN_D = '#d39e79', HAIR = '#2a2933', PULL = '#177060', PULL_D = '#0f5145', PULL_L = '#1b7e6c', TROU = '#243556', TROU_D = '#182540', SHOE = '#4a342c', SHOE_D = '#33241f';

const setup = async () => {
  await loadFont('IBM Plex Serif', serifUrl, {weight: '600'});
  const app = document.getElementById('app');
  app.style.cssText = 'position:fixed;inset:0;background:#021a17;';
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  app.appendChild(cv);
  const g = cv.getContext('2d');
  const NJ = MC.joints.length;

  // ── Bewegungsdaten ────────────────────────────────────────────────────────
  /** Pose eines Clips bei Bild f (gebrochen), Lauf als Schleife. v = Tempo in Körperhöhen/s. */
  const sample = (name, f) => {
    const c = MC[name];
    const loop = name === 'run';
    let f0, f1, k, v;
    if (loop) {
      f = ((f % c.n) + c.n) % c.n;
      f0 = Math.floor(f); f1 = (f0 + 1) % c.n; k = f - f0;
      v = (c.hx[1] - c.hx[0]) * 60;
    } else {
      f = Math.min(c.n - 1.001, Math.max(1, f));
      f0 = Math.floor(f); f1 = f0 + 1; k = f - f0;
      v = (c.hx[f1] - c.hx[f0]) * 60;
    }
    const x = new Array(NJ), y = new Array(NJ);
    for (let i = 0; i < NJ; i++) { x[i] = lerp(c.x[f0][i], c.x[f1][i], k); y[i] = lerp(c.y[f0][i], c.y[f1][i], k); }
    return {x, y, v};
  };
  const mixPose = (A, B, k) => ({x: A.x.map((a, i) => lerp(a, B.x[i], k)), y: A.y.map((a, i) => lerp(a, B.y[i], k)), v: lerp(A.v, B.v, k)});
  const diff = (A, B) => A.x.reduce((s, a, i) => s + Math.abs(a - B.x[i]) + Math.abs(A.y[i] - B.y[i]), 0);
  // Laufphase so legen, dass sie beim Übergang zum Abbremsen passt
  const stop1 = sample('stop', 1);
  let runAt = 0, best = 1e9;
  for (let f = 0; f < MC.run.n; f++) { const d = diff(sample('run', f), stop1); if (d < best) { best = d; runAt = f; } }
  const runOff = runAt - E.brake * 60;
  const apexF = MC.jump.y.reduce((m, r, i) => (r[0] > MC.jump.y[m][0] ? i : m), 0);
  const SEG = [
    {clip: 'run', t0: -1, f0: runOff - 60, fade: 0},
    {clip: 'stop', t0: E.brake, f0: 1, fade: 0.22},
    {clip: 'jump', t0: E.crouch, f0: apexF - (E.apex - E.crouch) * 60, fade: 0.3},
    {clip: 'start', t0: E.go, f0: E.startFrame, fade: 0.35},
  ];
  const body = (t) => {
    let i = 0;
    while (i + 1 < SEG.length && t >= SEG[i + 1].t0) i++;
    const s = SEG[i];
    let P = sample(s.clip, s.f0 + (t - s.t0) * 60);
    if (i > 0 && t - s.t0 < s.fade) {
      const p = SEG[i - 1];
      P = mixPose(sample(p.clip, p.f0 + (t - p.t0) * 60), P, sm((t - s.t0) / s.fade));
    }
    return P;
  };
  const NF = Math.ceil(TL.duration * 60) + 4;
  const DIST = new Float32Array(NF + 1);
  for (let f = 0; f < NF; f++) DIST[f + 1] = DIST[f] + (body((f + 0.5) / 60).v * HP) / 60;
  const dist = (t) => { const f = clamp01(t / (NF / 60)) * NF, i = Math.min(NF - 1, Math.floor(f)); return lerp(DIST[i], DIST[i + 1], f - i); };

  // ── Zeichenhelfer ─────────────────────────────────────────────────────────
  const capsule = (a, b, ra, rb, col) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(a[0] + nx * ra, a[1] + ny * ra);
    g.lineTo(b[0] + nx * rb, b[1] + ny * rb);
    g.lineTo(b[0] - nx * rb, b[1] - ny * rb);
    g.lineTo(a[0] - nx * ra, a[1] - ny * ra);
    g.fill();
    g.beginPath(); g.arc(a[0], a[1], ra, 0, 7); g.fill();
    g.beginPath(); g.arc(b[0], b[1], rb, 0, 7); g.fill();
  };
  const ik = (s, tg, l1, l2) => {
    let dx = tg[0] - s[0], dy = tg[1] - s[1];
    const d0 = Math.hypot(dx, dy) || 1, d = Math.min(l1 + l2 - 1, Math.max(Math.abs(l1 - l2) + 1, d0));
    dx *= d / d0; dy *= d / d0;
    const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), base = Math.atan2(dy, dx);
    const e1 = [s[0] + l1 * Math.cos(base + a), s[1] + l1 * Math.sin(base + a)], e2 = [s[0] + l1 * Math.cos(base - a), s[1] + l1 * Math.sin(base - a)];
    const el = e1[1] - e1[0] * 0.35 > e2[1] - e2[0] * 0.35 ? e1 : e2; // Ellbogen unten und hinten
    return {el, wr: [s[0] + dx, s[1] + dy]};
  };

  // ── Gesicht: Ausdruck als Parametersatz ───────────────────────────────────
  const FACE = {
    effort: {brow: 0.12, up: 0, open: 0.4, smile: 0, eye: 1, happy: 0},
    eager: {brow: 0.3, up: 0.15, open: 0.55, smile: 0.8, eye: 1.2, happy: 0},
    joy: {brow: -0.25, up: 0.7, open: 1, smile: 1, eye: 1, happy: 1},
    shock: {brow: -0.4, up: 1.2, open: 0.85, smile: -0.5, eye: 1.5, happy: 0},
    set: {brow: 0.38, up: 0, open: 0.12, smile: 0.15, eye: 1, happy: 0},
  };
  const face = (t) => {
    const seq = [['effort', -1], ['eager', E.sprint], ['joy', E.catch], ['shock', E.escape + 0.06], ['set', E.go + 0.25]];
    let F = {...FACE.effort};
    for (let i = 1; i < seq.length; i++) {
      const k = sm((t - seq[i][1]) / 0.18), B = FACE[seq[i][0]];
      if (k > 0) for (const key in F) F[key] = lerp(F[key], B[key], k);
    }
    if (t < E.sprint) F.open += 0.22 * Math.sin(t * 16); // Atmen im Lauftakt
    const bl = (t + 0.4) % 2.3;
    if (bl < 0.1 && F.happy < 0.5 && F.eye < 1.3) F.eye *= 0.12;
    return F;
  };
  const drawHead = (c, ang, F, gaze) => {
    const u = HP * 1.42;
    g.save();
    g.translate(c[0], c[1]);
    g.rotate(ang);
    g.scale(u, u);
    g.fillStyle = SKIN;
    g.beginPath(); g.ellipse(0, 0, 0.058, 0.066, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(0.013, 0.034, 0.044, 0.04, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(0.05, -0.016); g.quadraticCurveTo(0.082, 0.008, 0.074, 0.016); g.quadraticCurveTo(0.064, 0.024, 0.048, 0.02); g.fill();
    g.fillStyle = SKIN_D;
    g.beginPath(); g.ellipse(-0.012, 0.008, 0.012, 0.018, 0, 0, 7); g.fill();
    g.fillStyle = HAIR;
    g.beginPath();
    g.moveTo(0.052, -0.034);
    g.bezierCurveTo(0.056, -0.09, -0.028, -0.1, -0.06, -0.052);
    g.bezierCurveTo(-0.08, -0.02, -0.072, 0.026, -0.052, 0.042);
    g.quadraticCurveTo(-0.034, 0.012, -0.03, -0.016);
    g.quadraticCurveTo(0.004, -0.04, 0.052, -0.034);
    g.fill();
    // Auge
    const ex = 0.031, ey = -0.012;
    if (F.happy > 0.5) {
      g.strokeStyle = HAIR; g.lineWidth = 0.006; g.lineCap = 'round';
      g.beginPath(); g.arc(ex, ey + 0.006, 0.011, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    } else {
      g.fillStyle = '#fff';
      g.beginPath(); g.ellipse(ex, ey, 0.0115, 0.013 * Math.min(1.25, F.eye), 0, 0, 7); g.fill();
      if (F.eye > 0.3) {
        g.fillStyle = '#1b1b22';
        g.beginPath(); g.arc(ex + 0.002 + Math.cos(gaze) * 0.0055, ey + Math.sin(gaze) * 0.006, 0.0058, 0, 7); g.fill();
      }
    }
    // Braue
    g.save();
    g.translate(ex + 0.002, ey - 0.024 - F.up * 0.011);
    g.rotate(F.brow);
    g.strokeStyle = HAIR; g.lineWidth = 0.0075; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-0.014, 0); g.quadraticCurveTo(0, -0.004, 0.014, 0); g.stroke();
    g.restore();
    // Mund
    const mx = 0.034, my = 0.04, w = 0.034 - 0.008 * Math.max(0, -F.smile), cy = -F.smile * 0.009, o = Math.max(0, F.open);
    g.beginPath();
    g.moveTo(mx - w / 2, my + cy);
    g.quadraticCurveTo(mx, my + F.smile * 0.004 - (F.smile < 0 ? o * 0.012 : 0), mx + w / 2, my + cy);
    g.quadraticCurveTo(mx, my + F.smile * 0.014 + o * 0.034, mx - w / 2, my + cy);
    if (o > 0.14) {
      g.fillStyle = '#6a2320'; g.fill();
      if (F.smile > 0.3) { g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(mx - w, my + cy - 0.004, w * 2, 0.011); g.restore(); }
    } else { g.strokeStyle = '#8a4a3c'; g.lineWidth = 0.005; g.lineCap = 'round'; g.stroke(); }
    g.restore();
  };

  /** Zeichnet die Figur. hold: {near, far, wN, wF} Zielpunkte der Hände mit Gewicht. look: Blickziel. */
  const figure = (t, X0, hold, look) => {
    const P = body(t);
    const pt = (n) => [X0 + P.x[JI[n]] * HP, GROUND - P.y[JI[n]] * HP];
    const hip = pt('hip'), ch = pt('sp3'), nk = pt('neck'), hd = pt('head'), top = pt('top');
    const air = Math.min(P.y[JI.teR], P.y[JI.teL], P.y[JI.anR], P.y[JI.anL]);
    g.fillStyle = 'rgba(0,0,0,0.28)';
    g.beginPath(); g.ellipse(hip[0] + 6, GROUND + 6, 130 - air * 300, 15 - air * 30, 0, 0, 7); g.fill();
    const arm = (s, col, tg, w) => {
      const sh = pt('sh' + s), el0 = pt('el' + s), wr0 = pt('wr' + s);
      let el = el0, wr = wr0;
      if (w > 0.001) {
        const l1 = Math.hypot(el0[0] - sh[0], el0[1] - sh[1]) * 1.04, l2 = Math.hypot(wr0[0] - el0[0], wr0[1] - el0[1]) * 1.06;
        const r = ik(sh, [lerp(wr0[0], tg[0], w), lerp(wr0[1], tg[1], w)], Math.max(l1, 0.15 * HP), Math.max(l2, 0.14 * HP));
        el = [lerp(el0[0], r.el[0], w), lerp(el0[1], r.el[1], w)]; wr = r.wr;
      }
      const d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, hx = (wr[0] - el[0]) / d, hy = (wr[1] - el[1]) / d;
      capsule([wr[0] + hx * 4, wr[1] + hy * 4], [wr[0] + hx * 30, wr[1] + hy * 30], 17, 15, col === PULL_D ? SKIN_D : SKIN);
      capsule(sh, el, 31, 26, col);
      capsule(el, wr, 26, 20, col);
      return [wr[0] + hx * 22, wr[1] + hy * 22];
    };
    const leg = (s, col, shoe) => {
      const hj = pt('hj' + s), kn = pt('kn' + s), an = pt('an' + s), to = pt('to' + s), te = pt('te' + s);
      capsule(an, [lerp(to[0], te[0], 0.7), lerp(to[1], te[1], 0.7) + 4], 21, 15, shoe);
      capsule([lerp(hip[0], hj[0], 0.5), hj[1] + 6], kn, 44, 31, col);
      capsule(kn, an, 31, 21, col);
    };
    const handF = arm('L', PULL_D, hold.far, hold.wF);
    leg('L', TROU_D, SHOE_D);
    leg('R', TROU, SHOE);
    capsule([hip[0], hip[1] + 4], [lerp(hip[0], ch[0], 0.4), lerp(hip[1], ch[1], 0.4)], 50, 54, TROU);
    capsule([lerp(hip[0], ch[0], 0.22), lerp(hip[1], ch[1], 0.22)], ch, 56, 64, PULL);
    capsule(ch, nk, 64, 40, PULL);
    capsule([nk[0] + 6, nk[1] - 8], [hd[0] + 4, hd[1]], 26, 22, '#f4f6f5');
    capsule([nk[0] + 4, nk[1] - 22], hd, 21, 20, SKIN);
    const hc = [lerp(hd[0], top[0], 0.55) + 6, lerp(hd[1], top[1], 0.55)];
    const tilt = Math.atan2(top[0] - hd[0], hd[1] - top[1]);
    const pitch = Math.atan2(look[1] - hc[1], look[0] - hc[0]);
    const ang = tilt * 0.6 + Math.max(-0.5, Math.min(0.55, pitch)) * 0.5 * look[2];
    drawHead(hc, ang, face(t), pitch - ang);
    const handN = arm('R', PULL_L, hold.near, hold.wN);
    return {hip, ch, top, hc, handN, handF, P};
  };

  const BW = 200, BH = 140;
  const block = (txt, x, y, a = 0, sx = 1, sy = 1, alpha = 1) => {
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.rotate(a);
    g.scale(sx, sy);
    g.fillStyle = '#b9c9c5';
    g.beginPath();
    g.roundRect(-BW / 2 + 9, -BH + 10, BW, BH, 22);
    g.fill();
    g.fillStyle = '#fbfcfb';
    g.beginPath();
    g.roundRect(-BW / 2, -BH, BW, BH, 22);
    g.fill();
    g.fillStyle = C.ink;
    g.font = '600 78px "IBM Plex Serif"';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(txt, 0, -BH / 2 + 4);
    g.restore();
  };
  /** Hüpfender Block: liefert Lage aus Strecke und Takt, zeichnet Nachbilder. */
  const hopper = (txt, x, t, period, h, ph = 0) => {
    for (let k = 2; k >= 0; k--) {
      const tt = t - k * 0.035;
      const f = (((tt + ph) / period) % 1 + 1) % 1;
      const air = Math.sin(Math.PI * f);
      const sq = f < 0.12 ? 1 - f / 0.12 : f > 0.88 ? (f - 0.88) / 0.12 : 0;
      block(txt, x - k * 16, GROUND - air * h, Math.sin(f * Math.PI * 2) * 0.16, 1 + 0.2 * sq - 0.06 * air, 1 - 0.22 * sq + 0.1 * air, k ? 0.16 / k : 1);
    }
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.beginPath();
    g.ellipse(x, GROUND + 8, 70, 10, 0, 0, 7);
    g.fill();
  };

  const scenery = (d, t) => {
    const gr = g.createRadialGradient(W * 0.5, H * 0.45, 100, W * 0.5, H * 0.45, 1300);
    gr.addColorStop(0, '#0c463d');
    gr.addColorStop(0.55, '#06302a');
    gr.addColorStop(1, '#021a17');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    const layerOf = (par, tile, draw) => {
      const off = d * par;
      const i0 = Math.floor(off / tile) - 1;
      for (let i = i0; i < i0 + Math.ceil(W / tile) + 3; i++) draw(i, i * tile - off);
    };
    // fern: Aktenschränke
    layerOf(0.18, 420, (i, x) => {
      const h = 300 + rnd(i, 1) * 260, w = 190 + rnd(i, 2) * 90;
      g.fillStyle = '#0a3a33';
      g.beginPath();
      g.roundRect(x, GROUND - 60 - h, w, h, 14);
      g.fill();
      g.fillStyle = '#0d443c';
      for (let k = 0; k < Math.floor(h / 86); k++) g.fillRect(x + 20, GROUND - 60 - h + 22 + k * 86, w - 40, 6);
    });
    // Mitte: Schreibtische mit Lampenlicht und Kalenderblätter in der Luft
    layerOf(0.45, 760, (i, x) => {
      g.fillStyle = '#0f4f45';
      g.beginPath();
      g.roundRect(x, GROUND - 190, 360, 22, 8);
      g.fill();
      g.fillRect(x + 26, GROUND - 170, 14, 150);
      g.fillRect(x + 320, GROUND - 170, 14, 150);
      g.beginPath();
      g.roundRect(x + 120, GROUND - 330, 170, 112, 12);
      g.fill();
      g.fillStyle = 'rgba(190,230,220,0.16)';
      g.beginPath();
      g.roundRect(x + 132, GROUND - 318, 146, 88, 6);
      g.fill();
      const px = x + 480 + rnd(i, 3) * 120, py = 250 + rnd(i, 4) * 260 + Math.sin(t * 1.3 + i) * 16;
      g.save();
      g.translate(px, py);
      g.rotate(Math.sin(t * 0.9 + i * 2) * 0.3 + rnd(i, 5));
      g.fillStyle = 'rgba(251,252,251,0.16)';
      g.fillRect(-34, -44, 68, 88);
      g.restore();
    });
    // Boden
    g.fillStyle = '#083a33';
    g.fillRect(0, GROUND - 22, W, H);
    g.fillStyle = '#0b463d';
    g.fillRect(0, GROUND - 22, W, 5);
    layerOf(1, 300, (i, x) => {
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.beginPath();
      g.moveTo(x, GROUND + 40);
      g.lineTo(x + 130, GROUND + 40);
      g.lineTo(x + 70, H);
      g.lineTo(x - 90, H);
      g.fill();
    });
  };

  const render = (t) => {
    const d = dist(t), v = body(t).v * HP;
    scenery(d, t);
    const heroX = 640 + 130 * easeInOut(prog(t, E.sprint, 0.9)) - 90 * easeInOut(prog(t, E.go, 1.4));
    // Tempostriche
    const sl = clamp01((v - 500) / 500);
    for (let i = 0; i < 9; i++) {
      const y = 380 + rnd(i, 21) * 430;
      const ph = (t * (1.6 + rnd(i, 22)) + rnd(i, 23)) % 1;
      g.fillStyle = `rgba(255,255,255,${0.16 * sl * Math.sin(ph * Math.PI)})`;
      g.fillRect(heroX - 200 - ph * 560 - rnd(i, 24) * 200, y, 150 + rnd(i, 25) * 160, 5);
    }
    // Staub bei jedem Aufsetzen eines Fußes (aus den Bewegungsdaten gelesen)
    for (let k = 1; k < 26; k++) {
      const tt = Math.round(t * 60 - k) / 60;
      if (tt < 0.05) break;
      const A = body(tt), B = body(tt - 1 / 60);
      for (const s of ['teR', 'teL']) {
        if (A.y[JI[s]] < 0.035 && B.y[JI[s]] >= 0.035 && A.v > 0.6) {
          const age = t - tt, x = heroX + A.x[JI[s]] * HP - (d - dist(tt));
          for (let j = 0; j < 3; j++) {
            g.fillStyle = `rgba(220,240,235,${0.3 * (1 - age / 0.43)})`;
            g.beginPath();
            g.arc(x - j * 22 - age * 60, GROUND - 6 - j * 8 - age * 40 * (j + 1) * 0.4, 10 + age * 44 - j * 2, 0, 7);
            g.fill();
          }
        }
      }
    }
    // Bremsstaub
    const bk = prog(t, E.brake + 0.25, 1.0);
    if (bk > 0 && bk < 1) for (let j = 0; j < 7; j++) {
      g.fillStyle = `rgba(220,240,235,${0.3 * (1 - bk)})`;
      g.beginPath();
      g.arc(heroX + 110 + j * 26 + bk * 80 * rnd(j, 31), GROUND - 10 - rnd(j, 32) * 40 * bk - j * 3, 14 + bk * 46 * (0.5 + rnd(j, 33)), 0, 7);
      g.fill();
    }

    // Mittwoch überholt von hinten, während er jubelt
    const wx = -200 + (t - E.wed) * 980;

    // Dienstag: wo ist die Box? (Mitte der Box)
    const P0 = body(t), chest = [heroX + P0.x[JI.sp3] * HP, GROUND - P0.y[JI.sp3] * HP], topP = [heroX + P0.x[JI.top] * HP, GROUND - P0.y[JI.top] * HP];
    const lift = sm((t - (E.apex - 0.5)) / 0.36);
    const heldC = [lerp(chest[0] + 190, topP[0] + 30, lift), lerp(chest[1] - 6, topP[1] - 120, lift)];
    const gap = 600 - 340 * easeInOut(prog(t, E.sprint, E.catch - E.sprint)) + Math.sin(t * 2.2) * 40;
    const hopF = ((t / 0.4) % 1), hopC = [heroX + gap, GROUND - Math.sin(Math.PI * hopF) * 130 - BH / 2];
    const kc = sm((t - (E.catch - 0.14)) / 0.14);
    const u = t - E.escape, fall = clamp01(u / 0.5);
    let boxC, boxA = 0, mode;
    if (t < E.catch - 0.14) { boxC = hopC; mode = 'hop'; }
    else if (t < E.escape) { boxC = [lerp(hopC[0], heldC[0], kc), lerp(hopC[1], heldC[1], kc)]; boxA = -0.08 * kc + Math.sin(clamp01((t - E.escape + 0.45) / 0.45) * Math.PI * 5) * 0.15; mode = 'held'; }
    else if (fall < 1) { boxC = [heldC[0] + fall * 330, lerp(heldC[1], GROUND - BH / 2, fall * fall) - Math.sin(fall * Math.PI) * 120]; boxA = fall * 4.6; mode = 'fly'; }
    else { boxC = [heroX + 360 + (u - 0.5) * 760 - (d - dist(E.escape + 0.5)), GROUND - BH / 2 - Math.abs(Math.sin((u - 0.5) / 0.36 * Math.PI)) * 120]; mode = 'run'; }

    const reach = sm((t - (E.sprint + 0.15)) / 0.7);
    const rel = 1 - sm((t - E.escape) / 0.3);
    const hold = {
      near: [boxC[0] - 70, boxC[1] + 30], far: [boxC[0] + 20, boxC[1] + 44],
      wN: (t < E.escape ? reach : 1) * rel * (mode === 'hop' ? 0.85 : 1), wF: sm((t - (E.catch - 0.1)) / 0.25) * rel,
    };
    const lookW = t > E.wed + 0.55 && t < E.escape ? 0.4 : 1;
    if (t > E.wed) hopper('WED', wx, t, 0.36, 110, 0.1);
    if (mode === 'hop') hopper('TUE', hopC[0], t, 0.4, 130);
    if (mode === 'held') block('TUE', boxC[0], boxC[1] + BH / 2, boxA);
    const fig = figure(t, heroX, hold, [boxC[0], boxC[1], lookW]);
    if (mode === 'fly') block('TUE', boxC[0], boxC[1] + BH / 2, boxA);
    if (mode === 'run') hopper('TUE', boxC[0], t, 0.36, 120, -(E.escape + 0.5));
    // „!“ beim Stutzen
    const ex = Math.sin(clamp01((t - E.escape - 0.05) / 0.65) * Math.PI);
    if (ex > 0.01) {
      g.save();
      g.translate(fig.hc[0] + 40, fig.hc[1] - 130 - ex * 16);
      g.scale(back(ex), back(ex));
      g.fillStyle = '#fbfcfb';
      g.font = '600 110px "IBM Plex Serif"';
      g.textAlign = 'center';
      g.fillText('!', 0, 0);
      g.restore();
    }
  };
  return render;
};

boot(TL, await setup());
