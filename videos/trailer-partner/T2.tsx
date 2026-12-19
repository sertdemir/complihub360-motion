import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, clamp01, EASE, lerp, prog} from '../../src/brand/brand';
import {LINE, Mono, rr, Serif, Stroke} from '../../src/c360/LineArt';
import {LABEL, TEXT} from './copy';
import {Chart, textLines, Win} from './parts';
import TL from './timeline.json';

// ─── T2 · 18–42 s · „Hilfe zu finden wird zu einer eigenen Aufgabe“ ──────────
// Storyboard-Variante B: geteiltes Bild. Links wachsen die Anbieterseiten,
// rechts liegt das Kundenprojekt unberührt, in der Mitte der Entwurf mit dem
// Cursor, der nicht weiterschreibt. Vorher-Szene: grau, kein Gold, kein Schweif.

const B = TL.t2;
const G = LINE.before;

// Jede Anbieterseite beantwortet nur ein Stück: wenige Haken, viele Lücken.
const PAGES = [
  {ticks: [1, 0, 0, 1]},
  {ticks: [0, 0, 1, 0]},
  {ticks: [1, 1, 0, 0]},
  {ticks: [0, 0, 0, 0]},
];

export const T2: React.FC<{t: number}> = ({t}) => {
  const enter = prog(t, B.in, B.in + 1, EASE.enter);
  const draft = prog(t, B.draft, B.draft + 0.9, EASE.enter);
  const typed = clamp01((t - B.draft - 0.9) / (B.pause - B.draft - 0.9));
  const chars = Math.round(typed * TEXT.t2Draft.length);
  const blink = t > B.pause ? (Math.floor((t - B.pause) * 1.6) % 2 === 0 ? 1 : 0) : 1;
  // Schnitte: der Blick wechselt zwischen Suche und Projekt
  const focus = B.cuts.reduce((f, c, i) => (t >= c ? (i % 2 === 0 ? 1 : 0) : f), 0);
  const fk = prog(t, B.cuts[0] - 0.01, B.cuts[0] + 0.5, EASE.move);
  const left = lerp(1, focus ? 0.35 : 1, fk);
  const right = lerp(0.55, focus ? 1 : 0.35, t >= B.cuts[0] ? fk : 0);

  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {/* Die Suche: ein Fenster nach dem anderen */}
        <g opacity={left}>
          {PAGES.map((p, i) => {
            const k = prog(t, B.tabs[i], B.tabs[i] + 0.9, EASE.enter);
            const x = 110 + i * 46;
            const y = 110 + i * 46;
            return (
              <Win key={i} x={x} y={y} w={700} h={460} k={k}>
                {[0, 1, 2, 3].map((r) => (
                  <g key={r}>
                    <Stroke d={rr(x + 40, y + 96 + r * 84, 34, 34, 8)} color={G} weight={2.6} />
                    {p.ticks[r] ? <Stroke d={`M${x + 48} ${y + 114 + r * 84}l8 8l12 -14`} color={G} weight={3} /> : null}
                    <Stroke d={textLines(x + 100, y + 104 + r * 84, 520, 2, 22)} color={G} weight={2.6} opacity={p.ticks[r] ? 0.7 : 0.3} />
                  </g>
                ))}
              </Win>
            );
          })}
        </g>

        {/* Das Kundenprojekt, an dem eigentlich gearbeitet werden sollte */}
        <g opacity={enter * right}>
          <Win x={1180} y={150} w={620} h={620} k={enter} title={LABEL.project}>
            <Chart x={1240} y={250} w={500} h={240} k={enter} />
            <Stroke d={textLines(1240, 560, 500, 6, 30)} color={G} weight={2.6} opacity={0.55} />
          </Win>
        </g>

        {/* Der Entwurf */}
        <g opacity={draft} transform={`translate(0 ${(1 - draft) * 24})`}>
          <Stroke d={rr(560, 640, 780, 290, 20)} color={G} fill={C.paper} />
          <Mono x={604} y={700} size={18} color={G}>{LABEL.draft}</Mono>
          <Stroke d="M604 724H1296" color={G} weight={2} opacity={0.5} />
          <Serif x={604} y={812} size={60} color={LINE.soft}>{TEXT.t2Draft.slice(0, chars)}</Serif>
          <rect x={612 + chars * 28.6} y={762} width={5} height={62} fill={LINE.soft} opacity={blink} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
