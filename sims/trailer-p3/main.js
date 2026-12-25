// Provider-Trailer, Szene P3: „Show the work between the first email and the quote“.
// Zwei Arbeitswochen als Kalender; die Schritte lösen sich Tag für Tag als Karten
// aus dem Bildschirm, daneben kommen Notizen und Angebot dazu. Beispielfall, keine
// Zusage. Vorher-Szene: ohne Schweif, in Grau. Beschriftungen aus LABEL
// (Beispielablauf Tag 1 bis 9 freigegeben 2026-12-20).
import {LABEL, VO} from '../../videos/trailer-provider/copy.ts';
import {C, SANS, SCREEN, easeOut, prog, canvasTex, rr, label, createStage, addBackFigure, makeCaptions, boot} from '../trailer-kit/kit.js';
import TL from './timeline.json';

const GREY = C.inkSoft;
const CELL = {w: 0.27, h: 0.42, x0: -0.42, y0: 1.85};
const cell = (day) => ({x: CELL.x0 + (((day - 1) % 5) + 0.5) * CELL.w, y: CELL.y0 - (Math.floor((day - 1) / 5) + 0.5) * CELL.h});
const px = (x) => ((x + SCREEN.w / 2) / SCREEN.w) * 1920;
const py = (y) => ((SCREEN.y + SCREEN.h / 2 - y) / SCREEN.h) * 1080;
const STEPS = [
  ...LABEL.p3Steps.map(([day, text], i) => ({day, text, at: TL.days[i]})),
  {day: LABEL.p3Follow[0], text: LABEL.p3Follow[1], at: TL.follow},
];

const drawScreen = (g, w, h) => {
  g.fillStyle = '#f4f8f7';
  g.fillRect(0, 0, w, h);
  label(g, LABEL.p3Head, px(CELL.x0) + 6, py(CELL.y0) - 28, GREY, 22);
  for (let d = 1; d <= 10; d++) {
    const c = cell(d);
    g.strokeStyle = 'rgba(18,48,43,0.22)';
    g.lineWidth = 2;
    rr(g, px(c.x - CELL.w / 2) + 6, py(c.y + CELL.h / 2) + 6, (CELL.w / SCREEN.w) * 1920 - 12, (CELL.h / SCREEN.h) * 1080 - 12, 14);
    g.stroke();
    g.fillStyle = GREY;
    g.font = '500 24px "IBM Plex Mono"';
    g.fillText(String(d), px(c.x - CELL.w / 2) + 26, py(c.y + CELL.h / 2) + 50);
  }
  g.fillStyle = 'rgba(0,77,64,0.06)';
  rr(g, px(-0.92), py(1.75), (0.46 / SCREEN.w) * 1920, (0.3 / SCREEN.h) * 1080, 20);
  g.fill();
};
const drawDay = (day) => (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  g.fillStyle = C.ink;
  g.font = '500 136px "IBM Plex Serif"';
  g.fillText(`Day ${day}`, 44, 226);
};
const drawChip = (text) => (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  g.fillStyle = C.ink;
  g.font = `600 92px ${SANS}`;
  g.textAlign = 'center';
  g.fillText(text, w / 2, h / 2 + 32);
};
const drawDoc = (title) => (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  label(g, title, 44, 84, GREY, 28);
  g.fillStyle = 'rgba(18,48,43,0.28)';
  [300, 240, 280, 180, 260, 150].forEach((rw, i) => {
    rr(g, 44, 140 + i * 58, rw, 14, 7);
    g.fill();
  });
};

const setup = async () => {
  const stage = await createStage({drawScreen});
  const {card, liftCard} = stage;
  const dayTex = Object.fromEntries(STEPS.map((s) => [s.day, canvasTex(552, 360, drawDay(s.day))]));
  const dayCard = card(0.46, 0.3, dayTex[1], [-0.69, 1.6, 0], 0.2);
  const chips = STEPS.map((s, i) => {
    const c = cell(s.day);
    return {...s, c: card(0.24, 0.13, canvasTex(480, 260, drawChip(s.text)), [c.x, c.y - 0.04, 0], 0.1 + (i % 3) * 0.05)};
  });
  const docs = [
    {at: TL.notes, c: card(0.36, 0.46, canvasTex(432, 552, drawDoc(LABEL.p3Notes)), [1.3, 1.75, 0], 0.32), rot: -0.05},
    {at: TL.quote, c: card(0.36, 0.46, canvasTex(432, 552, drawDoc(LABEL.p3Quote)), [1.46, 1.4, 0], 0.46), rot: 0.04},
  ];
  const figure = await addBackFigure(stage, {role: 'neutral', FIG: {x: -0.5, z: 1.5}});
  const captions = makeCaptions(stage.app, VO.p3, TL.vo);

  return (t) => {
    stage.screenOn(t, TL.screenOn);
    liftCard(dayCard, t, 0.4);
    let now = STEPS[0];
    for (const s of STEPS) if (t >= s.at) now = s;
    if (dayCard.face.material.map !== dayTex[now.day]) dayCard.face.material.map = dayTex[now.day];
    chips.forEach((ch) => liftCard(ch.c, t, ch.at));
    docs.forEach(({at, c, rot}, i) => {
      const k = easeOut(prog(t, at, 0.9));
      c.group.visible = t >= at;
      c.group.position.set(c.x + (1 - k) * 0.9, c.y + Math.sin(t * 0.8 + i * 2) * 0.006, c.lift);
      c.group.rotation.set(0, -0.2 - (1 - k) * 0.5, rot);
    });
    figure(stage.fly(TL.camera, t));
    captions(t);
    stage.draw();
  };
};

boot(TL, await setup());
