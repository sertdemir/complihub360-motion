import React from 'react';
import {C} from '../../src/brand/brand';
import {LINE, Mono, rr, Stroke} from '../../src/c360/LineArt';
import {Art} from '../../src/c360/art/Art';
import {FIGURE_CONSULTANT} from '../../src/c360/art/figure-consultant';
import {FIGURE_OWNER} from '../../src/c360/art/figure-owner';

/** Fenster mit Titelzeile. `k` zeichnet es. */
export const Win: React.FC<{x: number; y: number; w: number; h: number; k?: number; title?: string; color?: string; children?: React.ReactNode}> = ({
  x,
  y,
  w,
  h,
  k = 1,
  title,
  color = LINE.before,
  children,
}) => (
  <g opacity={k <= 0 ? 0 : 1} transform={`translate(0 ${(1 - k) * 18})`}>
    <Stroke d={rr(x, y, w, h, 16)} k={k} color={color} fill={C.paper} />
    <Stroke d={`M${x} ${y + 50}H${x + w}`} k={k} color={color} weight={2} />
    <circle cx={x + 28} cy={y + 25} r={6} fill={color} opacity={k} />
    <circle cx={x + 50} cy={y + 25} r={6} fill={color} opacity={k * 0.5} />
    {title ? (
      <Mono x={x + 76} y={y + 32} size={16} k={k} color={color}>
        {title}
      </Mono>
    ) : null}
    <g opacity={k}>{children}</g>
  </g>
);

/** Wachstumskurve des Kundenprojekts, in beiden Trailer-Hälften dieselbe. */
export const Chart: React.FC<{x: number; y: number; w: number; h: number; k?: number; color?: string}> = ({x, y, w, h, k = 1, color = LINE.before}) => (
  <>
    <Stroke d={`M${x} ${y}V${y + h}H${x + w}`} k={k} color={color} />
    <Stroke
      d={`M${x + 16} ${y + h - 20}L${x + w * 0.28} ${y + h * 0.62}L${x + w * 0.48} ${y + h * 0.7}L${x + w * 0.72} ${y + h * 0.32}L${x + w * 0.94} ${y + h * 0.1}`}
      k={k}
      color={color}
      weight={5}
    />
  </>
);

/** Platzhalterzeilen für Fließtext. */
export const textLines = (x: number, y: number, w: number, n: number, gap = 26) => {
  const ws = [1, 0.82, 0.93, 0.6, 0.88, 0.7];
  let d = '';
  for (let i = 0; i < n; i++) d += `M${x} ${y + i * gap}h${(w * ws[i % 6]).toFixed(0)}`;
  return d;
};

/** Partner und Kunde am Tisch, dazwischen das Kundenprojekt. Dieselbe Runde in T1, T4 und T5. */
export const Meeting: React.FC<{id: string; k: number; chart: number; growth?: number; color?: string}> = ({id, k, chart, growth = 0, color = LINE.before}) => (
  <g opacity={k}>
    <Stroke d={rr(786, 440, 348, 244, 20)} k={chart} color={color} fill={C.paper} />
    <Chart x={826} y={480} w={268} h={164} k={chart} color={color} />
    <Stroke d="M1088 492L1150 424" k={growth} color={color} weight={4} opacity={0.7} />
    <Art paths={FIGURE_CONSULTANT} id={`${id}-a`} x={-156} y={84} size={1200} color={color} />
    <Art paths={FIGURE_OWNER} id={`${id}-b`} x={1010} y={191} size={900} color={color} />
    <Stroke d="M40 930H1880" k={k} color={color} />
  </g>
);
