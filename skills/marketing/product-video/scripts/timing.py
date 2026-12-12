#!/usr/bin/env python3
"""Write timing.json for a voiced video: one entry per voice line, with its caption and length.

Usage:
  python timing.py public/vo captions.txt

The folder holds l1.wav, l2.wav ... (from say.py). captions.txt holds the written caption for
each line, one per line, in the same order. Needs ffprobe (comes with FFmpeg).
"""
import json, pathlib, subprocess, sys

if len(sys.argv) != 3:
    sys.exit(__doc__)
folder, captions = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
texts = [t.strip() for t in captions.read_text(encoding="utf-8").splitlines() if t.strip()]
out = []
for i, text in enumerate(texts, 1):
    wav = folder / f"l{i}.wav"
    if not wav.exists():
        sys.exit(f"Missing {wav}: make it with say.py first.")
    secs = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)]))
    out.append({"file": wav.name, "text": text, "seconds": round(secs, 2)})
(folder / "timing.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
print(f"{folder / 'timing.json'}: {len(out)} lines, {sum(o['seconds'] for o in out):.1f}s of voice")
