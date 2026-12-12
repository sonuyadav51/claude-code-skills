import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TransitionSeries, linearTiming, springTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { Bg, C, F } from './ui';
import { BarChart, Chat, CodeBlock, Cursor, DrawPath, LightSweep, LowerThird, Node, Phone, Pulse, Ring, Slam, Karaoke } from './kit';

// One scene per look, joined with different transitions. Used to test the kit.
export const LOOKS_FRAMES = 5 * 120 - 4 * 18;

const Diagram: React.FC = () => (
  <Bg>
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        <DrawPath d="M560 540 H820" at={20} arrow />
        <DrawPath d="M1100 540 H1360" at={45} arrow />
        <DrawPath d="M960 620 V800" at={70} dashed />
      </svg>
      <Node x={380} y={540} label="Customer" sub="asks a question" at={0} dot={C.marigold} />
      <Node x={960} y={540} label="AI agent" sub="reads your data" at={12} bg={C.ink} color={C.paper} dot={C.green} />
      <Node x={1540} y={540} label="Answer" sub="with a product card" at={38} dot={C.cobalt} />
      <Node x={960} y={880} label="You approve" at={66} bg={C.marigold} w={320} h={110} />
      <Pulse from={[560, 540]} to={[820, 540]} at={80} />
    </AbsoluteFill>
  </Bg>
);

const ChatScene: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 120 }}>
      <div style={{ width: 640 }}><Karaoke text="The agent answers from your real catalog" at={10} /></div>
      <Phone title="Store chat" width={480}>
        <Chat messages={[
          { from: 'user', text: 'Do you have this in blue?', at: 10 },
          { from: 'agent', text: 'Yes, size M is in stock.', at: 50, card: { title: 'Linen shirt', price: '$32', color: '#C9D6E8' } },
        ]} />
      </Phone>
    </AbsoluteFill>
  </Bg>
);

const Data: React.FC = () => (
  <Bg>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <div style={{ fontFamily: F.sans, fontSize: 80, fontWeight: 800 }}>Replies per hour</div>
      <BarChart at={10} data={[{ label: 'By hand', value: 12, color: C.paperDeep }, { label: 'With templates', value: 30, color: C.marigold }, { label: 'With an agent', value: 95, color: C.green }]} />
    </AbsoluteFill>
  </Bg>
);

const Code: React.FC = () => (
  <Bg dark>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <CodeBlock title="app/Agents/Tools/RefundOrder.php" at={5} lines={[
        { t: 'public function handle(Order $order)' },
        { t: '{' },
        { t: '    $order->refund();', kind: 'del' },
        { t: '    return Approval::ask($order, "refund");', kind: 'add' },
        { t: '}' },
      ]} />
      <LowerThird title="Ask before acting" sub="Every write goes through approval" at={40} />
    </AbsoluteFill>
  </Bg>
);

const Launch: React.FC = () => (
  <Bg dark grid={false}>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      <Slam text="Out now." at={8} color={C.paper} />
      <div style={{ position: 'relative' }}>
        <Slam text="Free." at={30} size={160} bg={C.marigold} rotate={2} />
      </div>
      <Ring x={720} y={575} w={480} h={180} at={60} />
      <Cursor path={[[0, 1500, 900], [70, 960, 760, true], [110, 1000, 800]]} />
      <LightSweep at={40} />
    </AbsoluteFill>
  </Bg>
);

export const LooksDemo: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={120}><Diagram /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={springTiming({ durationInFrames: 18, config: { damping: 200 } })} />
    <TransitionSeries.Sequence durationInFrames={120}><ChatScene /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: 'from-left' })} timing={linearTiming({ durationInFrames: 18 })} />
    <TransitionSeries.Sequence durationInFrames={120}><Data /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 18 })} />
    <TransitionSeries.Sequence durationInFrames={120}><Code /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={slide({ direction: 'from-bottom' })} timing={springTiming({ durationInFrames: 18, config: { damping: 200 } })} />
    <TransitionSeries.Sequence durationInFrames={120}><Launch /></TransitionSeries.Sequence>
  </TransitionSeries>
);
