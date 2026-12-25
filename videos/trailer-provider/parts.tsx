import React from 'react';
import {C, EASE, prog} from '../../src/brand/brand';
import {Caption, LINE, rr, Stroke} from '../../src/c360/LineArt';
import {Art} from '../../src/c360/art/Art';
import {FIGURE_BACK} from '../../src/c360/art/figure-back';

// Derselbe Schreibtisch in P1 und P3: Bildschirm, Tischkante, die Rückenfigur davor.
export const SCREEN = {x: 520, y: 110, w: 1000, h: 540};
export const DESK_Y = 716;

export const Desk: React.FC<{k: number; color?: string; children?: React.ReactNode}> = ({k, color = LINE.ink, children}) => (
  <>
    <Stroke d={`M40 ${DESK_Y}H1880`} k={k} color={color} />
    <Stroke d={`M${SCREEN.x + SCREEN.w / 2 - 60} ${DESK_Y}h120M${SCREEN.x + SCREEN.w / 2} ${DESK_Y}V${SCREEN.y + SCREEN.h}`} k={k} color={color} />
    <Stroke d={rr(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 28)} k={k} color={color} fill={C.paper} />
    <g opacity={k}>{children}</g>
  </>
);

// Die erzeugte Rückenfigur ist innen offen. Diese Fläche liegt darunter, damit
// Bildschirm und Tischkante nicht durch den Körper laufen (Figuren-Koordinaten).
const BACK_BODY =
  'M1024 372C1140 372 1204 470 1204 590C1204 690 1170 760 1150 800L1186 892L1400 968C1470 1000 1500 1050 1536 1130L1722 1570L1712 1720L336 1720L326 1570L512 1130C548 1050 578 1000 648 968L862 892L898 800C878 760 844 690 844 590C844 470 908 372 1024 372Z';
const BACK_PATHS = [{ink: false, d: BACK_BODY}, ...FIGURE_BACK];

export const BackFigure: React.FC<{id: string; k: number; color?: string}> = ({id, k, color = LINE.ink}) => (
  <g transform={`translate(0 ${(1 - k) * 24})`}>
    <Art paths={BACK_PATHS} id={id} x={150} y={196} size={760} color={color} opacity={k} fade={[1560, 1720]} />
  </g>
);

/** Untertitel aus einer Liste von Startzeiten; jeder endet kurz vor dem nächsten. */
export const Captions: React.FC<{t: number; lines: readonly string[]; at: number[]; end: number}> = ({t, lines, at, end}) => (
  <>
    {lines.map((line, i) => {
      const out = i + 1 < at.length ? at[i + 1] - 0.15 : end;
      const k = prog(t, at[i], at[i] + 0.6, EASE.enter) * (1 - prog(t, out - 0.4, out, EASE.exit));
      return <Caption key={i} text={line} k={k} width={1440} bottom={92} />;
    })}
  </>
);

/** Briefumschlag. */
export const envelope = (x: number, y: number, w: number) => {
  const h = w * 0.68;
  return `${rr(x, y, w, h, 6)}M${x + 4} ${y + 6}L${x + w / 2} ${y + h * 0.58}L${x + w - 4} ${y + 6}`;
};
