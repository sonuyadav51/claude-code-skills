#!/bin/sh
# Contact sheet: N evenly spaced frames from a video in one image, to check every scene at a glance.
# Usage: sh contact-sheet.sh video.mp4 [frames=12] [out=video-sheet.jpg]
set -e
IN="$1"; N="${2:-12}"; OUT="${3:-${IN%.*}-sheet.jpg}"
[ -f "$IN" ] || { echo "Usage: sh contact-sheet.sh video.mp4 [frames] [out.jpg]"; exit 1; }
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$IN")
H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$IN")
COLS=4; [ "$H" -gt "$W" ] && COLS=6
ROWS=$(( (N + COLS - 1) / COLS ))
FPS=$(python3 -c "print($N / $DUR)")
ffmpeg -y -loglevel error -i "$IN" -vf "fps=$FPS,scale=480:-1,tile=${COLS}x${ROWS}:padding=6:color=white" -frames:v 1 "$OUT"
echo "$OUT ($N frames over ${DUR}s)"
