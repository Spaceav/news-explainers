import React from 'react';
import {Composition} from 'remotion';
import {NewsExplainer, type EpisodeProps} from './NewsExplainer';
import {HowWeBuildReels} from './HowWeBuildReels';
import {TermuxStudioSetup} from './TermuxStudioSetup';
import episode from '../episode.json';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NewsExplainer"
        component={NewsExplainer}
        durationInFrames={540}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={episode as EpisodeProps}
      />
      <Composition
        id="HowWeBuildReels"
        component={HowWeBuildReels}
        durationInFrames={1140}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TermuxStudioSetup"
        component={TermuxStudioSetup}
        durationInFrames={1200}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
