#!/bin/sh
# build.sh: the film. Needs out/assets (the footage's pictures, made by the research folder's film.py cut), film/take.js,
# Node 20+, FFmpeg and playwright-core (../fluid-sandbox/edit). 1920x1080, 60 frames a second; SHAPE=tall: 1080x1920, the same clock and music.
set -eu
cd "$(dirname "$0")"
mkdir -p out
LEN=35.0
# the music: "Dirty Thinkin'" from a bar of its own to its last hit (music/CREDIT.md)
ffmpeg -nostdin -v error -y -ss 52.377 -t $LEN -i music/dirty-thinkin.mp3 -af "afade=t=in:d=0.02,apad=whole_dur=$LEN,afade=t=out:st=34.6:d=0.4" -ar 48000 out/music.wav
# PARTS="26 39.7" draws only that stretch again and keeps the other frames
WORKERS=${WORKERS:-6} node render.mjs frames 1 ${PARTS:-}
FRAMES=out/frames NAME=out/fluid-sandboxes-maze-1080p.mp4
[ "${SHAPE:-}" = tall ] && FRAMES=out/tall/frames NAME=out/fluid-sandboxes-maze-vertical-1080x1920p60.mp4
ffmpeg -nostdin -v error -y -framerate 60 -i $FRAMES/f_%05d.png -i out/music.wav -t $LEN \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
