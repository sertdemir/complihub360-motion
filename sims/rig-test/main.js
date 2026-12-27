// Rig-Test: der Mann aus Einzelteilen. Die Posen stehen als Stufen in timeline.json;
// jede Stufe wird von einer Feder angefahren (holt aus, schwingt über, setzt sich).
// Schwere Teile sind träge, leichte folgen zeitversetzt und schneller: erst der
// Rumpf, dann Kopf und Oberarm, dann Unterarm, zuletzt die Hand. Kein Text, kein Ton.
import {createStage, boot} from '../trailer-kit/kit.js';
import {addRigMan, REST, sprung} from '../trailer-kit/rig.js';
import TL from './timeline.json';

const setup = async () => {
  const stage = await createStage({drawScreen: () => {}});
  stage.desk.visible = false;
  const man = await addRigMan(stage, {role: 'gold', x: -0.25});
  const K = TL.keys;
  const F = TL.feel;
  const ch = (name, t) => sprung(K[name], t - F[name].delay, F[name].f, F[name].z);
  return (t) => {
    const lean = ch('lean', t);
    const upper = ch('upper', t);
    const fore = ch('fore', t);
    // Die Hand zieht nach: Gegenbewegung zur Drehgeschwindigkeit des Unterarms.
    const foreVel = (ch('fore', t) + ch('upper', t) - ch('fore', t - 0.06) - ch('upper', t - 0.06)) / 0.06;
    const breathe = Math.sin(t * 1.7) * 0.7 + Math.sin(t * 0.63 + 1) * 0.3;
    man.pose({
      lean: REST.lean + lean,
      bend: lean * 2.4 + breathe * 1.2,
      bob: -Math.abs(lean) * 0.25 + breathe * 0.6,
      breathe,
      // Der Kopf bleibt aufrecht, wenn der Rumpf kippt, und hat sein eigenes Spiel.
      head: -lean * 0.45 + ch('head', t) + Math.sin(t * 0.9 + 2) * 0.6,
      upper: REST.upper + upper,
      fore: REST.fore + fore,
      wrist: ch('wrist', t) - Math.max(-22, Math.min(22, foreVel * 0.11)),
      shin: REST.shin + sprung(K.lean, t - 0.25, 0.9, 0.8) * -0.5 + Math.sin(t * 0.7) * 0.8,
      blink: TL.blinks.some((b) => t >= b && t < b + 0.11) ? 1 : 0,
    });
    stage.fly(TL.camera, t);
    stage.draw();
  };
};
boot(TL, await setup());
