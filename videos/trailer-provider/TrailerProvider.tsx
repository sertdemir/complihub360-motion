import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {P4} from './P4';
import TL from './timeline.json';

// ─── Provider-Trailer · 16:9 · 105 s · Profil "calm" ─────────────────────────
// Look: Editorial Line Art mit goldenem Schweif (Entscheidung 2026-12-19).
// Storyboard-Auswahl des Nutzers vom 2026-12-19 steht in timeline.json.
// Stand: Szene P4 ist gebaut; die übrigen Szenen folgen nach Abnahme der Probe.

export const providerFps = TL.fps;
export const p4Duration = TL.p4.out - TL.p4.in;

/** Einzelne Szene als eigene Composition, mit der Zeit des ganzen Trailers. */
export const TrailerProviderP4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <P4 t={TL.p4.in + frame / fps} />;
};
