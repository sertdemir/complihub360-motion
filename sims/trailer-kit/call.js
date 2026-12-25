// Das Gespräch als zwei Kacheln (Videocall): Anbieter links in Gold, Unternehmen
// rechts in Petrol, jeweils als Figur vor ihrer Kachel, dazwischen klein das
// eigene Angebot des Anbieters. Der Schweif spannt den Bogen zwischen den Gesichtern.
// Geteilt von P5 (Gespräch) und P6 (Schluss aus dem Gespräch heraus).
import {PROPOSAL, LABEL_P5} from '../../videos/trailer-provider/copy.ts';
import {THREE, RoundedBoxGeometry, C, SANS, canvasTex, rr, label, mat, loadTex, cutout, makeSchweif} from './kit.js';
import providerUrl from './art/set/gold/mann-sitzend-profil.png';
import clientUrl from './art/set/petrol/frau-sitzend-profil.png';

export const TILE = {w: 1.3, h: 1.5, x: 0.72, y: 1.3};
const FIG_H = 2.0; // Figur größer als die Kachel, die Kachel schneidet sie als Brustbild an

/** Das eigene Angebot: Überschrift und die vier Abschnitte aus dem Briefing, darunter nur Zeilen. */
export const drawProposal = (shown = 4) => (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  label(g, LABEL_P5.doc, 56, 96, C.inkSoft, 28);
  PROPOSAL.forEach((title, i) => {
    const y = 190 + i * 168;
    const on = i < shown;
    g.fillStyle = on ? C.ink : 'rgba(18,48,43,0.16)';
    if (on) {
      g.font = '500 44px "IBM Plex Serif"';
      g.fillText(title, 56, y);
    } else {
      rr(g, 56, y - 34, 330, 30, 12);
      g.fill();
    }
    g.fillStyle = 'rgba(18,48,43,0.2)';
    [420, 330].forEach((rw, j) => {
      rr(g, 56, y + 30 + j * 34, on ? rw : rw * 0.7, 12, 6);
      g.fill();
    });
  });
};

export const addCall = async (stage) => {
  stage.renderer.localClippingEnabled = true;
  const group = new THREE.Group();
  stage.scene.add(group);
  const figs = [];
  for (const [side, url] of [[-1, providerUrl], [1, clientUrl]]) {
    const cx = side * TILE.x;
    const tile = new THREE.Mesh(new RoundedBoxGeometry(TILE.w, TILE.h, 0.04, 5, 0.018), mat('#f6faf9'));
    tile.position.set(cx, TILE.y, 0);
    tile.castShadow = true;
    tile.receiveShadow = true;
    group.add(tile);
    const tex = await loadTex(url);
    const ratio = tex.image.width / tex.image.height;
    const m = 0.03;
    const clip = [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -(cx - TILE.w / 2 + m)),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), cx + TILE.w / 2 - m),
      new THREE.Plane(new THREE.Vector3(0, 1, 0), -(TILE.y - TILE.h / 2 + m)),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), TILE.y + TILE.h / 2 - m),
    ];
    const fig = cutout(tex, FIG_H * ratio, FIG_H, clip);
    // Drehpunkt an der Sitzfläche, damit ein leichtes Vorbeugen natürlich wirkt.
    fig.geometry.translate(0, FIG_H * 0.18, 0);
    fig.position.set(cx - side * 0.08, TILE.y + TILE.h / 2 - 0.16 - FIG_H * 0.68, 0.09);
    group.add(fig);
    figs.push({fig, side});
  }
  const doc = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.5, 0.012, 5, 0.005), mat(C.paper));
  body.castShadow = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.348, 0.488), new THREE.MeshStandardMaterial({map: canvasTex(576, 808, drawProposal()), roughness: 1}));
  face.position.z = 0.0065;
  doc.add(body, face);
  doc.position.set(0, 0.78, 0.26);
  doc.rotation.z = 0.04;
  group.add(doc);

  // Ruhiger Bogen zwischen den beiden Gesichtern.
  const arc = makeSchweif(stage.scene, [[-0.4, 1.6, 0.2], [-0.22, 1.82, 0.24], [0, 1.9, 0.26], [0.22, 1.82, 0.24], [0.4, 1.6, 0.2]], 0.015);

  /** lean: −1 … 1, wer sich gerade zuwendet (Anbieter erklärt bzw. hört zu). */
  const update = (t, {arcHead = 0, show = 1} = {}) => {
    group.visible = show > 0;
    figs.forEach(({fig, side}) => {
      fig.rotation.z = -side * (0.012 + Math.sin(t * 0.7 + (side > 0 ? 1.6 : 0)) * 0.012);
    });
    doc.position.y = 0.78 + Math.sin(t * 0.8) * 0.005;
    arc(0, show > 0 ? arcHead : 0);
  };
  return {group, doc, update};
};
