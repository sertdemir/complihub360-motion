import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {T2} from './T2';
import {T3} from './T3';
import TL from './timeline.json';

// ─── Partner-Trailer · 16:9 · 95 s · Profil "calm" ───────────────────────────
// Look: Editorial Line Art mit goldenem Schweif (Entscheidung 2026-12-19).
// Stand: T2 und T3 sind gebaut (Vorher-Szenen ohne Figuren).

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
