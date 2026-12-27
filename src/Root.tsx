import React from 'react';
import {Composition, Still} from 'remotion';
import {ArticleCover} from './ArticleCover';
import {EffortVideo} from './EffortVideo';
import {FPS, H, TL, W} from './lib';
import {FORMATS} from './brand/brand';
import {ReelTemplate, reelDuration, reelFps} from '../videos/reel-template/ReelTemplate';
import {Reel01, reel01Duration, reel01Fps} from '../videos/reel-01/Reel01';
import {partnerFps, t1Duration, t2Duration, t3Duration, t4Duration, t5Duration, TrailerPartnerT1, TrailerPartnerT2, TrailerPartnerT3, TrailerPartnerT4, TrailerPartnerT5} from '../videos/trailer-partner/TrailerPartner';
import {p1Duration, p2Duration, p3Duration, p4Duration, p5Duration, p6Duration, providerFps, TrailerProviderP1, TrailerProviderP2, TrailerProviderP3, TrailerProviderP4, TrailerProviderP5, TrailerProviderP6} from '../videos/trailer-provider/TrailerProvider';

import {ChasingIntro, ChasingOutro, introDuration, outroDuration, ownFps} from '../videos/chasing-kling-v2/Own';

export const Root: React.FC = () => (
  <>
    {/* CompliHub360 */}
    {(['de', 'en'] as const).map((lang) => (
      <Composition
        key={lang}
        id={`Reel01-${lang.toUpperCase()}`}
        component={Reel01}
        durationInFrames={Math.round(reel01Duration * reel01Fps)}
        fps={reel01Fps}
        width={FORMATS.reel.w}
        height={FORMATS.reel.h}
        defaultProps={{lang, showSafe: false}}
      />
    ))}
    <Composition
      id="ReelTemplate"
      component={ReelTemplate}
      durationInFrames={Math.round(reelDuration * reelFps)}
      fps={reelFps}
      width={FORMATS.reel.w}
      height={FORMATS.reel.h}
      defaultProps={{showSafe: false}}
    />
    <Composition id="TrailerProvider-P5" component={TrailerProviderP5} durationInFrames={Math.round(p5Duration * providerFps)} fps={providerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerProvider-P6" component={TrailerProviderP6} durationInFrames={Math.round(p6Duration * providerFps)} fps={providerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerProvider-P1" component={TrailerProviderP1} durationInFrames={Math.round(p1Duration * providerFps)} fps={providerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerProvider-P2" component={TrailerProviderP2} durationInFrames={Math.round(p2Duration * providerFps)} fps={providerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerProvider-P3" component={TrailerProviderP3} durationInFrames={Math.round(p3Duration * providerFps)} fps={providerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition
      id="TrailerProvider-P4"
      component={TrailerProviderP4}
      durationInFrames={Math.round(p4Duration * providerFps)}
      fps={providerFps}
      width={FORMATS.wide.w}
      height={FORMATS.wide.h}
    />
    <Composition id="TrailerPartner-T1" component={TrailerPartnerT1} durationInFrames={Math.round(t1Duration * partnerFps)} fps={partnerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerPartner-T4" component={TrailerPartnerT4} durationInFrames={Math.round(t4Duration * partnerFps)} fps={partnerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerPartner-T5" component={TrailerPartnerT5} durationInFrames={Math.round(t5Duration * partnerFps)} fps={partnerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerPartner-T2" component={TrailerPartnerT2} durationInFrames={Math.round(t2Duration * partnerFps)} fps={partnerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="TrailerPartner-T3" component={TrailerPartnerT3} durationInFrames={Math.round(t3Duration * partnerFps)} fps={partnerFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="ChasingIntro" component={ChasingIntro} durationInFrames={Math.round(introDuration * ownFps)} fps={ownFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    <Composition id="ChasingOutro" component={ChasingOutro} durationInFrames={Math.round(outroDuration * ownFps)} fps={ownFps} width={FORMATS.wide.w} height={FORMATS.wide.h} />
    {/* Upstream-Referenz aus claude-motion */}
    <Composition
      id="EffortVideo"
      component={EffortVideo}
      durationInFrames={Math.round(TL.duration * FPS)}
      fps={FPS}
      width={W}
      height={H}
    />
    <Still id="ArticleCover" component={ArticleCover} width={2000} height={800} />
  </>
);
