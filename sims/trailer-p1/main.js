// Provider-Trailer, Szene P1 (0–8 s): „Open with the line we liked“.
// Die Anbieter-Figur kurz vor dem Gespräch; der Schweif kommt über die Schulter
// und kommt um „Join call“ zur Ruhe. Zeiten aus timeline.json, Sprechertext
// wörtlich aus dem Briefing, Beschriftungen aus LABEL (freigegeben 2026-12-20).
import {LABEL, VO} from '../../videos/trailer-provider/copy.ts';
import {C, SANS, clamp01, easeInOut, canvasTex, rr, label, createStage, addBackFigure, makeSchweif, makeCaptions, boot} from '../trailer-kit/kit.js';
import TL from './timeline.json';

const CARD = {w: 1.15, h: 0.64, x: 0.2, y: 1.42, lift: 0.22, tw: 1080, th: 600};
const BTN = {x: 56, y: 404, w: 400, h: 116};

const drawScreen = (g, w, h) => {
  g.fillStyle = '#f4f8f7';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,77,64,0.06)';
  rr(g, 581, 176, 1162, 647, 28);
  g.fill();
};
const drawCard = (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  label(g, LABEL.p1Soon, 56, 104);
  g.fillStyle = C.ink;
  g.font = '500 112px "IBM Plex Serif"';
  g.fillText(LABEL.p1Title, 56, 262);
  g.fillStyle = C.petrol;
  rr(g, BTN.x, BTN.y, BTN.w, BTN.h, BTN.h / 2);
  g.fill();
  g.fillStyle = '#ffffff';
  g.font = `600 46px ${SANS}`;
  g.textAlign = 'center';
  g.fillText(LABEL.p1Join, BTN.x + BTN.w / 2, BTN.y + 74);
  g.textAlign = 'left';
};

const setup = async () => {
  const stage = await createStage({drawScreen});
  const join = stage.card(CARD.w, CARD.h, canvasTex(CARD.tw, CARD.th, drawCard), [CARD.x, CARD.y, 0], CARD.lift);
  const figure = await addBackFigure(stage, {role: 'neutral'});

  // Ring um den Knopf, davor der Anflug über die Schulter.
  const bx = CARD.x + ((BTN.x + BTN.w / 2) / CARD.tw - 0.5) * CARD.w;
  const by = CARD.y + (0.5 - (BTN.y + BTN.h / 2) / CARD.th) * CARD.h;
  const bz = CARD.lift + 0.05;
  const RX = (BTN.w / CARD.tw) * CARD.w * 0.5 + 0.075;
  const RY = (BTN.h / CARD.th) * CARD.h * 0.5 + 0.06;
  const ring = [];
  const N = 14;
  const TURN = 0.9; // offener Ring: der Kopf holt das Ende nicht ein
  for (let i = 0; i <= N; i++) {
    const a = Math.PI * 0.62 - (i / N) * Math.PI * 2 * TURN;
    ring.push([bx + Math.cos(a) * RX, by + Math.sin(a) * RY, bz + (i / N) * 0.02]);
  }
  const approach = [[-2.4, 2.4, 3.4], [-1.3, 2.0, 2.3], [-0.55, 1.8, 1.5], [-0.34, 1.62, 0.8]];
  const drawSchweif = makeSchweif(stage.scene, [...approach, ...ring], 0.017);
  // Anteil des Rings an der Pfadlänge: so viel bleibt am Ende liegen.
  const path = drawSchweif.path;
  const lens = path.getLengths(400);
  const total = lens[400];
  let ringLen = 0;
  for (let i = 1; i < ring.length; i++) ringLen += Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1], ring[i][2] - ring[i - 1][2]);
  const tailRest = 1 - ringLen / total;
  const captions = makeCaptions(stage.app, VO.p1, TL.vo);
  const S = TL.schweif;

  return (t) => {
    stage.screenOn(t, TL.screenOn);
    stage.liftCard(join, t, TL.card);
    const head = easeInOut((t - S.in) / (S.rest - S.in));
    const tail = tailRest * easeInOut((t - S.tailIn) / (S.tailRest - S.tailIn));
    drawSchweif(clamp01(tail), clamp01(head));
    figure(stage.fly(TL.camera, t));
    captions(t);
    stage.draw();
  };
};

boot(TL, await setup());
