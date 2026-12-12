#!/usr/bin/env python3
"""Make one voice-over line with Kokoro, locally and free.

Usage:
  python say.py "Text to speak" out.wav [--voice am_michael] [--speed 1.05] [--models path/to/models]

Needs: pip install kokoro-onnx soundfile, espeak-ng, and the two model files
(kokoro-v1.0.onnx and voices-v1.0.bin) in --models. See references/voice-and-music.md.
"""
import argparse, os, sys

ap = argparse.ArgumentParser()
ap.add_argument("text")
ap.add_argument("out")
ap.add_argument("--voice", default="am_michael")
ap.add_argument("--speed", type=float, default=1.05)
ap.add_argument("--models", default=os.environ.get("KOKORO_MODELS", "models"))
a = ap.parse_args()

try:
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
samples, rate = k.create(a.text, voice=a.voice, speed=a.speed, lang="en-us")
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
sf.write(a.out, samples, rate)
print(f"{a.out}: {len(samples) / rate:.2f}s")
