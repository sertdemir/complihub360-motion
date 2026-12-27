import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, clamp01, EASE, prog} from '../../src/brand/brand';
import {Caption, LINE, Mono, rr, Sans, Stroke} from '../../src/c360/LineArt';
import {LABEL, TEXT} from './copy';
import {Chart, Win} from './parts';
import TL from './timeline.json';

// ─── T3 · 42–57 s · „Die Empfehlung kommt zurück“ ────────────────────────────
// Storyboard-Variante B: vier Stationen im Kreis. Eine graue Linie läuft im
// Kreis und schließt sich nicht ganz. Diese offene Schleife löst der Schweif
// in T4 auf. Vorher-Szene: grau, kein Gold.

const B = TL.t3;
const G = LINE.before;
const CX = 800;
const CY = 470;
const R = 300;
// Stationen bei 12, 3, 6 und 9 Uhr
const AT = [-90, 0, 90, 180].map((a) => ({x: CX + R * Math.cos((a * Math.PI) / 180), y: CY + R * Math.sin((a * Math.PI) / 180)}));
// Kreis ab 12 Uhr im Uhrzeigersinn, als Pfad zum Zeichnen
const LOOP = `M${CX} ${CY - R}A${R} ${R} 0 1 1 ${CX - 0.1} ${CY - R}`;

export const T3: React.FC<{t: number}> = ({t}) => {
  const enter = prog(t, B.in, B.in + 0.8, EASE.enter);
  // Die Linie erreicht jede Station zu ihrem Beat und bleibt kurz vor dem Schluss offen
  const seg = B.loop.map((at, i) => clamp01((t - at) / ((B.loop[i + 1] ?? at + 3.2) - at)));
  const drawn = Math.min(0.93, (seg[0] + seg[1] + seg[2] + seg[3]) / 4);
  const msg = prog(t, B.loop[1], B.loop[1] + 0.8, EASE.enter);
  const sup = prog(t, B.super, B.super + 0.6, EASE.enter) * (1 - prog(t, B.out - 0.5, B.out, EASE.exit));

  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <path d={LOOP} fill="none" stroke={G} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${drawn} 1`} opacity={0.8} />

        {LABEL.loop.map((l, i) => {
          const k = prog(t, B.loop[i] - 0.1, B.loop[i] + 0.7, EASE.enter);
          const p = AT[i];
          return (
            <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 12})`}>
              <Stroke d={rr(p.x - 130, p.y - 36, 260, 72, 36)} color={G} fill={C.paper} />
              <Sans x={p.x} y={p.y + 10} size={28} weight={600} anchor="middle" color={LINE.soft}>{l}</Sans>
            </g>
          );
        })}

        {/* Die Nachricht, Tage später */}
        <g opacity={msg} transform={`translate(0 ${(1 - msg) * 20})`}>
          <Stroke d={rr(1040, 190, 640, 190, 24)} color={G} fill={C.paper} />
          <Mono x={1080} y={244} size={17} color={G}>{LABEL.later}</Mono>
          <Sans x={1080} y={296} size={31} color={LINE.soft}>{TEXT.t3Message[0]}</Sans>
          <Sans x={1080} y={340} size={31} color={LINE.soft}>{TEXT.t3Message[1]}</Sans>
        </g>

        {/* Das ursprüngliche Projekt ist noch offen */}
        <Win x={1330} y={540} w={440} h={320} k={enter} title={LABEL.project}>
          <Chart x={1380} y={630} w={340} h={170} k={enter} />
        </Win>
      </svg>
      <Caption text={TEXT.t3Super} k={sup} width={1500} bottom={84} />
    </AbsoluteFill>
  );
};
