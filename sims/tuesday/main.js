// „Who took Tuesday?“ — Provider-Film im Zeit-Konzept (Storyboard, überall Variante A).
// Wochentage sind Blöcke ohne Gesicht. Bis zur Rückgabe ist die Welt Nacht unter einer
// Lampe und ohne Gold; der Schweif (Form aus dem Logo, als Fläche) bringt den Tag zurück.
// Jede Zeit steht in timeline.json. Sprechertext: siehe timeline.lines (Entwurf, die
// briefing-wörtlichen Sätze stehen in videos/trailer-provider/copy.ts).
import serifUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-500-normal.woff2';
import serifBoldUrl from '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-600-normal.woff2';
import monoUrl from '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2';
import {CLOSE} from '../../videos/trailer-provider/copy.ts';
import {CLAIM, MARK_ARC, MARK_ARC_LOWER, MARK_SWOOSH, WORDMARK_GOLD, WORDMARK_INK} from '../../src/brand/logo-paths.ts';
import {globusPfad, RUHE_LAENGE, UMLAUF_SEKUNDEN} from '../../src/brand/globe-spin.ts';
import {THREE, RoundedBoxGeometry, C, GRADIENT, SANS, clamp01, easeOut, easeInOut, prog, keyed, hermite, loadFont, canvasTex, makeCaptions, boot} from '../trailer-kit/kit.js';
import TL from './timeline.json';

const E = TL.ev;
const SERIF = '"IBM Plex Serif"';
const MONO = '"IBM Plex Mono"';
const NIGHT = '#06302a';
const NEUTRAL = '#6b7280';
const goldLight = '#' + new THREE.Color(C.gold).lerp(new THREE.Color('#ffffff'), 0.55).getHexString();
const SWOOSH_BIG = MARK_SWOOSH.slice(MARK_SWOOSH.indexOf('M33.63'));

const back = (x) => {
  x = clamp01(x);
  return 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
};
const pop = (t, at, d = 0.45) => (t < at ? 0 : back(prog(t, at, d)));
const rnd = (i, s = 1) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const std = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.9, metalness: 0, ...o});
const rrect = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};

