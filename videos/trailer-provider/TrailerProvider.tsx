import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {P1} from './P1';
import {P2} from './P2';
import {P3} from './P3';
import {P4} from './P4';
import TL from './timeline.json';

// ─── Provider-Trailer · 16:9 · 105 s · Profil "calm" ─────────────────────────
// Look: Editorial Line Art mit goldenem Schweif (Entscheidung 2026-12-19).
// Storyboard-Auswahl des Nutzers vom 2026-12-19 steht in timeline.json.
// Stand: Szenen P1 bis P4 sind gebaut, P5 und P6 folgen.

export const providerFps = TL.fps;
export const p4Duration = TL.p4.out - TL.p4.in;

/** Einzelne Szene als eigene Composition, mit der Zeit des ganzen Trailers. */
export const TrailerProviderP4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <P4 t={TL.p4.in + frame / fps} />;
};

const scene = (Scene: React.FC<{t: number}>, start: number): React.FC => () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <Scene t={start + frame / fps} />;
};

export const p1Duration = TL.p1.out - TL.p1.in;
export const p2Duration = TL.p2.out - TL.p2.in;
export const p3Duration = TL.p3.out - TL.p3.in;
export const TrailerProviderP1 = scene(P1, TL.p1.in);
export const TrailerProviderP2 = scene(P2, TL.p2.in);
export const TrailerProviderP3 = scene(P3, TL.p3.in);
