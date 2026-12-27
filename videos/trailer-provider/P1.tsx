import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EASE, prog} from '../../src/brand/brand';
import {LINE, Mono, rr, Sans, Serif, Stroke} from '../../src/c360/LineArt';
import {Schweif} from '../../src/c360/Schweif';
import {LABEL, VO} from './copy';
import {BackFigure, Captions, Desk, SCREEN} from './parts';
import TL from './timeline.json';

// ─── P1 · 0–8 s · „Open with the line we liked“ ──────────────────────────────
// Storyboard-Variante A: Rückenfigur vor dem Bildschirm, kurz vor dem Gespräch.
// Der Schweif kommt über die Schulter und kommt um „Join call“ zur Ruhe.

const B = TL.p1;
const BTN = {x: 1030, y: 404, w: 300, h: 88};
const LOOP = 'M-90 470 C160 250 520 40 860 56 C1180 70 1440 170 1478 360 C1500 480 1440 548 1300 550 C1180 552 1060 540 980 516';

export const P1: React.FC<{t: number}> = ({t}) => {
  const screen = prog(t, B.screen, B.screen + 1.1, EASE.enter);
  const figure = prog(t, B.figure, B.figure + 1.0, EASE.enter);
  const button = prog(t, B.button, B.button + 0.8, EASE.enter);
  const head = prog(t, B.schweif[0], B.schweif[1], EASE.move);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <Desk k={screen}>
          <Mono x={BTN.x} y={SCREEN.y + 150} size={19} k={button}>{LABEL.p1Soon}</Mono>
          <Serif x={BTN.x} y={SCREEN.y + 222} size={58} k={button}>{LABEL.p1Title}</Serif>
          <Stroke d={rr(BTN.x, BTN.y, BTN.w, BTN.h, 44)} k={button} />
          <Sans x={BTN.x + BTN.w / 2} y={BTN.y + 56} size={31} weight={600} anchor="middle" k={button}>{LABEL.p1Join}</Sans>
        </Desk>
        <Schweif d={LOOP} head={head} tail={560} width={17} />
        <BackFigure id="p1-fig" k={figure} />
      </svg>
      <Captions t={t} lines={VO.p1} at={B.vo} end={B.out - 0.3} />
    </AbsoluteFill>
  );
};
