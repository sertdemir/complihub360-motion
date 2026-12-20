import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EASE, prog} from '../../src/brand/brand';
import {LINE, Serif} from '../../src/c360/LineArt';
import {TEXT} from './copy';
import {Meeting} from './parts';
import TL from './timeline.json';

// ─── T1 · 0–18 s · „The client turns to someone they trust“ ──────────────────
// Storyboard-Variante A: Partner und Kunde am Tisch, zwischen ihnen die
// Wachstumskurve des Kunden. Dann die Frage, auf die keiner eine Antwort hat.
// Vorher-Szene: grau, ohne Gold. Kein Dialog, die Frage steht als Einblendung.

const B = TL.t1;

export const T1: React.FC<{t: number}> = ({t}) => {
  const figures = prog(t, B.figures, B.figures + 1.2, EASE.enter);
  const chart = prog(t, B.chart, B.chart + 1.6, EASE.move);
  const growth = prog(t, B.growth, B.growth + 1.2, EASE.move);
  const out = 1 - prog(t, B.out - 0.5, B.out - 0.1, EASE.exit);
  return (
    <AbsoluteFill style={{background: C.paper, opacity: out}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(0 ${(1 - figures) * 20})`}>
          <Meeting id="t1" k={figures} chart={chart} growth={growth} />
        </g>
        {TEXT.question.map((line, i) => (
          <Serif key={i} x={960} y={150 + i * 74} size={56} anchor="middle" color={LINE.soft} k={prog(t, B.question + i * 0.8, B.question + 0.9 + i * 0.8, EASE.enter)}>
            {line}
          </Serif>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
