// „Chasing Tuesday“ — Lauf-Probe für die Zeichentrick-Fassung. Flaches 2D auf einer Canvas,
// der Held ist die Profil-Figur aus dem Figuren-Set in Einzelteilen, jedes Gelenk bewegt sich.
// render(t) ist rein in t. Nacht ohne Gold (Regel: Gold erst mit dem Schweif).
import serifUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-600-normal.woff2';
import kopfUrl from '../trailer-kit/art/rig/mann/kopf.png';
import rumpfUrl from '../trailer-kit/art/rig/mann/rumpf.png';
import oberarmUrl from '../trailer-kit/art/rig/mann/oberarm.png';
import unterarmUrl from '../trailer-kit/art/rig/mann/unterarm.png';
import oberschenkelUrl from '../trailer-kit/art/rig/mann/oberschenkel.png';
import unterschenkelUrl from '../trailer-kit/art/rig/mann/unterschenkel.png';
import {C, clamp01, easeInOut, easeOut, prog, loadFont, boot} from '../trailer-kit/kit.js';
import TL from './timeline.json';

const E = TL.ev;
const W = 1920, H = 1080, GROUND = 930, S = 0.82;
const PART = {
  kopf: {url: kopfUrl, box: [298, 38, 460, 253], pivot: [372, 222]},
  rumpf: {url: rumpfUrl, box: [525, 28, 675, 392], pivot: [600, 350]},
  oberarm: {url: oberarmUrl, box: [737, 58, 863, 248], pivot: [781, 102]},
  unterarm: {url: unterarmUrl, box: [887, 161, 1047, 392], pivot: [927, 203]},
  oberschenkel: {url: oberschenkelUrl, box: [316, 366, 429, 632], pivot: [372, 418]},
  unterschenkel: {url: unterschenkelUrl, box: [553, 455, 696, 730], pivot: [603, 502]},
};
const NECK = [12, -276], SHOULDER = [-14, -230], ELBOW = [2, 130], KNEE = [0, 170], SOLE = [18, 226], HAND = [62, 150];
const FORE_REST = Math.atan2(58, 127);
const rnd = (i, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (a, b, k) => a + (b - a) * k;
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const back = (x) => {
  x = clamp01(x);
  return 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
};

const setup = async () => {
  await loadFont('IBM Plex Serif', serifUrl, {weight: '600'});
  const img = {};
  await Promise.all(Object.entries(PART).map(([k, p]) => new Promise((res) => {
    const im = new Image();
    im.onload = () => res((img[k] = im));
    im.src = p.url;
  })));
  const app = document.getElementById('app');
  app.style.cssText = 'position:fixed;inset:0;background:#021a17;';
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  app.appendChild(cv);
  const g = cv.getContext('2d');

  // Tempo und Strecke: v(t) in px/s, D(t) als Integral
  const speed = (t) => {
    const a = 640 + 120 * easeInOut(prog(t, E.sprint, 0.8));
    const brake = 1 - easeOut(prog(t, E.catch, E.stop - E.catch));
    const go = easeInOut(prog(t, E.go, 0.7)) * 720;
    return t < E.go ? a * brake : go;
  };
  const dist = (t) => {
    let d = 0;
    const n = Math.ceil(t * 120);
    for (let i = 0; i < n; i++) d += speed((i + 0.5) / 120) / 120;
    return d;
  };
  const STRIDE = 520;

  // Pose: alle Winkel „nach vorn“ positiv. Mischung aus Lauf, Bremsen, Jubel, Stutzen.
  const pose = (t) => {
    const v = speed(t);
    const p = (dist(t) / STRIDE) * Math.PI * 2;
    const run = clamp01(v / 260);
    const leg = (ph) => ({th: 0.12 + 0.82 * Math.sin(ph), kn: 0.22 + 1.45 * Math.pow((Math.cos(ph + 0.35) + 1) / 2, 2)});
    const arm = (ph) => ({sh: -0.95 * Math.sin(ph), el: 1.5 + 0.3 * Math.sin(ph + 0.6)});
    const R = {lean: 0.26 + 0.035 * Math.sin(2 * p), head: -0.16 + 0.05 * Math.sin(2 * p - 0.9), near: leg(p), far: leg(p + Math.PI), an: arm(p), af: arm(p + Math.PI), lift: Math.max(0, Math.sin(2 * p + 0.5)) * 26};
    const reach = easeInOut(prog(t, E.sprint + 0.3, 0.6)) * (1 - prog(t, E.catch, 0.15));
    R.an = {sh: lerp(R.an.sh, 1.38 + 0.06 * Math.sin(2 * p), reach), el: lerp(R.an.el, 0.22, reach)};
    R.lean += 0.14 * reach;
    // Bremsen: Körper nach hinten, vorderes Bein gestreckt in den Boden
    const br = Math.sin(clamp01((t - E.catch) / (E.cheer - E.catch + 0.25)) * Math.PI);
    const B = {lean: -0.3, head: 0.18, near: {th: 0.95, kn: 0.1}, far: {th: -0.15, kn: 1.2}, an: {sh: 1.1, el: 0.9}, af: {sh: -1.3, el: 0.5}, lift: 0};
    // Jubel: gestreckt, Block hoch über dem Kopf
    const ch = easeInOut(prog(t, E.cheer, 0.35)) * (1 - easeInOut(prog(t, E.go - 0.15, 0.4)));
    const bob = Math.sin(clamp01((t - E.cheer) / 0.9) * Math.PI * 3) * (t < E.escape ? 1 : 0);
    const dbl = Math.sin(clamp01((t - E.look) / 0.45) * Math.PI);
    const up = 1 - easeInOut(prog(t, E.escape + 0.05, 0.3));
    const CH = {lean: -0.06 + 0.03 * bob, head: 0.22 * up - 0.1 * (1 - up) + 0.3 * dbl, near: {th: 0.1, kn: 0.12 + 0.12 * Math.abs(bob)}, far: {th: -0.1, kn: 0.12 + 0.12 * Math.abs(bob)}, an: {sh: lerp(0.5, 2.75, up) + 0.6 * dbl, el: lerp(0.9, 0.18, up) + 0.5 * dbl}, af: {sh: lerp(-0.2, 2.2, up * 0.8), el: 0.5}, lift: Math.abs(bob) * 20};
    const mix = (A, B2, k) => ({
      lean: lerp(A.lean, B2.lean, k), head: lerp(A.head, B2.head, k), lift: lerp(A.lift, B2.lift, k),
      near: {th: lerp(A.near.th, B2.near.th, k), kn: lerp(A.near.kn, B2.near.kn, k)}, far: {th: lerp(A.far.th, B2.far.th, k), kn: lerp(A.far.kn, B2.far.kn, k)},
      an: {sh: lerp(A.an.sh, B2.an.sh, k), el: lerp(A.an.el, B2.an.el, k)}, af: {sh: lerp(A.af.sh, B2.af.sh, k), el: lerp(A.af.el, B2.af.el, k)},
    });
    const idle = mix(CH, B, 0);
    let P = mix(idle, R, run);
    P = mix(P, B, br * 0.9);
    if (t >= E.stop && t < E.go + 0.5) P = mix(P, CH, ch);
    return P;
  };

  const part = (name, at, a, dark) => {
    const {box, pivot} = PART[name];
    g.save();
    g.translate(at[0], at[1]);
    g.rotate(a);
    g.scale(S, S);
    if (dark) g.filter = 'brightness(0.74) saturate(0.9)';
    g.drawImage(img[name], box[0] - pivot[0], box[1] - pivot[1], box[2] - box[0], box[3] - box[1]);
    g.restore();
  };
  /** Zeichnet die Figur mit der Hüfte bei hip; gibt Hand- und Fußpunkte zurück. */
  const figure = (t, hipX) => {
    const P = pose(t);
    const L = pose(t - 0.045); // Unterarme, Kopf und Unterschenkel ziehen leicht nach
    const legPts = (lg, lagKn) => {
      const knee = rot(KNEE, -lg.th);
      const sole = add(knee, rot(SOLE, -(lg.th - lagKn)));
      return {knee, sole};
    };
    const n = legPts(P.near, lerp(P.near.kn, L.near.kn, 0.5));
    const f = legPts(P.far, lerp(P.far.kn, L.far.kn, 0.5));
    const low = Math.max(n.sole[1], f.sole[1]);
    const hip = [hipX, GROUND - low * S - P.lift];
    const T = (v) => add(hip, rot(v, P.lean), S);
    const sh = T(SHOULDER), neck = T(NECK);
    const armDraw = (A, LA, dark, off) => {
      const s0 = add(sh, [off, 0]);
      const el = add(s0, rot(ELBOW, -A.sh), S);
      const fa = -(LA.sh * 0.35 + A.sh * 0.65 + lerp(A.el, LA.el, 0.6) - FORE_REST);
      part('unterarm', el, fa, dark);
      part('oberarm', s0, -A.sh, dark);
      return add(el, rot(HAND, fa), S);
    };
    const legDraw = (lg, pts, kn, dark, off) => {
      const h = add(hip, [off, 0]);
      part('unterschenkel', add(h, pts.knee, S), -(lg.th - kn), dark);
      part('oberschenkel', h, -lg.th, dark);
    };
    // Schatten am Boden
    g.fillStyle = 'rgba(0,0,0,0.28)';
    g.beginPath();
    g.ellipse(hipX + 10, GROUND + 6, 120 - P.lift * 1.2, 15 - P.lift * 0.2, 0, 0, 7);
    g.fill();
    armDraw(P.af, L.af, true, 8);
    legDraw(P.far, f, lerp(P.far.kn, L.far.kn, 0.5), true, 6);
    legDraw(P.near, n, lerp(P.near.kn, L.near.kn, 0.5), false, 0);
    part('rumpf', hip, P.lean, false);
    part('kopf', neck, P.lean * 0.5 + lerp(P.head, L.head, 0.7), false);
    const hand = armDraw(P.an, L.an, false, 0);
    return {hand, hip, soles: [add(hip, n.sole, S), add(hip, f.sole, S)]};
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
    const d = dist(t), v = speed(t);
    scenery(d, t);
    const heroX = 640 + 200 * easeInOut(prog(t, E.sprint, 1.0)) - 60 * easeInOut(prog(t, E.go, 1.2));
    // Tempostriche
    const sl = clamp01((v - 380) / 300);
    for (let i = 0; i < 9; i++) {
      const y = 380 + rnd(i, 21) * 430;
      const ph = (t * (1.6 + rnd(i, 22)) + rnd(i, 23)) % 1;
      g.fillStyle = `rgba(255,255,255,${0.16 * sl * Math.sin(ph * Math.PI)})`;
      g.fillRect(heroX - 160 - ph * 520 - rnd(i, 24) * 200, y, 150 + rnd(i, 25) * 160, 5);
    }
    // Staub bei jedem Aufsetzen
    const k0 = Math.floor(d / (STRIDE / 2));
    for (let k = k0; k > k0 - 4 && k > 0; k--) {
      const age = (d - k * (STRIDE / 2)) / Math.max(120, v);
      if (v < 60 || age > 0.5) continue;
      const x = heroX + 30 - (d - k * (STRIDE / 2));
      for (let j = 0; j < 3; j++) {
        g.fillStyle = `rgba(220,240,235,${0.3 * (1 - age / 0.5)})`;
        g.beginPath();
        g.arc(x - j * 22 - age * 60, GROUND - 6 - j * 8 - age * 40 * (j + 1) * 0.4, 10 + age * 40 - j * 2, 0, 7);
        g.fill();
      }
    }
    // Bremsstaub
    const bk = prog(t, E.catch, 0.9);
    if (bk > 0 && bk < 1) for (let j = 0; j < 7; j++) {
      g.fillStyle = `rgba(220,240,235,${0.34 * (1 - bk)})`;
      g.beginPath();
      g.arc(heroX + 150 + j * 26 + bk * 80 * rnd(j, 31), GROUND - 10 - rnd(j, 32) * 40 * bk - j * 3, 14 + bk * 46 * (0.5 + rnd(j, 33)), 0, 7);
      g.fill();
    }

    // Mittwoch überholt von hinten, während er jubelt
    const wx = -200 + (t - E.wed) * 980;
    if (t > E.wed) hopper('WED', wx, t, 0.36, 110, 0.1);

    const fig = figure(t, heroX);

    // Dienstag: vorneweg, gefangen, wieder weg
    if (t < E.catch) {
      const gap = 560 - 330 * easeInOut(prog(t, E.sprint, E.catch - E.sprint)) + Math.sin(t * 2.2) * 40;
      const k = prog(t, E.catch - 0.12, 0.12);
      const bx = heroX + gap, f = ((t / 0.4) % 1);
      if (k <= 0) hopper('TUE', bx, t, 0.4, 130);
      else block('TUE', lerp(bx, fig.hand[0] + 20, k), lerp(GROUND - Math.sin(Math.PI * f) * 130, fig.hand[1] + 40, k), 0.1);
    } else if (t < E.escape) {
      const wig = Math.sin(clamp01((t - E.escape + 0.5) / 0.5) * Math.PI * 5) * 0.16;
      block('TUE', fig.hand[0] + 16, fig.hand[1] + 30, -0.12 + wig, 1, 1);
    } else {
      const u = t - E.escape;
      const x0 = fig.hand[0] + 16, y0 = fig.hand[1] + 30;
      const fall = clamp01(u / 0.42);
      if (fall < 1) block('TUE', x0 + fall * 190, lerp(y0, GROUND, fall * fall) - Math.sin(fall * Math.PI) * 90, fall * 2.2, 1, 1);
      else hopper('TUE', heroX + 255 + (u - 0.42) * 840 - (dist(t) - dist(E.escape + 0.42)), t, 0.36, 120, -(E.escape + 0.42));
    }
    // „!“ beim Stutzen
    const ex = Math.sin(clamp01((t - E.look + 0.1) / 0.6) * Math.PI);
    if (ex > 0.01) {
      g.save();
      g.translate(fig.hip[0] + 60, fig.hip[1] - 560 - ex * 16);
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
