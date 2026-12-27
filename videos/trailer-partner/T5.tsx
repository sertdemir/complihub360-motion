import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EASE, prog} from '../../src/brand/brand';
import {LINE, Sans, Serif} from '../../src/c360/LineArt';
import {Logo} from '../../src/c360/Logo';
import {Schweif} from '../../src/c360/Schweif';
import {TEXT} from './copy';
import {Meeting} from './parts';
import TL from './timeline.json';

// ─── T5 · 83–95 s · „Back to the work the client hired them to do“ ───────────
// Storyboard-Variante C: links die Schlusszeilen, rechts dieselbe Runde, zurück
// am Wachstumsplan. Der Schweif unterstreicht die Einladung, dann das Logo.
// Das Logo rechnet mit der Zeit seiner Sequence: T5 läuft als eigene
// Composition oder in einer <Sequence>, die bei t5.in beginnt.

const B = TL.t5;
const UNDER = 'M120 792 C300 812 520 800 720 806';

export const T5: React.FC<{t: number}> = ({t}) => {
  const figures = prog(t, B.in + 0.2, B.in + 1.2, EASE.enter);
  const cta = prog(t, B.lines[2], B.lines[2] + 0.8, EASE.enter);
  const under = prog(t, B.figures, B.figures + 1.4, EASE.move);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${1010 + (1 - figures) * 24} 250) scale(0.44)`}>
          <Meeting id="t5" k={figures} chart={figures} growth={prog(t, B.in + 1.4, B.in + 2.6, EASE.move)} color={LINE.ink} />
        </g>
        {TEXT.t5.map((pair, i) =>
          pair.map((line, j) => (
            <Serif key={`${i}${j}`} x={130} y={250 + i * 200 + j * 74} size={60} k={prog(t, B.lines[i] + j * 0.5, B.lines[i] + 0.8 + j * 0.5, EASE.enter)}>
              {line}
            </Serif>
          )),
        )}
        <Sans x={130} y={760} size={42} weight={600} k={cta}>{TEXT.t5Cta}</Sans>
        <Schweif d={UNDER} head={under} tail={420} width={15} />
      </svg>
      <div style={{position: 'absolute', left: 1290, top: 730}}>
        <Logo lockup="stacked" tone="on-light" height={190} start={B.logo - B.in} />
      </div>
    </AbsoluteFill>
  );
};
