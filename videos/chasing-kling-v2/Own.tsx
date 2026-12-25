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
  const out = prog(t, I.schweif.out[0], I.schweif.out[1], EASE.exit);
  const pres = prog(t, I.presents, I.presents + 0.7, EASE.enter);
  const fade = 1 - prog(t, I.fade[0], I.fade[1], EASE.exit);
  // Bahn: von links unten in einem Bogen durch die Bildmarke, Auslauf wie der Schwung im Logo.
  const d = 'M -200 760 C 300 760, 620 520, 850 452 C 960 420, 1060 400, 1130 372';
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
          <Schweif d={d} head={head} out={out} tail={620} width={30} trail={false} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Schluss: letztes Bild der Tisch-Einstellung. Die goldene Figur geht in Licht
 * auf, daraus löst sich der Schweif, legt sich um die Woche auf dem Tisch, und
 * aus der Woche öffnet sich die Markenfläche mit Logo und den zwei Zeilen.
 */
export const ChasingOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const O = TL.outro;
  const bloomIn = prog(t, O.bloom[0], O.bloom[1], EASE.enter);
  // Das Licht bleibt stehen, bis die Markenfläche es überdeckt: die Figur ist dann schon Schweif.
  const bloom = bloomIn;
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
  const line: React.CSSProperties = {fontFamily: F.display, fontWeight: 500, fontSize: 64, lineHeight: 1.15, color: C.onPetrol};
  return (
    <AbsoluteFill style={{background: BLACK}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px`}}>
        <Img src={staticFile(O.bg)} style={{width: '100%', height: '100%'}} />
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 250px 520px at ${wx}px ${wy}px, rgba(255,244,214,${bloom}) 0%, rgba(250,226,170,${bloom}) 58%, rgba(232,190,104,${bloom * 0.6}) 78%, rgba(197,145,59,0) 100%)`,
          }}
        />
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
          <Schweif d={d} head={head} out={out} tail={560} width={30} trail={false} />
        </svg>
      </AbsoluteFill>
      {iris > 0 ? (
        <AbsoluteFill style={{clipPath: `circle(${r}px at ${cx}px ${cy}px)`}}>
          <Backdrop t={t} variant="petrol" glow={0.4} glowY={40} />
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 60}}>
            <Logo lockup="stacked" tone="on-petrol" height={280} start={O.iris + 0.35} withClaim={false} />
            <div style={{textAlign: 'center'}}>
              <div style={{...line, opacity: l1, transform: `translateY(${(1 - l1) * 16}px)`}}>Prepare for the client.</div>
              <div style={{...line, color: C.goldOnPetrol, opacity: l2, transform: `translateY(${(1 - l2) * 16}px)`}}>
                Spend the call earning their trust.
              </div>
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
