#!/bin/sh
# build.sh [SCALE]: the whole film. Needs out/assets (the matches' pictures, cut by the research folder's cut.py),
# film/take.js (pick.py), Node 20+, FFmpeg and playwright-core (../fluid-sandbox/edit). SCALE 1 is 1920x1080.
set -eu
cd "$(dirname "$0")"
SCALE=${1:-1}
mkdir -p out
# the music: the track from 49.217 s (sixteen bars before the first film's cut) to its own last hit (music/CREDIT.md)
LEN=59.54
ffmpeg -v error -y -ss 49.217 -t $LEN -i music/swing-is-the-answer.mp3 -af "afade=t=in:d=0.02,apad=whole_dur=$LEN" -ar 48000 out/music.wav
node render.mjs frames "$SCALE"
NAME=out/fluid-sandboxes-quake-tournament-$([ "$SCALE" = 2 ] && echo 2160p || echo 1080p).mp4
ffmpeg -v error -y -framerate 30 -i out/frames/f_%05d.png -i out/music.wav -t $LEN \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
