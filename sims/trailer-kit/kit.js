// Gemeinsamer Bühnen-Baukasten für die Trailer-Szenen im kombinierten Look:
// 3D-Bühne (Schreibtisch, Monitor, Karten als Körper), illustrierte Figuren als
// Ebenen, der Schweif als Band mit rundem Kopf, Untertitel und KI-Kennzeichnung.
// Farben nur aus den Compass-Tokens. Jede Szene liefert ihre eigene timeline.json.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import serifUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-500-normal.woff2';
import monoUrl from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2';
import handUrl from '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2';
import {COMPASS} from '../../src/brand/tokens.gen.ts';
import figurePetrolUrl from './art/figure-back.png';
import figureGoldUrl from './art/figure-back-gold.png';
import figureNeutralUrl from './art/figure-back-neutral.png';

// Farbrollen des Pullovers (Festlegung 2026-12-21): Petrol = Ausgangslage,
// Gold = CompliHub360 arbeitet bzw. die Lösung ist da, Neutral = Fachperson/Anbieter.
const FIGURE = {petrol: figurePetrolUrl, gold: figureGoldUrl, neutral: figureNeutralUrl};

export {THREE, RoundedBoxGeometry};
const P = COMPASS.primitives;
export const C = {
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
export const GRADIENT = ['#EAF3F1', '#DDECE8', '#E9E4D3']; // „der Gradient“, 165deg, Stops 0/55/100
export const W = 1920;
export const H = 1080;

// ─── kleine Helfer ───────────────────────────────────────────────────────────
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 4);
export const easeInOut = (x) => {
  x = clamp01(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const prog = (t, a, d) => clamp01((t - a) / d);
/** Stückweise Keys [[t, v], …] mit weichem Übergang je Abschnitt. */
export const keyed = (keys, t) => {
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
export const hermite = (keys, field, t, out) => {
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

export const loadFont = async (family, url, desc) => {
  const f = new FontFace(family, `url(${url})`, desc);
  await f.load();
  document.fonts.add(f);
};

// ─── Texturen aus 2D-Canvas ──────────────────────────────────────────────────
export const canvasTex = (w, h, draw) => {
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
export const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
export const SANS = 'Inter, system-ui, sans-serif';
export const label = (g, text, x, y, color = C.goldOnLight, size = 26) => {
  g.font = `500 ${size}px "IBM Plex Mono"`;
  g.fillStyle = color;
  g.letterSpacing = '4px';
  g.fillText(text, x, y);
  g.letterSpacing = '0px';
};

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.92, metalness: 0, ...o});
export const loadTex = async (url) => {
  const t = await new THREE.TextureLoader().loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
/** Illustration als unbeleuchtete Ebene; der Schatten kommt über den Alphakanal. */
export const cutout = (tex, w, h, clip) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, ...(clip ? {clippingPlanes: clip, clipShadows: true} : {})}),
  );
  m.castShadow = true;
  return m;
};

export const DESK = 0.75;
export const SCREEN = {w: 1.9, h: 1.07, y: 1.38};

