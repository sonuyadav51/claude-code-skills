#!/bin/sh
# Final file for upload: loudness -14 LUFS, H.264 + AAC, fast start for the web, and a poster frame.
# Usage: sh finish.sh out/video.mp4 [poster-second=2]
set -e
IN="$1"; AT="${2:-2}"
[ -f "$IN" ] || { echo "Usage: sh finish.sh video.mp4 [poster-second]"; exit 1; }
BASE="${IN%.*}"
ffmpeg -y -loglevel error -i "$IN" -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$BASE-final.mp4"
ffmpeg -y -loglevel error -ss "$AT" -i "$BASE-final.mp4" -frames:v 1 -q:v 2 "$BASE-poster.jpg"
ffmpeg -i "$BASE-final.mp4" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | sed "s/^ */Loudness: /"
echo "$BASE-final.mp4"; echo "$BASE-poster.jpg"
