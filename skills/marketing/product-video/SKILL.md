---
name: product-video
description: Use when the user wants a video made in code - a product or personal intro video, a 30-second reel for Instagram, YouTube Shorts or TikTok, an explainer, a how-to guide with a voice-over, or a launch teaser. Asks about purpose, audience and platform first, picks a look that fits (walkthrough, code, diagram, chat, data, editorial, kinetic type or launch), plans the script and scenes, builds them as motion graphics in Remotion (React), adds a free local voice-over (Kokoro) and music, renders, then checks still frames before calling it done.
---
# Product video

Make short, sharp videos in code, in a look that fits the purpose (walkthrough, terminal and code, diagram, chat, data story, editorial, kinetic type or launch): motion graphics built with Remotion (React components rendered to MP4), an optional voice-over made on your own machine with Kokoro (free, no account), and royalty-free music. The agent writes the script, builds the scenes, renders, and checks its own frames. Everything is editable code, so changes are quick and the result is the same every time.

## Before you start (prerequisites)

| Need | For | Check |
|---|---|---|
| Node.js 20 or newer | Remotion | `node -v` |
| Remotion 4 (`remotion`, `@remotion/cli`, `@remotion/google-fonts`, `react`, `react-dom`) | Building and rendering | Installed in step 3 |
| FFmpeg | Contact sheets and the final encode | `ffmpeg -version` (Remotion also bundles one: `npx remotion ffmpeg`) |
| Python 3.10+, `espeak-ng`, Kokoro | Voice-over only | See `references/voice-and-music.md` |
| Music file (MP3 or WAV) the user has the right to use | Music | Ask the user, or see the licence notes |

Remotion licence: free for individuals and for companies with up to 3 people. Bigger companies need a paid Remotion company licence. Tell the user this once, before building, if they are a company.

## Steps

1. **Ask before you build.** Ask these questions in one short message, and offer a suggested answer for each so the user can just say "yes". Skip any the user already answered. Do not start writing the script until the answers are in.
   1. **Purpose:** what should a viewer do or know after watching? (learn how to do something, understand how something works, try a product, trust a person, share it)
   2. **Type:** intro, reel, explainer, how-to, launch teaser, or something else.
   3. **Audience:** who is watching, and how much do they already know? (store owners, developers, founders, beginners)
   4. **Where it goes:** YouTube, website, Reels, Shorts, TikTok, LinkedIn. This sets the shape: 16:9 (1920x1080) for YouTube and websites, 9:16 (1080x1920) for Reels, Shorts and TikTok, 1:1 (1080x1080) for feeds.
   5. **Length:** default reel 30 s, intro 60 to 80 s, explainer 45 to 60 s, how-to 60 to 90 s.
   6. **Voice:** voice-over with captions, or music and on-screen text. Default: voice for explainers and how-tos, music and text for intros and reels.
   7. **Look:** offer the two best looks for this purpose from `references/styles.md`, with one line on why, and say which one you recommend.
   8. **Brand:** 4 to 6 colours, fonts, logo, photos or screenshots. Read them from the user's site or CSS if they have one.
   9. **Facts and call to action:** every number, name and claim that will appear, and the one thing to do at the end (visit a URL, install, subscribe). Never invent stats, quotes, customer names or results.
   10. **Series:** is this part of a series? If so, read the variety log (`videos/LOOKS_LOG.md`) so this video does not repeat the last look.
