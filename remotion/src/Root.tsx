import React from 'react';
import { Composition, Still } from 'remotion';
import { GymReel, PoseSheet, DURATION, FPS } from './reel';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="GymReel" component={GymReel} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    <Still id="PoseSheet" component={PoseSheet} width={1080} height={1920} />
  </>
);