const setup = async () => {
  await Promise.all([
    loadFont('IBM Plex Serif', serifUrl, {weight: '500'}),
    loadFont('IBM Plex Serif', serifBoldUrl, {weight: '600'}),
    loadFont('IBM Plex Mono', monoUrl, {weight: '500'}),
    document.fonts.load('600 20px Inter'),
  ]);
  const app = document.getElementById('app');
  app.style.cssText = 'position:fixed;inset:0;overflow:hidden;';
  const layer = (css, html = '') => {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;inset:0;' + css;
    d.innerHTML = html;
    app.appendChild(d);
    return d;
  };
  // Ebenen von hinten nach vorn: Tag, Goldraum, Nacht, Schweif als Fläche, Canvas, Schweif im Flug, Schleier, Text.
  layer(`background:linear-gradient(165deg, ${GRADIENT[0]} 0%, ${GRADIENT[1]} 55%, ${GRADIENT[2]} 100%);`);
  const roomBg = layer(`background:linear-gradient(170deg, #F7EBCF 0%, ${goldLight} 60%, #DDB876 100%);opacity:0;`);
  const nightBg = layer(`background:radial-gradient(120% 90% at 50% 38%, #0a3d35 0%, ${NIGHT} 45%, #021a17 100%);`);
  const swooshSvg = (id, extra = '') => `<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
    <defs><linearGradient id="${id}g" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#C5913B" stop-opacity="0"/><stop offset="30%" stop-color="#C5913B" stop-opacity="0.9"/><stop offset="100%" stop-color="#E2B55E"/></linearGradient>
    <clipPath id="${id}c"><rect id="${id}r" x="0" y="0" width="0" height="1080"/></clipPath></defs>
    <g clip-path="url(#${id}c)">${extra}<path d="${SWOOSH_BIG}" fill="url(#${id}g)" transform="translate(-1085 -140) scale(72)"/></g></svg>`;
  const backdrop = layer('opacity:0;', swooshSvg('bd'));
  backdrop.querySelector('#bdr').setAttribute('width', 1920);

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  app.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 80);
  const resize = () => {
    renderer.setPixelRatio(1);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const ghost = (dx, dy, o) => `<path d="${SWOOSH_BIG}" fill="#E2B55E" opacity="${o}" transform="translate(${-1085 + dx} ${-140 + dy}) scale(72)"/>`;
  const fly = layer('opacity:0;', swooshSvg('fl', ghost(-90, 70, 0.28) + ghost(-190, 150, 0.14)));
  const veil = layer('background:linear-gradient(150deg,#F6DFA6 0%,#E2B55E 45%,#C5913B 100%);opacity:0;');

  // ─── Licht ─────────────────────────────────────────────────────────────────
  const hemi = new THREE.HemisphereLight('#ffffff', '#dfe9e6', 0);
  const nightFill = new THREE.AmbientLight('#8fb5ad', 0.5);
  const sun = new THREE.DirectionalLight('#fff6e6', 0);
  sun.position.set(-2.6, 4.6, 3.6);
  sun.target.position.set(0, 0.6, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.01;
  Object.assign(sun.shadow.camera, {left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 16});
  const spot = new THREE.SpotLight('#f1f7f5', 160, 16, 0.44, 0.6, 1.5);
  spot.position.set(0.3, 5.4, 3.4);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.radius = 5;
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.012;
  scene.add(hemi, nightFill, sun, sun.target, spot, spot.target);

  const mesh = (geo, material, pos, parent, o = {}) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(...pos);
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.receive ?? true;
    parent.add(m);
    return m;
  };
  const group = (parent = scene, pos = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    parent.add(g);
    return g;
  };
  const face = (w, h, tex, pos, parent, o = {}) => {
    const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 1, transparent: true, ...o}), pos, parent, {cast: false});
    return m;
  };

  // Böden: Nacht (beleuchtete Fläche) und Tag (nur Schatten auf dem Gradient)
  const nightSet = group();
  const nFloor = mesh(new THREE.PlaneGeometry(60, 60), std('#0b463d'), [0, 0, 0], nightSet, {cast: false});
  nFloor.rotation.x = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(60, 12), std('#0d4a41'), [0, 6, -1.2], nightSet, {cast: false});
  const dFloor = mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({opacity: 0.12}), [0, 0, 0], scene, {cast: false});
  dFloor.rotation.x = -Math.PI / 2;

  // ─── Wochentag-Blöcke ──────────────────────────────────────────────────────
  const BW = 0.66, BH = 0.46, BD = 0.34;
  const letterTex = (txt, color) =>
    canvasTex(660, 460, (g, w, h) => {
      g.fillStyle = color;
      g.font = `600 236px ${SERIF}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.letterSpacing = '4px';
      g.fillText(txt, w / 2 + 2, h / 2 + 12);
    });
  const dayBlock = (txt, parent, gold = false) => {
    const g = group(parent);
    const body = mesh(new RoundedBoxGeometry(BW, BH, BD, 6, 0.05), std(gold ? C.gold : '#fbfcfb', {roughness: gold ? 0.55 : 0.9}), [0, BH / 2, 0], g);
    face(BW, BH, letterTex(txt, gold ? '#ffffff' : C.ink), [0, BH / 2, BD / 2 + 0.002], g);
    g.userData.body = body;
    return g;
  };
  const rest = (o) => {
    o.scale.set(1, 1, 1);
    o.rotation.set(0, 0, 0);
  };
  /** n Hüpfer von a nach b zwischen t0 und t1, mit Stauchen beim Aufsetzen. */
  const hop = (o, t, t0, t1, a, b, n, h = 0.2) => {
    const u = clamp01((t - t0) / (t1 - t0));
    const k = u * n;
    const i = Math.min(n - 1, Math.floor(k));
    const f = u >= 1 ? 1 : k - i;
    const moving = u > 0 && u < 1;
    const s = (i + easeInOut(f)) / n;
    o.position.set(a[0] + (b[0] - a[0]) * s, a[1], a[2] + (b[2] - a[2]) * s);
    if (!moving) return;
    const air = Math.sin(Math.PI * f);
    o.position.y += air * h;
    const sq = f < 0.14 ? 1 - f / 0.14 : f > 0.86 ? (f - 0.86) / 0.14 : 0;
    o.scale.set(1 + 0.16 * sq - 0.05 * air, 1 - 0.18 * sq + 0.08 * air, 1 + 0.16 * sq - 0.05 * air);
    o.rotation.z = -Math.sin(Math.PI * 2 * f) * 0.07 * Math.sign(b[0] - a[0] || 1);
  };
  const jump = (o, t, at, h = 0.14, d = 0.42) => {
    const f = prog(t, at, d);
    if (f <= 0 || f >= 1) return;
    const air = Math.sin(Math.PI * f);
    const sq = f < 0.15 ? 1 - f / 0.15 : f > 0.85 ? (f - 0.85) / 0.15 : 0;
    o.position.y += air * h;
    o.scale.set(1 + 0.14 * sq - 0.04 * air, 1 - 0.16 * sq + 0.07 * air, 1 + 0.14 * sq - 0.04 * air);
  };

  // ─── Szene 1: Vermisstenanzeige ────────────────────────────────────────────
  const s1 = group();
  const ROW = [-1.6, -0.8, 0, 0.8, 1.6];
  const NAMES = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const row1 = NAMES.map((n, i) => (i === 1 ? null : dayBlock(n, s1)));
  row1.forEach((b, i) => b && b.position.set(ROW[i], 0, -0.5));
  const gap = face(0.84, 0.5, canvasTex(840, 500, (g, w, h) => {
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 14;
    g.setLineDash([34, 26]);
    rrect(g, 60, 60, w - 120, h - 120, 46);
    g.stroke();
  }), [ROW[1], 0.006, -0.5], s1);
  gap.rotation.x = -Math.PI / 2;
  const posterGeo = new THREE.PlaneGeometry(0.92, 1.26, 24, 32);
  const posterBase = posterGeo.attributes.position.array.slice();
  const poster = mesh(posterGeo, new THREE.MeshStandardMaterial({roughness: 1, side: THREE.DoubleSide, map: canvasTex(920, 1260, (g, w, h) => {
    g.fillStyle = '#fbfcfb';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = C.ink;
    g.lineWidth = 6;
    g.strokeRect(34, 34, w - 68, h - 68);
    g.fillStyle = C.ink;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.font = `600 150px ${SERIF}`;
    g.letterSpacing = '10px';
    g.fillText('MISSING', w / 2 + 5, 210);
    g.fillStyle = C.mist;
    g.fillRect(150, 270, w - 300, 400);
    g.fillStyle = 'rgba(0,0,0,0.10)';
    rrect(g, 268, 398, 400, 240, 36);
    g.fill();
    g.fillStyle = '#ffffff';
    g.strokeStyle = C.ink;
    g.lineWidth = 5;
    rrect(g, 258, 380, 400, 240, 36);
    g.fill();
    g.stroke();
    g.fillStyle = C.ink;
    g.font = `600 150px ${SERIF}`;
    g.letterSpacing = '2px';
    g.fillText('TUE', w / 2, 552);
    g.font = `600 84px ${SERIF}`;
    g.letterSpacing = '4px';
    g.fillText('TUESDAY', w / 2 + 2, 790);
    g.fillStyle = C.inkSoft;
    g.font = `500 40px ${MONO}`;
    g.letterSpacing = '5px';
    g.fillText('LAST SEEN 09:04', w / 2, 880);
    g.fillText('OPENING AN EMAIL', w / 2, 940);
    g.strokeStyle = C.inkSoft;
    g.lineWidth = 3;
    g.setLineDash([12, 10]);
    for (let i = 1; i < 9; i++) {
      g.beginPath();
      g.moveTo(34 + ((w - 68) / 9) * i, 1040);
      g.lineTo(34 + ((w - 68) / 9) * i, h - 34);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(34, 1040);
    g.lineTo(w - 34, 1040);
    g.stroke();
  })}), [1.15, 1.78, -1.185], s1);
  mesh(new THREE.SphereGeometry(0.022, 16, 12), std('#d7e3e0'), [1.15, 2.36, -1.17], s1);
  const flutter = (t) => {
    const p = posterGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = posterBase[i], y = posterBase[i + 1];
      const c = Math.max(0, (x + 0.46) / 0.92 - 0.25) * Math.max(0, (0.63 - y) / 1.26 - 0.3);
      p[i + 2] = c * c * (0.55 + 0.3 * Math.sin(t * 2.1) + 0.14 * Math.sin(t * 5.3 + x * 4)) + 0.004 * Math.sin(t * 1.3 + y * 5);
    }
    posterGeo.attributes.position.needsUpdate = true;
    posterGeo.computeVertexNormals();
  };

  // ─── Szene 2 und 3: Gegenüberstellung und Krümelspur ───────────────────────
  const s2 = group();
  const chart = face(9, 1.8, canvasTex(2700, 540, (g, w, h) => {
    const rows = [['5 MIN', 0.3], ['1 HOUR', 0.6], ['1 DAY', 0.9], ['1 WEEK', 1.2], ['', 1.5]];
    g.font = `500 34px ${MONO}`;
    g.letterSpacing = '5px';
    g.textBaseline = 'middle';
    rows.forEach(([txt, y]) => {
      const py = h - (y / 1.8) * h;
      g.fillStyle = 'rgba(255,255,255,0.22)';
      g.fillRect(0, py - 2, w, 4);
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.fillText(txt, 60, py - 30);
      g.textAlign = 'right';
      g.fillText(txt, w - 60, py - 30);
      g.textAlign = 'left';
    });
  }), [0, 0.9, -1.19], s2);
  chart.material.roughness = 1;
  const SX = [-1.3, 0, 1.3];
  const paperTex = (w, h, draw) => canvasTex(w, h, (g) => {
    g.fillStyle = '#fbfcfb';
    g.fillRect(0, 0, w, h);
    draw(g, w, h);
  });
  const envTex = (lbl) => paperTex(800, 520, (g, w, h) => {
    g.strokeStyle = '#9fb3af';
    g.lineWidth = 8;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(8, 8);
    g.lineTo(w / 2, h * 0.56);
    g.lineTo(w - 8, 8);
    g.stroke();
    g.beginPath();
    g.moveTo(8, h - 8);
    g.lineTo(w * 0.36, h * 0.42);
    g.moveTo(w - 8, h - 8);
    g.lineTo(w * 0.64, h * 0.42);
    g.stroke();
    if (lbl) {
      g.fillStyle = C.ink;
      g.font = `500 62px ${MONO}`;
      g.textAlign = 'center';
      g.fillText(lbl, w / 2, h - 70);
    }
  });
  const suspect = (i, build) => {
    const g = group(s2, [SX[i], 0, -0.5]);
    build(g);
    const sign = group(g, [0, 0.11, 0.3]);
    mesh(new RoundedBoxGeometry(0.26, 0.19, 0.02, 3, 0.008), std(C.ink), [0, 0, 0], sign);
    face(0.26, 0.19, canvasTex(260, 190, (c, w, h) => {
      c.fillStyle = '#ffffff';
      c.font = `600 130px ${SERIF}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(i + 1), w / 2, h / 2 + 8);
    }), [0, 0, 0.011], sign);
    sign.rotation.x = -0.2;
    return g;
  };
  const suspects = [
    suspect(0, (g) => {
      const b = group(g, [0, 0.27, 0]);
      mesh(new RoundedBoxGeometry(0.8, 0.52, 0.07, 4, 0.02), std('#fbfcfb'), [0, 0, 0], b);
      face(0.8, 0.52, envTex(''), [0, 0, 0.037], b);
      b.rotation.x = -0.1;
    }),
    suspect(1, (g) => {
      const b = group(g, [0, 0.36, 0]);
      mesh(new RoundedBoxGeometry(0.62, 0.7, 0.09, 4, 0.02), std('#fbfcfb'), [0, 0, 0], b);
      face(0.62, 0.7, paperTex(620, 700, (c, w, h) => {
        c.fillStyle = C.petrol;
        c.fillRect(0, 0, w, 150);
        c.fillStyle = '#ffffff';
        c.font = `500 58px ${MONO}`;
        c.letterSpacing = '8px';
        c.textAlign = 'center';
        c.fillText('WEEK', w / 2 + 4, 98);
        for (let r = 0; r < 4; r++)
          for (let k = 0; k < 5; k++) {
            c.fillStyle = r === 0 && k === 1 ? C.petrol : '#d3dedb';
            rrect(c, 62 + k * 104, 200 + r * 118, 76, 76, 14);
            c.fill();
          }
      }), [0, 0, 0.047], b);
      for (const x of [-0.17, 0.17]) mesh(new THREE.TorusGeometry(0.035, 0.011, 10, 24), std('#b9c7c4'), [x, 0.35, 0], b).rotation.y = Math.PI / 2;
      b.rotation.x = -0.1;
    }),
    suspect(2, (g) => {
      [[-0.07, 0.31, -0.09, 0.07], [0.06, 0.29, -0.045, -0.05], [0, 0.27, 0, 0]].forEach(([x, y, z, r], k) => {
        const b = group(g, [x, y, z]);
        mesh(new RoundedBoxGeometry(0.74, 0.5, 0.04, 4, 0.016), std('#fbfcfb'), [0, 0, 0], b);
        face(0.74, 0.5, envTex(k === 2 ? 'Re: Re: Re:' : ''), [0, 0, 0.022], b);
        b.rotation.set(-0.1, 0, r);
      });
    }),
  ];
  // Die Mail, um die es geht
  const quote = group(s2, [-1.25, 1.42, -0.42]);
  mesh(new RoundedBoxGeometry(1.5, 0.56, 0.016, 4, 0.007), std('#ffffff'), [0, 0, 0], quote, {cast: false});
  face(1.5, 0.56, paperTex(1500, 560, (g, w, h) => {
    g.fillStyle = C.inkSoft;
    g.font = `500 34px ${MONO}`;
    g.letterSpacing = '6px';
    g.fillText('INBOX · 09:04', 80, 110);
    g.fillStyle = C.ink;
    g.font = `500 84px ${SERIF}`;
    g.letterSpacing = '0px';
    g.fillText('“Hi, can you help us with', 76, 260);
    g.fillText('compliance in Germany?”', 76, 372);
  }), [0, 0, 0.009], quote);
  const stampTex = (txt) => canvasTex(700, 150, (g, w, h) => {
    g.fillStyle = '#ffffff';
    rrect(g, 6, 6, w - 12, h - 12, 20);
    g.fill();
    g.strokeStyle = C.petrol;
    g.lineWidth = 9;
    g.stroke();
    g.fillStyle = C.petrol;
    g.font = `500 62px ${MONO}`;
    g.letterSpacing = '6px';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(txt, w / 2 + 3, h / 2 + 4);
  });
  const stamps = [['NO COMPANY NAME', -0.33, -0.36, -0.05], ['NO CLEAR SCOPE', 0.42, -0.4, 0.04]].map(([txt, x, y, r]) => {
    const m = face(0.7, 0.15, stampTex(txt), [x, y, 0.03], quote);
    m.rotation.z = r;
    return m;
  });
  const tue2 = dayBlock('TUE', s2);
  const wed2 = dayBlock('WED', s2);
  const dots = [0, 1, 2].map((i) => mesh(new THREE.SphereGeometry(0.034, 16, 12), std('#ffffff'), [0, 0, 0], s2, {cast: false}));

  // Krümel: erst Spuren hinter den Verdächtigen, dann anderthalb Wochen aus blassen Tagen
  const crumbs = [];
  for (let k = 0; k < 10; k++)
    for (let j = 0; j < 12; j++) {
      if (k >= 7 && j % 2) continue;
      const i = crumbs.length;
      const trail = i % 3;
      const a = rnd(i, 2);
      crumbs.push({
        from: [SX[trail] + Math.sin(a * 5 + trail) * 0.28 + (rnd(i, 3) - 0.5) * 0.16, 0.02, -0.05 + a * 1.25],
        to: [-2.25 + k * 0.5 + ((j % 4) - 1.5) * 0.086, 0.02, 1.35 + (Math.floor(j / 4) - 1) * 0.086],
        rot: rnd(i, 4) * 3,
        at: a,
        tile: k,
      });
    }
  const crumbMesh = new THREE.InstancedMesh(new RoundedBoxGeometry(0.074, 0.036, 0.074, 2, 0.01), std('#fbfcfb'), crumbs.length);
  crumbMesh.castShadow = true;
  crumbMesh.receiveShadow = true;
  crumbMesh.frustumCulled = false;
  s2.add(crumbMesh);
  const floorText = (w, h, px, draw, pos) => {
    const m = face(w, h, canvasTex(px[0], px[1], draw), pos, s2);
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  const daysLabel = floorText(2.6, 0.5, [1300, 250], (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.font = `500 170px ${SERIF}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('7 – 10 days', w / 2, h / 2 + 10);
  }, [-0.4, 0.008, 1.98]);
  const tagLabel = floorText(1.1, 0.2, [1100, 200], (g, w, h) => {
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 6;
    rrect(g, 8, 8, w - 16, h - 16, 92);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = `500 82px ${MONO}`;
    g.letterSpacing = '10px';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('IN THIS CASE', w / 2 + 5, h / 2 + 6);
  }, [1.75, 0.008, 1.98]);
  const offers = ['A', 'B', 'C'].map((n, i) => {
    const g = group(s2, [2.25 + i * 0.3, 0.012 + i * 0.012, 0.55 - i * 0.05]);
    mesh(new RoundedBoxGeometry(0.42, 0.012, 0.56, 3, 0.005), std('#ffffff'), [0, 0, 0], g);
    const f = face(0.42, 0.56, paperTex(420, 560, (c, w) => {
      c.fillStyle = C.inkSoft;
      c.font = `500 44px ${MONO}`;
      c.letterSpacing = '6px';
      c.fillText('OFFER ' + n, 44, 96);
      c.fillStyle = '#d3dedb';
      [170, 230, 290, 400].forEach((y, k) => c.fillRect(44, y, k === 3 ? 150 : w - 88 - k * 40, 20));
    }), [0, 0.007, 0], g);
    f.rotation.x = -Math.PI / 2;
    g.rotation.y = -0.18 + i * 0.16;
    return g;
  });

  // ─── Szene 4 und 6: der Tag ist zurück ─────────────────────────────────────
  const s4 = group();
  const row4 = NAMES.map((n, i) => {
    const b = dayBlock(n, s4, i === 1);
    b.position.set(ROW[i], 0, 0);
    return b;
  });
  const ring = mesh(new THREE.TorusGeometry(0.3, 0.012, 12, 64), new THREE.MeshBasicMaterial({color: C.gold, transparent: true, opacity: 0}), [ROW[1], 0.26, 0.2], s4, {cast: false, receive: false});
  const cardTex = (kicker, draw) => paperTex(840, 540, (g, w, h) => {
    g.fillStyle = C.gold;
    g.beginPath();
    g.arc(74, 82, 13, 0, 7);
    g.fill();
    g.fillStyle = C.inkSoft;
    g.font = `500 34px ${MONO}`;
    g.letterSpacing = '6px';
    g.textBaseline = 'middle';
    g.fillText(kicker, 106, 84);
    g.letterSpacing = '0px';
    draw(g, w, h);
  });
  const CARDS = [
    [[-1.95, 1.3, 0.3], cardTex('CONSULTATION', (g, w) => {
      g.fillStyle = C.ink;
      g.font = `500 112px ${SERIF}`;
      g.fillText('Booked', 60, 250);
      g.fillStyle = C.mist;
      rrect(g, 60, 360, w - 120, 110, 22);
      g.fill();
      g.fillStyle = C.petrol;
      g.font = `500 50px ${MONO}`;
      g.fillText('TUE · 10:00', 94, 418);
      g.strokeStyle = C.gold;
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(w - 176, 414);
      g.lineTo(w - 152, 438);
      g.lineTo(w - 108, 390);
      g.stroke();
    })],
    [[-0.8, 1.72, 0.2], cardTex('RISK MAP', (g) => {
      const tone = [C.petrol, '#7fa9a1', '#d3dedb', '#d3dedb', '#7fa9a1', '#d3dedb', C.petrol, '#d3dedb', '#d3dedb', '#7fa9a1', '#d3dedb', '#d3dedb'];
      tone.forEach((c, i) => {
        g.fillStyle = c;
        rrect(g, 60 + (i % 4) * 184, 150 + Math.floor(i / 4) * 116, 164, 96, 18);
        g.fill();
      });
    })],
    [[0.35, 1.3, 0.3], cardTex('SHARED CONTEXT', (g, w) => {
      ['Company', 'Scope', 'Market'].forEach((txt, i) => {
        g.fillStyle = C.ink;
        g.font = `500 54px ${SERIF}`;
        g.fillText(txt, 60, 200 + i * 112);
        g.fillStyle = '#d3dedb';
        rrect(g, 330, 180 + i * 112, w - 330 - 60 - i * 70, 34, 17);
        g.fill();
      });
    })],
  ].map(([pos, tex]) => {
    const g = group(s4, pos);
    mesh(new RoundedBoxGeometry(0.86, 0.556, 0.018, 5, 0.008), std('#ffffff'), [0, 0, 0], g);
    face(0.84, 0.54, tex, [0, 0, 0.0105], g);
    g.userData.home = pos;
    return g;
  });

  const BITS = 90;
  const bitMesh = new THREE.InstancedMesh(new RoundedBoxGeometry(0.06, 0.02, 0.06, 2, 0.006), std(C.gold, {roughness: 0.5}), BITS);
  bitMesh.frustumCulled = false;
  bitMesh.castShadow = true;
  s4.add(bitMesh);

  // ─── Szene 5: zwei Stühle im goldenen Tag ──────────────────────────────────
  const s5 = group();
  face(6.4, 3.0, canvasTex(1280, 600, (g, w, h) => {
    g.fillStyle = 'rgba(255,255,255,0.42)';
    g.font = `600 560px ${SERIF}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('TUE', w / 2, h / 2 + 30);
  }), [0, 1.62, -2.4], s5, {depthWrite: false});
  const person = (x, color, dir) => {
    const g = group(s5, [x, 0, 0]);
    const white = std('#fbfcfb');
    mesh(new RoundedBoxGeometry(0.46, 0.05, 0.46, 3, 0.02), white, [0, 0.44, 0], g);
    mesh(new RoundedBoxGeometry(0.05, 0.56, 0.46, 3, 0.02), white, [-dir * 0.21, 0.72, 0], g);
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 10), white, [a * 0.19, 0.21, b * 0.19], g);
    const body = group(g, [0, 0.47, 0]);
    mesh(new THREE.CapsuleGeometry(0.165, 0.3, 8, 24), std(color, {roughness: 0.8}), [0, 0.3, 0], body);
    const head = mesh(new THREE.SphereGeometry(0.13, 28, 20), std('#f4e6d6', {roughness: 0.85}), [dir * 0.02, 0.76, 0], body);
    return {g, body, head, dir};
  };
  const provider = person(-0.78, NEUTRAL, 1);
  const client = person(0.78, C.petrol, -1);
  mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.035, 48), std('#fbfcfb'), [0, 0.62, 0], s5);
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 12), std('#fbfcfb'), [0, 0.31, 0], s5);
  mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.025, 32), std('#fbfcfb'), [0, 0.012, 0], s5);
  const sheet = group(s5, [0, 0.642, 0.04]);
  mesh(new RoundedBoxGeometry(0.2, 0.006, 0.27, 2, 0.002), std('#ffffff'), [0, 0, 0], sheet);
  const sheetFace = face(0.2, 0.27, paperTex(200, 270, (c, w) => {
    c.fillStyle = C.gold;
    c.fillRect(22, 28, 60, 12);
    c.fillStyle = '#c9d6d3';
    [70, 100, 130, 160, 215].forEach((y, k) => c.fillRect(22, y, k === 4 ? 70 : w - 44 - (k % 2) * 30, 10));
  }), [0, 0.004, 0], sheet);
  sheetFace.rotation.x = -Math.PI / 2;

  // ─── Text und Endcard ──────────────────────────────────────────────────────
  const title = layer(`display:flex;align-items:flex-start;padding:19% 0 0 7.5%;color:#fff;font:500 6.6vw/1.02 ${SERIF};letter-spacing:-0.02em;`, '<div>Who took<br>Tuesday?</div>');
  const lines = CLOSE.map((text, i) => {
    const d = layer(`inset:auto 0 auto 0;top:${79 + i * 7.6}%;text-align:center;color:${C.ink};font:500 3vw/1.2 ${SERIF};letter-spacing:-0.01em;`);
    d.textContent = text;
    return d;
  });
  const ticker = layer(`inset:6.5% 5% auto auto;color:#fff;font:500 1.05vw ${MONO};letter-spacing:0.16em;text-align:right;line-height:1.7;`, '<div style="opacity:.55">CASE FILE · TUESDAY</div><div id="tk" style="font-size:1.7vw;letter-spacing:0.08em"></div>');
  const tk = ticker.querySelector('#tk');
  const caption = makeCaptions(app, TL.lines, TL.voFile.at.map((at, i) => ({at, len: TL.voFile.cuts[i][1] - TL.voFile.cuts[i][0]})));
  const end = layer(`background:radial-gradient(circle at 50% 42%, #0a6052 0%, ${C.petrol} 55%);display:flex;align-items:center;justify-content:center;visibility:hidden;`);
  const MW = 40.594, MH = 40.018, WW = 101, WH = 20.701, GAP = 8;
  end.innerHTML = `<svg viewBox="0 0 ${WW} ${MH + GAP + WH}" style="height:30%;overflow:visible">
    <defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#C6923B"/><stop offset="100%" stop-color="#B07E36"/></linearGradient>
    <clipPath id="swc"><rect id="swr" x="-2" y="0" width="0" height="${MH}"/></clipPath></defs>
    <g transform="translate(${(WW - MW) / 2} 0)">
      <g id="lg-ring"><path d="${MARK_ARC}" fill="#fff" transform="translate(2.11 0)"/></g>
      <g id="lg-lower" transform="translate(10.101 29.798)"><path d="${MARK_ARC_LOWER}" fill="#fff"/></g>
      <path id="lg-globe" fill="#fff"/>
      <g clip-path="url(#swc)"><path d="${MARK_SWOOSH}" fill="url(#sw)" transform="translate(0 13.877)"/></g>
    </g>
    <g id="lg-word" transform="translate(0 ${MH + GAP})">
      ${WORDMARK_INK.map((d) => `<path d="${d}" fill="#fff"/>`).join('')}${WORDMARK_GOLD.map((d) => `<path d="${d}" fill="#C5913B"/>`).join('')}
      <g id="lg-claim" transform="translate(0 ${WH - 7})"><rect x="0" y="3.5" width="13.5" height="0.7" fill="#F4C44A"/><path d="${CLAIM}" fill="#F4C44A" transform="translate(17.5 0)"/><rect x="87.5" y="3.5" width="13.5" height="0.7" fill="#F4C44A"/></g>
    </g></svg>`;
  const $ = (id) => end.querySelector('#' + id);

  // ─── Ablauf ────────────────────────────────────────────────────────────────
  const S = TL.scenes;
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const M = new THREE.Object3D();
  const A0 = E.ask[0];
  const SPOT = {
    x: [[0, 1.15], [2.2, 1.15], [3.8, 0], [S.s2, 0], [E.stamp1 - 1.2, 0], [E.stamp1 - 0.7, -1.3], [E.quoteOut, -1.3], [E.tueIn + 0.5, -0.5], [E.tueGone, 0.5], [E.wedWait, -0.3], [A0 - 0.15, -0.3], [A0, -1.3], [E.ask[1] - 0.12, -1.3], [E.ask[1], 0], [E.ask[2] - 0.12, 0], [E.ask[2], 1.3], [E.rise, 1.3], [E.rise + 1.2, 0]],
    y: [[0, 1.75], [2.2, 1.75], [3.8, 0.7], [S.s2, 0.4], [E.rise, 0.4], [E.rise + 1.2, 0]],
    z: [[0, -1.2], [3.8, -0.7], [S.s2, -0.4], [E.tueIn, -0.4], [E.tueIn + 0.6, 0.2], [A0 - 0.3, 0.1], [A0, -0.4], [E.rise, -0.4], [E.rise + 1.5, 0.7]],
    angle: [[0, 0.2], [2.2, 0.2], [3.8, 0.5], [S.s2, 0.46], [E.stamp1 - 1.2, 0.46], [E.stamp1 - 0.7, 0.3], [E.quoteOut, 0.3], [E.tueIn + 0.5, 0.46], [A0 - 0.3, 0.46], [A0, 0.2], [E.rise, 0.2], [E.rise + 1.5, 0.62]],
    power: [[0, 0], [0.4, 1], [E.dim, 1], [E.dim + 1.2, 0.6]],
  };
  const TUE_A = [-3.6, 0, 0.75], TUE_B = [-1.25, 0, 0.6], TUE_C = [4.4, 0, 0.9];
  const WED_A = [-3.6, 0, 0.75], WED_B = [-0.62, 0, 0.6];

  const render = (t) => {
    const sc = t < S.s2 ? 's1' : t < S.s4 ? 's2' : t < S.s5 ? 's4' : t < S.s6 ? 's5' : 's6';
    const day = t < S.s4 ? 0 : 1;
    s1.visible = sc === 's1';
    s2.visible = sc === 's2';
    s4.visible = sc === 's4' || sc === 's6';
    s5.visible = sc === 's5';
    nightSet.visible = !day;
    dFloor.visible = !!day;
    nightBg.style.opacity = 1 - day;
    roomBg.style.opacity = sc === 's5' ? 1 : 0;
    hemi.intensity = day * (sc === 's5' ? 2.2 : 2.5);
    sun.intensity = day * (sc === 's5' ? 1.6 : 1.25);
    sun.color.set(sc === 's5' ? '#ffe9c2' : '#fff6e6');
    nightFill.intensity = day ? 0 : 0.5;

    // Kamera
    const keys = TL.shots.findLast((x) => t >= x.from).keys;
    hermite(keys, 'pos', t, camPos);
    hermite(keys, 'look', t, camLook);
    camPos.x += Math.sin(t * 0.55) * 0.014;
    camPos.y += Math.sin(t * 0.43 + 1) * 0.01;
    for (const at of [E.stamp1 + 0.14, E.stamp2 + 0.14, E.drop + 0.5]) if (t > at) camPos.y += Math.exp(-(t - at) * 8) * Math.sin((t - at) * 40) * 0.035;
    const dbg = window.__SIM_CONFIG?.cam;
    if (dbg) {
      camPos.set(...dbg.pos);
      camLook.set(...dbg.look);
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // Lampe
    spot.intensity = day ? 0 : 160 * keyed(SPOT.power, t) * (1 + 0.025 * Math.sin(t * 9.1) * Math.sin(t * 2.3));
    spot.angle = keyed(SPOT.angle, t);
    spot.target.position.set(keyed(SPOT.x, t), keyed(SPOT.y, t), keyed(SPOT.z, t));

    if (sc === 's1') {
      flutter(t);
      row1.forEach((b, i) => {
        if (!b) return;
        rest(b);
        b.position.y = 0;
        b.rotation.y = (i - 2) * -0.05 + Math.sin(t * 0.8 + i) * 0.01;
        // die Nachbarn rücken einmal unruhig zur Lücke hin
        if (i === 0 || i === 2) jump(b, t, E.title + 0.5 + (i === 2 ? 0.2 : 0), 0.07, 0.36);
      });
    }
    title.style.opacity = sc === 's1' ? easeOut(prog(t, E.title, 0.7)) : 0;
    title.style.transform = `translateY(${(1 - easeOut(prog(t, E.title, 0.9))) * 1.6}vw)`;

    if (sc === 's2') {
      suspects.forEach((g, i) => {
        rest(g);
        g.position.y = 0;
        g.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.012;
        jump(g, t, S.s2 + 0.25 + i * 0.16, 0.1, 0.4);
        jump(g, t, E.ask[i] + 0.08, 0.16, 0.42);
        // „ich doch nicht“: kurzes Wegdrehen, wenn die Lampe kommt
        const shy = prog(t, E.ask[i] + 0.1, 0.9);
        g.rotation.y = Math.sin(shy * Math.PI) * 0.22 * (i === 1 ? -1 : 1);
      });
      suspects[1].rotation.z += Math.sin(clamp01((t - E.wedWait) / 3.6) * Math.PI * 5) * 0.03 * (t > E.wedWait && t < E.wedWait + 3.6 ? 1 : 0);
      const q = Math.min(pop(t, E.quote), 1 - easeInOut(prog(t, E.quoteOut, 0.4)));
      quote.visible = q > 0.001;
      quote.scale.setScalar(Math.max(0.001, q));
      quote.position.y = 1.42 + Math.sin(t * 1.2) * 0.012 - (1 - Math.min(1, q)) * 0.5;
      quote.rotation.z = Math.sin(t * 0.9) * 0.008;
      stamps.forEach((m, i) => {
        const at = i ? E.stamp2 : E.stamp1;
        const k = prog(t, at, 0.16);
        m.visible = k > 0;
        m.scale.setScalar(1 + (1 - easeOut(k)) * 1.3);
      });
      // Dienstag sucht, Dienstag geht
      rest(tue2);
      tue2.visible = t > E.tueIn && t < E.tueGone + 0.3;
      if (t < E.tueLeave) hop(tue2, t, E.tueIn, E.tueLook, TUE_A, TUE_B, 4, 0.2);
      else hop(tue2, t, E.tueLeave + 0.5, E.tueGone, TUE_B, TUE_C, 7, 0.18);
      if (t >= E.tueLook && t < E.tueLeave + 0.5) tue2.rotation.y = -0.5 * easeInOut(prog(t, E.tueLook, 0.35)) + 0.5 * easeInOut(prog(t, E.tueLeave + 0.1, 0.35));
      // Mittwoch wartet
      rest(wed2);
      wed2.visible = t > E.wedIn;
      hop(wed2, t, E.wedIn, E.wedWait, WED_A, WED_B, 5, 0.2);
      if (t > E.wedWait) {
        wed2.rotation.y = -0.35;
        for (let k = 0; k < 8; k++) jump(wed2, t, E.wedWait + 1.3 + k * 2.9, 0.05, 0.3);
        for (let k = 0; k < 8; k++) jump(wed2, t, E.wedWait + 1.62 + k * 2.9, 0.05, 0.3);
      }
      dots.forEach((d, i) => {
        const on = t > E.wedWait + 0.2 && t < E.swoosh + 0.4;
        d.visible = on;
        const ph = ((t - E.wedWait) * 1.5 - i * 0.22) % 1.5;
        d.position.set(WED_B[0] + 0.34 + i * 0.1, 0.62 + (ph > 0 && ph < 0.5 ? Math.sin(ph * 2 * Math.PI) * 0.045 : 0), WED_B[2]);
        d.scale.setScalar(pop(t, E.wedWait + 0.2 + i * 0.12, 0.3) || 0.001);
      });
      // Krümel
      const sweep = prog(t, E.swoosh + 0.15, 0.7);
      crumbs.forEach((c, i) => {
        const born = E.crumbs[0] + c.at * (E.crumbs[1] - E.crumbs[0]);
        const g = easeInOut(prog(t, E.gather[0] + (c.tile / 9) * (E.gather[1] - E.gather[0] - 0.7) + rnd(i, 7) * 0.25, 0.7));
        const s = pop(t, born, 0.3) * (1 - sweep);
        M.position.set(c.from[0] + (c.to[0] - c.from[0]) * g, c.from[1] + Math.sin(g * Math.PI) * 0.16, c.from[2] + (c.to[2] - c.from[2]) * g);
        if (sweep > 0) {
          const e = easeInOut(sweep);
          M.position.x += e * (2.2 + rnd(i, 9));
          M.position.y += e * e * (2.6 + rnd(i, 8) * 1.4);
          M.position.z -= e * 0.8;
        }
        M.rotation.set(sweep * 5 * rnd(i, 5), c.rot * (1 - g) + sweep * 4, sweep * 6 * rnd(i, 6));
        M.scale.setScalar(Math.max(0.0001, s) * (c.tile >= 7 ? 0.82 : 1));
        M.updateMatrix();
        crumbMesh.setMatrixAt(i, M.matrix);
      });
      crumbMesh.instanceMatrix.needsUpdate = true;
      const dl = pop(t, E.days, 0.5) * (1 - sweep);
      daysLabel.visible = dl > 0.001;
      daysLabel.scale.setScalar(Math.max(0.001, dl));
      const tg = pop(t, E.tag, 0.45) * (1 - sweep);
      tagLabel.visible = tg > 0.001;
      tagLabel.scale.setScalar(Math.max(0.001, tg));
      offers.forEach((o, i) => {
        const k = pop(t, E.offers + i * 0.22, 0.45) * (1 - sweep);
        o.visible = k > 0.001;
        o.scale.setScalar(Math.max(0.001, k));
      });
    }

    // Der Schweif: Fläche in der Form aus dem Logo, zieht einmal durchs ganze Bild
    const sw = prog(t, E.swoosh, 1.0);
    const out = prog(t, E.swoosh + 1.25, 0.6);
    fly.style.opacity = sw > 0 && out < 1 ? 1 - out : 0;
    fly.querySelector('#flr').setAttribute('width', 1920 * easeInOut(sw));
    veil.style.opacity = Math.max(
      Math.min(prog(t, S.s4 - 0.3, 0.3), 1 - easeOut(prog(t, S.s4, 0.7))),
      Math.min(easeInOut(prog(t, S.s5 - 0.45, 0.45)), 1 - easeOut(prog(t, S.s5, 0.8))),
    );
    backdrop.style.opacity = sc === 's4' ? 0.2 * prog(t, S.s4, 0.8) * (1 - prog(t, E.push, 1.2)) : sc === 's5' ? 0.3 * prog(t, S.s5 + 0.3, 1) : sc === 's6' ? 0.2 * (1 - prog(t, E.shrink, 0.5)) : 0;

    if (s4.visible) {
      const six = sc === 's6';
      row4.forEach((b, i) => {
        rest(b);
        b.position.set(ROW[i], 0, 0);
        if (!six) {
          if (i === 1) {
            // Dienstag fällt zurück an seinen Platz
            const f = prog(t, E.drop, 0.5);
            b.position.y = (1 - f * f) * 4.2;
            const sq = Math.sin(prog(t, E.drop + 0.5, 0.45) * Math.PI);
            b.scale.set(1 + 0.22 * sq, 1 - 0.26 * sq, 1 + 0.22 * sq);
            jump(b, t, E.drop + 0.95, 0.12, 0.4);
            jump(b, t, E.time, 0.2, 0.5);
          } else {
            jump(b, t, E.drop + 0.5 + Math.abs(i - 1) * 0.09, 0.2 - Math.abs(i - 1) * 0.035, 0.46);
            jump(b, t, E.time + 0.12 + Math.abs(i - 1) * 0.1, 0.16, 0.44);
            b.rotation.y = -Math.sign(i - 1) * 0.12 * easeInOut(prog(t, E.drop + 1.2, 0.5)) * (1 - easeInOut(prog(t, E.drop + 3.2, 0.6)));
          }
          b.position.y += Math.sin(t * 1.7 + i * 1.3) * 0.004;
        } else {
          // Schluss: die Woche wird zum Kreis
          const k = easeInOut(prog(t, E.ring + i * 0.1, 1.5));
          const shr = easeInOut(prog(t, E.shrink, 0.75));
          const a = Math.PI / 2 - ((i - 1) * Math.PI * 2) / 5 - (t - E.ring) * 0.35 * k;
          const R = 0.72 * (1 - shr);
          b.position.set(ROW[i] + (Math.cos(a) * R - ROW[i]) * k, (1.72 + Math.sin(a) * R - BH / 2) * k, 0);
          b.rotation.z = (a - Math.PI / 2) * k;
          b.scale.setScalar(1 - 0.75 * shr);
          b.position.y += Math.sin(k * Math.PI) * 0.25;
        }
      });
      for (let i = 0; i < BITS; i++) {
        const at = i < 60 ? E.drop + 0.5 : E.time + 0.3;
        const u = t - at;
        const a = rnd(i, 11) * Math.PI * 2;
        const sp = 0.7 + rnd(i, 12) * 1.5;
        const vy = 2.6 + rnd(i, 13) * 2.4;
        const y = 0.3 + vy * u - 2.6 * u * u;
        M.position.set(ROW[1] + Math.cos(a) * sp * u, Math.max(0.012, y), Math.sin(a) * sp * u * 0.7 + 0.15);
        M.rotation.set(y > 0.02 ? u * 7 * rnd(i, 14) : 0, u * 5 * rnd(i, 15), y > 0.02 ? u * 6 * rnd(i, 16) : 0);
        M.scale.setScalar(six || u < 0 ? 0.0001 : Math.max(0.0001, 1 - prog(u, 2.2, 1.2)));
        M.updateMatrix();
        bitMesh.setMatrixAt(i, M.matrix);
      }
      bitMesh.instanceMatrix.needsUpdate = true;
      const rk = prog(t, E.time + 0.2, 0.9);
      ring.material.opacity = six ? 0 : Math.sin(rk * Math.PI) * 0.7;
      ring.scale.setScalar(0.8 + rk * 1.6);
      CARDS.forEach((c, i) => {
        const k = six ? 0 : pop(t, E.cards[i], 0.55) * (1 - easeInOut(prog(t, E.push, 0.6)));
        c.visible = k > 0.001;
        const h = c.userData.home;
        const e = Math.min(1, k);
        c.position.set(ROW[1] + (h[0] - ROW[1]) * e, 0.5 + (h[1] - 0.5) * e + Math.sin(t * 1.3 + i * 2) * 0.014, h[2] * e);
        c.scale.setScalar(Math.max(0.001, k) * 1.22);
        c.rotation.set(0, (i - 1) * -0.16, Math.sin(t * 0.9 + i) * 0.012 + (i - 1) * -0.03);
      });
    }

    if (sc === 's5') {
      const lean = easeInOut(prog(t, E.lean, 1.4));
      const breathe = Math.sin(t * 1.5) * 0.008;
      const offer = easeInOut(prog(t, E.sheet - 0.5, 0.6)) - easeInOut(prog(t, E.sheet + 1.3, 0.7));
      provider.body.rotation.z = -(0.05 + 0.1 * lean + 0.12 * offer + breathe);
      client.body.rotation.z = 0.04 + 0.12 * lean + breathe * 0.8 + 0.05 * easeInOut(prog(t, E.sheet + 0.6, 0.7));
      provider.head.rotation.z = Math.sin(t * 2.2) * 0.03;
      const nod = Math.sin(clamp01((t - E.nod) / 1.3) * Math.PI * 4) * (t > E.nod && t < E.nod + 1.3 ? 1 : 0);
      client.head.position.y = 0.76 - Math.abs(nod) * 0.022;
      client.head.position.x = -0.02 - Math.abs(nod) * 0.02;
      const sl = easeInOut(prog(t, E.sheet, 0.9));
      sheet.position.x = -0.16 + 0.3 * sl;
      sheet.rotation.y = 0.25 - 0.4 * sl;
    }

    lines.forEach((d, i) => {
      const k = sc === 's6' ? easeOut(prog(t, E.lines[i], 0.7)) : 0;
      d.style.opacity = k;
      d.style.transform = `translateY(${(1 - k) * 1.2}vw)`;
    });
    const iris = easeInOut(prog(t, E.iris, 0.9));
    end.style.visibility = iris > 0 ? 'visible' : 'hidden';
    end.style.clipPath = `circle(${iris * 120}vw at 50% 35%)`;
    const k = (o, d = 0.7) => easeOut(prog(t, E.logo + o, d));
    $('lg-ring').style.opacity = k(0);
    $('lg-ring').setAttribute('transform', `rotate(${-70 * (1 - k(0))} 21.7 20.4)`);
    $('lg-lower').style.opacity = k(0.12);
    $('lg-globe').style.opacity = k(0.08);
    $('lg-globe').setAttribute('d', globusPfad(RUHE_LAENGE + (360 * t) / UMLAUF_SEKUNDEN));
    $('swr').setAttribute('width', (MW + 4) * k(0.3, 0.9));
    $('lg-word').style.opacity = k(0.45);
    $('lg-claim').style.opacity = k(0.95);

    ticker.style.opacity = t < S.s4 ? prog(t, 0.6, 0.5) * (1 - prog(t, E.swoosh, 0.4)) : 0;
    if (t >= E.days) tk.textContent = 'DAY 7 – 10';
    else {
      const u = Math.pow(clamp01((t - S.s2) / (E.days - S.s2)), 1.5);
      const min = 544 + u * (6 * 1440 + 400);
      const p2 = (x) => String(Math.floor(x)).padStart(2, '0');
      tk.textContent = `DAY ${1 + Math.floor(min / 1440)} · ${p2((min % 1440) / 60)}:${p2(min % 60)}`;
    }
    caption(t);
    renderer.render(scene, camera);
  };
  return render;
};

boot(TL, await setup());