2. **Write the script and scene list** before any code, in the chosen look. One row per scene: time, what is on screen (max about 8 words of big text), what the voice says (if any), and the motion. Show it to the user if they want to approve it. Keep one idea per scene and change scene every 3 to 7 seconds (2 to 4 for reels).
3. **Set up the project.** In an empty folder: `npm init -y && npm i remotion @remotion/cli @remotion/google-fonts @remotion/transitions react react-dom` (keep every `@remotion/*` package on the same version as `remotion`). Copy `starter/` from this skill into `src/`: `ui.tsx` (theme and base blocks), `kit.tsx` (blocks for each look), `LooksDemo.tsx` (one scene of each look), `Root.tsx` and `index.ts`. Put images, music and voice files in `public/` and load them with `staticFile()`.
4. **Make the voice-over first** (if there is one), because the voice sets the timing. Write one line per scene, spell out what text-to-speech misreads (AI as "A.I.", CLI as "C L I", file names like ".env" as "dot env", URLs as "example dot com slash docs"), and put `|` where something should happen on screen ("A language model, | in a loop, | with tools it can call"). Run `scripts/say.py` once per line, then `scripts/timing.py` to get `timing.json` with each line's length and the start time of every `|` part. Captions use the written form, not the spelled-out form. Details in `references/voice-and-music.md`.
5. **Build the scenes.** One React component per scene, placed with `<Sequence from durationInFrames>`. For voiced videos, compute each scene's start from `timing.json` (line length plus a short breath), and start every animation inside a scene on a cue from `timing.json`, never on a guessed frame number, or the picture drifts away from the words. For a how-to made from the user's own screen recording, follow `references/screen-recording.md`. For music-only videos, put scene changes on the music's hits and bar lines. Use the blocks for the chosen look (`references/styles.md`) and the patterns in `references/remotion-patterns.md`. Use `TransitionSeries` when scenes should join with a move. Rules:
   - Text big enough to read on a phone: at least 40 px body and 90 px headlines at 1080 wide.
   - Reels: keep text between y 260 and y 1560, because the app's buttons and captions cover the rest.
   - One focal thing per scene. Motion that shows what changed (a step lighting up, a number counting, a line typing), not motion for decoration.
   - Add on-screen captions to voiced videos. Most people watch muted.
   - Use only real UI text in mock screens and terminals. Read the real command output or message from the project instead of making it up.
6. **Check stills before the full render.** Render a few frames with `npx remotion still <Id> out/f.png --frame=<n>` and build a contact sheet with `scripts/contact-sheet.sh`. Look at every scene: text cut off or wrapping badly, overlaps, contrast, typos, anything outside the safe area, a default serif font where the brand font should be (fonts must be set on every element that sits outside your background component).
7. **Render.** `npx remotion render <Id> out/<name>.mp4 --crf=18`. Then run `scripts/finish.sh out/<name>.mp4` for the upload file: loudness set to -14 LUFS (what YouTube and Instagram expect), fast start for the web, and a poster frame.
8. **Review the render.** Run the `video-reviewer` agent if it is installed, or do the same checks yourself: a contact sheet of the finished file, the duration, the loudness and the scene list against the script. Fix and re-render until clean.
9. **Log and hand over.** Add a line to `videos/LOOKS_LOG.md` (date, title, look, music, transition), then hand over in the output shape below. Never upload or publish anything without the user's OK. After upload, check the platform's copyright or claims page for the video and tell the user about any music claim.

## Output

```
Video: out/<name>-final.mp4  (<width>x<height>, <seconds> s, -14 LUFS)
Poster: out/<name>-poster.jpg
Look: <the look, and why it fits the purpose and audience>
Script: <scene list with times>
Music: <track, artist, licence> (credit line if the licence needs one)
Voice: Kokoro <voice>, or none
Title and description ideas: <2 titles, 1 description, 5 tags>
Checked: <what you looked at, and anything the user should check by eye or ear>
```

## Notes and pitfalls

- Remotion renders each frame in a browser. Anything random or time based must come from the frame number, never `Math.random()` or `Date.now()`, or frames flicker.
- Hooks inside `.map()` are fine only when the list never changes length between frames.
- `npx remotion still` bundles the project each time. For many stills, render once and pull frames from the MP4 with FFmpeg (`scripts/contact-sheet.sh` does this).
- A music cut sounds clean only where the bars match. Cut on a bar line, or fade over 0.5 s.
- Keep music about 18 dB under the voice (volume around 0.1 to 0.15 with a normal Kokoro level).
- Free music can still get a copyright claim on YouTube (some Pixabay tracks are registered with Content ID). A claim is not a strike, but ad money can go to the claimant. Prefer the YouTube Audio Library for YouTube, and check claims after upload.
- You cannot hear the result. Say so in the hand-over and ask the user to listen to the voice, the music cut and the ending.
