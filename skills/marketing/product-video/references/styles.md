# Looks

A look is a whole visual system: how the screen is laid out, how type behaves, how things move and how scenes join. Pick one look per video (or one main look plus one accent look for a single scene). Never default to the same look every time: match it to the purpose and the audience, and check the variety log.

Building blocks live in `starter/ui.tsx` (base) and `starter/kit.tsx` (the looks). `starter/LooksDemo.tsx` shows one scene of each.

## Which look for which video

| Purpose or category | First choice | Good second choice |
|---|---|---|
| How-to, tutorial, setup guide | Walkthrough | Terminal and code |
| Developer tool, API, CLI, code change | Terminal and code | Diagram |
| How something works (AI agents, systems, flows) | Diagram | Chat |
| Customer-facing AI, chatbots, support, sales | Chat | Walkthrough |
| Store owners, e-commerce tips | Walkthrough (store mock) | Chat |
| Results, numbers, before and after, comparisons | Data story | Kinetic type |
| Personal intro, story, opinion, lessons learned | Editorial | Kinetic type |
| Short reel hook, announcement, quote | Kinetic type | Launch |
| Product launch, teaser, new feature | Launch | Kinetic type |

## The looks

### 1. Walkthrough
For: how-tos and product tours.
- Layout: one big screen (a screenshot, a mock admin or a store page) inside a `Card`, with space around it.
- Motion: `Cursor` glides and clicks, `Ring` draws around the thing that matters, `Zoom` pushes in on it, then out. One action per beat.
- Type: small labels and numbered step badges, never big headlines over the screen.
- Joins: hard cuts or a quick `slide` between steps.
- Avoid: zooming more than 1.4x, moving the cursor while the camera moves.

### 2. Terminal and code
For: developer audiences.
- Layout: a `Terminal` or `CodeBlock` large and centred, dark background. Split screen (code left, result right) for before and after.
- Motion: typed commands, output fading in, diff lines (`add`, `del`, `hl`) appearing one at a time, `Zoom` on the line being explained.
- Type: monospace for code only; headings stay in the brand font.
- Joins: `fade` or straight cuts. Keep it calm.
- Avoid: fake output. Copy real command output and real file names.

### 3. Diagram
For: explaining how something works.
- Layout: 3 to 5 `Node` boxes on a light background, joined by `DrawPath` arrows. Left to right for a flow, top to bottom for layers.
- Motion: boxes pop in one at a time as the voice names them; arrows draw after; a `Pulse` dot travels along an arrow to show a request or data moving. Dashed lines for optional steps.
- Type: one word or two per box, a short sub-line.
- Joins: build the next state on the same canvas instead of cutting away. Use `wipe` to change topic.
- Avoid: more than 6 boxes on screen, crossing lines.

### 4. Chat
For: AI agents, chatbots, support and sales.
- Layout: a `Phone` with `Chat` on one side, the point in big type on the other (`Karaoke` works well for the voice line).
- Motion: messages pop in, the agent shows typing dots first, product cards appear inside replies.
- Joins: `slide` from the side of the phone.
- Avoid: long messages. Two lines per bubble at most.

### 5. Data story
For: results and comparisons.
- Layout: one chart per scene, the takeaway as the heading ("3x faster replies"), source line at the bottom.
- Motion: `BarChart` bars grow in a stagger, `LineChart` draws left to right, `Counter` for single numbers. Hold the finished chart for 2 seconds.
- Joins: `fade`.
- Avoid: numbers you cannot source. Ask for the real data or leave the chart out.

### 6. Editorial
For: personal stories, opinions, lessons.
- Layout: big serif or italic headline, generous margins, photos with `KenBurns` (slow push-in), `LowerThird` for names and places.
- Motion: slow. Words rise (`Words`), images drift, nothing bounces.
- Music: piano or ambient.
- Joins: `fade` or slow cross-dissolves.

### 7. Kinetic type
For: reels, hooks, quotes.
- Layout: one huge phrase per beat (`Slam`), centred, high contrast; flip background colour between beats.
- Motion: overshoot springs, small rotations, cuts on the beat. 2 to 4 words on screen at a time.
- Joins: hard cuts on the music's beat (bars are 60 / bpm x 4 seconds).
- Avoid: more than 6 words per beat; it stops being readable at reel speed.

### 8. Launch
For: teasers and announcements.
- Layout: dark, almost empty, one product glimpse at a time.
- Motion: `LightSweep` across the name, `Slam` for the date or "Out now", quick 1-second glimpses of the product.
- Music: a strong build with a hit for the name reveal.
- Joins: fast cuts, one `wipe` before the name.

## Transitions

Install once: `npm i @remotion/transitions` (same version as `remotion`). Use `TransitionSeries` instead of plain `Sequence` when scenes should join with a move:

```tsx
import { TransitionSeries, linearTiming, springTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';

<TransitionSeries>
  <TransitionSeries.Sequence durationInFrames={120}><SceneA /></TransitionSeries.Sequence>
  <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={springTiming({ durationInFrames: 18, config: { damping: 200 } })} />
  <TransitionSeries.Sequence durationInFrames={120}><SceneB /></TransitionSeries.Sequence>
</TransitionSeries>
```

A transition overlaps the two scenes, so the total length is the sum of the scenes minus each transition's length. Use at most two kinds of transition in one video.

## Variety rule

Keep `videos/LOOKS_LOG.md` in the project: one line per video with the date, title, look, music and main transition. Before picking a look, read the last 5 lines. Do not use the same look for two videos in a row on the same channel unless the user asks, and change at least one of: layout, colour emphasis, music, transition.
