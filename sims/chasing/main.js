// „Chasing Tuesday“ — Zeichentrick-Fassung in drei Akten (Storyboard, überall Variante A).
// Körperbewegung aus Motion-Capture-Daten (CMU, Seitenansicht, siehe scripts/mocap),
// Figuren als Vektorformen mit Gesichtsebenen. Bis der Schweif kommt, gibt es kein Gold.
// render(t) ist rein in t; jede Zeit steht in timeline.json.
import serifUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-500-normal.woff2';
import serifBoldUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-600-normal.woff2';
import monoUrl from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2';
import {CLOSE} from '../../videos/trailer-provider/copy.ts';
import {CLAIM, MARK_ARC, MARK_ARC_LOWER, MARK_SWOOSH, WORDMARK_GOLD, WORDMARK_INK} from '../../src/brand/logo-paths.ts';
import {globusPfad, RUHE_LAENGE, UMLAUF_SEKUNDEN} from '../../src/brand/globe-spin.ts';
import {C, clamp01, easeInOut, easeOut, prog, loadFont, boot} from '../trailer-kit/kit.js';
import TL from './timeline.json';
import kopfUrl from '../trailer-kit/art/rig/mann-clean/kopf.png';
import rumpfUrl from '../trailer-kit/art/rig/mann-clean/rumpf.png';
import oberarmUrl from '../trailer-kit/art/rig/mann-clean/oberarm.png';
import unterarmUrl from '../trailer-kit/art/rig/mann-clean/unterarm.png';
import oberschenkelUrl from '../trailer-kit/art/rig/mann-clean/oberschenkel.png';
import unterschenkelUrl from '../trailer-kit/art/rig/mann-clean/unterschenkel.png';
// Originalteile aus dem Figuren-Set: Rahmen im Teile-Bogen, Anfangs- und Endgelenk (Bogen-Pixel)
import mKopf1 from '../trailer-kit/art/rig/mann2/kopf-1.png';
import mKopf2 from '../trailer-kit/art/rig/mann2/kopf-2.png';
import mKopf3 from '../trailer-kit/art/rig/mann2/kopf-3.png';
import mKopf4 from '../trailer-kit/art/rig/mann2/kopf-4.png';
import mKopf5 from '../trailer-kit/art/rig/mann2/kopf-5.png';
import mKopf6 from '../trailer-kit/art/rig/mann2/kopf-6.png';
import mHand1 from '../trailer-kit/art/rig/mann2/hand-1.png';
import mHand2 from '../trailer-kit/art/rig/mann2/hand-2.png';
import mHand3 from '../trailer-kit/art/rig/mann2/hand-3.png';
import mHand4 from '../trailer-kit/art/rig/mann2/hand-4.png';
import mSchuh from '../trailer-kit/art/rig/mann2/schuh-1.png';
import fRumpf from '../trailer-kit/art/rig/frau/rumpf.png';
import fOberarm from '../trailer-kit/art/rig/frau/oberarm.png';
import fUnterarm from '../trailer-kit/art/rig/frau/unterarm.png';
import fOberschenkel from '../trailer-kit/art/rig/frau/oberschenkel.png';
import fUnterschenkel from '../trailer-kit/art/rig/frau/unterschenkel.png';
import fKopf1 from '../trailer-kit/art/rig/frau/kopf-1.png';
import fKopf2 from '../trailer-kit/art/rig/frau/kopf-2.png';
import fKopf3 from '../trailer-kit/art/rig/frau/kopf-3.png';
import fKopf4 from '../trailer-kit/art/rig/frau/kopf-4.png';

const SET = {
  kopf: {url: kopfUrl, box: [298, 38, 460, 253], a: [372, 222], b: [372, 40]},
  rumpf: {url: rumpfUrl, box: [525, 28, 675, 392], a: [600, 350], b: [592, 74], sh: [586, 120]},
  oberarm: {url: oberarmUrl, box: [737, 58, 863, 248], a: [781, 102], b: [783, 232]},
  unterarm: {url: unterarmUrl, box: [887, 161, 1047, 392], a: [927, 203], b: [988, 306]},
  oberschenkel: {url: oberschenkelUrl, box: [316, 366, 429, 632], a: [372, 418], b: [372, 588]},
  unterschenkel: {url: unterschenkelUrl, box: [553, 455, 696, 730], a: [603, 502], b: [600, 690]},
};
// Köpfe je Ausdruck: Rahmen im Bogen, Halsansatz a und Scheitel b relativ zum Rahmen
const head = (url, x, y, w, h, ax, ay) => ({url, box: [x, y, x + w, y + h], a: [x + ax, y + ay], b: [x + ax, y + 4]});
const MB = [[195, 44], [552, 44], [909, 44], [195, 394], [551, 394], [909, 394]];
const MK = [mKopf1, mKopf2, mKopf3, mKopf4, mKopf5, mKopf6].map((u, i) => head(u, MB[i][0], MB[i][1], 241, 324, 120, 286));
const FB = [[337, 38], [737, 38], [337, 395], [737, 395]];
const FK = [fKopf1, fKopf2, fKopf3, fKopf4].map((u, i) => head(u, FB[i][0], FB[i][1], 270, 336, 143, 312));
const SETS = {
  mann: {
    ...SET, k: 1, headS: 0.37, handS: 0.28,
    heads: {effort: MK[0], set: MK[1], eager: MK[5], joy: MK[2], shock: MK[3], awe: MK[3], tired: MK[4], wonder: MK[5], happy: MK[5], kind: MK[5]},
    hands: {
      open: {url: mHand1, box: [64, 140, 366, 280], a: [80, 205], b: [345, 212]},
      grip: {url: mHand2, box: [399, 134, 668, 300], a: [412, 183], b: [640, 225]},
      fist: {url: mHand3, box: [712, 133, 939, 284], a: [726, 218], b: [925, 205]},
      reach: {url: mHand4, box: [978, 102, 1280, 302], a: [1003, 258], b: [1250, 150]},
    },
    shoe: {url: mSchuh, box: [322, 500, 645, 682], a: [400, 540], b: [628, 648], s: 0.34},
  },
  frau: {
    k: 0.7, headS: 0.37, handS: 0.85, footA: 0.35,
    rumpf: {url: fRumpf, box: [340, 126, 537, 641], a: [432, 560], b: [440, 170], sh: [412, 262]},
    oberarm: {url: fOberarm, box: [588, 178, 687, 422], a: [638, 218], b: [634, 385]},
    unterarm: {url: fUnterarm, box: [739, 178, 867, 644], a: [795, 220], b: [814, 528]},
    oberschenkel: {url: fOberschenkel, box: [903, 178, 1038, 497], a: [972, 228], b: [972, 455]},
    unterschenkel: {url: fUnterschenkel, box: [1094, 178, 1259, 681], a: [1152, 228], b: [1150, 622]},
    heads: {kind: FK[0], happy: FK[1], joy: FK[2], set: FK[3]},
  },
};
const allParts = (o, out = []) => { for (const v of Object.values(o)) if (v && typeof v === 'object' && !Array.isArray(v)) { if (v.url) out.push(v); else allParts(v, out); } return out; };
const USE_SET = new URLSearchParams(location.search).get('set') !== '0';
import MC from '../trailer-kit/mocap.json';

