// 3D-Probe: Provider-Trailer, Szene P4 (Dashboard mit gebuchter Beratung).
// Eine Seite, render(t) ist rein in der Zeit. Alle Zeiten aus timeline.json,
// Farben aus den Compass-Tokens, Text wörtlich aus dem Briefing bzw. den
// Mock-Daten des Remotion-Trailers.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import serifUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-500-normal.woff2';
import monoUrl from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2';
import handUrl from '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2';
import {COMPASS} from '../../src/brand/tokens.gen.ts';
import {MOCK, VO} from '../../videos/trailer-provider/copy.ts';
import figureUrl from './figure.glb';
import TL from './timeline.json';

const P = COMPASS.primitives;
const C = {
  paper: '#ffffff',
  mist: P.primary[50],
  petrol: P.primary[500],
  petrolDeep: P.primary[700],
  petrolSoft: P.primary[200] ?? '#a8c4bf',
  ink: COMPASS.light.text.primary,
  inkSoft: COMPASS.light.text.secondary,
  gold: P.accent.brand,
  goldOnLight: P.accent[800],
};
const GRADIENT = ['#EAF3F1', '#DDECE8', '#E9E4D3']; // „der Gradient“, 165deg, Stops 0/55/100

// ─── kleine Helfer ───────────────────────────────────────────────────────────
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 4);
const easeInOut = (x) => {
  x = clamp01(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const prog = (t, a, d) => clamp01((t - a) / d);
/** Stückweise Keys [[t, v], …] mit weichem Übergang je Abschnitt. */
const keyed = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return v0 + (v1 - v0) * easeInOut((t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
};
/** Kamera: kubische Hermite-Kurve durch die Keys, läuft durch statt anzuhalten. */
const hermite = (keys, field, t, out) => {
  const n = keys.length;
  let i = 0;
  while (i < n - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[i];
  const k1 = keys[i + 1];
  const h = k1.t - k0.t;
  const u = clamp01((t - k0.t) / h);
  const tan = (j) => {
    const a = keys[Math.max(0, j - 1)];
    const b = keys[Math.min(n - 1, j + 1)];
    const dt = b.t - a.t;
    return [0, 1, 2].map((c) => ((b[field][c] - a[field][c]) / dt) * h);
  };
  const m0 = tan(i);
  const m1 = tan(i + 1);
  const u2 = u * u;
  const u3 = u2 * u;
  const v = [0, 1, 2].map(
    (c) =>
      (2 * u3 - 3 * u2 + 1) * k0[field][c] + (u3 - 2 * u2 + u) * m0[c] + (-2 * u3 + 3 * u2) * k1[field][c] + (u3 - u2) * m1[c],
  );
  return out.set(v[0], v[1], v[2]);
};

const loadFont = async (family, url, desc) => {
  const f = new FontFace(family, `url(${url})`, desc);
  await f.load();
  document.fonts.add(f);
};

// ─── Texturen aus 2D-Canvas ──────────────────────────────────────────────────
const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};
const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
const SANS = 'Inter, system-ui, sans-serif';
const label = (g, text, x, y, color = C.goldOnLight, size = 26) => {
  g.font = `500 ${size}px "IBM Plex Mono"`;
  g.fillStyle = color;
  g.letterSpacing = '4px';
  g.fillText(text, x, y);
  g.letterSpacing = '0px';
};

const drawBooked = (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  label(g, MOCK.label, 56, 92);
  g.fillStyle = C.ink;
  g.font = '500 92px "IBM Plex Serif"';
  g.fillText(MOCK.date, 56, 212);
  g.font = `500 40px ${SANS}`;
  g.fillStyle = C.inkSoft;
  g.fillText(MOCK.company, 56, 290);
  let x = 56;
  g.font = `600 30px ${SANS}`;
  for (const chip of MOCK.chips) {
    const cw = g.measureText(chip).width + 44;
    g.fillStyle = C.mist;
    rr(g, x, 350, cw, 60, 30);
    g.fill();
    g.fillStyle = C.petrol;
    g.fillText(chip, x + 22, 391);
    x += cw + 16;
  }
};
const drawRisk = (rows) => (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  label(g, MOCK.riskMap, 56, 92);
  MOCK.rows.slice(0, rows).forEach(([prio, name, where], i) => {
    const y = 150 + i * 150;
    g.strokeStyle = 'rgba(0,77,64,0.12)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(56, y - 18);
    g.lineTo(w - 56, y - 18);
    g.stroke();
    // Priorität als Petrol-Abstufung, kein Warnrot.
    const tone = prio.endsWith('1') ? C.petrol : prio.endsWith('2') ? '#4d8279' : C.mist;
    g.fillStyle = tone;
    rr(g, 56, y + 8, 190, 54, 27);
    g.fill();
    g.fillStyle = prio.endsWith('3') ? C.petrol : '#ffffff';
    g.font = `600 28px ${SANS}`;
    g.fillText(prio, 82, y + 45);
    g.fillStyle = C.ink;
    g.font = `600 42px ${SANS}`;
    g.fillText(name, 280, y + 36);
    g.fillStyle = C.inkSoft;
    g.font = `450 30px ${SANS}`;
    g.fillText(where, 280, y + 82);
  });
};
const drawShared = (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  label(g, MOCK.sharedLabel, 56, 88);
  MOCK.shared.forEach(([k, v], i) => {
    const y = 160 + i * 78;
    g.font = `450 34px ${SANS}`;
    g.fillStyle = C.inkSoft;
    g.fillText(k, 56, y);
    g.font = `600 34px ${SANS}`;
    g.fillStyle = C.ink;
    g.fillText(v, 420, y);
  });
};
const drawScreen = (g, w, h) => {
  g.fillStyle = '#f4f8f7';
  g.fillRect(0, 0, w, h);
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, 120);
  g.fillStyle = C.petrol;
  g.beginPath();
  g.arc(84, 60, 22, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = C.ink;
  g.font = `600 40px ${SANS}`;
  g.fillText(MOCK.dashboard, 130, 74);
  // Platzhalterflächen, aus denen die Karten sich lösen.
  g.fillStyle = 'rgba(0,77,64,0.06)';
  for (const [x, y, bw, bh] of [
    [90, 190, 860, 460],
    [90, 700, 860, 330],
    [1010, 190, 870, 840],
  ]) {
    rr(g, x, y, bw, bh, 28);
    g.fill();
  }
};

// ─── Bühne ───────────────────────────────────────────────────────────────────
const W = 1920;
const H = 1080;
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.92, metalness: 0, ...o});

const setup = async () => {
  await Promise.all([
    loadFont('IBM Plex Serif', serifUrl, {weight: '500'}),
    loadFont('IBM Plex Mono', monoUrl, {weight: '500'}),
    loadFont('Instrument Serif', handUrl, {style: 'italic'}),
    document.fonts.load('600 20px Inter'),
  ]);

  const app = document.getElementById('app');
  app.style.cssText = 'position:fixed;inset:0;';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  app.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = canvasTex(64, 512, (g, w, h) => {
    // 165deg läuft fast senkrecht von oben nach unten.
    const gr = g.createLinearGradient(0, 0, w * 0.3, h);
    gr.addColorStop(0, GRADIENT[0]);
    gr.addColorStop(0.55, GRADIENT[1]);
    gr.addColorStop(1, GRADIENT[2]);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 60);

  scene.add(new THREE.HemisphereLight('#ffffff', '#dfe9e6', 2.5));
  const sun = new THREE.DirectionalLight('#fff6e6', 1.25);
  sun.position.set(-2.6, 4.6, 3.6);
  sun.target.position.set(0.1, 0.9, 0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.01;
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 14});
  scene.add(sun, sun.target);

  const add = (geo, material, pos, opt = {}) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(...pos);
    m.castShadow = opt.cast ?? true;
    m.receiveShadow = opt.receive ?? true;
    (opt.parent ?? scene).add(m);
    return m;
  };

  // Boden nimmt nur Schatten auf, der Gradient bleibt sichtbar.
  const floor = add(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({opacity: 0.1}), [0, 0, 0], {cast: false});
  floor.rotation.x = -Math.PI / 2;

  // Schreibtisch
  const DESK = 0.75;
  add(new RoundedBoxGeometry(3.3, 0.06, 1.7, 5, 0.025), mat('#fbfcfb'), [0.05, DESK - 0.03, 0.25]);
  for (const x of [-1.4, 1.5]) add(new RoundedBoxGeometry(0.06, DESK - 0.06, 1.3, 3, 0.02), mat(C.petrolSoft), [x, (DESK - 0.06) / 2, 0.25]);

  // Monitor
  const SCREEN = {w: 1.9, h: 1.07, y: 1.38};
  add(new RoundedBoxGeometry(SCREEN.w + 0.07, SCREEN.h + 0.07, 0.05, 5, 0.022), mat(C.petrolDeep), [0, SCREEN.y, -0.03]);
  add(new RoundedBoxGeometry(0.16, 0.34, 0.05, 3, 0.02), mat(C.petrolDeep), [0, 0.92, -0.08]);
  add(new RoundedBoxGeometry(0.6, 0.025, 0.3, 4, 0.012), mat(C.petrolDeep), [0, DESK + 0.012, -0.06]);
  const screenMat = new THREE.MeshStandardMaterial({map: canvasTex(1920, 1080, drawScreen), roughness: 1});
  add(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), screenMat, [0, SCREEN.y, 0.001], {cast: false});

  // Requisiten
  add(new RoundedBoxGeometry(0.62, 0.02, 0.2, 3, 0.009), mat(C.mist), [-0.38, DESK + 0.01, 0.78]);
  const cup = add(new THREE.CylinderGeometry(0.045, 0.038, 0.1, 32), mat(C.petrol), [-1.02, DESK + 0.05, 0.5]);
  add(new THREE.TorusGeometry(0.028, 0.008, 10, 24), mat(C.petrol), [-0.055, 0, 0], {parent: cup});
  add(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 32), mat(C.paper), [1.3, DESK + 0.08, -0.12]);
  [
    [0, 0.3, 0, 0.13],
    [-0.1, 0.2, 0.03, 0.1],
    [0.11, 0.22, -0.02, 0.105],
    [0.02, 0.43, 0.02, 0.085],
  ].forEach(([x, y, z, r]) => add(new THREE.SphereGeometry(r, 24, 18), mat(C.petrol), [1.3 + x, DESK + y, -0.12 + z]));

  // Dashboard-Karten: echte Körper, die sich aus dem Bildschirm lösen.
  const card = (w, h, tex, pos, lift) => {
    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], 0.004);
    scene.add(group);
    add(new RoundedBoxGeometry(w, h, 0.014, 5, 0.006), mat(C.paper), [0, 0, 0], {parent: group});
    const face = new THREE.MeshStandardMaterial({map: tex, roughness: 1});
    const m = add(new THREE.PlaneGeometry(w - 0.012, h - 0.012), face, [0, 0, 0.0075], {parent: group, cast: false});
    return {group, face: m, w, h, x: pos[0], y: pos[1], lift};
  };
  const booked = card(0.84, 0.44, canvasTex(1008, 528, drawBooked), [-0.46, 1.61, 0], 0.24);
  const riskTex = [0, 1, 2, 3, 4].map((n) => canvasTex(960, 792, drawRisk(n)));
  const risk = card(0.8, 0.66, riskTex[0], [0.48, 1.44, 0], 0.36);
  const shared = card(0.84, 0.34, canvasTex(1008, 408, drawShared), [-0.46, 1.12, 0], 0.15);

  // Notizblock mit wachsender Handschrift
  const PAD = {w: 0.4, h: 0.54, x: 0.55, z: 0.8, rot: -0.12};
  const padGroup = new THREE.Group();
  padGroup.position.set(PAD.x, DESK, PAD.z);
  padGroup.rotation.y = PAD.rot;
  scene.add(padGroup);
  add(new RoundedBoxGeometry(PAD.w, 0.016, PAD.h, 4, 0.007), mat(C.paper), [0, 0.008, 0], {parent: padGroup});
  const padCanvas = document.createElement('canvas');
  padCanvas.width = 800;
  padCanvas.height = 1080;
  const padTex = new THREE.CanvasTexture(padCanvas);
  padTex.colorSpace = THREE.SRGBColorSpace;
  padTex.anisotropy = 8;
  const padFace = add(new THREE.PlaneGeometry(PAD.w - 0.01, PAD.h - 0.01), new THREE.MeshStandardMaterial({map: padTex, roughness: 1}), [0, 0.0165, 0], {parent: padGroup, cast: false});
  padFace.rotation.x = -Math.PI / 2;
  const NOTE = {x: 96, y0: 330, dy: 220, size: 132};
  const padG = padCanvas.getContext('2d');
  padG.font = `italic 400 ${NOTE.size}px "Instrument Serif"`;
  const noteW = MOCK.notes.map((n) => padG.measureText(n).width);
  const drawPad = (p) => {
    const g = padG;
    g.fillStyle = C.paper;
    g.fillRect(0, 0, 800, 1080);
    g.strokeStyle = 'rgba(0,77,64,0.10)';
    g.lineWidth = 3;
    for (let y = NOTE.y0 + 34; y < 1040; y += NOTE.dy / 2) {
      g.beginPath();
      g.moveTo(70, y);
      g.lineTo(730, y);
      g.stroke();
    }
    g.fillStyle = C.petrol;
    g.fillRect(70, 110, 120, 12);
    g.font = `italic 400 ${NOTE.size}px "Instrument Serif"`;
    g.fillStyle = C.ink;
    MOCK.notes.forEach((n, i) => {
      if (p[i] <= 0) return;
      g.save();
      g.beginPath();
      g.rect(NOTE.x - 10, NOTE.y0 + i * NOTE.dy - NOTE.size, (noteW[i] + 20) * p[i], NOTE.size * 1.5);
      g.clip();
      g.fillText(n, NOTE.x, NOTE.y0 + i * NOTE.dy);
      g.restore();
    });
    padTex.needsUpdate = true;
  };
  /** Canvas-Pixel auf dem Block → Weltpunkt der Stiftspitze. */
  const padPoint = (px, py, out) =>
    padGroup.localToWorld(out.set((px / 800 - 0.5) * (PAD.w - 0.01), 0.018, (py / 1080 - 0.5) * (PAD.h - 0.01)));

  // Figur: bewusst abstrakt, ohne Gesicht, in Markentönen.
  // Figur aus Blender (figure.py → figure.glb): abstrakt, ohne Gesicht.
  // Die Szene setzt die Markentöne über die Materialnamen.
  const FIG = {x: 0.08, z: 1.5};
  const tone = {cloth: mat(C.petrol), cloth2: mat(C.petrolDeep), clay: mat('#eef1ee'), hair: mat(C.petrolDeep), collar: mat(C.paper)};
  const gltf = await new GLTFLoader().parseAsync(await (await fetch(figureUrl)).arrayBuffer(), '');
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.material = tone[o.material.name] ?? tone.cloth;
    o.castShadow = true;
    o.receiveShadow = true;
  });
  scene.add(gltf.scene);
  // Stuhl
  add(new RoundedBoxGeometry(0.5, 0.62, 0.06, 4, 0.03), mat(C.petrolSoft), [FIG.x, 0.92, FIG.z + 0.22]);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 16), mat(C.petrolSoft), [FIG.x, 0.3, FIG.z + 0.15]);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 32), mat(C.petrolSoft), [FIG.x, 0.015, FIG.z + 0.15]);
  add(new RoundedBoxGeometry(0.46, 0.06, 0.44, 4, 0.03), mat(C.petrolSoft), [FIG.x, 0.62, FIG.z + 0.02]);
  // Rechter Unterarm mit Hand: dreht sich um den Ellbogen zur Stiftspitze.
  const armR = new THREE.Group();
  const elbowR = new THREE.Vector3(FIG.x + 0.4, 0.94, FIG.z - 0.2);
  armR.position.copy(elbowR);
  const armParts = [];
  gltf.scene.traverse((o) => {
    if (o.name === 'foreR' || o.name.startsWith('handR')) armParts.push(o);
  });
  for (const o of armParts) {
    o.position.set(0, 0, 0);
    armR.add(o);
  }
  armR.matrixAutoUpdate = false;
  scene.add(armR);
  const ARM = {len: 0.34, reach: 0.105, curl: 0.085};
  const pen = add(new THREE.CylinderGeometry(0.0065, 0.0065, 0.16, 12), mat(C.petrolDeep), [0, 0, 0]);
  const penTip = add(new THREE.ConeGeometry(0.0065, 0.02, 12), mat(C.gold), [0, 0, 0]);

  // ─── Der Schweif: runder Kopf, kein Lichtpunkt, läuft nach hinten aus ──────
  const path = new THREE.CatmullRomCurve3(
    [
      [-2.7, 2.7, 2.4], [-1.7, 2.1, 1.2], [-1.08, 1.5, 0.42],
      [-0.9, 1.345, 0.31], [-0.46, 1.33, 0.31], [-0.04, 1.345, 0.31],
      [0.2, 1.5, 0.24], [0.42, 1.62, 0.17], [0.7, 1.52, 0.17], [0.9, 1.3, 0.2],
      [1.08, 1.12, 0.36], [1.02, 0.92, 0.56], [0.86, 0.8, 0.5],
      [0.56, 0.79, 0.42], [0.3, 0.79, 0.52], [0.24, 0.79, 0.8],
    ].map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal',
  );
  const PATH_LEN = path.getLength();
  const SEG = 220;
  const RAD = 10;
  const R = 0.017;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array((SEG + 1) * RAD * 3);
  const sIdx = [];
  for (let i = 0; i < SEG; i++)
    for (let j = 0; j < RAD; j++) {
      const a = i * RAD + j;
      const b = i * RAD + ((j + 1) % RAD);
      sIdx.push(a, b, a + RAD, b, b + RAD, a + RAD);
    }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setIndex(sIdx);
  const schweif = new THREE.Mesh(sGeo, new THREE.MeshStandardMaterial({color: C.gold, emissive: C.gold, emissiveIntensity: 0.38, roughness: 0.38, metalness: 0.25}));
  schweif.castShadow = true;
  schweif.frustumCulled = false;
  scene.add(schweif);
  const pt = new THREE.Vector3();
  const tg = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const bin = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const SIDE = new THREE.Vector3(0, 0, 1);
  const drawSchweif = (tail, head) => {
    const span = head - tail;
    schweif.visible = span > 0.002;
    if (!schweif.visible) return;
    const lenM = span * PATH_LEN;
    for (let i = 0; i <= SEG; i++) {
      const f = i / SEG; // 0 = Ende, 1 = Kopf
      const u = tail + span * f;
      path.getPointAt(u, pt);
      path.getTangentAt(u, tg);
      const ref = Math.abs(tg.y) > 0.9 ? SIDE : UP;
      nrm.crossVectors(tg, ref).normalize();
      bin.crossVectors(tg, nrm).normalize();
      const dHead = (1 - f) * lenM; // Meter bis zum Kopf
      const cap = dHead < R ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - dHead / R, 2))) : 1;
      const taper = Math.pow(clamp01(f / 0.72), 0.8);
      const r = R * cap * (0.12 + 0.88 * taper);
      for (let j = 0; j < RAD; j++) {
        const a = (j / RAD) * Math.PI * 2;
        const o = (i * RAD + j) * 3;
        sPos[o] = pt.x + (nrm.x * Math.cos(a) + bin.x * Math.sin(a)) * r;
        sPos[o + 1] = pt.y + (nrm.y * Math.cos(a) + bin.y * Math.sin(a)) * r;
        sPos[o + 2] = pt.z + (nrm.z * Math.cos(a) + bin.z * Math.sin(a)) * r;
      }
    }
    sGeo.attributes.position.needsUpdate = true;
    sGeo.computeVertexNormals();
  };

  // ─── Untertitel und Kennzeichnung (2D über dem Bild) ───────────────────────
  const cap = document.createElement('div');
  cap.style.cssText = `position:absolute;left:50%;bottom:6.2%;transform:translateX(-50%);max-width:68%;padding:0.9vw 1.7vw;border-radius:1.2vw;background:rgba(255,255,255,0.86);color:${C.ink};font:600 1.62vw/1.3 ${SANS};text-align:center;letter-spacing:-0.005em;`;
  app.appendChild(cap);
  const tag = document.createElement('div');
  tag.textContent = 'AI-generated voice';
  tag.style.cssText = `position:absolute;left:5%;bottom:7%;color:${C.inkSoft};font:500 0.78vw "IBM Plex Mono";letter-spacing:0.14em;text-transform:uppercase;opacity:0.8;`;
  app.appendChild(tag);

  const resize = () => {
    renderer.setPixelRatio(1);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const tip = new THREE.Vector3();
  const wrist = new THREE.Vector3();
  const grip = new THREE.Vector3();
  const ax = new THREE.Vector3();
  const ay = new THREE.Vector3();
  const az = new THREE.Vector3();
  const REST = [NOTE.x + 40, NOTE.y0 - 40];
  const liftCard = (c, t, at) => {
    const p = easeOut(prog(t, at, 1.1));
    c.group.position.z = 0.004 + c.lift * p;
    c.group.rotation.y = (1 - p) * 0 + Math.sin(t * 0.7 + c.x) * 0.012 * p;
    c.group.position.y = c.y + Math.sin(t * 0.9 + c.y * 3) * 0.004 * p;
    c.group.visible = t >= at - 0.02;
    return p;
  };

  const render = (t) => {
    // Bildschirm geht an
    const on = easeOut(prog(t, TL.screenOn, 0.9));
    screenMat.color.setScalar(0.25 + 0.75 * on);

    liftCard(booked, t, TL.booked);
    liftCard(risk, t, TL.risk);
    liftCard(shared, t, TL.shared);
    const rows = TL.rows.filter((r) => t >= r).length;
    if (risk.face.material.map !== riskTex[rows]) risk.face.material.map = riskTex[rows];

    // Schreiben
    const wp = TL.write.map(([a, b]) => clamp01((t - a) / (b - a)));
    drawPad(wp);
    let active = -1;
    TL.write.forEach(([a], i) => {
      if (t >= a - 0.25) active = i;
    });
    let px = REST[0];
    let py = REST[1];
    if (active >= 0) {
      const p = wp[active];
      const writing = p > 0 && p < 1;
      px = NOTE.x + noteW[active] * p + 6;
      py = NOTE.y0 + active * NOTE.dy - 26 + (writing ? Math.sin(t * 34) * 20 : 0);
      // Anflug auf die Zeile
      const into = easeInOut(prog(t, TL.write[active][0] - 0.25, 0.25));
      const prev = active === 0 ? REST : [NOTE.x + noteW[active - 1] + 6, NOTE.y0 + (active - 1) * NOTE.dy - 26];
      px = prev[0] + (NOTE.x + 6 - prev[0]) * (1 - into) * 0 + (px - prev[0]) * into;
      py = prev[1] + (py - prev[1]) * into;
    }
    padPoint(px, py, tip);
    const hover = active >= 0 && wp[active] > 0 && wp[active] < 1 ? 0 : 0.012;
    tip.y += hover;
    const penDir = new THREE.Vector3(0.32, 0.8, 0.5).normalize();
    pen.position.copy(tip).addScaledVector(penDir, 0.1);
    pen.quaternion.setFromUnitVectors(UP, penDir);
    penTip.position.copy(tip).addScaledVector(penDir, 0.01);
    penTip.quaternion.setFromUnitVectors(UP, penDir.clone().negate());
    // Arm so drehen, dass die Fingerspitzen am Stift greifen.
    grip.copy(tip).addScaledVector(penDir, 0.05);
    wrist.copy(grip);
    for (let k = 0; k < 4; k++) {
      ay.subVectors(wrist, elbowR).normalize();
      az.copy(UP).addScaledVector(ay, -UP.dot(ay)).normalize();
      wrist.copy(grip).addScaledVector(ay, -ARM.reach).addScaledVector(az, ARM.curl);
    }
    ay.subVectors(wrist, elbowR);
    const stretch = ay.length() / ARM.len;
    ay.normalize();
    az.copy(UP).addScaledVector(ay, -UP.dot(ay)).normalize();
    ax.crossVectors(ay, az);
    armR.matrix.makeBasis(ax, ay, az).setPosition(elbowR);
    armR.matrixWorldNeedsUpdate = true;
    void stretch;

    // Schweif
    drawSchweif(keyed(TL.schweif.tail, t), keyed(TL.schweif.head, t));

    // Kamera mit ruhigem Eigenleben
    hermite(TL.camera, 'pos', t, camPos);
    hermite(TL.camera, 'look', t, camLook);
    camPos.x += Math.sin(t * 0.55) * 0.018;
    camPos.y += Math.sin(t * 0.43 + 1) * 0.012;
    const dbg = window.__SIM_CONFIG?.cam; // nur für Prüfbilder
    if (dbg) {
      camPos.set(...dbg.pos);
      camLook.set(...dbg.look);
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // Untertitel
    let line = '';
    let op = 0;
    TL.vo.forEach((v, i) => {
      const o = Math.min(prog(t, v.at - 0.1, 0.3), 1 - prog(t, v.at + v.len + 0.5, 0.3));
      if (o > op) {
        op = o;
        line = VO.p4[i];
      }
    });
    cap.textContent = line;
    cap.style.opacity = op;

    renderer.render(scene, camera);
  };
  return render;
};

const render = await setup();
const capture = !!window.__CAPTURE || new URLSearchParams(location.search).has('capture');
window.SIM = {duration: TL.duration, fps: TL.fps, ready: true, render};
render(0);
if (!capture) {
  const t0 = performance.now();
  const loop = (now) => {
    render(((now - t0) / 1000) % TL.duration);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
