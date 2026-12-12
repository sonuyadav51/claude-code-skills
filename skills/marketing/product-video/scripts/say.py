#!/usr/bin/env python3
"""Make one voice-over line with Kokoro, locally and free.

Usage:
  python say.py "Text to speak" out.wav [--voice am_michael] [--speed 1.05] [--lang en-us] [--models path/to/models]

Cue points: put "|" where something should happen on screen, for example
  "A language model, | in a loop, | with tools it can call."
Each part is spoken separately and joined with a natural pause, and the start time of every part
is written to out.wav.json ({"seconds": 4.9, "cues": [0.0, 1.32, 2.41]}). Animations tied to these
cues land exactly on the words. timing.py reads the .json files.

Language: picked from the voice name ("a..." voices are American English, "b..." voices are
British English). --lang overrides it.

Needs: pip install kokoro-onnx soundfile, espeak-ng, and the two model files
(kokoro-v1.0.onnx and voices-v1.0.bin) in --models. See references/voice-and-music.md.
"""
import argparse, json, os, re, sys

ap = argparse.ArgumentParser()
ap.add_argument("text")
ap.add_argument("out")
ap.add_argument("--voice", default="am_michael")
ap.add_argument("--speed", type=float, default=1.05)
ap.add_argument("--lang", default=None, help="en-us or en-gb; default comes from the voice name")
ap.add_argument("--models", default=os.environ.get("KOKORO_MODELS", "models"))
a = ap.parse_args()

LANGS = {"a": "en-us", "b": "en-gb"}
lang = a.lang or LANGS.get(a.voice[:1].lower())
if not lang:
    sys.exit(f"Can't tell the language of voice '{a.voice}'. Pass --lang en-us or --lang en-gb.")

try:
    import numpy as np
    import soundfile as sf
    from kokoro_onnx import Kokoro
except ImportError:
    sys.exit("Missing packages. Run: pip install kokoro-onnx soundfile")

onnx = os.path.join(a.models, "kokoro-v1.0.onnx")
voices = os.path.join(a.models, "voices-v1.0.bin")
for f in (onnx, voices):
    if not os.path.exists(f):
        sys.exit(f"Missing {f}. Download the model files (see references/voice-and-music.md) or pass --models.")

k = Kokoro(onnx, voices)
parts = [p.strip() for p in a.text.split("|") if p.strip()]


def trim(x, rate, floor=0.01):
    """Cut silence at both ends, keeping 30 ms so words are not clipped."""
    loud = np.where(np.abs(x) > floor)[0]
    if not len(loud):
        return x
    pad = int(0.03 * rate)
    return x[max(0, loud[0] - pad): loud[-1] + pad]


chunks, cues, rate, pos = [], [], 24000, 0
for i, part in enumerate(parts):
    samples, rate = k.create(part, voice=a.voice, speed=a.speed, lang=lang)
    if len(parts) > 1:
        samples = trim(samples, rate)
    cues.append(round(pos / rate, 3))
    chunks.append(samples)
    pos += len(samples)
    if i < len(parts) - 1:
        # A short breath after a comma or full stop, a tiny one otherwise.
        gap = 0.2 if re.search(r"[,.;:?!]$", part) else 0.06
        chunks.append(np.zeros(int(gap * rate), dtype=samples.dtype))
        pos += int(gap * rate)

audio = np.concatenate(chunks)
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
sf.write(a.out, audio, rate)
seconds = round(len(audio) / rate, 3)
with open(a.out + ".json", "w", encoding="utf-8") as fh:
    json.dump({"seconds": seconds, "cues": cues, "lang": lang}, fh)
print(f"{a.out}: {seconds:.2f}s, {len(cues)} cue(s), {lang}")
