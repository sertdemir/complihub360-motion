// Provider-Trailer, Szene P2: „A lead comes in, but there’s hardly anything to go on“.
// Vorher-Szene: ohne Schweif, Beschriftungen in Grau. Die Anfrage wörtlich aus dem
// Briefing (MAIL), eigene Beschriftungen aus LABEL (freigegeben 2026-12-20).
// Die Antwort zeigt nur Zeilen, keinen erfundenen Text.
import {LABEL, MAIL, VO} from '../../videos/trailer-provider/copy.ts';
import {THREE, C, clamp01, easeOut, prog, canvasTex, rr, label, createStage, addBackFigure, makeCaptions, boot} from '../trailer-kit/kit.js';
import TL from './timeline.json';

const GREY = C.inkSoft;
const envelope = (g, x, y, s) => {
  g.strokeStyle = GREY;
  g.lineWidth = 4;
  g.lineJoin = 'round';
  rr(g, x, y, s, s * 0.7, 6);
  g.stroke();
  g.beginPath();
  g.moveTo(x, y + 4);
  g.lineTo(x + s / 2, y + s * 0.4);
  g.lineTo(x + s, y + 4);
  g.stroke();
};
const drawScreen = (g, w, h) => {
  g.fillStyle = '#f4f8f7';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,77,64,0.06)';
  for (const [x, y, bw, bh] of [[70, 106, 870, 424], [150, 620, 505, 303], [1010, 156, 810, 566]]) {
    rr(g, x, y, bw, bh, 24);
    g.fill();
  }
};
const drawMail = (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  envelope(g, 56, 52, 62);
  label(g, LABEL.p2Mail, 144, 92, GREY);
  g.strokeStyle = 'rgba(0,77,64,0.14)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(56, 140);
  g.lineTo(w - 56, 140);
  g.stroke();
  g.fillStyle = C.ink;
  g.font = '500 68px "IBM Plex Serif"';
  MAIL.forEach((m, i) => g.fillText(m, 56, 250 + i * 92));
};
const drawNotes = (n) => (g, w, h) => {
  g.fillStyle = '#fffdf6';
  g.fillRect(0, 0, w, h);
  g.fillStyle = C.ink;
  g.font = 'italic 400 84px "Instrument Serif"';
  LABEL.p2Notes.slice(0, n).forEach((t, i) => {
    g.fillText(t, 50, 130 + i * 130);
    g.fillStyle = 'rgba(0,77,64,0.2)';
    g.fillRect(50, 150 + i * 130, 380, 3);
    g.fillStyle = C.ink;
  });
};
const drawLead = (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  envelope(g, 36, 50, 70);
  g.fillStyle = 'rgba(18,48,43,0.28)';
  rr(g, 140, 62, 230, 12, 6);
  g.fill();
  rr(g, 140, 96, 150, 12, 6);
  g.fill();
};

const setup = async () => {
  const stage = await createStage({drawScreen});
  const {card, liftCard, scene} = stage;
  const mail = card(0.86, 0.42, canvasTex(1032, 504, drawMail), [-0.45, 1.6, 0], 0.22);
  const noteTex = [0, 1, 2].map((n) => canvasTex(600, 360, drawNotes(n)));
  const notes = card(0.5, 0.3, noteTex[0], [-0.55, 1.15, 0], 0.3);
  notes.group.rotation.z = -0.035;

  // Antwort: die Zeilen wachsen mit dem Tippen.
  const RW = 960;
  const RH = 672;
  const rc = document.createElement('canvas');
  rc.width = RW;
  rc.height = RH;
  const rg = rc.getContext('2d');
  const replyTex = new THREE.CanvasTexture(rc);
  replyTex.colorSpace = THREE.SRGBColorSpace;
  replyTex.anisotropy = 8;
  const reply = card(0.8, 0.56, replyTex, [0.45, 1.48, 0], 0.16);
  const ROWS = [760, 690, 730, 470, 720, 340];
  const drawReply = (p, t) => {
    rg.fillStyle = C.paper;
    rg.fillRect(0, 0, RW, RH);
    label(rg, LABEL.p2Reply, 56, 92, GREY);
    rg.strokeStyle = 'rgba(0,77,64,0.14)';
    rg.lineWidth = 2;
    rg.beginPath();
    rg.moveTo(56, 130);
    rg.lineTo(RW - 56, 130);
    rg.stroke();
    let cx = 56;
    let cy = 206;
    ROWS.forEach((w, i) => {
      const k = clamp01(p * ROWS.length - i);
      if (k <= 0) return;
      rg.fillStyle = 'rgba(18,48,43,0.3)';
      rr(rg, 56, 200 + i * 72, w * k, 16, 8);
      rg.fill();
      cx = 56 + w * k + 10;
      cy = 190 + i * 72;
    });
    if (p > 0 && p < 1 && Math.sin(t * 9) > -0.3) {
      rg.fillStyle = C.petrol;
      rg.fillRect(cx, cy, 5, 36);
    }
    replyTex.needsUpdate = true;
  };

  // Drei weitere Anfragen schweben neben dem Bildschirm herein.
  const leadTex = canvasTex(440, 180, drawLead);
  const leads = TL.leads.map((at, i) => ({at, c: card(0.5, 0.205, leadTex, [1.36, 1.84 - i * 0.27, 0], 0.3 + i * 0.07)}));

  const figure = await addBackFigure(stage, {role: 'neutral'});
  const captions = makeCaptions(stage.app, VO.p2, TL.vo);

  return (t) => {
    stage.screenOn(t, TL.screenOn);
    liftCard(mail, t, TL.mail);
    liftCard(notes, t, TL.notes[0] - 0.5);
    const n = TL.notes.filter((a) => t >= a).length;
    if (notes.face.material.map !== noteTex[n]) notes.face.material.map = noteTex[n];
    liftCard(reply, t, TL.reply);
    drawReply(clamp01((t - TL.type[0]) / (TL.type[1] - TL.type[0])), t);
    leads.forEach(({at, c}, i) => {
      const k = easeOut(prog(t, at, 0.9));
      c.group.visible = t >= at;
      c.group.position.set(1.36 + (1 - k) * 0.9, c.y + Math.sin(t * 0.9 + i) * 0.006, c.lift);
      c.group.rotation.y = -0.18 + (1 - k) * -0.5;
    });
    figure(stage.fly(TL.camera, t));
    captions(t);
    stage.draw();
  };
};

boot(TL, await setup());
