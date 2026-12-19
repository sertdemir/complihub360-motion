import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, clamp01, EASE, lerp, prog} from '../../src/brand/brand';
import {Caption, LINE, Mono, rr, Sans, scribble, Serif, Stroke} from '../../src/c360/LineArt';
import {Schweif} from '../../src/c360/Schweif';
import {MOCK, VO} from './copy';
import TL from './timeline.json';

// ─── P4 · 49–70 s · „Was mit CompliHub360 anders ankommt“ ────────────────────
// Storyboard-Variante C: Aufsicht auf den Tisch. Links das Dashboard auf dem
// Tablet, rechts der Block mit Umfang, Preis und Übernahme. Der Schweif
// unterstreicht erst den Termin und verbindet dann die erste Zeile der Risk
// Map mit der ersten Zeile der eigenen Notizen.
// `t` ist die absolute Zeit im Trailer, alle Beats kommen aus timeline.json.

const B = TL.p4;
const TAB = {x: 140, y: 96, w: 820, h: 700};
const PAD = {x: 1100, y: 120, w: 600, h: 690};
const NOTE_Y = [290, 486, 682];

// Pfade des Schweifs: an Objekte gebunden, nicht an die Bildfläche.
const SWEEP = 'M-90 250 C40 150 150 200 200 300 C226 356 214 400 262 399 C380 396 520 404 640 396';
const LINK = 'M344 452 C470 474 560 470 640 420 C760 344 900 230 1030 232 C1104 234 1104 312 1150 310 C1200 308 1250 312 1296 307';

const Chip: React.FC<{x: number; y: number; text: string; k: number}> = ({x, y, text, k}) => {
  const w = text.length * 11.4 + 34;
  return (
    <g opacity={clamp01(k)}>
      <Stroke d={rr(x, y, w, 42, 21)} weight={2.2} />
      <Sans x={x + 17} y={y + 28} size={21}>{text}</Sans>
    </g>
  );
};

const Hand: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g transform={`translate(${x} ${y})`} opacity={clamp01(k)}>
    <path d="M150 40 C230 110 330 230 420 380 L560 300 C450 170 330 40 232 -24 Z" fill={C.paper} stroke={LINE.ink} strokeWidth={LINE.weight} strokeLinejoin="round" />
    <path d="M0 0 L108 -96" stroke={LINE.ink} strokeWidth={9} strokeLinecap="round" />
    <path d="M44 -14 C64 -52 128 -66 176 -44 C222 -22 238 26 214 60 C190 92 128 96 86 72 C52 52 32 14 44 -14 Z" fill={C.paper} stroke={LINE.ink} strokeWidth={LINE.weight} strokeLinejoin="round" />
    <path d="M70 10 C92 -8 122 -10 146 2" fill="none" stroke={LINE.ink} strokeWidth={2.6} strokeLinecap="round" />
  </g>
);

