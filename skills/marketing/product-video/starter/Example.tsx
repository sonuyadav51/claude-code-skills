import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Bg, C, Card, Counter, Mark, Tag, Terminal, Words, useIn } from './ui';

// A 12-second example that uses every building block once. Replace it with your own scenes.
export const EXAMPLE_FRAMES = 360;

const Title: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      <Tag>New</Tag>
      <Words text="Your product name" gap={4} style={{ fontSize: 140, fontWeight: 800, letterSpacing: -3 }} />
    </AbsoluteFill>
  </Bg>
);

const Stats: React.FC = () => {
  const a = useIn(0);
  return (
    <Bg dark>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Card bg={C.white} style={{ padding: '50px 80px', color: C.ink, transform: `scale(${0.8 + a * 0.2})` }}>
          <Counter to={1200} suffix="+" style={{ fontSize: 180, fontWeight: 800 }} />
          <div style={{ fontSize: 44 }}>a real number from the user</div>
        </Card>
      </AbsoluteFill>
    </Bg>
  );
};

const Demo: React.FC = () => (
  <Bg dark>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Terminal style={{ width: 1400 }} lines={[
        { t: 'npm install your-product', at: 6, kind: 'cmd' },
        { t: 'added 1 package', at: 50, kind: 'ok' },
      ]} />
    </AbsoluteFill>
  </Bg>
);

const End: React.FC = () => (
  <Bg dark>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <Mark size={180} initials="AB" />
      <div style={{ fontSize: 70, color: C.marigold }}>example.com</div>
    </AbsoluteFill>
  </Bg>
);

export const Example: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={90}><Title /></Sequence>
    <Sequence from={90} durationInFrames={90}><Stats /></Sequence>
    <Sequence from={180} durationInFrames={105}><Demo /></Sequence>
    <Sequence from={285}><End /></Sequence>
  </AbsoluteFill>
);
