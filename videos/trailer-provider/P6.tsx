import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EASE, prog} from '../../src/brand/brand';
import {EndCard} from '../../src/c360/EndCard';
import {rr, Serif, Stroke} from '../../src/c360/LineArt';
import {Art} from '../../src/c360/art/Art';
import {PROFILE_CLIENT} from '../../src/c360/art/profile-client';
import {PROFILE_LISTENING} from '../../src/c360/art/profile-listening';
import {Schweif} from '../../src/c360/Schweif';
import {CLOSE} from './copy';
import TL from './timeline.json';

// ─── P6 · 96–105 s · „Close“ ─────────────────────────────────────────────────
// Storyboard-Variante B: das Gespräch klein, darunter die Schlusszeile. Der
// Schweif schließt sich wie der Ring im Logo um beide, aus seinem Ruhepunkt
// öffnet sich die Endcard (Logo mit Claim).
// Die Endcard rechnet mit der Zeit ihrer Sequence: P6 läuft als eigene
// Composition oder in einer <Sequence>, die bei p6.in beginnt.

const B = TL.p6;
const RING = 'M560 640 C380 380 660 130 960 130 C1280 130 1520 330 1420 560 C1356 700 1150 716 1010 676';
const END = {x: 1010, y: 676};
const TILES = [
  {x: 692, y: 250, paths: PROFILE_LISTENING, ax: 11, ay: 31, size: 225, id: 'p6-a'},
  {x: 970, y: 250, paths: PROFILE_CLIENT, ax: 40, ay: 34, size: 216, id: 'p6-b'},
];

export const P6: React.FC<{t: number}> = ({t}) => {
  const scene = prog(t, B.in + 0.1, B.in + 0.9, EASE.enter);
  const ring = prog(t, B.circle - 1.6, B.circle + 0.6, EASE.move);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {TILES.map((tile) => (
          <g key={tile.id} opacity={scene} transform={`translate(0 ${(1 - scene) * 18})`}>
            <clipPath id={`${tile.id}-c`}>
              <path d={rr(tile.x, tile.y, 258, 270, 20)} />
            </clipPath>
            <g clipPath={`url(#${tile.id}-c)`}>
              <Art paths={tile.paths} id={tile.id} x={tile.x + tile.ax} y={tile.y + tile.ay} size={tile.size} />
            </g>
            <Stroke d={rr(tile.x, tile.y, 258, 270, 20)} k={scene} weight={3} />
          </g>
        ))}
        {CLOSE.map((line, i) => (
          <Serif key={i} x={960} y={820 + i * 76} size={58} anchor="middle" k={prog(t, B.line + i * 0.7, B.line + 0.8 + i * 0.7, EASE.enter)}>
            {line}
          </Serif>
        ))}
        <Schweif d={RING} head={ring} tail={620} width={20} />
      </svg>
      <EndCard start={B.iris - B.in} origin={{x: (END.x / 1920) * 100, y: (END.y / 1080) * 100}} />
    </AbsoluteFill>
  );
};
