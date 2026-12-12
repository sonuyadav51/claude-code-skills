import React from 'react';
import { Composition } from 'remotion';
import { Example, EXAMPLE_FRAMES } from './Example';

// One <Composition> per video. 16:9 is 1920x1080, 9:16 is 1080x1920, 1:1 is 1080x1080.
export const Root: React.FC = () => (
  <>
    <Composition id="Example" component={Example} durationInFrames={EXAMPLE_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
