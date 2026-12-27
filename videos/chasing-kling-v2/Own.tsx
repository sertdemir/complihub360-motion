import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, clamp01, EASE, F, prog} from '../../src/brand/brand';
import {Backdrop} from '../../src/c360/Backdrop';
import {Logo} from '../../src/c360/Logo';
import {Schweif} from '../../src/c360/Schweif';
import TL from './own.json';

// ─── Chasing Tuesday (Kling) · Fassung 2 · Eigenbau-Teile ────────────────────
// Vorspann und Schluss. Alles dazwischen sind Kling-Clips, die
// scripts/kling/schnitt.py nach timeline.json schneidet. Zeiten nur aus own.json.

export const ownFps = TL.fps;
export const introDuration = TL.intro.duration;
export const outroDuration = TL.outro.duration;

const BLACK = '#040807';

/** Vorspann: Schwarz, der Schweif zeichnet das Logo, darunter „presents“. */
export const ChasingIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const I = TL.intro;
  const head = prog(t, I.schweif.from, I.schweif.to, EASE.move);
  const pres = prog(t, I.presents, I.presents + 0.7, EASE.enter);
  const fade = 1 - prog(t, I.fade[0], I.fade[1], EASE.exit);
  // Bahn: von links unten in einem Bogen durch die Bildmarke und oben rechts aus dem Bild,
  // in der Richtung des Schwungs im Logo. Die Marke erscheint, wo der Schweif durchzieht.
  const d = 'M -420 900 C 240 860, 640 570, 870 452 C 1040 366, 1700 130, 3500 -260';
  return (
    <AbsoluteFill style={{background: BLACK}}>
      <AbsoluteFill style={{opacity: fade, alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 54, marginTop: -30}}>
          <Logo lockup="stacked" tone="on-petrol" height={300} start={I.logo} withClaim={false} />
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 500,
              fontSize: 34,
              letterSpacing: '0.42em',
              textTransform: 'uppercase',
              color: C.onPetrolSoft,
              opacity: pres,
              transform: `translateY(${(1 - pres) * 12}px)`,
              paddingLeft: '0.42em',
            }}
          >
            presents
          </div>
        </div>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
          <Schweif d={d} head={head} tail={900} width={24} trail={false} tip={false} soft />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Schluss: letztes Bild der Tisch-Einstellung. Erst verschwindet die goldene
 * Figur: sie wird zu einer Lichtfläche in ihrer eigenen Form. Diese zieht sich
 * zu einem Streif zusammen, und aus ihm läuft der Schweif los, legt sich um die
 * Woche auf dem Tisch, und aus der Woche öffnet sich die Markenfläche mit Logo,
 * den zwei Zeilen und der Adresse.
 */
export const ChasingOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const O = TL.outro;
  const gone = prog(t, O.dissolve[0], O.dissolve[1], EASE.move);
  const sq = prog(t, O.squeeze[0], O.squeeze[1], EASE.move);
  const light = gone * (1 - sq);
  const head = prog(t, O.schweif.from, O.schweif.to, EASE.move);
  const out = prog(t, O.schweif.out[0], O.schweif.out[1], EASE.exit);
  const iris = prog(t, O.iris, O.iris + 0.8, EASE.move);
  const r = Math.hypot(width, height) * iris;
  const zoom = 1 + 0.03 * clamp01(t / O.iris);
  const {x: wx, y: wy} = O.woman;
  const {x: cx, y: cy, rx, ry} = O.cubes;
  // Aus der Figur hinüber zur Woche, dann eine Runde um sie herum.
  const d =
    `M ${wx} ${wy - 120} C ${wx + 60} ${wy - 330}, ${cx + rx + 160} ${cy - ry - 200}, ${cx + rx} ${cy} ` +
    `A ${rx} ${ry} 0 0 1 ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
  const l1 = prog(t, O.line1, O.line1 + 0.7, EASE.enter);
  const l2 = prog(t, O.line2, O.line2 + 0.7, EASE.enter);
  const lab = prog(t, O.label, O.label + 0.6, EASE.enter);
  const link = prog(t, O.link, O.link + 0.7, EASE.enter);
  const full: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};
  const line: React.CSSProperties = {fontFamily: F.display, fontWeight: 500, fontSize: 64, lineHeight: 1.15, color: C.onPetrol};
  return (
    <AbsoluteFill style={{background: BLACK}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px`}}>
        <Img src={staticFile(O.clean)} style={full} />
        <Img src={staticFile(O.figure)} style={{...full, opacity: 1 - gone}} />
        <AbsoluteFill
          style={{
            opacity: light * 0.55,
            background: `radial-gradient(ellipse 210px 470px at ${wx}px ${wy}px, rgba(255,240,200,0.9) 0%, rgba(250,226,170,0.5) 55%, rgba(232,190,104,0) 100%)`,
          }}
        />
        <Img
          src={staticFile(O.glow)}
          style={{
            ...full,
            opacity: light,
            transformOrigin: `${wx}px ${wy - 120}px`,
            transform: `scale(${1 - 0.9 * sq}, ${1 - 0.55 * sq})`,
            filter: `blur(${2 + sq * 10}px)`,
          }}
        />
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
          <Schweif d={d} head={head} out={out} tail={620} width={26} trail={false} tip={false} soft />
        </svg>
      </AbsoluteFill>
      {iris > 0 ? (
        <AbsoluteFill style={{clipPath: `circle(${r}px at ${cx}px ${cy}px)`}}>
          <Backdrop t={t} variant="petrol" glow={0.4} glowY={40} />
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 48, paddingBottom: 40}}>
            <Logo lockup="stacked" tone="on-petrol" height={250} start={O.iris + 0.35} withClaim={false} />
            <div style={{textAlign: 'center'}}>
              <div style={{...line, opacity: l1, transform: `translateY(${(1 - l1) * 16}px)`}}>Prepare for the client.</div>
              <div style={{...line, color: C.goldOnPetrol, opacity: l2, transform: `translateY(${(1 - l2) * 16}px)`}}>
                Spend the call earning their trust.
              </div>
            </div>
            <div
              style={{
                fontFamily: F.sans,
                fontWeight: 500,
                fontSize: 38,
                letterSpacing: '0.06em',
                color: C.onPetrol,
                opacity: link,
                transform: `translateY(${(1 - link) * 12}px)`,
                marginTop: -6,
              }}
            >
              www.complihub360.com
            </div>
          </AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 56,
              textAlign: 'center',
              fontFamily: F.sans,
              fontSize: 24,
              letterSpacing: '0.04em',
              color: C.onPetrolSoft,
              opacity: lab,
            }}
          >
            Animation and character voices are AI-generated.
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
