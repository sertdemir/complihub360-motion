import React from 'react';
import {C, clamp01, F} from '../brand/brand';

// ─── Editorial Line Art ──────────────────────────────────────────────────────
// Bausteine für den Trailer-Look (Entscheidung 2026-12-19): feine, saubere
// Linie auf Weiß. Kein Wackeln, kein Sketch-Look. Vorher-Szenen laufen in
// `LINE.before` (grau), alles mit CompliHub360 in `LINE.ink`. Gold kommt nur
// über den Schweif ins Bild.

export const LINE = {
  ink: '#012E27', // Logo-Tinte aus Compass
  soft: '#3d5a54',
  before: '#8b9895',
  weight: 3.5,
} as const;

/** Linie, die sich zeichnet. `k` 0..1 aus der Timeline. */
export const Stroke: React.FC<{
  d: string;
  k?: number;
  color?: string;
  weight?: number;
  fill?: string;
  opacity?: number;
}> = ({d, k = 1, color = LINE.ink, weight = LINE.weight, fill = 'none', opacity = 1}) => (
  <path
    d={d}
    fill={fill}
    fillOpacity={fill === 'none' ? undefined : clamp01(k * 1.4)}
    stroke={color}
    strokeWidth={weight}
    strokeLinecap="round"
    strokeLinejoin="round"
    pathLength={1}
    strokeDasharray="1 1"
    strokeDashoffset={1 - clamp01(k)}
    opacity={k <= 0 ? 0 : opacity}
  />
);

/** Gerundetes Rechteck als Pfad, damit es sich zeichnen lässt. */
export const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

type TextProps = {
  x: number;
  y: number;
  size: number;
  k?: number;
  color?: string;
  weight?: number;
  anchor?: 'start' | 'middle' | 'end';
  children: React.ReactNode;
};

const rise = (k: number, y: number) => ({opacity: clamp01(k), transform: `translate(0 ${((1 - clamp01(k)) * 10).toFixed(2)})`, y});

export const Sans: React.FC<TextProps> = ({x, y, size, k = 1, color = LINE.ink, weight = 500, anchor = 'start', children}) => {
  const r = rise(k, y);
  return (
    <text x={x} y={r.y} fontSize={size} fontFamily={F.sans} fontWeight={weight} fill={color} textAnchor={anchor} opacity={r.opacity} transform={r.transform}>
      {children}
    </text>
  );
};

export const Serif: React.FC<TextProps> = ({x, y, size, k = 1, color = LINE.ink, anchor = 'start', children}) => {
  const r = rise(k, y);
  return (
    <text x={x} y={r.y} fontSize={size} fontFamily={F.display} fontWeight={500} letterSpacing="-0.01em" fill={color} textAnchor={anchor} opacity={r.opacity} transform={r.transform}>
      {children}
    </text>
  );
};

export const Mono: React.FC<TextProps> = ({x, y, size, k = 1, color = LINE.soft, anchor = 'start', children}) => {
  const r = rise(k, y);
  return (
    <text x={x} y={r.y} fontSize={size} fontFamily={F.mono} fontWeight={500} letterSpacing="0.14em" fill={color} textAnchor={anchor} opacity={r.opacity} transform={r.transform}>
      {children}
    </text>
  );
};

/** Geschriebene Zeile: leichte Welle, zeichnet sich von links. */
export const scribble = (x: number, y: number, w: number) => {
  let d = `M${x} ${y}`;
  const n = Math.max(2, Math.round(w / 26));
  const step = w / n;
  for (let i = 0; i < n; i++) d += `q${(step / 2).toFixed(1)} ${i % 2 ? 5 : -5} ${step.toFixed(1)} 0`;
  return d;
};

/** Untertitel für stummes Abspielen: der Sprechertext, wörtlich. */
export const Caption: React.FC<{text: string; k: number; width: number; bottom: number}> = ({text, k, width, bottom}) => (
  <div
    style={{
      position: 'absolute',
      left: (1920 - width) / 2,
      width,
      bottom,
      textAlign: 'center',
      fontFamily: F.sans,
      fontWeight: 600,
      fontSize: 38,
      lineHeight: 1.28,
      color: C.ink,
      opacity: clamp01(k),
      transform: `translateY(${(1 - clamp01(k)) * 8}px)`,
      textWrap: 'balance',
    }}
  >
    {text}
  </div>
);
