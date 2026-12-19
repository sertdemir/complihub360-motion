import React from 'react';
import {getLength, getPointAtLength, getTangentAtLength} from '@remotion/paths';
import {C, clamp01} from '../brand/brand';

// ─── Der Schweif ─────────────────────────────────────────────────────────────
// Das Leitelement der Trailer (Entscheidung 2026-12-19): dieselbe Form wie der
// Schwung im Logo. Ein Band, das spitz ausläuft und vorn am stärksten ist, mit
// einem Lichtpunkt an der Spitze. Es zieht eine feine Spur und ruht am Ende
// als Bogen um das wichtigste Element.
//
// Regeln (c360-brand, Goldene Linien): Der Pfad verbindet zwei Dinge, die im
// Bild stehen. Nie Deko, nie mehr als ein Schweif gleichzeitig.
//
// `head` (0..1) kommt aus der Timeline, nie aus der Uhr. In ein <svg> setzen.

const SAMPLES = 40;

/** Kontur des Bandes zwischen zwei Längen auf dem Pfad. */
export const schweifKontur = (d: string, s0: number, s1: number, width: number) => {
  if (s1 - s0 < 2) return '';
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const k = i / SAMPLES;
    const s = s0 + (s1 - s0) * k;
    const p = getPointAtLength(d, s);
    const tan = getTangentAtLength(d, s);
    if (!p || !tan) continue;
    const m = Math.hypot(tan.x, tan.y) || 1;
    const nx = -tan.y / m;
    const ny = tan.x / m;
    // 0 am Ende, Maximum bei 86 %, runde Spitze
    const prof = k < 0.86 ? Math.pow(k / 0.86, 1.5) : Math.sqrt(Math.max(0, 1 - ((k - 0.86) / 0.14) ** 2));
    const h = (width * prof) / 2;
    left.push(`${(p.x + nx * h).toFixed(1)} ${(p.y + ny * h).toFixed(1)}`);
    right.push(`${(p.x - nx * h).toFixed(1)} ${(p.y - ny * h).toFixed(1)}`);
  }
  return `M${left.join('L')}L${right.reverse().join('L')}Z`;
};

export const Schweif: React.FC<{
  /** SVG-Pfad von der Quelle zum Ziel. */
  d: string;
  /** Position der Spitze, 0..1. */
  head: number;
  /** Länge des Bandes in px. */
  tail?: number;
  /** Stärkste Breite in px (1920 breit: 24–30). */
  width?: number;
  /** Ausblenden, 0..1: das Band zieht sich zur Spitze zusammen, die Spur verblasst. */
  out?: number;
  /** Feine Spur hinter dem Band. */
  trail?: boolean;
}> = ({d, head, tail = 460, width = 26, out = 0, trail = true}) => {
  const h = clamp01(head);
  if (h <= 0.001 || out >= 0.999) return null;
  const len = getLength(d);
  const s = h * len;
  const tailNow = tail * (1 - out);
  const tip = getPointAtLength(d, s);
  if (!tip) return null;
  return (
    <g opacity={1 - out * out}>
      {trail ? (
        <path
          d={d}
          fill="none"
          stroke={C.gold}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${len} ${len}`}
          strokeDashoffset={len - s}
          opacity={0.55}
        />
      ) : null}
      <path d={schweifKontur(d, Math.max(0, s - tailNow), s, width)} fill={C.gold} />
      <circle cx={tip.x} cy={tip.y} r={Math.max(4, width * 0.27)} fill={C.goldBright} />
    </g>
  );
};
