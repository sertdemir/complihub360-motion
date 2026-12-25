import React from 'react';
import {C} from '../../brand/brand';
import {LINE} from '../LineArt';

export type ArtPath = {ink: boolean; a?: number; cut?: boolean; d: string};

// Zeichnet eine Figur aus src/c360/art/ in ihrem 2048er-Koordinatensystem.
// `size` ist die Kantenlänge in Szenen-Pixeln, `x`/`y` die linke obere Ecke.
// Die Strichstärke der Figuren ist unterschiedlich: `size` so wählen, dass sie zur LINE.weight passt.
// `fade` blendet die Figur nach unten aus (von/bis in Figuren-Koordinaten), wo sie am Bildrand offen endet.
export const Art: React.FC<{
  paths: ArtPath[];
  id: string;
  x?: number;
  y?: number;
  size?: number;
  flip?: boolean;
  color?: string;
  paper?: string;
  opacity?: number;
  fade?: [number, number];
}> = ({paths, id, x = 0, y = 0, size = 2048, flip = false, color = LINE.ink, paper = C.paper, opacity = 1, fade}) => {
  const s = size / 2048;
  const cuts = paths.filter((p) => p.cut);
  const masked = cuts.length > 0 || fade !== undefined;
  const t = flip ? `translate(${x + size} ${y}) scale(${-s} ${s})` : `translate(${x} ${y}) scale(${s})`;
  return (
    <g transform={t} opacity={opacity}>
      {masked && (
        <>
          {fade && (
            <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={0} y1={fade[0]} x2={0} y2={fade[1]}>
              <stop offset={0} stopColor="#fff" />
              <stop offset={1} stopColor="#000" />
            </linearGradient>
          )}
          <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={2048} height={2048}>
            <rect x={8} y={8} width={2032} height={2040} fill={fade ? `url(#${id}-g)` : '#fff'} />
            {cuts.map((p, i) => (
              <path key={i} d={p.d} fill="#000" />
            ))}
          </mask>
        </>
      )}
      <g mask={masked ? `url(#${id})` : undefined}>
        {paths
          .filter((p) => !p.cut)
          .map((p, i) => (
            <path key={i} d={p.d} fill={p.ink ? color : paper} opacity={p.ink ? p.a ?? 1 : 1} />
          ))}
      </g>
    </g>
  );
};
