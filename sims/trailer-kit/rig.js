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

/** Ruhehaltung und Bewegungsumfang; Winkel in Grad, positiv = nach vorn (in Blickrichtung). */
export const REST = {lean: 4, head: 0, upper: 12, fore: 52, shin: 6, blink: 0, breathe: 0};

export const addRigMan = async (stage, {role = 'gold', x = 0, floor = 0, z = 0, flip = false, clip} = {}) => {
  const urls = {kopf, stuhl, oberschenkel, unterschenkel, ...ROLE[role]};
  const tex = Object.fromEntries(await Promise.all(Object.entries(urls).map(async ([k, u]) => [k, await loadTex(u)])));
  let layer = 0;
  const part = (name) => {
    const {box, pivot} = PART[name];
    const w = box[2] - box[0];
    const h = box[3] - box[1];
    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate((box[0] + box[2]) / 2 - pivot[0], -((box[1] + box[3]) / 2 - pivot[1]), 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map: tex[name], transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, ...(clip ? {clippingPlanes: clip, clipShadows: true} : {})}));
    m.castShadow = true;
    m.position.z = layer++ * 4; // Bogen-Pixel; hält die Reihenfolge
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
  const torso = part('rumpf');
  const armG = G();
  const upper = part('oberarm');
  const foreG = G();
  const fore = part('unterarm');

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

  /** Pose setzen. Winkel in Grad wie in REST. */
  const pose = (p = {}) => {
    const q = {...REST, ...p};
    torsoG.rotation.z = -q.lean * DEG;
    torsoG.scale.y = 1 + q.breathe * 0.012;
    headG.rotation.z = -q.head * DEG;
    armG.rotation.z = (q.upper + q.lean * 0.6) * DEG;
    foreG.rotation.z = q.fore * DEG;
    thighG.rotation.z = 90 * DEG;
    shinG.rotation.z = (-90 + q.shin) * DEG;
    lid.visible = q.blink > 0.5;
  };
  pose();
  return {root, pose};
};
