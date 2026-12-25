// Provider-Trailer, Szene P5: „Walk into the call ready“ (Storyboard-Variante B, Zuhören).
// Erst das eigene, fertige Angebot des Anbieters (seine Arbeit, nicht von der
// Plattform erzeugt), dann die Erinnerung, dann das Gespräch. Der Schweif spannt
// einen ruhigen Bogen zwischen den Gesichtern. Schnitt, bevor das Unternehmen
// entscheidet. LABEL_P5 („PROPOSAL“, „Call in 5 min“) ist noch nicht freigegeben.
import {LABEL_P5, VO} from '../../videos/trailer-provider/copy.ts';
import {C, SANS, canvasTex, rr, label, easeInOut, prog, createStage, addBackFigure, makeCaptions, boot} from '../trailer-kit/kit.js';
import {addCall, drawProposal} from '../trailer-kit/call.js';
import TL from './timeline.json';

const drawScreen = (g, w, h) => {
  g.fillStyle = '#f4f8f7';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,77,64,0.06)';
  rr(g, 720, 96, 760, 900, 28);
  g.fill();
};
const drawReminder = (g, w, h) => {
  g.fillStyle = C.paper;
  g.fillRect(0, 0, w, h);
  g.fillStyle = C.petrol;
  g.beginPath();
  g.arc(84, h / 2, 22, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = C.ink;
  g.font = `600 64px ${SANS}`;
  g.fillText(LABEL_P5.reminder, 136, h / 2 + 22);
};

const setup = async () => {
  const stage = await createStage({drawScreen});
  const propTex = [0, 1, 2, 3, 4].map((n) => canvasTex(576, 808, drawProposal(n)));
  const proposal = stage.card(0.66, 0.92, propTex[0], [0.2, 1.4, 0], 0.26);
  const reminder = stage.card(0.6, 0.17, canvasTex(600, 170, drawReminder), [0.98, 1.72, 0], 0.4);
  const figure = await addBackFigure(stage, {role: 'gold', FIG: {x: -0.5, z: 1.5}});
  const call = await addCall(stage);
  const captions = makeCaptions(stage.app, VO.p5, TL.vo);

  return (t) => {
    const inCall = t >= TL.call;
    stage.desk.visible = !inCall;
    stage.screenOn(t, TL.screenOn);
    stage.liftCard(proposal, t, TL.proposal);
    stage.liftCard(reminder, t, TL.reminder);
    proposal.group.visible &&= !inCall;
    reminder.group.visible &&= !inCall;
    const n = TL.sections.filter((s) => t >= s).length;
    if (proposal.face.material.map !== propTex[n]) proposal.face.material.map = propTex[n];
    const cam = stage.fly(inCall ? TL.cameraCall : TL.camera, t);
    figure(inCall ? {x: 0, y: 0, z: -9} : cam);
    call.update(t, {show: inCall ? 1 : 0, arcHead: easeInOut(prog(t, TL.arc[0], TL.arc[1] - TL.arc[0]))});
    captions(t);
    stage.draw();
  };
};

boot(TL, await setup());
