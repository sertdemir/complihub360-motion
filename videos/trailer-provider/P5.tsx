import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EASE, lerp, prog} from '../../src/brand/brand';
import {LINE, Mono, rr, Sans, Stroke} from '../../src/c360/LineArt';
import {Art} from '../../src/c360/art/Art';
import {PROFILE_CLIENT} from '../../src/c360/art/profile-client';
import {PROFILE_LISTENING} from '../../src/c360/art/profile-listening';
import {Schweif} from '../../src/c360/Schweif';
import {LABEL_P5, PROPOSAL, VO} from './copy';
import {Captions} from './parts';
import TL from './timeline.json';

// ─── P5 · 70–96 s · „Walk into the call ready“ ───────────────────────────────
// Storyboard-Variante B: erst das eigene, fertige Angebot, dann die Erinnerung,
// dann das Gespräch in zwei Kacheln. Der Schweif spannt den Bogen vom Anbieter
// zum Kunden. Schnitt, bevor das Unternehmen entscheidet. Kein Dialog.

const B = TL.p5;
const L = {x: 170, y: 150, w: 700, h: 600};
const R = {x: 1050, y: 150, w: 700, h: 600};
const ARC = 'M452 318 C600 40 1300 30 1436 250';

const Tile: React.FC<{box: typeof L; id: string; k: number; children: React.ReactNode}> = ({box, id, k, children}) => (
  <g opacity={k} transform={`translate(0 ${(1 - k) * 22})`}>
    <clipPath id={id}>
      <path d={rr(box.x, box.y, box.w, box.h, 28)} />
    </clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
    <Stroke d={rr(box.x, box.y, box.w, box.h, 28)} k={k} />
  </g>
);

export const P5: React.FC<{t: number}> = ({t}) => {
  const doc = prog(t, B.proposal, B.proposal + 1.0, EASE.enter);
  const reminder = prog(t, B.reminder, B.reminder + 0.7, EASE.enter) * (1 - prog(t, B.call - 0.5, B.call, EASE.exit));
  const call = prog(t, B.call, B.call + 1.1, EASE.move);
  const arc = prog(t, B.arc, B.arc + 2.2, EASE.move);
  const cut = 1 - prog(t, B.cut - 0.1, B.cut + 0.3, EASE.exit);
  // Das Angebot: groß in der Mitte, dann klein zwischen den Kacheln
  const s = lerp(1.25, 0.42, call);
  const dx = lerp(685, 868, call);
  const dy = lerp(110, 548, call);
  return (
    <AbsoluteFill style={{background: C.paper, opacity: cut}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <Tile box={L} id="p5-l" k={call}>
          <Art paths={PROFILE_LISTENING} id="p5-a" x={L.x + 31} y={L.y + 83} size={611} />
        </Tile>
        <Tile box={R} id="p5-r" k={prog(t, B.call + 0.25, B.call + 1.35, EASE.move)}>
          <Art paths={PROFILE_CLIENT} id="p5-b" x={R.x + 109} y={R.y + 93} size={585} />
        </Tile>

        <Schweif d={ARC} head={arc} tail={520} width={19} />

        <g transform={`translate(${dx} ${dy + (1 - doc) * 24}) scale(${s}) rotate(${lerp(0, 3, call)} 220 280)`} opacity={doc}>
          <Stroke d={rr(0, 0, 440, 560, 12)} k={doc} fill={C.paper} />
          <Mono x={36} y={60} size={18}>{LABEL_P5.doc}</Mono>
          <Stroke d="M36 84H404" weight={2} opacity={0.45} />
          {PROPOSAL.map((h, i) => {
            const k = prog(t, B.proposal + 0.9 + i * 0.8, B.proposal + 1.6 + i * 0.8, EASE.enter);
            return (
              <g key={i}>
                <Sans x={36} y={142 + i * 110} size={26} weight={600} k={k}>{h}</Sans>
                <Stroke d={`M36 ${168 + i * 110}h340M36 ${194 + i * 110}h250`} k={k} weight={2.6} color={LINE.soft} opacity={0.7} />
              </g>
            );
          })}
        </g>

        <g opacity={reminder} transform={`translate(0 ${(1 - reminder) * -14})`}>
          <Stroke d={rr(1330, 150, 300, 76, 38)} fill={C.paper} />
          <circle cx={1372} cy={188} r={9} fill={LINE.ink} />
          <Sans x={1398} y={198} size={28} weight={600}>{LABEL_P5.reminder}</Sans>
        </g>
      </svg>
      <Captions t={t} lines={VO.p5} at={B.vo} end={B.cut - 0.3} />
    </AbsoluteFill>
  );
};
