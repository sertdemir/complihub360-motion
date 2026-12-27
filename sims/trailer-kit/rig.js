// Gerigte Figur (Mann, Profil nach rechts, sitzend): Einzelteile als Ebenen an
// Gelenken, damit sie sich weich bewegen lässt statt Pose zu Pose zu springen.
// Alle Maße im Koordinatensystem des Teile-Bogens (art/rig/mann/bogen.jpg, Pixel).
import {THREE, loadTex} from './kit.js';
import kopf from './art/rig/mann/kopf.png';
import stuhl from './art/rig/mann/stuhl.png';
import oberschenkel from './art/rig/mann/oberschenkel.png';
import unterschenkel from './art/rig/mann/unterschenkel.png';
import rumpfP from './art/rig/mann/rumpf.png';
import oberarmP from './art/rig/mann/oberarm.png';
import unterarmP from './art/rig/mann/unterarm.png';
import rumpfG from './art/rig/mann/gold/rumpf.png';
import oberarmG from './art/rig/mann/gold/oberarm.png';
import unterarmG from './art/rig/mann/gold/unterarm.png';
import rumpfN from './art/rig/mann/neutral/rumpf.png';
import oberarmN from './art/rig/mann/neutral/oberarm.png';
import unterarmN from './art/rig/mann/neutral/unterarm.png';

const ROLE = {
  petrol: {rumpf: rumpfP, oberarm: oberarmP, unterarm: unterarmP},
  gold: {rumpf: rumpfG, oberarm: oberarmG, unterarm: unterarmG},
  neutral: {rumpf: rumpfN, oberarm: oberarmN, unterarm: unterarmN},
};
// Rahmen im Bogen [x0, y0, x1, y1] und Drehpunkt [x, y]
const PART = {
  kopf: {box: [298, 38, 460, 253], pivot: [372, 222]},
  rumpf: {box: [525, 28, 675, 392], pivot: [600, 350]},
  oberarm: {box: [737, 58, 863, 248], pivot: [781, 102]},
  unterarm: {box: [887, 161, 1047, 392], pivot: [927, 203]},
  oberschenkel: {box: [316, 366, 429, 632], pivot: [372, 418]},
  unterschenkel: {box: [553, 455, 696, 730], pivot: [603, 502]},
  stuhl: {box: [803, 392, 1013, 730], pivot: [925, 560]},
};
const JOINT = {
  hals: [612, 74], // am Rumpf
  schulter: [586, 120], // am Rumpf
  ellbogen: [783, 232], // am Oberarm
  knie: [372, 588], // am Oberschenkel
};
export const RIG_PX = 1.3 / 720; // Sitzhöhe 1,3 m
const DEG = Math.PI / 180;

/** Sprungantwort einer gedämpften Feder (f in Hz, z Dämpfung < 1): schwingt über und setzt sich. */
export const springStep = (tau, f, z) => {
  if (tau <= 0) return 0;
  const w = 2 * Math.PI * f;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + ((z * w) / wd) * Math.sin(wd * tau));
};
/** Posen als Stufen [[t, wert], …], jede Stufe wird von der Feder angefahren. */
export const sprung = (keys, t, f = 1.6, z = 0.6) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * springStep(t - keys[i][0], f, z);
  return v;
};

/** Ruhehaltung und Bewegungsumfang; Winkel in Grad, positiv = nach vorn (in Blickrichtung). */
export const REST = {lean: 4, head: 0, upper: 12, fore: 52, shin: 6, blink: 0, breathe: 0};

