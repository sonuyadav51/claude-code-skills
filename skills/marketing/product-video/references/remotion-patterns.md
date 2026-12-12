# Remotion patterns

`starter/ui.tsx` has all of these ready to use. This file explains them so you can change them.

## Project shape

```
src/index.ts        registerRoot(Root)
src/Root.tsx        one <Composition> per video (id, component, durationInFrames, fps 30, width, height)
src/ui.tsx          theme and building blocks
src/<Video>.tsx     one file per video: scene components + the main component
public/             images, music/, vo/ (voice files and timing.json)
```

Preview while you work: `npx remotion studio`. Render: `npx remotion render <Id> out/<name>.mp4 --crf=18`.

## Time

Everything is a function of the frame number (`useCurrentFrame()`). Inside a `<Sequence from={x}>`, the frame starts again at 0. Write a helper: `const S = (s: number) => Math.round(s * 30);`.

## Building blocks in starter/ui.tsx

| Block | What it does |
|---|---|
| `theme` | Colours and fonts in one place. Change these first to match the brand. |
| `Bg` | Background colour, a slow moving grid, and the brand font for everything inside. |
| `Card` | A panel with an outline and a hard shadow. |
| `Words` | A sentence whose words rise in one after another. |
| `Counter` | A number that counts up, with a prefix and suffix ("~", "+"). |
| `Tag` | A small rounded label. |
| `Terminal` | A terminal window whose lines type themselves; kinds `cmd`, `out`, `ok`, `dim`, `ask`. |
| `Caption` | The caption bar for voiced videos, driven by a list of cues. |
| `Zoom` | A camera: scales the scene towards a point between keyframes. |
| `useIn(at)` | A 0 to 1 spring that starts at frame `at`. Use it for scale, opacity and position. |
| `useRamp(a, b)` | A smooth 0 to 1 between two frames. |
| `useOut(end)` | Fades a scene out over its last frames. |

## More blocks in starter/kit.tsx (one set per look, see styles.md)

| Block | Look |
|---|---|
| `DrawPath`, `Node`, `Pulse` | Diagram: arrows that draw, boxes that pop, a dot that travels |
| `Phone`, `Chat` | Chat: a phone with messages, typing dots and product cards |
| `BarChart`, `LineChart` | Data story |
| `CodeBlock` | Terminal and code: line numbers, added, removed and highlighted lines |
| `Cursor`, `Ring` | Walkthrough: a cursor that glides and clicks, a ring that draws around a target |
| `KenBurns`, `LowerThird` | Editorial: slow photo push-in, name and topic labels |
| `Slam`, `Karaoke` | Kinetic type: one huge phrase per beat, words lighting up with the voice |
| `LightSweep` | Launch: a light sweep across the name |

## Timing a voiced video from timing.json

```tsx
import timing from '../public/vo/timing.json';
const LEAD = 15, BREATH = 12;
const starts: number[] = [];
let t = LEAD;
for (const l of timing) { starts.push(t); t += Math.ceil(l.seconds * 30) + BREATH; }
export const FRAMES = t + 45;

// scenes[i] runs from starts[i] to starts[i + 1]; the voice line i plays at starts[i]
{timing.map((l, i) => <Sequence key={i} from={starts[i]}><Audio src={staticFile(`vo/${l.file}`)} /></Sequence>)}
```

Change a line, run `say.py` and `timing.py` again, and every scene moves with it.

Inside a scene, tie animations to the cue points (see `voice-and-music.md`):

```tsx
// frame, from the start of line i's scene, where part j of line i is spoken (3 frames early)
const cue = (i: number, j: number) => Math.round((timing[i].cues[j] ?? 0) * 30) - 3;
<Node label="Tools" at={cue(2, 2)} />
```

## Motion that reads well

- Springs (`damping` 12 to 18) for things arriving. Ease-in-out for camera moves.
- Stagger lists by 8 to 20 frames per item.
- Keep each finished state on screen for at least 1 second before the scene ends.
- One move at a time on screen. If the camera zooms, nothing else should fly in.
- End scenes with a quick fade (8 to 10 frames) or a hard cut on a beat. Do not use page-turn or cube transitions.

## Zoom (camera)

```tsx
<Zoom keys={[[0, 1, 50, 50], [20, 1.35, 22, 40], [90, 1.35, 22, 40], [120, 1, 50, 50]]}>
  {/* frame, scale, x %, y % of the point to zoom towards */}
  <Terminal ... />
</Zoom>
```

Zoom to 1.25 to 1.4, not more, and only on the part the voice is talking about.

## Fonts

`@remotion/google-fonts/<Family>` loads a Google font before the frame renders. Set `fontFamily` on `Bg` and on anything placed outside `Bg` (captions, overlays), or it falls back to a default serif.

## Real screens

- Screenshots: `<Img src={staticFile('shots/x.png')} />` inside a `Card`, with `Zoom` on the part that matters.
- Screen recordings: `<OffthreadVideo src={staticFile('rec.mp4')} startFrom={...} />`. Trim with `startFrom` and the `Sequence` length.
- Blur private data before it goes in (`filter: blur(12px)` on a box placed over it), or use test data.

## Rendering

- `--crf=18` gives a clean master. Higher numbers make smaller, softer files.
- 9:16 and 1:1 are separate compositions with their own layout, not a crop of the 16:9 one.
- Render stills while building: `npx remotion still <Id> out/f.png --frame=<n>`.
