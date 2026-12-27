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
export const schweifKontur = (d: string, s0: number, s1: number, width: number, spitz = false) => {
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
    // spitz: Maximum bei 78 %, davor lang auslaufend, vorn eine feine Spitze
    const prof = spitz
      ? k < 0.78
        ? Math.pow(k / 0.78, 1.8)
        : Math.pow(Math.max(0, 1 - (k - 0.78) / 0.22), 0.8)
      : k < 0.86
        ? Math.pow(k / 0.86, 1.5)
        : Math.sqrt(Math.max(0, 1 - ((k - 0.86) / 0.14) ** 2));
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
  /** Lichtpunkt an der Spitze. Ohne ihn läuft das Band vorn spitz zu. */
  tip?: boolean;
  /** Das Band wird nach hinten durchsichtig, wie ein Lichtstreif in Bewegung. */
  soft?: boolean;
}> = ({d, head, tail = 460, width = 26, out = 0, trail = true, tip: dot = true, soft = false}) => {
  const h = clamp01(head);
  if (h <= 0.001 || out >= 0.999) return null;
  const len = getLength(d);
  const s = h * len;
  const tailNow = tail * (1 - out);
  const tip = getPointAtLength(d, s);
  const s0 = Math.max(0, s - tailNow);
  const end = getPointAtLength(d, s0);
  if (!tip || !end) return null;
  const gid = `schweif-${Math.round(s0)}-${Math.round(s)}`;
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
      {soft ? (
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={end.x} y1={end.y} x2={tip.x} y2={tip.y}>
            <stop offset="0" stopColor={C.gold} stopOpacity={0} />
            <stop offset="0.45" stopColor={C.gold} stopOpacity={0.55} />
            <stop offset="0.85" stopColor={C.goldBright} stopOpacity={1} />
            <stop offset="1" stopColor={C.goldOnPetrol} stopOpacity={1} />
          </linearGradient>
        </defs>
      ) : null}
      <path d={schweifKontur(d, s0, s, width, !dot)} fill={soft ? `url(#${gid})` : C.gold} />
      {dot ? <circle cx={tip.x} cy={tip.y} r={Math.max(4, width * 0.27)} fill={C.goldBright} /> : null}
    </g>
  );
};
