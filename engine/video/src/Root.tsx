import React from 'react';
import { Composition } from 'remotion';
import { DemoComposition, FRAMES_CLICK, FRAMES_STATIC } from './Composition';
import manifest from '../../manifest.json';

const FPS = 30;

const totalFrames = manifest.reduce(
  (sum: number, entry: { type: string }) =>
    sum + (entry.type === 'click' ? FRAMES_CLICK : FRAMES_STATIC),
  0
);

export const RemotionRoot: React.FC = () => (
  <Composition
    id="DemoVideo"
    component={DemoComposition}
    durationInFrames={totalFrames}
    fps={FPS}
    width={1280}
    height={800}
    defaultProps={{ manifest }}
  />
);
