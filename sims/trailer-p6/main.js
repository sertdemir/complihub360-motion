// Provider-Trailer, Szene P6: Schluss (Storyboard-Variante B, „Aus dem Gespräch heraus“).
// Das Gespräch aus P5 wird klein, die Schlusszeile steht darunter (wörtlich aus dem
// Briefing), der Schweif zieht einen Kreis darum, daraus geht die Endcard auf:
// Petrol-Fläche mit Logo und Claim. Kein Sprechertext.
import {CLOSE} from '../../videos/trailer-provider/copy.ts';
import {CLAIM, MARK_ARC, MARK_ARC_LOWER, MARK_SWOOSH, WORDMARK_GOLD, WORDMARK_INK} from '../../src/brand/logo-paths.ts';
import {globusPfad, RUHE_LAENGE, UMLAUF_SEKUNDEN} from '../../src/brand/globe-spin.ts';
import {C, clamp01, easeOut, easeInOut, prog, createStage, makeSchweif, boot} from '../trailer-kit/kit.js';
import {addCall} from '../trailer-kit/call.js';
import TL from './timeline.json';

const RING = {x: 0, y: 1.3, rx: 1.78, ry: 1.08, z: 0.3, turn: 0.93};

const setup = async () => {
  const stage = await createStage({drawScreen: () => {}});
  stage.desk.visible = false;
  const call = await addCall(stage);
  const pts = [];
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI * 0.8 - (i / 28) * Math.PI * 2 * RING.turn;
    pts.push([RING.x + Math.cos(a) * RING.rx, RING.y + Math.sin(a) * RING.ry, RING.z]);
  }
  const ring = makeSchweif(stage.scene, pts, 0.028);

  // Schlusszeile
  const lines = CLOSE.map((text) => {
    const d = document.createElement('div');
    d.textContent = text;
    d.style.cssText = `position:absolute;left:0;right:0;text-align:center;color:${C.ink};font:500 3.1vw/1.2 "IBM Plex Serif";letter-spacing:-0.01em;`;
    stage.app.appendChild(d);
    return d;
  });
  lines[0].style.top = '76%';
  lines[1].style.top = '84%';

  // Endcard: Petrol, Logo mit Claim (Geometrie und Farben aus Compass, Ton on-petrol)
  const end = document.createElement('div');
  end.style.cssText = `position:absolute;inset:0;background:radial-gradient(circle at 50% 42%, #0a6052 0%, ${C.petrol} 55%);display:flex;align-items:center;justify-content:center;`;
  const MW = 40.594, MH = 40.018, WW = 101, WH = 20.701, GAP = 8;
  end.innerHTML = `<svg viewBox="0 0 ${WW} ${MH + GAP + WH}" style="height:30%;overflow:visible">
    <defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#C6923B"/><stop offset="100%" stop-color="#B07E36"/></linearGradient>
    <clipPath id="swc"><rect id="swr" x="-2" y="0" width="0" height="${MH}"/></clipPath></defs>
    <g transform="translate(${(WW - MW) / 2} 0)">
      <g id="lg-ring"><path d="${MARK_ARC}" fill="#fff" transform="translate(2.11 0)"/></g>
      <g id="lg-lower" transform="translate(10.101 29.798)"><path d="${MARK_ARC_LOWER}" fill="#fff"/></g>
      <path id="lg-globe" fill="#fff"/>
      <g clip-path="url(#swc)"><path d="${MARK_SWOOSH}" fill="url(#sw)" transform="translate(0 13.877)"/></g>
    </g>
    <g id="lg-word" transform="translate(0 ${MH + GAP})">
      ${WORDMARK_INK.map((d) => `<path d="${d}" fill="#fff"/>`).join('')}${WORDMARK_GOLD.map((d) => `<path d="${d}" fill="#C5913B"/>`).join('')}
      <g id="lg-claim" transform="translate(0 ${WH - 7})"><rect x="0" y="3.5" width="13.5" height="0.7" fill="#F4C44A"/><path d="${CLAIM}" fill="#F4C44A" transform="translate(17.5 0)"/><rect x="87.5" y="3.5" width="13.5" height="0.7" fill="#F4C44A"/></g>
    </g></svg>`;
  stage.app.appendChild(end);
  const $ = (id) => end.querySelector('#' + id);

  return (t) => {
    stage.fly(TL.camera, t);
    call.update(t + 18, {arcHead: 1});
    lines.forEach((d, i) => {
      const k = easeOut(prog(t, TL.lines[i], 0.7));
      d.style.opacity = k;
      d.style.transform = `translateY(${(1 - k) * 1.2}vw)`;
    });
    ring(0, easeInOut(prog(t, TL.ring[0], TL.ring[1] - TL.ring[0])));
    const iris = easeInOut(prog(t, TL.iris, 0.9));
    end.style.visibility = iris > 0 ? 'visible' : 'hidden';
    end.style.clipPath = `circle(${iris * 120}vw at 50% 42%)`;
    const k = (o, d = 0.7) => easeOut(prog(t, TL.logo + o, d));
    $('lg-ring').style.opacity = k(0);
    $('lg-ring').setAttribute('transform', `rotate(${-70 * (1 - k(0))} 21.7 20.4)`);
    $('lg-lower').style.opacity = k(0.12);
    $('lg-globe').style.opacity = k(0.08);
    $('lg-globe').setAttribute('d', globusPfad(RUHE_LAENGE + (360 * t) / UMLAUF_SEKUNDEN));
    $('swr').setAttribute('width', (MW + 4) * k(0.3, 0.9));
    $('lg-word').style.opacity = k(0.45);
    $('lg-claim').style.opacity = k(0.95);
    stage.draw();
  };
};

boot(TL, await setup());
