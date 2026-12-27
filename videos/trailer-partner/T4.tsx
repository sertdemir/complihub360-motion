import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EASE, lerp, prog} from '../../src/brand/brand';
import {Caption, LINE, Mono, rr, Sans, Serif, Stroke} from '../../src/c360/LineArt';
import {Art} from '../../src/c360/art/Art';
import {FIGURE_CONSULTANT} from '../../src/c360/art/figure-consultant';
import {FIGURE_OWNER} from '../../src/c360/art/figure-owner';
import {Schweif} from '../../src/c360/Schweif';
import {LABEL_T4, TEXT} from './copy';
import TL from './timeline.json';

// ─── T4 · 57–83 s · „Same meeting. A different next step.“ ───────────────────
// Storyboard-Variante A: dieselbe Runde, jetzt in Tinte. Der Partner teilt
// einen Link. Der Schweif führt vom Partner über den Link zur Risk Map, zu den
// passenden Anbietern und kommt beim Kunden zur Ruhe, der selbst wählt.
// Land und Leistung bleiben unbenannt.

const B = TL.t4;
const TABLE = 760;
const PATH = 'M470 606 C470 440 540 300 700 297 C820 295 930 292 970 320 C1000 345 975 640 1000 690 C1016 722 1100 724 1200 722 C1320 720 1420 700 1470 610';
const MAP = {x: 600, y: 330, w: 360, h: 340};
const PROV = {x: 1010, y: 296, w: 330, h: 112, gap: 130};

export const T4: React.FC<{t: number}> = ({t}) => {
  const replay = prog(t, B.replay, B.replay + 1.0, EASE.enter);
  const question = replay * (1 - prog(t, B.link - 1.0, B.link - 0.4, EASE.exit));
  const link = prog(t, B.link, B.link + 0.8, EASE.enter);
  const map = prog(t, B.riskmap, B.riskmap + 0.9, EASE.enter);
  const choice = prog(t, B.choice, B.choice + 0.8, EASE.enter);
  // Die Spitze erreicht jede Station zu ihrem Beat
  const stops: [number, number][] = [[B.link + 0.3, 0], [B.riskmap, 0.36], [B.providers, 0.62], [B.choice, 0.84], [B.rest, 1]];
  let head = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, h0] = stops[i];
    const [t1, h1] = stops[i + 1];
    if (t >= t0) head = lerp(h0, h1, prog(t, t0, t1, EASE.move));
  }
  const sup = prog(t, B.super, B.super + 0.6, EASE.enter) * (1 - prog(t, B.superOut - 0.5, B.superOut, EASE.exit));
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {TEXT.question.map((line, i) => (
          <Serif key={i} x={960} y={130 + i * 62} size={46} anchor="middle" color={LINE.soft} k={question}>{line}</Serif>
        ))}
        <g opacity={replay} transform={`translate(0 ${(1 - replay) * 18})`}>
          <Stroke d={`M40 ${TABLE}H1880`} k={replay} />
          <Art paths={FIGURE_CONSULTANT} id="t4-a" x={-90} y={300} size={650} />
          <Art paths={FIGURE_OWNER} id="t4-b" x={1330} y={277} size={588} />
        </g>

        {/* Der Link */}
        <g opacity={link} transform={`translate(0 ${(1 - link) * 14})`}>
          <Stroke d={rr(560, 176, 390, 88, 44)} k={link} fill={C.paper} />
          <Stroke d="M604 228a14 14 0 0 1 0 -20l10 -10a14 14 0 0 1 20 20M624 214a14 14 0 0 1 0 20l-10 10a14 14 0 0 1 -20 -20" weight={3} />
          <Sans x={656} y={230} size={28} weight={600}>{LABEL_T4.link}</Sans>
        </g>

        {/* Risk Map: was Aufmerksamkeit braucht, was noch zu prüfen ist */}
        <g opacity={map} transform={`translate(0 ${(1 - map) * 16})`}>
          <Stroke d={rr(MAP.x, MAP.y, MAP.w, MAP.h, 20)} k={map} fill={C.paper} />
          <Mono x={MAP.x + 28} y={MAP.y + 46} size={17}>{LABEL_T4.riskMap}</Mono>
          {LABEL_T4.levels.map((lv, i) => {
            const k = prog(t, B.riskmap + 0.5 + i * 0.5, B.riskmap + 1.2 + i * 0.5, EASE.enter);
            const y = MAP.y + 72 + i * 86;
            const solid = lv === LABEL_T4.levels[0];
            return (
              <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 8})`}>
                <Stroke d={`M${MAP.x + 28} ${y}H${MAP.x + MAP.w - 28}`} weight={1.8} opacity={0.4} />
                <rect x={MAP.x + 28} y={y + 16} width={170} height={34} rx={17} fill={solid ? LINE.ink : 'none'} stroke={LINE.ink} strokeWidth={2.2} />
                <Sans x={MAP.x + 113} y={y + 39} size={16} weight={600} anchor="middle" color={solid ? C.paper : LINE.soft}>{lv}</Sans>
                <Stroke d={`M${MAP.x + 28} ${y + 68}h${[250, 200, 230][i]}`} weight={2.6} color={LINE.soft} opacity={0.6} />
              </g>
            );
          })}
        </g>

        {/* Passende, geprüfte Anbieter. Der Kunde wählt. */}
        {[0, 1, 2].map((i) => {
          const k = prog(t, B.providers + i * 0.45, B.providers + 0.8 + i * 0.45, EASE.enter);
          const y = PROV.y + i * PROV.gap;
          const picked = i === 1 ? choice : 0;
          return (
            <g key={i} opacity={k} transform={`translate(${(1 - k) * 30} 0)`}>
              <Stroke d={rr(PROV.x, y, PROV.w, PROV.h, 16)} fill={C.paper} weight={lerp(3.5, 5.5, picked)} />
              <circle cx={PROV.x + 46} cy={y + 56} r={22} fill="none" stroke={LINE.ink} strokeWidth={2.6} />
              <Stroke d={`M${PROV.x + 36} ${y + 57}l8 8l14 -16`} weight={3} />
              <Mono x={PROV.x + 86} y={y + 44} size={14}>{LABEL_T4.provider}</Mono>
              <Stroke d={`M${PROV.x + 86} ${y + 68}h${[150, 120, 170][i]}`} weight={2.6} color={LINE.soft} opacity={0.6} />
              <g opacity={picked}>
                <rect x={PROV.x + 228} y={y + 54} width={84} height={38} rx={19} fill={LINE.ink} />
                <Sans x={PROV.x + 270} y={y + 80} size={18} weight={600} anchor="middle" color={C.paper}>{LABEL_T4.book}</Sans>
              </g>
            </g>
          );
        })}

        <Schweif d={PATH} head={head} tail={520} width={18} />
      </svg>
      <Caption text={TEXT.t4Super} k={sup} width={1440} bottom={92} />
    </AbsoluteFill>
  );
};
