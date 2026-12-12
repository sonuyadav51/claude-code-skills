# Voice-over and music

## Kokoro: free voice-over on your own machine

Kokoro-82M is a small open text-to-speech model (Apache 2.0, commercial use allowed). It runs on a laptop CPU, needs no account and sends nothing anywhere.

Set it up once, in a folder outside the video project:

```
brew install espeak-ng            # Linux: sudo apt install espeak-ng
python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile
mkdir -p models && cd models
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

Make one file per line (the voice is the same every time, so lines join cleanly):

```
.venv/bin/python scripts/say.py "Open Claude Code in your project." public/vo/l1.wav --voice am_michael --speed 1.05 --models path/to/models
```

Voices that sound good: `am_michael` (male, calm), `af_heart` (female, warm), `bm_george` (male, British), `af_bella`. Speed 1.0 to 1.1. The accent follows the voice: names starting with `a` are American English, `b` British English; `--lang en-us` or `--lang en-gb` overrides it.

### Cue points: keep the picture on the words

Put `|` in a line where something should appear on screen. Each part is spoken separately and joined with a short breath, and `say.py` writes the start of every part to `l1.wav.json`:

```
.venv/bin/python scripts/say.py "A language model, | in a loop, | with tools it can call." public/vo/l3.wav
# public/vo/l3.wav: 3.61s, 3 cue(s), en-us   ->  cues [0.0, 1.30, 2.27]
```

`timing.py` copies the cues into `timing.json`. In a scene, start the animation for part j of line i at `Math.round(cues[j] * 30) - 3` frames (3 frames early reads as in time). Never guess frame numbers for things the voice names.

Then write the timing file the video reads:

```
python3 scripts/timing.py public/vo script.txt   # script.txt: one caption per line, same order as l1.wav, l2.wav ...
```

### Spell it the way it should sound

Text-to-speech reads letters and symbols badly. Keep two versions of each line: the spoken one for Kokoro, the written one for captions.

| Written (caption) | Spoken (Kokoro) |
|---|---|
| AI | A.I. |
| CLI, API | C L I, A P I |
| CLAUDE.md | Claude dot M D |
| .env | dot env |
| example.com/docs | example dot com slash docs |
| 22 | twenty-two (when it starts a sentence) |
| v2.1 | version two point one |

Listen to every line. If a word is wrong, respell it ("Shopify" is fine, a brand name may need "Shop-ih-fy").

## Music

Use only music the user has the right to use:

- Their own licensed library (Epidemic Sound, Artlist and others), under their plan.
- Free with credit: Kevin MacLeod (incompetech.com), CC BY 4.0. Put the credit line in the video description: `"Track" Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0`.
- Free without credit: the Pixabay Music library, under the Pixabay licence. Some tracks are registered with YouTube Content ID and get claims; prefer tracks that say they are not.
- YouTube Audio Library, for videos posted on YouTube.

Never use commercial songs, even short clips.

### Fit the music to the video

- Find the hits: `ffmpeg -i track.mp3 -af "astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level" -f null - 2>&1 | grep RMS` prints loudness per audio frame. Sudden jumps are hits. Or ask the user, who can hear it.
- Choose a start offset so a hit lands on the big reveal. To shorten a track, cut from one bar line to another bar line (bars are 60 / bpm x 4 seconds).
- In Remotion: `<Audio src={staticFile('music/track.mp3')} startFrom={offsetFrames} volume={(f) => ...} />`. For a cut, use two `<Sequence>`s, each with its own `<Audio>` and `startFrom`.
- Fade in over the first 10 frames and out over the last 1 to 2 seconds.

### Levels

- Voice: as Kokoro makes it (volume 1).
- Music under a voice: volume about 0.08 to 0.15, which is roughly 16 to 20 dB lower.
- Music alone: volume about 0.85 to 0.95.
- After rendering, `scripts/finish.sh` brings the whole mix to -14 LUFS, the level YouTube, Instagram and TikTok play at.
