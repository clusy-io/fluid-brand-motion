#!/bin/sh
# build.sh: the film. Needs out/assets (the shots and the desktop's recording, made by the research folder's scripts),
# film/take.js (its numbers.py), Node 20+, FFmpeg and playwright-core (../fluid-sandbox/edit). 1920x1080, 60 frames a second.
set -eu
cd "$(dirname "$0")"
mkdir -p out
LEN=37.4
# the music: "Cat Walk" from a bar of its own to its last hit (music/CREDIT.md)
ffmpeg -nostdin -v error -y -ss 77.351 -t $LEN -i music/cat-walk.mp3 -af "afade=t=in:d=0.02,apad=whole_dur=$LEN,afade=t=out:st=36.7:d=0.7" -ar 48000 out/music.wav
# PARTS="26 37.4" draws only that stretch again and keeps the other frames
WORKERS=${WORKERS:-6} node render.mjs frames 1 ${PARTS:-}
NAME=out/fluid-sandboxes-parts-1080p.mp4
ffmpeg -nostdin -v error -y -framerate 60 -i out/frames/f_%05d.png -i out/music.wav -t $LEN \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
