// Rig-Test: der Mann aus Einzelteilen, weich bewegt. Er wendet sich zu, erklärt
// mit einer Geste, hört zu und nickt. Kein Text, kein Ton. Zeiten aus timeline.json.
import {keyed, createStage, boot} from '../trailer-kit/kit.js';
import {addRigMan, REST} from '../trailer-kit/rig.js';
import TL from './timeline.json';

const setup = async () => {
  const stage = await createStage({drawScreen: () => {}});
  stage.desk.visible = false;
  const man = await addRigMan(stage, {role: 'gold', x: -0.25});
  const K = TL.keys;
  return (t) => {
    const talk = keyed(K.talk, t); // 0…1: wie stark er gerade erklärt
    const beat = Math.sin(t * Math.PI * 2 * 1.15); // Rhythmus der Geste
    const nod = keyed(K.nod, t) * Math.sin((t - K.nod[0][0]) * Math.PI * 2 * 1.5);
    const blink = TL.blinks.some((b) => t >= b && t < b + 0.12) ? 1 : 0;
    man.pose({
      lean: REST.lean + keyed(K.lean, t) + Math.sin(t * 1.1) * 0.5,
      breathe: Math.sin(t * 1.9),
      head: keyed(K.head, t) + nod * 5 + talk * beat * 1.5,
      upper: REST.upper + talk * (14 + beat * 3),
      fore: REST.fore + talk * (26 + beat * 8),
      shin: REST.shin + Math.sin(t * 0.8) * 1.5,
      blink,
    });
    stage.fly(TL.camera, t);
    stage.draw();
  };
};
boot(TL, await setup());
