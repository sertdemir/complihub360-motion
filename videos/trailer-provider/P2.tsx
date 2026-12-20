import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, clamp01, EASE, prog} from '../../src/brand/brand';
import {LINE, Mono, rr, Sans, Serif, Stroke} from '../../src/c360/LineArt';
import {Art} from '../../src/c360/art/Art';
import {HANDS_TYPING} from '../../src/c360/art/hands-typing';
import {LABEL, MAIL, VO} from './copy';
import {Captions, envelope} from './parts';
import TL from './timeline.json';

// ─── P2 · 8–27 s · „A lead comes in, but there’s hardly anything to go on“ ───
// Storyboard-Variante C: geteiltes Bild. Links die Anfrage und die Notiz mit
// den offenen Fragen, rechts die Antwort, die entsteht. Am Rand stapeln sich
// drei weitere Anfragen. Vorher-Szene: grau, ohne Gold.

const B = TL.p2;
const G = LINE.before;

const lines = (x: number, y: number, ws: number[], gap = 30) => ws.map((w, i) => `M${x} ${y + i * gap}h${w}`).join('');

export const P2: React.FC<{t: number}> = ({t}) => {
  const mail = prog(t, B.mail, B.mail + 0.9, EASE.enter);
  const note = prog(t, B.note, B.note + 0.8, EASE.enter);
  const reply = prog(t, B.reply - 0.6, B.reply + 0.3, EASE.enter);
  const typed = clamp01((t - B.type[0]) / (B.type[1] - B.type[0]));
  const typing = typed > 0 && typed < 1;
  const tap = typing ? Math.sin(t * 26) * 2.5 : 0;
  const ROWS = [430, 380, 410, 250, 400, 180];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <Stroke d="M930 120V860" k={mail} color={G} weight={2} opacity={0.5} />

        {/* Die Anfrage */}
        <g transform={`translate(0 ${(1 - mail) * 20})`} opacity={mail}>
          <Stroke d={rr(140, 170, 700, 320, 20)} k={mail} color={G} fill={C.paper} />
          <Stroke d={envelope(180, 208, 56)} k={mail} color={G} weight={2.6} />
          <Mono x={258} y={238} size={18} color={G}>{LABEL.p2Mail}</Mono>
          <Stroke d="M180 276H800" color={G} weight={2} opacity={0.5} />
          <Serif x={180} y={356} size={46} color={LINE.soft}>{MAIL[0]}</Serif>
          <Serif x={180} y={416} size={46} color={LINE.soft}>{MAIL[1]}</Serif>
        </g>

        {/* Notiz mit dem, was fehlt */}
        <g transform={`translate(0 ${(1 - note) * 18}) rotate(-2 430 680)`} opacity={note}>
          <Stroke d={rr(230, 570, 400, 230, 10)} k={note} color={G} fill={C.paper} />
          {LABEL.p2Notes.map((n, i) => {
            const k = prog(t, B.note + 0.5 + i * 0.9, B.note + 1.2 + i * 0.9, EASE.enter);
            return (
              <g key={i}>
                <Serif x={270} y={654 + i * 84} size={42} color={LINE.soft} k={k}>{n}</Serif>
                <Stroke d={`M270 ${674 + i * 84}h300`} k={k} color={G} weight={2} opacity={0.6} />
              </g>
            );
          })}
        </g>

        {/* Die Antwort entsteht */}
        <g transform={`translate(0 ${(1 - reply) * 20})`} opacity={reply}>
          <Stroke d={rr(1030, 150, 560, 320, 16)} k={reply} color={G} fill={C.paper} />
          <Stroke d="M1030 204H1590" color={G} weight={2} />
          <Mono x={1062} y={186} size={17} color={G}>{LABEL.p2Reply}</Mono>
          {ROWS.map((w, i) => (
            <Stroke key={i} d={lines(1062, 246 + i * 36, [w])} k={clamp01(typed * ROWS.length - i)} color={G} weight={3} />
          ))}
          <g transform={`translate(0 ${tap})`}>
            <Art paths={HANDS_TYPING} id="p2-hands" x={1010} y={318} size={600} color={LINE.soft} fade={[1700, 1960]} />
          </g>
        </g>

        {/* Drei weitere Anfragen */}
        {B.leads.map((at, i) => {
          const k = prog(t, at, at + 0.7, EASE.enter);
          return (
            <g key={i} transform={`translate(${(1 - k) * 60} 0)`} opacity={k}>
              <Stroke d={rr(1660, 160 + i * 124, 200, 100, 12)} k={k} color={G} fill={C.paper} />
              <Stroke d={envelope(1682, 184 + i * 124, 44)} color={G} weight={2.4} />
              <Stroke d={lines(1744, 196 + i * 124, [92, 60], 22)} color={G} weight={2.6} />
            </g>
          );
        })}
      </svg>
      <Captions t={t} lines={VO.p2} at={B.vo} end={B.out - 0.3} />
    </AbsoluteFill>
  );
};
