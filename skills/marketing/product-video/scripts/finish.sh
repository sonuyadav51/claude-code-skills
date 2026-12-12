#!/bin/sh
# Final file for upload: loudness -14 LUFS, AAC 192k 48 kHz, fast start for the web, and a poster frame.
# The video stream is copied unchanged when it is already H.264 yuv420p (Remotion's default), so it is
# never compressed twice. Anything else is re-encoded once. A video with no audio skips the loudness step.
# Usage: sh finish.sh out/video.mp4 [poster-second=2]
set -e
IN="$1"; AT="${2:-2}"
[ -f "$IN" ] || { echo "Usage: sh finish.sh video.mp4 [poster-second]"; exit 1; }
BASE="${IN%.*}"
OUT="$BASE-final.mp4"

VCODEC=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 "$IN")
PIXFMT=$(ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of csv=p=0 "$IN")
HAS_AUDIO=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$IN" | head -1)

if [ "$VCODEC" = "h264" ] && [ "$PIXFMT" = "yuv420p" ]; then
  VIDEO="-c:v copy"
else
  echo "Video is $VCODEC $PIXFMT, re-encoding to H.264 yuv420p"
  VIDEO="-c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p"
fi

if [ -z "$HAS_AUDIO" ]; then
  # shellcheck disable=SC2086
  ffmpeg -y -loglevel error -i "$IN" $VIDEO -an -movflags +faststart "$OUT"
  echo "No audio track, loudness skipped"
else
  # Two passes: measure first, then correct. One pass misjudges music with big quiet and loud parts.
  M=$(ffmpeg -hide_banner -i "$IN" -af "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
  get() { echo "$M" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
  LN="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true"
  # shellcheck disable=SC2086
  ffmpeg -y -loglevel error -i "$IN" $VIDEO -af "$LN" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
  ffmpeg -i "$OUT" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | sed "s/^ */Loudness: /"
fi

ffmpeg -y -loglevel error -ss "$AT" -i "$OUT" -frames:v 1 -q:v 2 "$BASE-poster.jpg"
echo "$OUT"; echo "$BASE-poster.jpg"
