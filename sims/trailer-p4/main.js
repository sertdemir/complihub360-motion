// Provider-Trailer, Szene P4 (Dashboard mit gebuchter Beratung), kombinierter
// Look. Alle Zeiten aus timeline.json, Text wörtlich aus dem Briefing bzw. den
// Mock-Daten des Trailers. Bühne und Schweif kommen aus ../trailer-kit/kit.js.
import {MOCK, VO} from '../../videos/trailer-provider/copy.ts';
import {
  THREE, RoundedBoxGeometry, C, SANS, DESK, clamp01, easeInOut, prog, keyed, canvasTex, rr, label, mat,
  loadTex, cutout, createStage, addBackFigure, makeSchweif, makeCaptions, boot,
} from '../trailer-kit/kit.js';
import handUrl2 from './hand-writing-gold.png';
import TL from './timeline.json';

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

const setup = async () => {
  const stage = await createStage({drawScreen});
  const {scene, add, card, liftCard} = stage;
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

  // Farbrolle: Grau bis zur gebuchten Beratung, dann Gold (Entscheidung 2026-12-21).
  const figure = await addBackFigure(stage, {role: 'neutral', to: 'gold'});
  // Schreibende Hand: liegt flach über dem Block, Stiftspitze im Ursprung.
  const HAND = 0.4;
  const hand = cutout(await loadTex(handUrl2), HAND, HAND);
  hand.geometry.translate((0.5 - 0.105) * HAND, -(0.5 - 0.328) * HAND, 0);
  hand.rotation.x = -Math.PI / 2;
  const handGroup = new THREE.Group();
  handGroup.rotation.y = -0.92;
  handGroup.add(hand);
  scene.add(handGroup);

  const drawSchweif = makeSchweif(scene, 
    [
      [-2.7, 2.7, 2.4], [-1.7, 2.1, 1.2], [-1.08, 1.5, 0.42],
      [-0.9, 1.345, 0.31], [-0.46, 1.33, 0.31], [-0.04, 1.345, 0.31],
      [0.2, 1.5, 0.24], [0.42, 1.62, 0.17], [0.7, 1.52, 0.17], [0.9, 1.3, 0.2],
      [1.08, 1.12, 0.36], [1.02, 0.92, 0.56], [0.86, 0.8, 0.5],
      [0.56, 0.79, 0.42], [0.3, 0.79, 0.52], [0.24, 0.79, 0.8],
    ]);
  const captions = makeCaptions(stage.app, VO.p4, TL.vo);
  const tip = new THREE.Vector3();
  const REST = [NOTE.x + 40, NOTE.y0 - 40];

  const render = (t) => {
    stage.screenOn(t, TL.screenOn);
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
    handGroup.position.set(tip.x, tip.y + 0.012 + hover, tip.z);
    handGroup.rotation.y = -0.92 + Math.sin(t * 34) * (hover ? 0 : 0.012);

    drawSchweif(keyed(TL.schweif.tail, t), keyed(TL.schweif.head, t));
    figure(stage.fly(TL.camera, t), easeInOut(prog(t, TL.booked + 0.3, 1.4)));
    captions(t);
    stage.draw();
  };
  return render;
};

boot(TL, await setup());
