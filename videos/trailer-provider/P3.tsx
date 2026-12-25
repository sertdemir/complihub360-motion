import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EASE, prog} from '../../src/brand/brand';
import {LINE, Mono, rr, Sans, Serif, Stroke} from '../../src/c360/LineArt';
import {LABEL, VO} from './copy';
import {BackFigure, Captions, Desk, SCREEN} from './parts';
import TL from './timeline.json';

// ─── P3 · 27–49 s · „Show the work between the first email and the quote“ ────
// Storyboard-Variante C: derselbe Schreibtisch, auf dem Bildschirm zwei
// Arbeitswochen als Kalender. Die Schritte tragen sich Tag für Tag ein, rechts
// kommen Notizen und Angebot dazu. Beispielfall, keine Zusage. Grau, ohne Gold.

const B = TL.p3;
const G = LINE.before;
const CAL = {x: 850, y: 236, w: 126, h: 176};
const cell = (day: number) => ({x: CAL.x + ((day - 1) % 5) * CAL.w, y: CAL.y + Math.floor((day - 1) / 5) * CAL.h});
const STEPS: {day: number; label: string; at: number}[] = [
  ...LABEL.p3Steps.map(([day, label], i) => ({day, label, at: B.days[i]})),
  {day: LABEL.p3Follow[0], label: LABEL.p3Follow[1], at: B.follow},
];

const Doc: React.FC<{x: number; y: number; k: number; title: string; rot: number}> = ({x, y, k, title, rot}) => (
  <g transform={`translate(${(1 - k) * 80} 0) rotate(${rot} ${x + 120} ${y + 150})`} opacity={k}>
    <Stroke d={rr(x, y, 240, 300, 10)} k={k} color={G} fill={C.paper} />
    <Mono x={x + 26} y={y + 48} size={17} color={G}>{title}</Mono>
    <Stroke d={`M${x + 26} ${y + 86}h188M${x + 26} ${y + 120}h150M${x + 26} ${y + 154}h176M${x + 26} ${y + 188}h110M${x + 26} ${y + 222}h160`} k={k} color={G} weight={2.6} />
  </g>
);

export const P3: React.FC<{t: number}> = ({t}) => {
  const scene = prog(t, B.in, B.in + 0.9, EASE.enter);
  let now = STEPS[0];
  for (const s of STEPS) if (t >= s.at) now = s;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <Desk k={scene} color={G}>
          <Mono x={CAL.x} y={196} size={17} color={G}>{LABEL.p3Head}</Mono>
          {Array.from({length: 10}).map((_, i) => {
            const c = cell(i + 1);
            const step = STEPS.find((s) => s.day === i + 1);
            const k = step ? prog(t, step.at, step.at + 0.7, EASE.enter) : 0;
            const here = step === now && k > 0;
            return (
              <g key={i}>
                <rect x={c.x + 5} y={c.y + 5} width={CAL.w - 10} height={CAL.h - 10} rx={12} fill="none" stroke={here ? LINE.soft : G} strokeWidth={here ? 3.5 : 1.8} opacity={here ? 1 : 0.55} />
                <Mono x={c.x + 20} y={c.y + 40} size={15} color={G}>{String(i + 1)}</Mono>
                {step ? <Sans x={c.x + CAL.w / 2} y={c.y + 108} size={20} weight={600} anchor="middle" color={LINE.soft} k={k}>{step.label}</Sans> : null}
              </g>
            );
          })}
        </Desk>

        <Serif x={150} y={170} size={76} color={LINE.soft} k={scene}>{`Day ${now.day}`}</Serif>

        <Doc x={1590} y={150} k={prog(t, B.notes, B.notes + 0.8, EASE.enter)} title={LABEL.p3Notes} rot={-3} />
        <Doc x={1620} y={420} k={prog(t, B.quote, B.quote + 0.8, EASE.enter)} title={LABEL.p3Quote} rot={2} />

        <BackFigure id="p3-fig" k={scene} color={G} />
      </svg>
      <Captions t={t} lines={VO.p3} at={B.vo} end={B.out - 0.3} />
    </AbsoluteFill>
  );
};