const E = TL.ev;
const W = 1920, H = 1080, GROUND = 930, HP = 600;
const JI = Object.fromEntries(MC.joints.map((n, i) => [n, i]));
const NJ = MC.joints.length;
const rnd = (i, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a, b, k) => a + (b - a) * k;
const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const sm = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const bump = (x) => Math.sin(clamp01(x) * Math.PI);
const back = (x) => { x = clamp01(x); return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp01(k)))).join(',')})`; };
const arc = (a, b, k, h) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * h];
const GOLD = '#c5913b';
const PAL = {
  hero: {pull: '#15604f', dark: '#0e4a3d', light: '#186a58', hair: '#2b2a33', skin: '#f1bd9a', skinD: '#dda27e', trou: '#1f3854', trouD: '#16293f', shoe: '#2a2a32', shoeD: '#1d1d24'},
  gold: {pull: GOLD, dark: '#a67828', light: '#cf9c47', hair: '#3d302c', skin: '#f1bd9a', skinD: '#dda27e', trou: '#1f3854', trouD: '#16293f', shoe: '#2a2a32', shoeD: '#1d1d24'},
};

// ── Bewegungsdaten ──────────────────────────────────────────────────────────
{
  const c = MC.stop, l = c.n - 1, x = c.x[l].slice(), y = c.y[l].slice(), J = (n) => MC.joints.indexOf(n);
  const up = 0.022;
  for (const n of ['hip', 'sp1', 'sp2', 'sp3', 'neck', 'head', 'top', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR', 'hjL', 'hjR']) y[J(n)] += up;
  const set = (n, X, Y) => { x[J(n)] = X; if (Y !== undefined) y[J(n)] = Y; };
  set('hip', 0); set('sp1', 0); set('sp2', 0.002); set('sp3', 0.006); set('neck', 0.008); set('head', 0.012); set('top', 0.016);
  set('hjL', 0.004); set('hjR', 0);
  set('knL', 0.026, 0.322); set('anL', 0.012, 0.04); set('toL', 0.07, 0.008); set('teL', 0.108, 0.002);
  set('knR', -0.006, 0.322); set('anR', -0.028, 0.04); set('toR', 0.03, 0.008); set('teR', 0.068, 0.002);
  set('shL', 0.008); set('elL', -0.004, 0.668); set('wrL', 0.03, 0.535);
  set('shR', 0.004); set('elR', -0.014, 0.662); set('wrR', 0.014, 0.525);
  MC.idle = {n: 3, x: [x, x, x], y: [y, y, y], hx: [0, 0, 0]};
}
const LOOP = {run: 1, walk: 1};
const sample = (name, f, rate = 1) => {
  const c = MC[name];
  let f0, f1, k, v;
  if (LOOP[name]) {
    f = ((f % c.n) + c.n) % c.n;
    f0 = Math.floor(f); f1 = (f0 + 1) % c.n; k = f - f0;
    v = (c.hx[1] - c.hx[0]) * 60 * rate;
  } else {
    f = Math.min(c.n - 1.001, Math.max(1, f));
    f0 = Math.floor(f); f1 = f0 + 1; k = f - f0;
    v = (c.hx[f1] - c.hx[f0]) * 60 * rate;
  }
  const x = new Array(NJ), y = new Array(NJ);
  for (let i = 0; i < NJ; i++) { x[i] = lerp(c.x[f0][i], c.x[f1][i], k); y[i] = lerp(c.y[f0][i], c.y[f1][i], k); }
  return {x, y, v};
};
const mixPose = (A, B, k) => ({x: A.x.map((a, i) => lerp(a, B.x[i], k)), y: A.y.map((a, i) => lerp(a, B.y[i], k)), v: lerp(A.v, B.v, k)});
const diff = (A, B) => A.x.reduce((s, a, i) => s + Math.abs(a - B.x[i]) + Math.abs(A.y[i] - B.y[i]), 0);
const nearest = (clip, P) => { let b = 0, bd = 1e9; for (let f = 0; f < MC[clip].n; f++) { const d = diff(sample(clip, f), P); if (d < bd) { bd = d; b = f; } } return b; };
const APEX = MC.jump.y.reduce((m, r, i) => (r[0] > MC.jump.y[m][0] ? i : m), 0);
let CRF = 1;
for (let f = 1; f < APEX; f++) if (MC.jump.y[f][0] < MC.jump.y[CRF][0]) CRF = f;
const CROUCH = sample('jump', CRF);
const WALK_V = (MC.walk.hx[1] - MC.walk.hx[0]) * 60 * HP;

/** Figur als Folge von Clips. Liefert Pose, Weltposition und Blickrichtung über die Zeit. */
const makeActor = ({x0, t0 = 0, dir0 = 1, flips = []}) => {
  const segs = [];
  const raw = (t, n = segs.length) => {
    let i = 0;
    while (i + 1 < n && t >= segs[i + 1].t0) i++;
    const s = segs[i];
    let P = sample(s.clip, s.f0 + (t - s.t0) * 60 * s.rate, s.rate);
    if (i > 0 && t - s.t0 < s.fade) {
      const p = segs[i - 1];
      P = mixPose(sample(p.clip, p.f0 + (t - p.t0) * 60 * p.rate, p.rate), P, sm((t - s.t0) / s.fade));
    }
    return P;
  };
  const A = {
    segs,
    add(clip, at, o = {}) {
      const s = {clip, t0: at, f0: o.f0 ?? 0, fade: o.fade ?? 0.3, rate: o.rate ?? 1};
      if (o.f0 === 'match') s.f0 = nearest(clip, raw(at + s.fade * 0.5)) - s.fade * 0.5 * 60;
      segs.push(s);
      return s;
    },
    dirVal(t) {
      let d = dir0;
      for (const f of flips) d = lerp(d, f.to, sm((t - f.t) / 0.22));
      return d;
    },
    body: (t) => raw(t),
    done() {
      const n = Math.ceil((TL.duration - t0) * 60) + 4;
      const X = new Float32Array(n + 1);
      X[0] = x0;
      for (let f = 0; f < n; f++) { const tt = t0 + (f + 0.5) / 60; X[f + 1] = X[f] + (raw(tt).v * HP * Math.sign(A.dirVal(tt) || 1)) / 60; }
      A.x = (t) => { const f = Math.max(0, Math.min(n - 0.001, (t - t0) * 60)), i = Math.floor(f); return lerp(X[i], X[i + 1], f - i); };
      return A;
    },
  };
  return A;
};

const setup = async () => {
  await Promise.all([...new Set(allParts(SETS))].map((p) => new Promise((res, rej) => { p.img = new Image(); p.img.onload = res; p.img.onerror = rej; p.img.src = p.url; })));
  await Promise.all([loadFont('IBM Plex Serif', serifUrl, {weight: '500'}), loadFont('IBM Plex Serif', serifBoldUrl, {weight: '600'}), loadFont('IBM Plex Mono', monoUrl, {weight: '500'})]);
  const app = document.getElementById('app');
  app.style.cssText = 'position:fixed;inset:0;background:#021a17;';
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  app.appendChild(cv);
  const g = cv.getContext('2d');

  // ── Besetzung ─────────────────────────────────────────────────────────────
  const hero = makeActor({x0: 0});
  const runAt = nearest('run', sample('stop', 1));
  hero.add('run', -1, {f0: runAt - (E.brake + 1) * 60, fade: 0});
  hero.add('stop', E.brake, {f0: 1, fade: 0.22});
  hero.add('jump', E.crouch, {f0: APEX - (E.apex - E.crouch) * 60, fade: 0.3});
  hero.add('start', E.go, {f0: E.startFrame, fade: 0.35});
  const r2 = hero.add('run', E.run2, {f0: 'match', fade: 0.3});
  const per = MC.run.n;
  const BRAKE2 = E.brake2 + ((((runAt - (r2.f0 + (E.brake2 - r2.t0) * 60)) % per) + per) % per) / 60;
  hero.add('stop', BRAKE2, {f0: 1, fade: 0.22});
  hero.add('idle', BRAKE2 + 1.85, {fade: 0.45});
  hero.add('walk', E.backoff, {rate: -0.8, fade: 0.45, f0: 20});
  hero.add('idle', E.backoff + 1.35, {fade: 0.5});
  hero.add('jump', E.cheer, {f0: APEX - (E.cheerApex - E.cheer) * 60, fade: 0.3});
  hero.add('idle', E.cheerApex + 1.1, {fade: 0.45});
  hero.done();
  const HXS = hero.x(E.wave), HX = hero.x(E.comet);
  const GX0 = HX + 430, GX1 = HX + 1350, GWALK = (GX1 - GX0) / WALK_V;
  const gold = makeActor({x0: GX0, t0: E.land, dir0: -1, flips: [{t: E.goldTurn, to: 1}, {t: E.goldBack, to: -1}]});
  gold.add('idle', E.land - 1, {fade: 0});
  gold.add('walk', E.goldWalk, {fade: 0.3, f0: 10});
  gold.add('idle', E.goldWalk + GWALK, {fade: 0.35});
  gold.add('jump', E.cheer + 0.08, {f0: APEX - (E.cheerApex - E.cheer) * 60, fade: 0.3});
  gold.add('idle', E.cheerApex + 1.2, {fade: 0.45});
  gold.done();

  // ── Kamera ────────────────────────────────────────────────────────────────
  const cam = (t) => {
    const hs = 640 + 130 * easeInOut(prog(t, E.sprint, 0.9)) - 90 * easeInOut(prog(t, E.go, 1.4));
    let x = hero.x(t) + W / 2 - hs, z = 1;
    const kb = sm((t - (E.wave - 0.3)) / 4.6), kc = sm((t - (E.light + 0.4)) / 3.2);
    x = lerp(x, HXS + 420, kb); z = lerp(z, 0.6, kb);
    x = lerp(x, HX + 640, kc); z = lerp(z, 0.9, kc);
    const sh = bump((t - E.rumble) / 3.4) * 5;
    return {x, z, sy: Math.sin(t * 47) * sh, sx: Math.sin(t * 39 + 1) * sh * 0.6};
  };
  const light = (t) => sm((t - E.light) / 1.8);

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
    const el = e1[1] - e1[0] * 0.35 > e2[1] - e2[0] * 0.35 ? e1 : e2;
    return {el, wr: [s[0] + dx, s[1] + dy]};
  };

  // ── Gesicht ───────────────────────────────────────────────────────────────
  const FACE = {
    effort: {brow: 0.12, up: 0, open: 0.4, smile: 0, eye: 1, happy: 0},
    eager: {brow: 0.3, up: 0.15, open: 0.55, smile: 0.8, eye: 1.2, happy: 0},
    joy: {brow: -0.25, up: 0.7, open: 1, smile: 1, eye: 1, happy: 1},
    shock: {brow: -0.4, up: 1.2, open: 0.85, smile: -0.5, eye: 1.5, happy: 0},
    set: {brow: 0.38, up: 0, open: 0.12, smile: 0.15, eye: 1, happy: 0},
    tired: {brow: -0.3, up: 0.25, open: 0.6, smile: -0.5, eye: 0.75, happy: 0},
    awe: {brow: -0.35, up: 1, open: 0.4, smile: -0.25, eye: 1.45, happy: 0},
    wonder: {brow: -0.2, up: 0.9, open: 0.35, smile: 0.45, eye: 1.35, happy: 0},
    happy: {brow: -0.1, up: 0.35, open: 0.3, smile: 0.95, eye: 1, happy: 0},
    kind: {brow: -0.08, up: 0.3, open: 0.16, smile: 0.85, eye: 1, happy: 0},
  };
  const faceSeq = (seq, t, seed) => {
    const F = {...FACE[seq[0][0]]};
    for (let i = 1; i < seq.length; i++) {
      const k = sm((t - seq[i][1]) / 0.2), B = FACE[seq[i][0]];
      if (k > 0) { for (const key in F) F[key] = lerp(F[key], B[key], k); F.prev = seq[i - 1][0]; F.name = seq[i][0]; F.k = k; }
    }
    F.name ??= seq[0][0];
    const bl = (t + seed) % 2.3;
    if (bl < 0.1 && F.happy < 0.5 && F.eye < 1.3) F.eye *= 0.12;
    return F;
  };
  const heroFace = (t) => {
    const F = faceSeq([['effort', -1], ['eager', E.sprint], ['joy', E.catch], ['shock', E.escape + 0.06], ['set', E.go + 0.25], ['effort', E.run2 + 0.3], ['eager', E.grab - 0.2], ['set', E.grab + 1.1], ['tired', BRAKE2 + 0.3], ['awe', E.rumble + 0.5], ['shock', E.comet + 0.5], ['wonder', E.light + 1.2], ['happy', E.tueTouch + 0.2], ['joy', E.tueGive], ['happy', E.tuePlace + 0.4], ['joy', E.cheerApex - 0.3], ['happy', E.cheerApex + 0.9]], t, 0.4);
    if (t < E.sprint || (t > E.run2 + 0.4 && t < E.grab - 0.2)) F.open += 0.22 * Math.sin(t * 16);
    if (t > BRAKE2 + 0.3 && t < E.rumble + 0.5) F.open += 0.3 * Math.sin(t * 8.5);
    return F;
  };
  const goldFace = (t) => faceSeq([['kind', -1], ['happy', E.tueTouch], ['kind', E.goldTurn], ['joy', E.cheerApex - 0.3], ['kind', E.cheerApex + 0.9]], t, 1.3);
  const drawHead = (c, ang, F, gaze, pal, long) => {
    const u = HP;
    g.save();
    g.translate(c[0], c[1]);
    g.rotate(ang);
    g.scale(u, u);
    if (long) {
      g.fillStyle = pal.hair;
      g.beginPath();
      g.moveTo(0.02, -0.062);
      g.bezierCurveTo(-0.03, -0.085, -0.078, -0.05, -0.074, 0.005);
      g.bezierCurveTo(-0.072, 0.04, -0.066, 0.064, -0.05, 0.07);
      g.bezierCurveTo(-0.03, 0.074, -0.012, 0.062, -0.006, 0.04);
      g.lineTo(0.02, -0.02);
      g.fill();
    }
    // Schädel, Gesichtsprofil, Kiefer
    g.fillStyle = pal.skin;
    g.beginPath(); g.ellipse(-0.006, -0.012, 0.05, 0.054, 0, 0, 7); g.fill();
    g.beginPath();
    g.moveTo(0.02, -0.058);
    g.bezierCurveTo(0.036, -0.05, 0.044, -0.036, 0.044, -0.02);
    g.quadraticCurveTo(0.047, -0.008, 0.06, 0.006);
    g.quadraticCurveTo(0.062, 0.013, 0.05, 0.015);
    g.quadraticCurveTo(0.047, 0.02, 0.05, 0.026);
    g.quadraticCurveTo(0.047, 0.031, 0.049, 0.037);
    g.bezierCurveTo(0.05, 0.05, 0.042, 0.06, 0.028, 0.061);
    g.bezierCurveTo(0.008, 0.062, -0.012, 0.052, -0.022, 0.034);
    g.lineTo(-0.03, -0.02);
    g.fill();
    // Ohr
    g.fillStyle = pal.skin;
    g.beginPath(); g.ellipse(-0.012, 0.004, 0.0105, 0.0155, -0.15, 0, 7); g.fill();
    g.fillStyle = pal.skinD;
    g.beginPath(); g.ellipse(-0.011, 0.005, 0.005, 0.009, -0.15, 0, 7); g.fill();
    // Haar
    g.fillStyle = pal.hair;
    g.beginPath();
    if (long) {
      g.moveTo(0.04, -0.03);
      g.bezierCurveTo(0.046, -0.07, 0.012, -0.084, -0.016, -0.078);
      g.bezierCurveTo(-0.05, -0.072, -0.07, -0.046, -0.068, -0.012);
      g.bezierCurveTo(-0.066, 0.02, -0.062, 0.05, -0.048, 0.066);
      g.bezierCurveTo(-0.03, 0.07, -0.016, 0.05, -0.014, 0.026);
      g.bezierCurveTo(-0.012, 0.0, -0.004, -0.03, 0.022, -0.042);
      g.quadraticCurveTo(0.032, -0.04, 0.04, -0.03);
    } else {
      g.moveTo(0.04, -0.034);
      g.bezierCurveTo(0.056, -0.052, 0.05, -0.076, 0.03, -0.08);
      g.bezierCurveTo(0.0, -0.092, -0.04, -0.082, -0.056, -0.056);
      g.bezierCurveTo(-0.07, -0.034, -0.066, -0.002, -0.05, 0.022);
      g.bezierCurveTo(-0.044, 0.03, -0.036, 0.034, -0.03, 0.032);
      g.quadraticCurveTo(-0.028, 0.016, -0.024, 0.008);
      g.quadraticCurveTo(-0.026, -0.006, -0.016, -0.014);
      g.quadraticCurveTo(-0.008, -0.004, -0.004, -0.004);
      g.bezierCurveTo(-0.004, -0.02, 0.004, -0.036, 0.018, -0.042);
      g.quadraticCurveTo(0.03, -0.042, 0.04, -0.034);
    }
    g.fill();
    // Auge
    const ex = 0.03, ey = -0.012;
    if (F.happy > 0.5) {
      g.strokeStyle = pal.hair; g.lineWidth = 0.0045; g.lineCap = 'round';
      g.beginPath(); g.arc(ex, ey + 0.005, 0.008, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    } else {
      g.fillStyle = '#fff';
      g.beginPath(); g.ellipse(ex, ey, 0.0082, 0.0078 * Math.min(1.3, F.eye), 0, 0, 7); g.fill();
      if (F.eye > 0.3) { g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(ex + 0.0015 + Math.cos(gaze) * 0.0036, ey + Math.sin(gaze) * 0.0034, 0.0046, 0, 7); g.fill(); }
    }
    g.save();
    g.translate(ex + 0.001, ey - 0.017 - F.up * 0.007);
    g.rotate(F.brow);
    g.strokeStyle = pal.hair; g.lineWidth = 0.0052; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-0.011, 0.001); g.quadraticCurveTo(0, -0.004, 0.011, 0); g.stroke();
    g.restore();
    // Mund
    const mx = 0.036, my = 0.033, w = 0.022 - 0.005 * Math.max(0, -F.smile), cy = -F.smile * 0.005, o = Math.max(0, F.open);
    g.beginPath();
    g.moveTo(mx - w / 2, my + cy);
    g.quadraticCurveTo(mx + 0.002, my + F.smile * 0.003 - (F.smile < 0 ? o * 0.006 : 0), mx + w / 2, my + cy * 0.6);
    g.quadraticCurveTo(mx + 0.002, my + F.smile * 0.009 + o * 0.02, mx - w / 2, my + cy);
    if (o > 0.14) {
      g.fillStyle = '#6a2320'; g.fill();
      if (F.smile > 0.3) { g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(mx - w, my + cy - 0.003, w * 2, 0.007); g.restore(); }
    } else { g.strokeStyle = '#8a4a3c'; g.lineWidth = 0.0038; g.lineCap = 'round'; g.stroke(); }
    g.restore();
  };

  /** Glatte Form um eine Punktkette mit Radien (für Rumpf und Glieder ohne Knubbel). */
  const hull = (pts, rs, col) => {
    const n = pts.length, Lp = [], Rp = [];
    let t0, t1;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l;
      if (i === 0) t0 = [tx, ty];
      if (i === n - 1) t1 = [tx, ty];
      Lp.push([pts[i][0] - ty * rs[i], pts[i][1] + tx * rs[i]]);
      Rp.push([pts[i][0] + ty * rs[i], pts[i][1] - tx * rs[i]]);
    }
    const e = n - 1;
    const ring = [...Lp, [pts[e][0] + t1[0] * rs[e] * 0.9, pts[e][1] + t1[1] * rs[e] * 0.9], ...Rp.reverse(), [pts[0][0] - t0[0] * rs[0] * 0.9, pts[0][1] - t0[1] * rs[0] * 0.9]];
    const m = ring.length, mid = (i) => [(ring[i % m][0] + ring[(i + 1) % m][0]) / 2, (ring[i % m][1] + ring[(i + 1) % m][1]) / 2];
    g.fillStyle = col;
    g.beginPath();
    let q = mid(0);
    g.moveTo(q[0], q[1]);
    for (let i = 1; i <= m; i++) { q = mid(i); g.quadraticCurveTo(ring[i % m][0], ring[i % m][1], q[0], q[1]); }
    g.fill();
  };

  /** Pose mit Zusätzen: Ducken (crouch) und Atmen (pant). */
  const poseOf = (A, t, o) => {
    let P = A.body(t);
    if (o.crouch > 0.001) P = mixPose(P, {...CROUCH, v: P.v}, o.crouch);
    if (o.pant > 0.001) {
      const b = Math.sin(t * 8.5) * 0.008 * o.pant;
      for (const n of ['sp3', 'neck', 'head', 'top', 'shL', 'shR', 'elL', 'elR']) P.y[JI[n]] += b * (n === 'sp3' ? 0.6 : 1);
    }
    return P;
  };
  /** Zeichnet eine Figur in Weltkoordinaten. o: {pal, face, hold, look, crouch, pant, sc, alpha, long}. */
  const figure = (A, t, o) => {
    const P = poseOf(A, t, o), X = A.x(t), dv = A.dirVal(t), sg = Math.sign(dv) || 1, sc = o.sc ?? 1, pal = o.pal;
    const pt = (n) => [P.x[JI[n]] * HP, GROUND - P.y[JI[n]] * HP];
    const toL = (p) => [((p[0] - X) * sg) / sc, GROUND + (p[1] - GROUND) / sc];
    const toW = (p) => [X + p[0] * dv * sc, GROUND + (p[1] - GROUND) * sc];
    const hip = pt('hip'), ch = pt('sp3'), nk = pt('neck'), hd = pt('head'), top = pt('top');
    const air = Math.min(P.y[JI.teR], P.y[JI.teL], P.y[JI.anR], P.y[JI.anL]);
    const M0 = g.getTransform();
    const mid = () => { if (!o.mid) return; g.save(); g.setTransform(M0); g.globalAlpha = 1; o.mid(); g.restore(); };
    g.save();
    g.globalAlpha = o.alpha ?? 1;
    g.translate(X, GROUND);
    g.scale(dv * sc, sc);
    g.translate(0, -GROUND);
    g.fillStyle = `rgba(0,0,0,${lerp(0.28, 0.12, o.L ?? 0)})`;
    g.beginPath(); g.ellipse(hip[0] + 6, GROUND + 6, Math.max(20, 130 - air * 300), Math.max(4, 15 - air * 30), 0, 0, 7); g.fill();
    const hold = o.hold ?? {wN: 0, wF: 0};
    const arm = (s, col, tg, w) => {
      const sh = pt('sh' + s), el0 = pt('el' + s), wr0 = pt('wr' + s);
      let el = el0, wr = wr0;
      if (w > 0.001) {
        const T = toL(tg);
        const l1 = Math.hypot(el0[0] - sh[0], el0[1] - sh[1]) * 1.04, l2 = Math.hypot(wr0[0] - el0[0], wr0[1] - el0[1]) * 1.06;
        const r = ik(sh, [lerp(wr0[0], T[0], w), lerp(wr0[1], T[1], w)], Math.max(l1, 0.15 * HP), Math.max(l2, 0.14 * HP));
        el = [lerp(el0[0], r.el[0], w), lerp(el0[1], r.el[1], w)]; wr = r.wr;
      }
      const d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, hx = (wr[0] - el[0]) / d, hy = (wr[1] - el[1]) / d;
      const far = col === pal.dark, skin = far ? pal.skinD : pal.skin;
      // Hand: Handfläche, Finger, Daumen
      hull([[wr[0] + hx * 2, wr[1] + hy * 2], [wr[0] + hx * 16, wr[1] + hy * 16], [wr[0] + hx * 33, wr[1] + hy * 33]], [11, 13, 8], skin);
      capsule([wr[0] + hx * 10 - hy * 9, wr[1] + hy * 10 + hx * 9], [wr[0] + hx * 23 - hy * 15, wr[1] + hy * 23 + hx * 15], 6, 4.5, skin);
      // Ärmel in einem Zug, damit der Ellbogen nicht knubbelt
      hull([sh, lerp2(sh, el, 0.5), el, lerp2(el, wr, 0.5), [wr[0] - hx * 4, wr[1] - hy * 4]], [27, 25, 23, 20, 17], col);
      capsule([wr[0] - hx * 9, wr[1] - hy * 9], [wr[0] - hx * 1, wr[1] - hy * 1], 18, 17.5, far ? mix(pal.dark, '#000000', 0.18) : pal.dark);
      return toW([wr[0] + hx * 22, wr[1] + hy * 22]);
    };
    const leg = (s, col, shoe) => {
      const hj = pt('hj' + s), kn = pt('kn' + s), an = pt('an' + s), to = pt('to' + s), te = pt('te' + s);
      const tip = [lerp(to[0], te[0], 0.55), lerp(to[1], te[1], 0.55) + 3];
      const fd = Math.hypot(tip[0] - an[0], tip[1] - an[1]) || 1, fx = (tip[0] - an[0]) / fd, fy = (tip[1] - an[1]) / fd;
      // Schuh: Ferse, Spann, Spitze, flache Sohle
      const heel = [an[0] - fx * 14 + fy * -2, an[1] - fy * 14 + 10];
      hull([heel, [an[0] + fx * 8, an[1] + fy * 8 + 6], [lerp(an[0], tip[0], 0.6), lerp(an[1], tip[1], 0.6) + 5], tip], [15, 17, 14, 10], shoe);
      const top = [lerp(hip[0], hj[0], 0.6), hj[1] + 2];
      hull([top, lerp2(top, kn, 0.5), kn, lerp2(kn, an, 0.5), [an[0], an[1] - 6]], [41, 37, 31, 27, 23], col);
    };
    if (o.img && USE_SET) {
      // Originalteil so legen, dass Gelenk a auf A und Gelenk b auf B liegt; quer mit eigenem Maßstab
      const K = SETS[o.img === 1 ? 'mann' : o.img];
      const part = (name, A, B, across, dark, cut, tipS = 0.7, tipR = 0) => {
        const P0 = typeof name === 'string' ? K[name] : name, ax = P0.b[0] - P0.a[0], ay = P0.b[1] - P0.a[1], pl = Math.hypot(ax, ay);
        const bl = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
        g.save();
        g.translate(A[0], A[1]);
        g.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]));
        g.scale(bl / pl, across);
        if (cut === 'arm') { g.beginPath(); g.rect(-900, -900, 900 + pl + 1, 1800); g.clip(); }
        if (cut === 'hand') { g.translate(pl, 0); g.scale(1 / (bl / pl), 1 / across); g.rotate(tipR); g.scale(tipS * across, tipS * across); g.translate(-pl, 0); g.beginPath(); g.rect(pl - 1, -900, 900, 1800); g.clip(); }
        g.rotate(-Math.atan2(ay, ax));
        if (dark) g.filter = 'brightness(0.74)';
        g.drawImage(P0.img, P0.box[0] - P0.a[0], P0.box[1] - P0.a[1], P0.box[2] - P0.box[0], P0.box[3] - P0.box[1]);
        g.restore();
        return (q) => { // Bogen-Punkt in die Figur abbilden
          const ca = Math.atan2(B[1] - A[1], B[0] - A[0]), cp = Math.atan2(ay, ax);
          const dx = q[0] - P0.a[0], dy = q[1] - P0.a[1];
          const u = (dx * Math.cos(cp) + dy * Math.sin(cp)) * (bl / pl), v = (-dx * Math.sin(cp) + dy * Math.cos(cp)) * across;
          return [A[0] + u * Math.cos(ca) - v * Math.sin(ca), A[1] + u * Math.sin(ca) + v * Math.cos(ca)];
        };
      };
      const S = 0.9 * K.k;
      const spd = Math.abs(A.x(t + 0.04) - A.x(t - 0.04)) / 0.08;
      const stamp = (P0, A0, ang, sc2, flip, dark) => { const pl = Math.hypot(P0.b[0] - P0.a[0], P0.b[1] - P0.a[1]) * sc2; part(P0, A0, [A0[0] + Math.cos(ang) * pl, A0[1] + Math.sin(ang) * pl], flip ? -sc2 : sc2, dark); };
      const pel = lerp2(pt('hjL'), pt('hjR'), 0.5);
      const sdir = [nk[0] - hip[0], nk[1] - hip[1]], sl = Math.hypot(sdir[0], sdir[1]) || 1;
      const TOR = 0.36 * HP, nk2 = [pel[0] + (sdir[0] / sl) * TOR, pel[1] + (sdir[1] / sl) * TOR];
      // Schulter aus dem Rumpfteil
      const tca = Math.atan2(nk2[1] - pel[1], nk2[0] - pel[0]), R = K.rumpf, rcp = Math.atan2(R.b[1] - R.a[1], R.b[0] - R.a[0]), rl = Math.hypot(R.b[0] - R.a[0], R.b[1] - R.a[1]);
      const tmap = (q) => { const dx = q[0] - R.a[0], dy = q[1] - R.a[1]; const u = (dx * Math.cos(rcp) + dy * Math.sin(rcp)) * (TOR / rl), v = (-dx * Math.sin(rcp) + dy * Math.cos(rcp)) * S; return [pel[0] + u * Math.cos(tca) - v * Math.sin(tca), pel[1] + u * Math.sin(tca) + v * Math.cos(tca)]; };
      const sh2 = tmap(R.sh);
      const armI = (s, dark, tg, w) => {
        const sh = pt('sh' + s), el0 = pt('el' + s), wr0 = pt('wr' + s);
        let el = [sh2[0] + el0[0] - sh[0], sh2[1] + el0[1] - sh[1]], wr = [el[0] + wr0[0] - el0[0], el[1] + wr0[1] - el0[1]];
        if (w > 0.001) {
          const T = toL(tg), l1 = Math.hypot(el[0] - sh2[0], el[1] - sh2[1]) * 1.04, l2 = Math.hypot(wr[0] - el[0], wr[1] - el[1]) * 1.06;
          const r = ik(sh2, [lerp(wr[0], T[0], w), lerp(wr[1], T[1], w)], Math.max(l1, 0.15 * HP), Math.max(l2, 0.14 * HP));
          el = [lerp(el[0], r.el[0], w), lerp(el[1], r.el[1], w)]; wr = r.wr;
        }
        part('oberarm', sh2, el, S, dark);
        if (K.hands) {
          const hn = w > 0.5 ? 'grip' : w > 0.05 ? 'reach' : spd > 260 ? 'fist' : 'open';
          const e = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, w2 = [wr[0] - ((wr[0] - el[0]) / e) * 5, wr[1] - ((wr[1] - el[1]) / e) * 5];
          stamp(K.hands[hn], w2, Math.atan2(wr[1] - el[1], wr[0] - el[0]) + (hn === 'reach' ? 0.4 : 0), K.handS, true, dark);
        } else part('unterarm', el, wr, S, dark, 'hand', K.handS);
        part('unterarm', el, wr, S, dark, 'arm');
        const d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1;
        return toW([wr[0] + ((wr[0] - el[0]) / d) * 20, wr[1] + ((wr[1] - el[1]) / d) * 20]);
      };
      const legI = (s, dark) => {
        const hj = pt('hj' + s), kn = pt('kn' + s), an = pt('an' + s);
        const te = pt('te' + s), fa = Math.atan2(te[1] - an[1], te[0] - an[0]);
        if (K.shoe) { stamp(K.shoe, an, fa, K.shoe.s, false, dark); part('unterschenkel', kn, an, S, dark, 'arm'); }
        else {
          const rel = fa - Math.atan2(an[1] - kn[1], an[0] - kn[0]) + Math.PI / 2 - K.footA;
          part('unterschenkel', kn, an, S, dark, 'hand', 1, Math.max(-0.7, Math.min(0.7, rel)));
          part('unterschenkel', kn, an, S, dark, 'arm');
        }
        part('oberschenkel', [lerp(pel[0], hj[0], 0.5), hj[1]], kn, S, dark);
      };
      const handF = armI('L', true, hold.far, hold.wF);
      mid();
      legI('L', true);
      legI('R', false);
      const hu = [top[0] - hd[0], top[1] - hd[1]], hl = Math.hypot(hu[0], hu[1]) || 1;
      const tilt = Math.atan2(hu[0], -hu[1]);
      const hc = [nk2[0] + (hu[0] / hl) * 62 + 8, nk2[1] + (hu[1] / hl) * 62];
      const look = o.look ?? [X + sg * 600, hc[1], 0];
      const LL = toL(look);
      const pitch = Math.atan2(LL[1] - hc[1], Math.max(40, LL[0] - hc[0]));
      const ang = tilt * 0.45 + Math.max(-0.5, Math.min(0.5, pitch)) * 0.34 * (look[2] ?? 1);
      const nb = [nk2[0] + 3 + (sdir[0] / sl) * 4, nk2[1] + (sdir[1] / sl) * 4];
      const hd1 = (nm, al) => { const H = K.heads[nm] ?? K.heads.set, HS = K.headS * (H.a[1] - H.b[1]); g.save(); g.globalAlpha *= al; part(H, nb, [nb[0] + Math.sin(ang) * HS, nb[1] - Math.cos(ang) * HS], K.headS, false); g.restore(); };
      const fc = o.face ?? {name: 'set'};
      if (fc.prev && fc.k < 1 && K.heads[fc.prev] !== K.heads[fc.name]) { hd1(fc.prev, 1); hd1(fc.name, fc.k); } else hd1(fc.name, 1);
      part('rumpf', pel, nk2, S, false);
      const handN = armI('R', false, hold.near, hold.wN);
      g.restore();
      return {X, ch: toW(lerp2(pel, nk2, 0.6)), top: toW([hc[0], hc[1] - 70]), hc: toW(hc), handN, handF, P};
    }
    const handF = arm('L', pal.dark, hold.far, hold.wF);
    mid();
    leg('L', pal.trouD, pal.shoeD);
    leg('R', pal.trou, pal.shoe);
    // Hüfte in Hosenfarbe, darüber der Pullover als eine Form mit Bund
    capsule([hip[0], hip[1] + 6], lerp2(hip, ch, 0.3), 44, 46, pal.trou);
    const sp2 = pt('sp2'), sd = [ch[0] - hip[0], ch[1] - hip[1]], sl = Math.hypot(sd[0], sd[1]) || 1;
    const hem = [hip[0] - (sd[0] / sl) * 4, hip[1] - (sd[1] / sl) * 4];
    const shd = lerp2(ch, nk, 0.62);
    hull([hem, lerp2(hip, sp2, 0.7), sp2, ch, shd, nk], [47, 47, 50, 55, 46, 27], pal.pull);
    capsule([hem[0], hem[1] + 4], [hem[0] + (sd[0] / sl) * 9, hem[1] + (sd[1] / sl) * 9 + 4], 47.5, 47.5, pal.dark);
    hull([[hem[0] + (sd[0] / sl) * 16, hem[1] + (sd[1] / sl) * 16], lerp2(hip, sp2, 0.8), sp2, ch, shd, nk], [47, 47, 50, 55, 46, 27], pal.pull);
    // Hals, Hemdkragen, Kopf
    const hu = [top[0] - hd[0], top[1] - hd[1]], hl = Math.hypot(hu[0], hu[1]) || 1, ux = hu[0] / hl, uy = hu[1] / hl;
    const hc = [hd[0] + ux * 0.034 * HP + 6, hd[1] + uy * 0.034 * HP];
    capsule([nk[0] + 2, nk[1] - 4], [hc[0] - 8, hc[1] + 16], 18, 17, pal.skinD);
    hull([[nk[0] - 10, nk[1] - 22], [nk[0] + 6, nk[1] - 17], [nk[0] + 22, nk[1] - 6]], [5, 7, 5], '#f4f6f5');
    const tilt = Math.atan2(top[0] - hd[0], hd[1] - top[1]);
    const look = o.look ?? [X + sg * 600, hc[1], 0];
    const LL = toL(look);
    const pitch = Math.atan2(LL[1] - hc[1], Math.max(40, LL[0] - hc[0]));
    const ang = tilt * 0.45 + Math.max(-0.5, Math.min(0.5, pitch)) * 0.34 * (look[2] ?? 1);
    drawHead(hc, ang, o.face, pitch - ang, pal, o.long);
    const handN = arm('R', pal.light, hold.near, hold.wN);
    g.restore();
    return {X, ch: toW(ch), top: toW(top), hc: toW(hc), handN, handF, P};
  };
  /** Punkte am Körper ohne zu zeichnen (für Griff- und Haltepunkte). */
  const anchor = (A, t, o = {}) => {
    const P = poseOf(A, t, o), X = A.x(t), dv = A.dirVal(t), sg = Math.sign(dv) || 1;
    const p = (n) => [X + P.x[JI[n]] * HP * dv, GROUND - P.y[JI[n]] * HP];
    const ch = p('sp3'), top = p('top');
    return {X, sg, ch, top, front: [ch[0] + 190 * sg, ch[1] - 6], over: [top[0] + 30 * sg, top[1] - 120]};
  };

  // ── Requisiten ────────────────────────────────────────────────────────────
  const BW = 200, BH = 140;
  let LNOW = 0;
  const block = (txt, x, y, a = 0, sx = 1, sy = 1, alpha = 1, gk = 0) => {
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.rotate(a);
    g.scale(sx, sy);
    g.fillStyle = mix(mix('#b9c9c5', '#9db3ad', LNOW), '#9c7029', gk);
    g.beginPath(); g.roundRect(-BW / 2 + 9, -BH + 10, BW, BH, 22); g.fill();
    g.fillStyle = mix('#fbfcfb', GOLD, gk);
    g.beginPath(); g.roundRect(-BW / 2, -BH, BW, BH, 22); g.fill();
    if (LNOW > 0.05 && gk < 0.5) { g.strokeStyle = `rgba(0,77,64,${0.22 * LNOW * (1 - gk)})`; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = mix(C.ink, '#ffffff', gk);
    g.font = '600 78px "IBM Plex Serif"';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(txt, 0, -BH / 2 + 4);
    g.restore();
  };
  const hopper = (txt, x, t, period, h, ph = 0) => {
    for (let k = 2; k >= 0; k--) {
      const tt = t - k * 0.035;
      const f = (((tt + ph) / period) % 1 + 1) % 1;
      const air = Math.sin(Math.PI * f);
      const sq = f < 0.12 ? 1 - f / 0.12 : f > 0.88 ? (f - 0.88) / 0.12 : 0;
      block(txt, x - k * 16, GROUND - air * h, Math.sin(f * Math.PI * 2) * 0.16, 1 + 0.2 * sq - 0.06 * air, 1 - 0.22 * sq + 0.1 * air, k ? 0.16 / k : 1);
    }
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.beginPath(); g.ellipse(x, GROUND + 8, 70, 10, 0, 0, 7); g.fill();
  };
  const mail = (x, y, a, s, alpha) => {
    g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.fillStyle = mix('#e9f0ee', '#ffffff', LNOW); g.beginPath(); g.roundRect(-70, -46, 140, 92, 10); g.fill();
    g.strokeStyle = mix('#8fa8a1', '#7d9a92', LNOW); g.lineWidth = 6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-64, -40); g.lineTo(0, 8); g.lineTo(64, -40); g.stroke();
    g.restore();
  };
  const sheet = (x, y, a, s, alpha) => {
    g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.fillStyle = mix('#dfe9e6', '#ffffff', LNOW); g.beginPath(); g.roundRect(-56, -70, 112, 140, 8); g.fill();
    g.fillStyle = mix('#0f5145', '#177060', LNOW); g.beginPath(); g.roundRect(-56, -70, 112, 30, [8, 8, 0, 0]); g.fill();
    g.fillStyle = mix('#a9bdb7', '#b8cbc5', LNOW);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.fillRect(-44 + c * 24, -28 + r * 28, 16, 16);
    g.restore();
  };

  const scenery = (d, t, z) => {
    const L = LNOW, M = (W * (1 / z - 1)) / 2 + 40;
    const layerOf = (par, tile, draw) => {
      const off = d * par;
      const i0 = Math.floor((off - M) / tile) - 1;
      for (let i = i0; i < i0 + Math.ceil((W + 2 * M) / tile) + 3; i++) draw(i, i * tile - off);
    };
    layerOf(0.18, 420, (i, x) => {
      const h = 300 + rnd(i, 1) * 260, w = 190 + rnd(i, 2) * 90;
      g.fillStyle = mix('#0a3a33', '#d3e3de', L);
      g.beginPath(); g.roundRect(x, GROUND - 60 - h, w, h, 14); g.fill();
      g.fillStyle = mix('#0d443c', '#c4d7d1', L);
      for (let k = 0; k < Math.floor(h / 86); k++) g.fillRect(x + 20, GROUND - 60 - h + 22 + k * 86, w - 40, 6);
    });
    layerOf(0.45, 760, (i, x) => {
      g.fillStyle = mix('#0f4f45', '#bfd4cd', L);
      g.beginPath(); g.roundRect(x, GROUND - 190, 360, 22, 8); g.fill();
      g.fillRect(x + 26, GROUND - 170, 14, 150);
      g.fillRect(x + 320, GROUND - 170, 14, 150);
      g.beginPath(); g.roundRect(x + 120, GROUND - 330, 170, 112, 12); g.fill();
      g.fillStyle = L > 0.5 ? `rgba(255,255,255,${0.5 * L})` : 'rgba(190,230,220,0.16)';
      g.beginPath(); g.roundRect(x + 132, GROUND - 318, 146, 88, 6); g.fill();
      const px = x + 480 + rnd(i, 3) * 120, py = 250 + rnd(i, 4) * 260 + Math.sin(t * 1.3 + i) * 16;
      g.save();
      g.translate(px, py);
      g.rotate(Math.sin(t * 0.9 + i * 2) * 0.3 + rnd(i, 5));
      g.fillStyle = `rgba(251,252,251,${0.16 * (1 - L)})`;
      g.fillRect(-34, -44, 68, 88);
      g.restore();
    });
    g.fillStyle = mix('#083a33', '#d4e2dd', L);
    g.fillRect(-M, GROUND - 22, W + 2 * M, H / z);
    g.fillStyle = mix('#0b463d', '#c2d5cf', L);
    g.fillRect(-M, GROUND - 22, W + 2 * M, 5);
    layerOf(1, 300, (i, x) => {
      g.fillStyle = `rgba(255,255,255,${lerp(0.05, 0.4, L)})`;
      g.beginPath(); g.moveTo(x, GROUND + 40); g.lineTo(x + 130, GROUND + 40); g.lineTo(x + 70, GROUND + 200); g.lineTo(x - 90, GROUND + 200); g.fill();
    });
  };

  // ── Die Welle aus Tagen ───────────────────────────────────────────────────
  const WX0 = HXS + 120;
  const SPINE = [[0, 1500, 0], [0.25, 1380, 420], [0.5, 1120, 820], [0.7, 760, 1120], [0.85, 380, 1220], [1, 0, 1060]];
  const spine = (s) => {
    let i = 0;
    while (i < SPINE.length - 2 && s > SPINE[i + 1][0]) i++;
    const a = SPINE[i], b = SPINE[i + 1], k = sm((s - a[0]) / (b[0] - a[0])) * 0.5 + clamp01((s - a[0]) / (b[0] - a[0])) * 0.5;
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  };
  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const NI = 120;
  const ITEMS = [];
  for (let i = 0; i < NI; i++) {
    const s = Math.pow(i / (NI - 1), 0.85), th = 250 * (1 - s) + 80;
    const kind = i % 3 === 0 ? 'day' : i % 3 === 1 ? 'mail' : 'sheet';
    ITEMS.push({i, s, kind, fill: s < 0.8 ? 0.3 + 0.7 * Math.pow(rnd(i, 69), 0.5) : 1, label: DAYS[Math.floor(rnd(i, 61) * 7)], ox: (rnd(i, 62) - 0.5) * 2 * th, oy: (rnd(i, 63) - 0.5) * th, rot: (rnd(i, 64) - 0.5) * 1.1, sc: 0.8 + rnd(i, 65) * 0.35});
  }
  const WK = [0.6, 0.52, 0.72, 0.82, 0.92].map((s, k) => ({i: 100 + k, s, kind: 'day', label: WEEK[k], ox: [-60, 40, 30, -30, 20][k], oy: [80, -40, 60, 40, 30][k], rot: [0.2, -0.3, 0.25, -0.15, 0.3][k], sc: 1, week: k}));
  const wavePos = (it, t) => {
    const p = spine(it.s);
    const curl = sm((t - 26) / 5.5);
    const tx = WX0 + p[0] + it.ox + (1 - (it.fill ?? 1)) * 260 - 170 * it.s * it.s * curl + Math.sin(t * 1.1 + it.i) * 12 * (0.3 + it.s);
    const ty = GROUND - Math.max(40, p[1] * (it.fill ?? 1) + it.oy * (0.4 + 0.6 * it.s)) + Math.cos(t * 0.9 + it.i * 2) * 8 + 60 * it.s * curl;
    const k = easeOut(prog(t, E.wave + it.s * 4.6 + rnd(it.i, 66) * 0.6, 1.7));
    const from = [tx + 700 + rnd(it.i, 67) * 300, GROUND + 160];
    return {p: [lerp(from[0], tx, k), lerp(from[1], ty, k) - Math.sin(k * Math.PI) * 120], a: it.rot + (1 - k) * 2 + Math.sin(t * 0.7 + it.i) * 0.06, k};
  };
  const SLOT = (k) => [HX + 220 + k * 225, GROUND - BH / 2];
  const CLOUD = (k, t) => [HX + 250 + k * 225, GROUND - (800 + (k % 2) * 90) + Math.sin(t * 1.4 + k * 1.7) * 14];

  /** Zustand eines Wochentags im dritten Akt: Mitte der Box, Drehung, Goldanteil, wer greift. */
  const weekState = (k, t) => {
    const it = WK[k], w = wavePos(it, t);
    const kc = easeInOut(prog(t, E.light + 0.5 + k * 0.15, 1.9));
    const cl = CLOUD(k, t);
    let p = lerp2([w.p[0], w.p[1] - BH / 2], cl, kc), a = w.a * (1 - kc) + Math.sin(t * 1.1 + k) * 0.06 * kc, gk = 0, sq = 0;
    const hands = [];
    const place = (tp, fromFn, who) => {
      const u = (t - tp) / 0.55;
      if (u < 0) return false;
      const from = fromFn(tp);
      if (u < 1) { p = arc(from, SLOT(k), easeInOut(u), 170); a = (1 - u) * -0.5 * (who === 'gold' ? -1 : 1); hands.push({who, w: 1 - sm(u / 0.45)}); }
      else { p = SLOT(k); a = 0; sq = bump((u - 1) / 0.45); }
      return true;
    };
    const pluck = (tp, who, A, tPlace) => {
      if (t < tp) return;
      const ov = (tt) => anchor(A, tt).over;
      const u = (t - tp) / 0.9;
      gk = sm((t - tp - 0.8) / 0.3);
      if (place(tPlace, ov, who)) return;
      p = lerp2(cl, ov(t), easeInOut(clamp01(u))); a *= 1 - clamp01(u);
      hands.push({who, w: sm((t - tp - 0.3) / 0.55)});
    };
    if (k === 1) { // Dienstag: Gold fängt ihn, reicht ihn dem Helden, der setzt ihn
      const reach = [GX0 - 100, GROUND - 660], mid = [HX + 235, GROUND - 330];
      const heldAt = (tt) => anchor(hero, tt).front;
      if (t >= E.tueDown) {
        gk = sm((t - E.tueTouch) / 0.35);
        if (!place(E.tuePlace, heldAt, 'hero')) {
          if (t < E.tueTouch) { p = lerp2(cl, reach, easeInOut(prog(t, E.tueDown, E.tueTouch - E.tueDown))); a *= 1 - prog(t, E.tueDown, 0.5); hands.push({who: 'gold', w: sm((t - E.tueDown - 0.1) / 0.5), one: 1}); }
          else if (t < E.tueGive) { p = lerp2(reach, mid, easeInOut(prog(t, E.tueTouch, E.tueGive - E.tueTouch))); a = 0; hands.push({who: 'gold', w: 1, one: 1}); hands.push({who: 'hero', w: sm((t - E.tueTouch - 0.25) / 0.4)}); }
          else { p = lerp2(mid, heldAt(t), sm((t - E.tueGive) / 0.3)); a = -0.06; hands.push({who: 'gold', w: 1 - sm((t - E.tueGive) / 0.25), one: 1}); hands.push({who: 'hero', w: 1}); }
        }
      }
    } else if (k === 0) pluck(E.mon, 'hero', hero, E.mon + 1.3);
    else if (k === 4) pluck(E.fri2, 'gold', gold, E.fri2 + 1.3);
    else if (k === 3) pluck(E.thu2, 'gold', gold, E.thu2 + 1.3);
    else if (k === 2 && t >= E.wedPluck) {
      const go = (tt) => anchor(gold, tt).over, ho = (tt) => anchor(hero, tt).over;
      gk = sm((t - E.wedPluck - 0.8) / 0.3);
      if (!place(E.wedPlace, ho, 'hero')) {
        if (t < E.wedToss) { const u = clamp01((t - E.wedPluck) / 0.9); p = lerp2(cl, go(t), easeInOut(u)); a *= 1 - u; hands.push({who: 'gold', w: sm((t - E.wedPluck - 0.3) / 0.55)}); }
        else if (t < E.wedCatch) { const u = (t - E.wedToss) / (E.wedCatch - E.wedToss); p = arc(go(E.wedToss), ho(E.wedCatch), u, 330); a = -u * Math.PI * 2; hands.push({who: 'gold', w: 1 - sm(u / 0.3)}); hands.push({who: 'hero', w: sm((u - 0.45) / 0.5)}); }
        else { p = ho(t); a = 0; hands.push({who: 'hero', w: 1}); }
      }
    }
    const pulse = bump((t - E.done - k * 0.12) / 0.4) * 0.14;
    const done = sm((t - E.done) / 0.3);
    return {p, a, gk: Math.max(gk, 0), sq, pulse, hands, placed: sq > 0 || (p[1] === SLOT(k)[1] && p[0] === SLOT(k)[0]), done};
  };

  // ── Der Schweif ───────────────────────────────────────────────────────────
  const CR = (keys, t) => {
    if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
    const n = keys.length;
    if (t >= keys[n - 1][0]) return [keys[n - 1][1], keys[n - 1][2]];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const p0 = keys[Math.max(0, i - 1)], p1 = keys[i], p2 = keys[i + 1], p3 = keys[Math.min(n - 1, i + 2)], u = (t - p1[0]) / (p2[0] - p1[0]);
    const c = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d) * u * u + (-a + 3 * b - 3 * cc + d) * u * u * u);
    return [c(p0[1], p1[1], p2[1], p3[1]), c(p0[2], p1[2], p2[2], p3[2])];
  };
  const IN = [[E.comet, HX - 2300, 1650], [E.comet + 0.9, HX - 300, 980], [E.comet + 1.6, HX + 1500, 1180], [E.comet + 2.2, HX + 1900, 620], [E.comet + 2.6, HX + 1150, 260], [E.land, GX0, 330]];
  const OUT = [[E.outro, GX1, 330], [E.outro + 0.35, HX + 700, 700], [E.under, HX + 60, 34], [E.underEnd, HX + 1290, 34], [E.iris, HX + 640, 560]];
  const comet = (keys, t, t0, t1) => {
    if (t < t0 || t > t1 + 0.7) return null;
    const N = 44, head = CR(keys, Math.min(t, t1));
    const fade = 1 - sm((t - t1) / 0.5);
    for (let pass = 0; pass < 2; pass++) {
      for (let k = N; k >= 1; k--) {
        const a = CR(keys, Math.min(t1, t) - k * 0.016 - (t > t1 ? 0 : 0)), b = CR(keys, Math.min(t1, t) - (k - 1) * 0.016), f = 1 - k / N;
        if (Math.min(t1, t) - k * 0.016 < t0) continue;
        const wd = pass ? 30 * Math.pow(f, 1.3) : 64 * Math.pow(f, 1.1);
        g.strokeStyle = pass ? `rgba(226,181,94,${0.95 * Math.pow(f, 1.4) * fade})` : `rgba(197,145,59,${0.16 * f * fade})`;
        g.lineWidth = wd; g.lineCap = 'round';
        g.beginPath(); g.moveTo(a[0], GROUND - a[1]); g.lineTo(b[0], GROUND - b[1]); g.stroke();
      }
    }
    g.fillStyle = `rgba(246,226,176,${fade})`;
    g.beginPath(); g.arc(head[0], GROUND - head[1], 26, 0, 7); g.fill();
    g.fillStyle = `rgba(255,255,255,${0.8 * fade})`;
    g.beginPath(); g.arc(head[0], GROUND - head[1], 13, 0, 7); g.fill();
    return [head[0], GROUND - head[1]];
  };
  const sparkle = (x, y, k, n = 8, r = 110) => {
    if (k <= 0 || k >= 1) return;
    for (let j = 0; j < n; j++) {
      const an = (j / n) * Math.PI * 2 + 0.4, d = r * easeOut(k);
      g.fillStyle = `rgba(226,181,94,${1 - k})`;
      g.beginPath(); g.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, 9 * (1 - k) + 2, 0, 7); g.fill();
    }
  };

  // ── Endkarte ──────────────────────────────────────────────────────────────
  const P2 = (d) => new Path2D(d);
  const LOGO = {arc: P2(MARK_ARC), lower: P2(MARK_ARC_LOWER), swoosh: P2(MARK_SWOOSH), ink: WORDMARK_INK.map(P2), gold: WORDMARK_GOLD.map(P2), claim: P2(CLAIM)};
  const endcard = (t) => {
    const MW = 40.594, MH = 40.018, WW = 101, WH = 20.701, GAP = 8, s = (H * 0.3) / (MH + GAP + WH);
    const a = (t0, d = 0.5) => sm((t - t0) / d);
    g.save();
    g.translate(W / 2 - (WW * s) / 2, H * 0.2);
    g.scale(s, s);
    g.save();
    g.translate((WW - MW) / 2, 0);
    g.globalAlpha = a(E.logo);
    g.fillStyle = '#fff';
    g.save(); g.translate(2.11, 0); g.fill(LOGO.arc); g.restore();
    g.save(); g.translate(10.101, 29.798); g.fill(LOGO.lower); g.restore();
    g.fill(P2(globusPfad(RUHE_LAENGE + (360 * t) / UMLAUF_SEKUNDEN)));
    g.globalAlpha = 1;
    g.save();
    g.beginPath(); g.rect(-2, 0, (MW + 4) * a(E.logo + 0.35, 0.6), MH); g.clip();
    g.translate(0, 13.877); g.fillStyle = GOLD; g.fill(LOGO.swoosh);
    g.restore();
    g.restore();
    g.translate(0, MH + GAP);
    g.globalAlpha = a(E.logo + 0.6);
    g.fillStyle = '#fff'; LOGO.ink.forEach((p) => g.fill(p));
    g.fillStyle = GOLD; LOGO.gold.forEach((p) => g.fill(p));
    g.globalAlpha = a(E.logo + 1.0);
    g.translate(0, WH - 7);
    g.fillStyle = '#F4C44A';
    g.fillRect(0, 3.5, 13.5, 0.7); g.fillRect(87.5, 3.5, 13.5, 0.7);
    g.translate(17.5, 0); g.fill(LOGO.claim);
    g.restore();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '500 58px "IBM Plex Serif"';
    [E.line1, E.line2].forEach((tt, i) => {
      const k = a(tt, 0.6);
      g.fillStyle = `rgba(255,255,255,${k})`;
      g.fillText(CLOSE[i], W / 2, H * (0.68 + i * 0.085) + (1 - k) * 18);
    });
  };

  const render = (t) => {
    const cm = cam(t), z = cm.z, L = light(t);
    LNOW = L;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    // Hintergrund: Nacht, dann der Gradient
    const gr = g.createRadialGradient(W * 0.5, H * 0.45, 100, W * 0.5, H * 0.45, 1300);
    gr.addColorStop(0, '#0c463d'); gr.addColorStop(0.55, '#06302a'); gr.addColorStop(1, '#021a17');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (L > 0) {
      const lg = g.createLinearGradient(W * 0.35, 0, W * 0.65, H);
      lg.addColorStop(0, '#EAF3F1'); lg.addColorStop(0.55, '#DDECE8'); lg.addColorStop(1, '#E9E4D3');
      g.globalAlpha = L; g.fillStyle = lg; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    }
    // Zoom um den Bodenpunkt, Kulisse im Bildraum mit Parallaxe
    g.setTransform(z, 0, 0, z, (W / 2) * (1 - z) + cm.sx, GROUND * (1 - z) + cm.sy);
    scenery(cm.x - W / 2, t, z);
    // Welt
    g.setTransform(z, 0, 0, z, W / 2 - cm.x * z + cm.sx, GROUND * (1 - z) + cm.sy);

    const hx = hero.x(t), hv = hero.body(t).v * HP;
    // Tempostriche
    const sl = clamp01((hv - 500) / 500);
    if (sl > 0) for (let i = 0; i < 9; i++) {
      const y = 380 + rnd(i, 21) * 430, ph = (t * (1.6 + rnd(i, 22)) + rnd(i, 23)) % 1;
      g.fillStyle = `rgba(255,255,255,${0.16 * sl * Math.sin(ph * Math.PI)})`;
      g.fillRect(hx - 200 - ph * 560 - rnd(i, 24) * 200, y, 150 + rnd(i, 25) * 160, 5);
    }
    // Staub bei jedem Aufsetzen
    if (t < E.wave + 6) for (let k = 1; k < 26; k++) {
      const tt = Math.round(t * 60 - k) / 60;
      if (tt < 0.05) break;
      const A = hero.body(tt), B = hero.body(tt - 1 / 60);
      for (const s of ['teR', 'teL']) {
        if (A.y[JI[s]] < 0.035 && B.y[JI[s]] >= 0.035 && Math.abs(A.v) > 0.6) {
          const age = t - tt, x = hero.x(tt) + A.x[JI[s]] * HP;
          for (let j = 0; j < 3; j++) {
            g.fillStyle = `rgba(220,240,235,${0.3 * (1 - age / 0.43)})`;
            g.beginPath(); g.arc(x - j * 22 - age * 60, GROUND - 6 - j * 8 - age * 40 * (j + 1) * 0.4, 10 + age * 44 - j * 2, 0, 7); g.fill();
          }
        }
      }
    }
    for (const tb of [E.brake, BRAKE2]) {
      const bk = prog(t, tb + 0.25, 1.0);
      if (bk > 0 && bk < 1) for (let j = 0; j < 7; j++) {
        g.fillStyle = `rgba(220,240,235,${0.3 * (1 - bk)})`;
        g.beginPath(); g.arc(hx + 110 + j * 26 + bk * 80 * rnd(j, 31), GROUND - 10 - rnd(j, 32) * 40 * bk - j * 3, 14 + bk * 46 * (0.5 + rnd(j, 33)), 0, 7); g.fill();
      }
    }

    // ── Akt 1: Dienstag und die anderen Tage ────────────────────────────────
    const away = 2600 * Math.pow(prog(t, E.away, 2.4), 2);
    const A0 = anchor(hero, t);
    const lift = sm((t - (E.apex - 0.5)) / 0.36);
    const heldC = lerp2(A0.front, A0.over, lift);
    const gap = 600 - 340 * easeInOut(prog(t, E.sprint, E.catch - E.sprint)) + Math.sin(t * 2.2) * 40;
    const hopF = (t / 0.4) % 1, hopC = [hx + gap, GROUND - Math.sin(Math.PI * hopF) * 130 - BH / 2];
    const kc = sm((t - (E.catch - 0.14)) / 0.14);
    const u = t - E.escape, fall = clamp01(u / 0.5);
    const XE = hero.x(E.escape + 0.5);
    let boxC = null, boxA = 0, mode = 'none';
    if (t < E.catch - 0.14) { boxC = hopC; mode = 'hop'; }
    else if (t < E.escape) { boxC = lerp2(hopC, heldC, kc); boxA = -0.08 * kc + bump((t - E.escape + 0.45) / 0.45) * Math.sin(t * 40) * 0.12; mode = 'held'; }
    else if (fall < 1) { boxC = [heldC[0] + fall * 330, lerp(heldC[1], GROUND - BH / 2, fall * fall) - Math.sin(fall * Math.PI) * 120]; boxA = fall * 4.6; mode = 'fly'; }
    else if (t < E.wave) {
      const xa = XE + 360 + (u - 0.5) * 760, xb = hx + 610 + Math.sin(t * 1.7) * 60 + away;
      boxC = [lerp(xa, xb, sm((t - 7.4) / 1.0)), GROUND - BH / 2 - Math.abs(Math.sin(((u - 0.5) / 0.36) * Math.PI)) * 120]; mode = 'run';
    }
    // Mittwoch überholt, dann jagt der Held auch ihn
    const camW = cam(E.wed).x - W / 2;
    const grabK = bump((t - E.grab) / 1.1);
    const wxa = camW - 200 + (t - E.wed) * 980, wxb = hx + 350 + Math.sin(t * 2.1 + 1) * 50 + 120 * sm((t - E.grab - 0.45) / 0.3) + away * 0.9;
    const wedX = lerp(wxa, wxb, sm((t - 7.6) / 1.4));
    const wedY = GROUND - BH / 2 - Math.abs(Math.sin(((t + 0.1) / 0.36) * Math.PI)) * 110;
    const over = (t0, to, per, ph) => ({x: hx + lerp(-1100, to, easeInOut(prog(t, t0, 1.7))) + Math.sin(t * 1.9 + ph) * 40 + away * (1 + ph * 0.1), on: t > t0 - 0.2});
    const thu = over(E.thu, 820, 0.34, 2), fri = over(E.fri, 1030, 0.38, 4);

    const reach = sm((t - (E.sprint + 0.15)) / 0.7), rel = 1 - sm((t - E.escape) / 0.3);
    let hold = {near: [0, 0], far: [0, 0], wN: 0, wF: 0};
    let look = [hx + 600, GROUND - 400, 0.3];
    if (t < E.escape + 0.3 && boxC) {
      hold = {near: [boxC[0] - 70, boxC[1] + 30], far: [boxC[0] + 20, boxC[1] + 44], wN: (t < E.escape ? reach : 1) * rel * (mode === 'hop' ? 0.85 : 1), wF: sm((t - (E.catch - 0.1)) / 0.25) * rel};
    } else if (grabK > 0) hold = {near: [wedX - 60, wedY], far: [wedX, wedY + 20], wN: grabK * 0.95, wF: grabK * 0.5};
    // Blickziele, weich überblendet
    const LOOKS = [
      [0, () => (boxC ? [boxC[0], boxC[1], t > E.wed + 0.55 && t < E.escape ? 0.4 : 1] : look)],
      [E.grab - 0.5, () => [wedX, wedY, 1]],
      [E.away + 0.6, () => [hx + 900, GROUND - 300, 0.6]],
      [BRAKE2 + 0.8, () => [hx + 260, GROUND - 40, 1]],
      [E.rumble + 0.4, () => [WX0 + 300, GROUND - 900 * sm((t - E.wave) / 6) - 200, 1]],
      [E.comet + 0.4, () => { const c = CR(IN, Math.min(t, E.land)); return [c[0], GROUND - c[1], 1]; }],
      [E.land + 0.2, () => [gold.x(t), GROUND - 520, 1]],
      [E.tueDown, () => { const s = weekState(1, t); return [s.p[0], s.p[1], 1]; }],
      [E.tuePlace + 0.7, () => [gold.x(t), GROUND - 520, 0.8]],
      [E.mon - 0.2, () => { const s = weekState(0, t); return [s.p[0], s.p[1], 1]; }],
      [E.mon + 2.0, () => { const k = t < E.thu2 ? 4 : t < E.wedPluck ? 3 : 2, s = weekState(k, t); return [s.p[0], s.p[1], 1]; }],
      [E.done, () => [HX + 700, GROUND - 120, 0.8]],
      [E.cheer, () => [gold.x(t), GROUND - 560, 0.7]],
      [E.outro, () => { const c = CR(OUT, Math.min(t, E.iris)); return [c[0], GROUND - c[1], 1]; }],
    ];
    for (let i = 0; i < LOOKS.length; i++) {
      const k = i ? sm((t - LOOKS[i][0]) / 0.35) : 1;
      if (k > 0) { const n = LOOKS[i][1](); look = [lerp(look[0], n[0], k), lerp(look[1], n[1], k), lerp(look[2], n[2], k)]; }
    }

    // ── Akt 2 und 3: Welle, Wolke, Woche ────────────────────────────────────
    const waveOn = t > E.wave - 0.1;
    const WS = waveOn ? WEEK.map((_, k) => weekState(k, t)) : null;
    const handsOf = (who) => {
      let best = null;
      if (WS) WS.forEach((s) => s.hands.forEach((h) => { if (h.who === who && (!best || h.w > best.w)) best = {...h, p: s.p}; }));
      return best;
    };
    const hh = handsOf('hero');
    if (hh && hh.w > 0.001) hold = {near: [hh.p[0] - 60, hh.p[1] + 40], far: [hh.p[0] + 36, hh.p[1] + 48], wN: hh.w, wF: hh.w};
    const antic = (who) => {
      let c = 0;
      for (const [k, tp, w] of [[0, E.mon + 1.3, 'hero'], [4, E.fri2 + 1.3, 'gold'], [3, E.thu2 + 1.3, 'gold'], [2, E.wedToss, 'gold'], [2, E.wedPlace, 'hero'], [1, E.tuePlace, 'hero']]) if (w === who) c = Math.max(c, bump((t - tp + 0.28) / 0.5) * 0.42);
      if (who === 'hero') c = Math.max(c, bump((t - E.wedCatch + 0.05) / 0.45) * 0.3);
      return c;
    };

    if (waveOn) {
      const drawItem = (it, st) => {
        const fo = it.week === undefined ? sm((t - (E.light + 0.5 + rnd(it.i, 68) * 1.4)) / 1.7) : 0;
        if (fo >= 1) return;
        const w = wavePos(it, t);
        if (w.k <= 0.001) return;
        const x = w.p[0], y = w.p[1] - fo * 260, al = 1 - fo;
        if (it.kind === 'day') block(it.label, x, y + (BH / 2) * it.sc, w.a, it.sc, it.sc, al);
        else if (it.kind === 'mail') mail(x, y, w.a, it.sc * 1.15, al);
        else sheet(x, y, w.a, it.sc * 1.1, al);
      };
      ITEMS.forEach((it) => drawItem(it));
    }
    // Unterstrich des Schweifs unter der geordneten Woche
    if (t > E.under) {
      const ux = CR(OUT, Math.min(t, E.underEnd))[0];
      g.fillStyle = GOLD;
      g.beginPath(); g.roundRect(HX + 80, GROUND + 22, Math.max(0, ux - HX - 80), 16, 8); g.fill();
    }
    // Wochentage, die schon liegen oder noch schweben (hinter den Figuren)
    // front: false = liegt oder schwebt, 'hero'/'gold' = fest in der Hand dieser Figur (zwischen ihren Armen), true = im Flug
    const drawWeek = (front) => WS && WS.forEach((s, k) => {
      const top = s.hands.reduce((b, h) => (!b || h.w > b.w ? h : b), null);
      const st = !top ? false : top.w > 0.3 ? top.who : true;
      if (front !== st) return;
      const sc = 1 + s.pulse;
      block(WEEK[k], s.p[0], s.p[1] + (BH / 2) * (1 - 0.2 * s.sq) + 0, s.a, sc * (1 + 0.16 * s.sq), sc * (1 - 0.2 * s.sq), wavePos(WK[k], t).k > 0.001 ? 1 : 0, s.gk);
      sparkle(s.p[0], s.p[1], (t - ([E.mon, E.tueTouch - 0.85, E.wedPluck, E.thu2, E.fri2][k] + 0.85)) / 0.6);
    });
    drawWeek(false);

    // Tage des ersten Akts
    if (t > E.wed && t < E.wave) hopper('WED', wedX, t, 0.36, 110, 0.1);
    if (thu.on && t < E.wave) hopper('THU', thu.x, t, 0.34, 120, 0.2);
    if (fri.on && t < E.wave) hopper('FRI', fri.x, t, 0.38, 105, 0.05);
    if (mode === 'hop') hopper('TUE', hopC[0], t, 0.4, 130);
    // Post fliegt im zweiten Lauf über ihn hinweg
    for (let i = 0; i < 7; i++) {
      const t0 = E.run2 + 0.6 + i * 0.75, uu = t - t0;
      if (uu < 0 || uu > 2.2) continue;
      mail(hx - 1300 + uu * 1500, 210 + rnd(i, 71) * 230 + Math.sin(uu * 5 + i) * 30, Math.sin(uu * 4 + i) * 0.35, 0.85, 0.9);
    }

    // Der Schweif kommt (hinter den Figuren)
    comet(IN, t, E.comet, E.land);
    const formK = prog(t, E.land - 0.05, E.formed - E.land);
    const unform = prog(t, E.outro - 0.05, 0.4);
    if (t > E.land - 0.05 && unform < 1) {
      if (formK < 1) { g.fillStyle = `rgba(226,181,94,${0.5 * (1 - formK)})`; g.beginPath(); g.arc(GX0, GROUND - 330, 60 + formK * 260, 0, 7); g.fill(); }
      const gh = handsOf('gold');
      let gHold = {wN: 0, wF: 0};
      if (gh && gh.w > 0.001) gHold = gh.one ? {near: [gh.p[0] + 20, gh.p[1] + 50], far: [0, 0], wN: gh.w, wF: 0} : {near: [gh.p[0] + 60, gh.p[1] + 40], far: [gh.p[0] - 36, gh.p[1] + 48], wN: gh.w, wF: gh.w};
      const gl = gh && gh.w > 0.3 ? [gh.p[0], gh.p[1], 1] : t > E.done && t < E.cheer + 1.6 ? [HX + 700, GROUND - 120, 0.8] : [hx, GROUND - 520, 0.8];
      figure(gold, t, {img: 'frau', mid: () => drawWeek('gold'), pal: PAL.gold, face: goldFace(t), hold: gHold, look: gl, crouch: antic('gold'), sc: Math.max(0.05, back(formK) * (1 - unform)), alpha: Math.min(1, formK * 2.5) * (1 - unform), long: 1, L});
      sparkle(GX0, GROUND - 330, (t - E.land) / 0.7, 12, 240);
    }
    const pant = t > BRAKE2 + 0.6 ? 1 - 0.75 * sm((t - E.rumble) / 2) : 0;
    const fig = figure(hero, t, {img: 'mann', mid: () => { if (mode === 'held') block('TUE', boxC[0], boxC[1] + BH / 2, boxA); drawWeek('hero'); }, pal: PAL.hero, face: heroFace(t), hold, look, crouch: antic('hero'), pant, L});
    if (mode === 'fly') block('TUE', boxC[0], boxC[1] + BH / 2, boxA);
    if (mode === 'run') hopper('TUE', boxC[0], t, 0.36, 120, -(E.escape + 0.5));
    drawWeek(true);
    // „!“ beim Stutzen
    const ex = bump((t - E.escape - 0.05) / 0.65);
    if (ex > 0.01) {
      g.save();
      g.translate(fig.hc[0] + 40, fig.hc[1] - 130 - ex * 16);
      g.scale(back(ex), back(ex));
      g.fillStyle = '#fbfcfb'; g.font = '600 110px "IBM Plex Serif"'; g.textAlign = 'center';
      g.fillText('!', 0, 0);
      g.restore();
    }
    // Schweiß beim Verschnaufen
    if (t > BRAKE2 + 1.2 && t < E.rumble + 0.8) for (let j = 0; j < 2; j++) {
      const ph = ((t * 0.9 + j * 0.5) % 1);
      g.fillStyle = `rgba(190,230,240,${0.8 * (1 - ph)})`;
      g.beginPath(); g.ellipse(fig.hc[0] - 50 - j * 26 - ph * 30, fig.hc[1] - 30 + ph * 110, 7, 11, 0.3, 0, 7); g.fill();
    }
    const head = comet(OUT, t, E.outro, E.iris);

    // ── Bildraum: Abdunkeln, Iris, Endkarte, Untertitel ─────────────────────
    g.setTransform(1, 0, 0, 1, 0, 0);
    const dim = sm((t - E.still) / 2.5) * (1 - sm((t - E.comet - 0.4) / 1.2));
    if (dim > 0) {
      const vg = g.createRadialGradient(W * 0.3, H * 0.75, 200, W * 0.5, H * 0.5, 1300);
      vg.addColorStop(0, 'rgba(0,10,8,0)'); vg.addColorStop(1, `rgba(0,10,8,${0.55 * dim})`);
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
    }
    if (t > E.iris) {
      const c = CR(OUT, E.iris), sx = (c[0] - cm.x) * z + W / 2, sy = GROUND * (1 - z) + (GROUND - c[1]) * z;
      const r = Math.pow(prog(t, E.iris, 0.75), 2) * 2400;
      g.save();
      g.beginPath(); g.arc(sx, sy, r, 0, 7); g.clip();
      const eg = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, 1100);
      eg.addColorStop(0, '#0a6052'); eg.addColorStop(0.55, C.petrol); eg.addColorStop(1, C.petrol);
      g.fillStyle = eg; g.fillRect(0, 0, W, H);
      endcard(t);
      g.restore();
    }
    const cap = TL.cap.find((c) => t >= c.at - 0.05 && t < c.at + c.len + 0.25);
    if (cap) {
      const k = Math.min(sm((t - cap.at + 0.05) / 0.18), 1 - sm((t - cap.at - cap.len - 0.05) / 0.2));
      g.font = '500 40px "IBM Plex Serif"'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(cap.text).width + 72;
      g.fillStyle = `rgba(4,32,28,${0.78 * k})`;
      g.beginPath(); g.roundRect(W / 2 - w / 2, H - 118, w, 70, 35); g.fill();
      g.fillStyle = `rgba(255,255,255,${k})`;
      g.fillText(cap.text, W / 2, H - 82);
    }
    if (TL.cap.length) {
      g.font = '500 20px "IBM Plex Mono"'; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
      g.fillStyle = t > E.iris + 0.4 || L < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(0,60,50,0.6)';
      g.fillText('AI-generated voice', W - 48, 54);
    }
    void head;
  };
  return render;
};

boot(TL, await setup());
