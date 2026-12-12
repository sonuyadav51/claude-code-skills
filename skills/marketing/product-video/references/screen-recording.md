# How-to video from a screen recording

Use this when the user has recorded their own screen (QuickTime, OBS, the built-in recorder or any other tool) and wants a clean how-to: bad takes cut, zooms on each click, private data hidden, numbered steps and a voice-over.

## 1. Look at the recording first

- Put the file in `public/` (for example `public/rec.mp4`) and read its facts: `ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of compact public/rec.mp4`.
- Make a contact sheet (`scripts/contact-sheet.sh public/rec.mp4 24`) and write a take list: for each step, the second it starts, the second it ends, and the clicks inside it (time, x, y in the recording's pixels). Mark mistakes, long waits and loading spinners to cut.
- If the user did not say where they clicked, find the clicks from the frames (a menu opens, a button changes) and ask about anything unclear.

## 2. Keep only the good takes

Play each kept piece with `<OffthreadVideo>` inside its own `<Sequence>`. `startFrom` is where the piece starts in the recording (in frames), the Sequence length is how long it plays:

```tsx
import { OffthreadVideo, Sequence, staticFile } from 'remotion';

const takes = [
  { from: 0, startFrom: 4 * 30, len: 6 * 30 },    // step 1: recording 0:04 to 0:10
  { from: 180, startFrom: 21 * 30, len: 5 * 30 }, // step 2: recording 0:21 to 0:26 (0:10 to 0:21 was a mistake)
];

{takes.map((t, i) => (
  <Sequence key={i} from={t.from} durationInFrames={t.len}>
    <OffthreadVideo src={staticFile('rec.mp4')} startFrom={t.startFrom} muted />
  </Sequence>
))}
```

- Long waits (a page loading) can be sped up with `playbackRate={2}` on that piece, or cut and replaced with a 0.3 s fade.
- Mute the recording unless its own sound matters. The voice-over carries the audio.

## 3. Zoom in on each click

Scale the recording around the click point, hold while the voice explains, then zoom back out. Never more than 1.4x, and never move the camera and something else at the same time.

```tsx
const zoomAt = (f: number, click: { at: number; x: number; y: number }, w: number, h: number) => {
  const s = interpolate(f, [click.at - 12, click.at, click.at + 45, click.at + 60], [1, 1.4, 1.4, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  // Move so the click point stays in view: translate towards the centre by the extra size.
  const tx = (w / 2 - click.x) * (s - 1);
  const ty = (h / 2 - click.y) * (s - 1);
  return `translate(${tx}px, ${ty}px) scale(${s})`;
};
// <AbsoluteFill style={{ transform: zoomAt(frame, click, 1920, 1080) }}> ...recording... </AbsoluteFill>
```

Scale the click coordinates if the recording size differs from the video size (a 2880x1800 recording shown at 1920x1200 uses x * 1920 / 2880). Add the `Cursor` ripple from `kit.tsx` at the click for a clear "here".

## 4. Hide private data

Put a blur box over anything private: emails, names, keys, order numbers, customer data, browser tabs and bookmarks.

```tsx
<div style={{ position: 'absolute', left: 820, top: 140, width: 420, height: 48, backdropFilter: 'blur(14px)', background: 'rgba(255,255,255,0.25)', borderRadius: 8 }} />
```

- The box must sit inside the zoomed layer, so it moves with the zoom.
- If the data moves on screen (scrolling), give the box keyframes with `interpolate`, or cut that part.
- Check every frame of the contact sheet after rendering. One missed frame shows the data. When in doubt, re-record with test data.

## 5. Step badges

A numbered badge and a short label in a corner, the same corner for every step, shown for the whole step:

```tsx
<div style={{ position: 'absolute', left: 60, top: 50, display: 'flex', gap: 16, alignItems: 'center' }}>
  <div style={{ width: 64, height: 64, borderRadius: 32, background: C.marigold, border: `4px solid ${C.ink}`, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 32 }}>2</div>
  <div style={{ background: C.ink, color: C.paper, padding: '10px 20px', borderRadius: 12, fontSize: 32, fontWeight: 700 }}>Add the block</div>
</div>
```

Keep labels to 2 to 5 words. Put the badge where the recording has no important UI.

## 6. Match the voice to the steps

- Write one voice line per step, then put `|` cue marks where a click or a result happens: `"Click Add block, | then choose Custom Liquid."`
- Make the lines with `scripts/say.py` and run `scripts/timing.py`. Each line's length and cues tell you how long its step must play.
- If a step's video is shorter than its voice line, hold the last frame (a `<Freeze>` or a still) or slow the piece a little (`playbackRate={0.85}`). If it is longer, cut the wait in the middle, not the click.
- Put each zoom's `at` on the matching cue, so the camera moves exactly when the voice names the thing.