export const P4: React.FC<{t: number}> = ({t}) => {
  const tablet = prog(t, B.tablet, B.tablet + 1.0, EASE.enter);
  const card = prog(t, B.card, B.card + 0.9, EASE.enter);
  const open = prog(t, B.open[0], B.open[1], EASE.move);
  const sweep = prog(t, B.sweep[0], B.sweep[1], EASE.move);
  const sweepOut = prog(t, B.open[0] - 0.5, B.open[0] + 0.3, EASE.exit);
  const shared = prog(t, B.shared, B.shared + 0.8, EASE.enter);
  const pad = prog(t, B.pad[0], B.pad[1], EASE.enter);
  const link = prog(t, B.link[0], B.link[1], EASE.move);

  // Terminkarte: groß im Dashboard, dann als Kopf der geöffneten Beratung
  const cy = lerp(250, 150, open);
  const ch = lerp(272, 142, open);
  const dateSize = lerp(64, 38, open);

  // Stiftspitze: liegt bereit, schreibt dann die drei Abschnitte
  const rest = {x: PAD.x + 430, y: PAD.y + 600};
  let tip = rest;
  B.write.forEach((w, i) => {
    const y = NOTE_Y[i];
    const go = prog(t, w.at - 0.6, w.at, EASE.move);
    const k = clamp01((t - w.at) / (w.to - w.at));
    if (t >= w.at - 0.6) {
      const from = i === 0 ? rest : {x: PAD.x + 520, y: NOTE_Y[i - 1] + 84};
      const lineNo = Math.min(2, Math.floor(k * 3));
      const inLine = k * 3 - lineNo;
      const wx = lineNo === 0 ? lerp(PAD.x + 54, PAD.x + 250, inLine) : lerp(PAD.x + 54, PAD.x + 520, inLine);
      const wy = lineNo === 0 ? y : y + 8 + lineNo * 38;
      const wob = k > 0 && k < 1 ? Math.sin(t * 34) * 3 : 0;
      tip = k > 0 ? {x: wx, y: wy + wob} : {x: lerp(from.x, PAD.x + 54, go), y: lerp(from.y, y, go)};
    }
  });

  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {/* Tablet */}
        <g transform={`translate(0 ${(1 - tablet) * 30})`} opacity={tablet}>
          <Stroke d={rr(TAB.x, TAB.y, TAB.w, TAB.h, 46)} k={tablet} fill={C.paper} />
          <Stroke d={rr(TAB.x + 26, TAB.y + 26, TAB.w - 52, TAB.h - 52, 24)} k={tablet} weight={2} opacity={0.45} />
        </g>

        {/* Dashboard-Kopf, weicht der geöffneten Beratung */}
        <g opacity={(1 - open) * card}>
          <circle cx={222} cy={178} r={13} fill="none" stroke={LINE.ink} strokeWidth={3} />
          <Sans x={250} y={187} size={24} weight={600}>{MOCK.dashboard}</Sans>
          <Stroke d="M208 218H892" weight={2} opacity={0.4} />
          {[0, 1].map((i) => (
            <g key={i} opacity={0.5}>
              <Stroke d={rr(208, 548 + i * 104, 684, 84, 16)} weight={2.2} />
              <Stroke d={`M240 ${580 + i * 104}h220M240 ${606 + i * 104}h150`} weight={2.4} />
            </g>
          ))}
        </g>

        {/* Terminkarte */}
        <g transform={`translate(0 ${(1 - card) * 16})`} opacity={card}>
          <Stroke d={rr(208, cy, 684, ch, 20)} k={card} fill={C.paper} />
          <Mono x={244} y={cy + lerp(54, 42, open)} size={lerp(20, 17, open)}>{MOCK.label}</Mono>
          <Serif x={244} y={cy + lerp(132, 92, open)} size={dateSize}>{MOCK.date}</Serif>
          <Sans x={244} y={cy + lerp(190, 122, open)} size={lerp(27, 21, open)} color={LINE.soft}>{MOCK.company}</Sans>
          <Chip x={lerp(244, 644, open)} y={cy + lerp(206, 20, open)} text={MOCK.chips[0]} k={card} />
          <Chip x={lerp(488, 644, open)} y={cy + lerp(206, 76, open)} text={MOCK.chips[1]} k={card} />
        </g>

        {/* Risk Map */}
        <g opacity={open}>
          <Stroke d={rr(208, 316, 424, 430, 20)} k={open} />
          <Mono x={236} y={356} size={17} k={open}>{MOCK.riskMap}</Mono>
          {MOCK.rows.map((r, i) => {
            const k = prog(t, B.rows[i], B.rows[i] + 0.7, EASE.enter);
            const y = 376 + i * 90;
            return (
              <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 10})`}>
                <Stroke d={`M236 ${y}H604`} weight={1.8} opacity={0.4} />
                <rect x={236} y={y + 26} width={112} height={34} rx={17} fill={i === 0 ? LINE.ink : 'none'} stroke={LINE.ink} strokeWidth={2.2} />
                <Sans x={292} y={y + 49} size={16} weight={600} anchor="middle" color={i === 0 ? C.paper : LINE.soft}>{r[0]}</Sans>
                <Sans x={366} y={y + 42} size={25} weight={600}>{r[1]}</Sans>
                <Sans x={366} y={y + 70} size={18} color={LINE.soft}>{r[2]}</Sans>
              </g>
            );
          })}
        </g>

        {/* Vom Unternehmen freigegebener Kontext */}
        <g opacity={shared} transform={`translate(0 ${(1 - shared) * 12})`}>
          <Stroke d={rr(652, 316, 240, 430, 20)} k={shared} />
          <Mono x={676} y={356} size={17}>{MOCK.sharedLabel}</Mono>
          {MOCK.shared.map((r, i) => (
            <g key={i}>
              <Sans x={676} y={412 + i * 104} size={18} color={LINE.soft}>{r[0]}</Sans>
              <Sans x={676} y={444 + i * 104} size={23} weight={600}>{r[1]}</Sans>
              <Stroke d={`M676 ${470 + i * 104}H868`} weight={1.8} opacity={0.4} />
            </g>
          ))}
        </g>

        {/* Notizblock */}
        <g transform={`translate(${(1 - pad) * 760} 0) rotate(2 ${PAD.x + PAD.w / 2} ${PAD.y + PAD.h / 2})`} opacity={pad > 0 ? 1 : 0}>
          <Stroke d={rr(PAD.x, PAD.y, PAD.w, PAD.h, 12)} fill={C.paper} />
          <Stroke d={`M${PAD.x} ${PAD.y + 70}H${PAD.x + PAD.w}`} weight={2} opacity={0.45} />
          {Array.from({length: 9}).map((_, i) => (
            <circle key={i} cx={PAD.x + 60 + i * 60} cy={PAD.y + 36} r={7} fill="none" stroke={LINE.ink} strokeWidth={2.4} />
          ))}
          {B.write.map((w, i) => {
            const k = clamp01((t - w.at) / (w.to - w.at));
            const y = NOTE_Y[i];
            return (
              <g key={i}>
                <clipPath id={`p4-note-${i}`}>
                  <rect x={PAD.x + 40} y={y - 50} width={260 * clamp01(k * 3)} height={70} />
                </clipPath>
                <g clipPath={`url(#p4-note-${i})`}>
                  <Serif x={PAD.x + 54} y={y} size={46}>{MOCK.notes[i]}</Serif>
                </g>
                <Stroke d={scribble(PAD.x + 54, y + 46, 466)} k={clamp01(k * 3 - 1)} weight={2.6} color={LINE.soft} />
                <Stroke d={scribble(PAD.x + 54, y + 84, 380)} k={clamp01(k * 3 - 2)} weight={2.6} color={LINE.soft} />
              </g>
            );
          })}
        </g>

        {/* Der Schweif: erst der Termin, dann die Verbindung zur eigenen Arbeit */}
        <Schweif d={SWEEP} head={sweep} out={sweepOut} tail={520} width={15} />
        <Schweif d={LINK} head={link} tail={480} width={17} />

        <g transform={`translate(${(1 - pad) * 760} 0)`}>
          <Hand x={tip.x} y={tip.y} k={pad} />
        </g>
      </svg>

      {VO.p4.map((line, i) => {
        const v = B.vo[i];
        const k = prog(t, v.in, v.in + 0.6, EASE.enter) * (1 - prog(t, v.out - 0.4, v.out, EASE.exit));
        return <Caption key={i} text={line} k={k} width={1440} bottom={92} />;
      })}
    </AbsoluteFill>
  );
};
