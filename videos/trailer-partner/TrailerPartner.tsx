import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {T1} from './T1';
import {T2} from './T2';
import {T3} from './T3';
import {T4} from './T4';
import {T5} from './T5';
import TL from './timeline.json';

// ─── Partner-Trailer · 16:9 · 95 s · Profil "calm" ───────────────────────────
// Look: Editorial Line Art mit goldenem Schweif (Entscheidung 2026-12-19).
// Stand: alle fünf Szenen sind als eigene Compositions gebaut; Zusammenschnitt und Ton folgen.

export const partnerFps = TL.fps;
export const t2Duration = TL.t2.out - TL.t2.in;
export const t3Duration = TL.t3.out - TL.t3.in;

const at = (Scene: React.FC<{t: number}>, start: number): React.FC => () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <Scene t={start + frame / fps} />;
};

export const TrailerPartnerT2 = at(T2, TL.t2.in);
export const TrailerPartnerT3 = at(T3, TL.t3.in);

export const t1Duration = TL.t1.out - TL.t1.in;
export const t4Duration = TL.t4.out - TL.t4.in;
export const t5Duration = TL.t5.out - TL.t5.in;
export const TrailerPartnerT1 = at(T1, TL.t1.in);
export const TrailerPartnerT4 = at(T4, TL.t4.in);
export const TrailerPartnerT5 = at(T5, TL.t5.in);