/** Bühne: Renderer, Gradient, Licht, Boden, Schreibtisch, Monitor, Requisiten. */
export const createStage = async ({drawScreen, props = true} = {}) => {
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
  scene.userData.camera = camera;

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

  // Schreibtisch, Monitor und Requisiten hängen in einer Gruppe, damit eine Szene sie ausblenden kann.
  const desk = new THREE.Group();
  scene.add(desk);
  const addD = (geo, material, pos, opt = {}) => add(geo, material, pos, {parent: desk, ...opt});
  // Schreibtisch
  addD(new RoundedBoxGeometry(3.3, 0.06, 1.7, 5, 0.025), mat('#fbfcfb'), [0.05, DESK - 0.03, 0.25]);
  for (const x of [-1.4, 1.5]) addD(new RoundedBoxGeometry(0.06, DESK - 0.06, 1.3, 3, 0.02), mat(C.petrolSoft), [x, (DESK - 0.06) / 2, 0.25]);

  // Monitor
  addD(new RoundedBoxGeometry(SCREEN.w + 0.07, SCREEN.h + 0.07, 0.05, 5, 0.022), mat(C.petrolDeep), [0, SCREEN.y, -0.03]);
  addD(new RoundedBoxGeometry(0.16, 0.34, 0.05, 3, 0.02), mat(C.petrolDeep), [0, 0.92, -0.08]);
  addD(new RoundedBoxGeometry(0.6, 0.025, 0.3, 4, 0.012), mat(C.petrolDeep), [0, DESK + 0.012, -0.06]);
  const screenMat = new THREE.MeshStandardMaterial({map: canvasTex(1920, 1080, drawScreen), roughness: 1});
  addD(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), screenMat, [0, SCREEN.y, 0.001], {cast: false});

  if (props) {
    addD(new RoundedBoxGeometry(0.62, 0.02, 0.2, 3, 0.009), mat(C.mist), [-0.38, DESK + 0.01, 0.78]);
    const cup = addD(new THREE.CylinderGeometry(0.045, 0.038, 0.1, 32), mat(C.petrol), [-1.02, DESK + 0.05, 0.5]);
    addD(new THREE.TorusGeometry(0.028, 0.008, 10, 24), mat(C.petrol), [-0.055, 0, 0], {parent: cup});
    addD(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 32), mat(C.paper), [1.3, DESK + 0.08, -0.12]);
    [
      [0, 0.3, 0, 0.13],
      [-0.1, 0.2, 0.03, 0.1],
      [0.11, 0.22, -0.02, 0.105],
      [0.02, 0.43, 0.02, 0.085],
    ].forEach(([x, y, z, r]) => addD(new THREE.SphereGeometry(r, 24, 18), mat(C.petrol), [1.3 + x, DESK + y, -0.12 + z]));
  }

  /** Karte als echter Körper, der sich aus dem Bildschirm löst. */
  const card = (w, h, tex, pos, lift) => {
    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], 0.004);
    scene.add(group);
    add(new RoundedBoxGeometry(w, h, 0.014, 5, 0.006), mat(C.paper), [0, 0, 0], {parent: group});
    const face = new THREE.MeshStandardMaterial({map: tex, roughness: 1});
    const m = add(new THREE.PlaneGeometry(w - 0.012, h - 0.012), face, [0, 0, 0.0075], {parent: group, cast: false});
    return {group, face: m, w, h, x: pos[0], y: pos[1], lift};
  };
  const liftCard = (c, t, at) => {
    const p = easeOut(prog(t, at, 1.1));
    c.group.position.z = 0.004 + c.lift * p;
    c.group.rotation.y = Math.sin(t * 0.7 + c.x) * 0.012 * p;
    c.group.position.y = c.y + Math.sin(t * 0.9 + c.y * 3) * 0.004 * p;
    c.group.visible = t >= at - 0.02;
    return p;
  };
  /** Bildschirm geht an. */
  const screenOn = (t, at) => screenMat.color.setScalar(0.25 + 0.75 * easeOut(prog(t, at, 0.9)));

  const resize = () => {
    renderer.setPixelRatio(1);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  // Kamera: Hermite-Fahrt durch die Keys mit ruhigem Eigenleben.
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const fly = (keys, t) => {
    hermite(keys, 'pos', t, camPos);
    hermite(keys, 'look', t, camLook);
    camPos.x += Math.sin(t * 0.55) * 0.018;
    camPos.y += Math.sin(t * 0.43 + 1) * 0.012;
    const dbg = window.__SIM_CONFIG?.cam; // nur für Prüfbilder
    if (dbg) {
      camPos.set(...dbg.pos);
      camLook.set(...dbg.look);
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    return camPos;
  };

  return {app, renderer, scene, camera, desk, add, card, liftCard, screenOn, screenMat, fly, draw: () => renderer.render(scene, camera)};
};

/** Die Anbieter-Figur von hinten am Schreibtisch. Dreht sich zur Kamera und
 *  blendet aus, sobald die Kamera an ihr vorbei ist. */
export const addBackFigure = async (stage, {role = 'petrol', to, FIG = {x: 0.08, z: 1.5}} = {}) => {
  // Bildmaße: Scheitel bei y=115, Boden bei y=1030 von 1152 → Sitzhöhe 1,62 m.
  const BODY_H = (1152 * 1.62) / 915;
  const make = async (r, dz) => {
    const body = cutout(await loadTex(FIGURE[r]), BODY_H * 0.75, BODY_H);
    body.geometry.translate(0, BODY_H / 2 - ((1152 - 1030) / 915) * 1.62, 0);
    body.position.set(FIG.x, 0, FIG.z + dz);
    stage.scene.add(body);
    return body;
  };
  const a = await make(role, 0);
  // Zweite Rolle für einen weichen Farbwechsel (mix 0 → 1), liegt knapp davor.
  const b = to ? await make(to, 0.002) : null;
  return (camPos, mix = 0) => {
    const seen = clamp01((camPos.z - (FIG.z + 0.12)) / 0.25);
    for (const [body, o] of [[a, 1], [b, mix]]) {
      if (!body) continue;
      body.rotation.y = Math.atan2(camPos.x - FIG.x, camPos.z - FIG.z) * 0.85;
      body.material.opacity = seen * o;
      body.visible = seen * o > 0.01;
      body.castShadow = seen > 0.6 && body === a;
    }
  };
};

/** Der Schweif: kein Körper, sondern eine flache Lichtspur. Heller, runder Kopf,
 *  nach hinten läuft sie schmal und transparent aus; daneben ziehen feine
 *  Geschwindigkeitsstreifen. Immer zur Kamera gedreht, wirft keinen Schatten. */
export const makeSchweif = (scene, points, R = 0.017) => {
  const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const SEG = 180;
  const gold = new THREE.Color(C.gold);
  const light = new THREE.Color('#f6d48a');
  // Lagen: [seitlicher Versatz, Breite, Deckkraft, Start, Ende, Farbe, Exponent des Ausblendens]
  const LAYERS = [
    {off: 0, w: 1.25, a: 1, from: 0, to: 1, col: gold, pow: 1.7, cap: true},
    {off: 0.3, w: 0.3, a: 0.6, from: 0.35, to: 0.9, col: light, pow: 2.2},
    {off: 1.5, w: 0.16, a: 0.55, from: 0.02, to: 0.86, col: gold, pow: 1.1},
    {off: -1.35, w: 0.2, a: 0.5, from: 0.12, to: 0.9, col: gold, pow: 1.2},
    {off: -2.3, w: 0.1, a: 0.35, from: 0.2, to: 0.74, col: light, pow: 1.0},
    {off: 2.4, w: 0.1, a: 0.3, from: 0.3, to: 0.8, col: light, pow: 1.0},
  ];
  const N = (SEG + 1) * 2;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(LAYERS.length * N * 3);
  const col = new Float32Array(LAYERS.length * N * 4);
  const idx = [];
  LAYERS.forEach((_, l) => {
    for (let i = 0; i < SEG; i++) {
      const a = l * N + i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide}));
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  scene.add(mesh);
  // Runder Kopf als eigene Scheibe: bleibt rund, egal wie lang der Pfad ist.
  const tip = new THREE.Mesh(new THREE.CircleGeometry(R * 1.25, 40), new THREE.MeshBasicMaterial({color: C.gold, transparent: true, depthWrite: false}));
  tip.renderOrder = 11;
  scene.add(tip);
  const pt = new THREE.Vector3();
  const tg = new THREE.Vector3();
  const side = new THREE.Vector3();
  const view = new THREE.Vector3();
  const drawSchweif = (tail, head) => {
    const span = head - tail;
    mesh.visible = span > 0.002;
    tip.visible = mesh.visible;
    if (!mesh.visible) return;
    const cam = scene.userData.camera;
    path.getPointAt(Math.min(1, head), tip.position);
    tip.quaternion.copy(cam.quaternion);
    const lenM = span * path.getLength();
    LAYERS.forEach((L, l) => {
      for (let i = 0; i <= SEG; i++) {
        const g = i / SEG; // 0 = Ende der Lage, 1 = ihr vorderes Ende
        const f = L.from + (L.to - L.from) * g; // Lage auf dem ganzen Schweif
        const u = tail + span * f;
        path.getPointAt(u, pt);
        path.getTangentAt(u, tg);
        view.copy(cam.position).sub(pt);
        side.crossVectors(tg, view).normalize();
        const dHead = (1 - f) * lenM;
        const cap = L.cap ? 1 : Math.sin(Math.PI * Math.min(1, g * 1.02)) ** 0.6;
        const wHalf = R * L.w * cap * (0.03 + 0.97 * Math.pow(f, 1.5));
        const alpha = L.a * Math.pow(f, L.pow) * (L.cap ? 1 : Math.sin(Math.PI * g));
        const ox = side.x * R * L.off * (0.35 + 0.65 * f);
        const oy = side.y * R * L.off * (0.35 + 0.65 * f);
        const oz = side.z * R * L.off * (0.35 + 0.65 * f);
        for (let k = 0; k < 2; k++) {
          const sgn = k ? 1 : -1;
          const o = (l * N + i * 2 + k) * 3;
          pos[o] = pt.x + ox + side.x * wHalf * sgn;
          pos[o + 1] = pt.y + oy + side.y * wHalf * sgn;
          pos[o + 2] = pt.z + oz + side.z * wHalf * sgn;
          const c = (l * N + i * 2 + k) * 4;
          col[c] = L.col.r;
          col[c + 1] = L.col.g;
          col[c + 2] = L.col.b;
          col[c + 3] = alpha;
        }
      }
    });
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };

  drawSchweif.path = path;
  return drawSchweif;
};

/** Untertitel (wörtlicher Sprechertext) und Kennzeichnung der KI-Stimme. */
export const makeCaptions = (app, lines, vo) => {
  const cap = document.createElement('div');
  cap.style.cssText = `position:absolute;left:50%;bottom:6.2%;transform:translateX(-50%);max-width:68%;padding:0.9vw 1.7vw;border-radius:1.2vw;background:rgba(255,255,255,0.86);color:${C.ink};font:600 1.62vw/1.3 ${SANS};text-align:center;letter-spacing:-0.005em;`;
  app.appendChild(cap);
  const tag = document.createElement('div');
  tag.textContent = 'AI-generated voice';
  tag.style.cssText = `position:absolute;left:5%;bottom:7%;color:${C.inkSoft};font:500 0.78vw "IBM Plex Mono";letter-spacing:0.14em;text-transform:uppercase;opacity:0.8;`;
  app.appendChild(tag);
  return (t) => {
    let line = '';
    let op = 0;
    vo.forEach((v, i) => {
      const o = Math.min(prog(t, v.at - 0.1, 0.3), 1 - prog(t, v.at + v.len + 0.5, 0.3));
      if (o > op) {
        op = o;
        line = lines[i];
      }
    });
    cap.textContent = line;
    cap.style.opacity = op;
  };
};

export const boot = (TL, render) => {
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
};
