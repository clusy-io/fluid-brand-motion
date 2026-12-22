#!/bin/sh
# build.sh: the film. Needs out/assets (the shots and the desktop's recording, made by the research folder's scripts),
# film/take.js (its numbers.py), Node 20+, FFmpeg and playwright-core (../fluid-sandbox/edit). 1920x1080, 60 frames a second.
set -eu
cd "$(dirname "$0")"
mkdir -p out
LEN=32.2
# SHAPE=tall: the same film upright, 1080x1920
E=''; NAME=out/fluid-sandboxes-parts-recut1-1080p.mp4
[ "${SHAPE:-}" != tall ] || { E=-tall; NAME=out/fluid-sandboxes-parts-vertical-1080x1920p60.mp4; }
# the music: "Cat Walk" from the beat before a bar of its own to its last hit (music/CREDIT.md)
CUT="afade=t=in:d=0.02,apad=whole_dur=$LEN,afade=t=out:st=31.4:d=0.8"
I=$(ffmpeg -nostdin -hide_banner -ss 82.4275 -t $LEN -i music/cat-walk.mp3 -af "$CUT,ebur128" -f null - 2>&1 | grep 'I:' | tail -1 | awk '{print $2}')
GAIN=$(awk -v i="$I" 'BEGIN{print -14 - i}')                                  # one gain for the whole piece: -14 LUFS, peaks held at -1.5 dB
ffmpeg -nostdin -v error -y -ss 82.4275 -t $LEN -i music/cat-walk.mp3 -af "$CUT,volume=${GAIN}dB,alimiter=limit=0.84:level=false" -ar 48000 out/music.wav
# PARTS="26 38" draws only that stretch again and keeps the other frames
WORKERS=${WORKERS:-6} node render.mjs frames 1 ${PARTS:-}
ffmpeg -nostdin -v error -y -framerate 60 -i "out/frames$E/f_%05d.png" -i out/music.wav -t $LEN \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$NAME"
echo "$NAME"