export const addRigMan = async (stage, {role = 'gold', x = 0, floor = 0, z = 0, flip = false, clip} = {}) => {
  const urls = {kopf, stuhl, oberschenkel, unterschenkel, ...ROLE[role]};
  const tex = Object.fromEntries(await Promise.all(Object.entries(urls).map(async ([k, u]) => [k, await loadTex(u)])));
  let layer = 0;
  const part = (name, seg = 1) => {
    const {box, pivot} = PART[name];
    const w = box[2] - box[0];
    const h = box[3] - box[1];
    const geo = new THREE.PlaneGeometry(w, h, seg, seg);
    geo.translate((box[0] + box[2]) / 2 - pivot[0], -((box[1] + box[3]) / 2 - pivot[1]), 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map: tex[name], transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, ...(clip ? {clippingPlanes: clip, clipShadows: true} : {})}));
    m.castShadow = true;
    m.position.z = layer++ * 4; // Bogen-Pixel; hält die Reihenfolge
    m.userData.base = Float32Array.from(geo.attributes.position.array);
    return m;
  };
  const at = (g, from, to) => g.position.set(to[0] - from[0], -(to[1] - from[1]), 0);
  const G = () => new THREE.Group();

  const root = G();
  root.scale.set((flip ? -1 : 1) * RIG_PX, RIG_PX, RIG_PX);
  stage.scene.add(root);
  // Ursprung der Figur = Hüftgelenk
  const chair = part('stuhl');
  chair.position.set(22, -58, chair.position.z);
  const shinG = G();
  const shin = part('unterschenkel');
  const thighG = G();
  const thigh = part('oberschenkel');
  const torsoG = G();
  const headG = G();
  const head = part('kopf');
  const torso = part('rumpf', 18);
  const armG = G();
  const upper = part('oberarm');
  const foreG = G();
  const fore = part('unterarm', 16);

  // Lid für den Lidschlag: kleine hautfarbene Fläche über dem Auge
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(17, 12), new THREE.MeshBasicMaterial({color: '#f0b490'}));
  lid.position.set(421 - PART.kopf.pivot[0], -(131 - PART.kopf.pivot[1]), 2);
  head.add(lid);

  shinG.add(shin);
  at(shinG, PART.oberschenkel.pivot, JOINT.knie);
  thighG.add(thigh, shinG);
  headG.add(head);
  at(headG, PART.rumpf.pivot, JOINT.hals);
  foreG.add(fore);
  at(foreG, PART.oberarm.pivot, JOINT.ellbogen);
  armG.add(upper, foreG);
  at(armG, PART.rumpf.pivot, JOINT.schulter);
  torsoG.add(headG, torso, armG);
  root.add(chair, thighG, torsoG);
  // Sitzhöhe: Hüfte liegt 205 Bogen-Pixel über dem Boden
  root.position.set(x, floor + 222 * RIG_PX, z);

  // Biegsamer Rumpf: die Wirbelsäule krümmt sich, statt als Brett zu kippen.
  const SPINE = PART.rumpf.pivot[1] - JOINT.hals[1];
  const spineShift = (yUp, bend) => bend * Math.pow(Math.min(1.1, Math.max(0, yUp / SPINE)), 2);
  const neck0 = headG.position.clone();
  const shoulder0 = armG.position.clone();
  const bendTorso = (bend, chest) => {
    const base = torso.userData.base;
    const pos = torso.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const k = Math.min(1, Math.max(0, y / SPINE));
      pos.setX(i, x * (1 + chest * 0.02 * Math.sin(k * Math.PI)) + spineShift(y, bend));
    }
    pos.needsUpdate = true;
    headG.position.x = neck0.x + spineShift(neck0.y, bend);
    armG.position.x = shoulder0.x + spineShift(shoulder0.y, bend);
  };
  // Weiches Handgelenk: die Hand dreht um einen Punkt am Ärmelende und zieht nach.
  const WRIST = [990 - PART.unterarm.pivot[0], -(302 - PART.unterarm.pivot[1])];
  const AXIS = (() => {
    const l = Math.hypot(...WRIST);
    return [WRIST[0] / l, WRIST[1] / l, l];
  })();
  const bendWrist = (deg) => {
    const base = fore.userData.base;
    const pos = fore.geometry.attributes.position;
    const a = deg * DEG;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const along = x * AXIS[0] + y * AXIS[1] - AXIS[2];
      const k = Math.min(1, Math.max(0, (along + 12) / 30));
      const c = Math.cos(a * k);
      const sn = Math.sin(a * k);
      const dx = x - WRIST[0];
      const dy = y - WRIST[1];
      pos.setXY(i, WRIST[0] + dx * c - dy * sn, WRIST[1] + dx * sn + dy * c);
    }
    pos.needsUpdate = true;
  };

  /** Pose setzen. Winkel in Grad wie in REST. bend: Krümmung des Rumpfs in Bogen-Pixeln,
   *  wrist: Handgelenk in Grad, bob: Hüfte hebt/senkt sich in Bogen-Pixeln. */
  const hip0 = root.position.y;
  const pose = (p = {}) => {
    const q = {...REST, bend: 0, wrist: 0, bob: 0, ...p};
    root.position.y = hip0 + q.bob * RIG_PX;
    torsoG.rotation.z = -q.lean * DEG;
    torsoG.scale.y = 1 + q.breathe * 0.008;
    bendTorso(q.bend, q.breathe);
    headG.rotation.z = -q.head * DEG;
    armG.rotation.z = (q.upper + q.lean * 0.6) * DEG;
    foreG.rotation.z = q.fore * DEG;
    bendWrist(q.wrist);
    thighG.rotation.z = 90 * DEG;
    shinG.rotation.z = (-90 + q.shin) * DEG;
    lid.visible = q.blink > 0.5;
  };
  pose();
  return {root, pose};
};
