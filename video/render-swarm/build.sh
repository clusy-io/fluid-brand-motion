#!/bin/sh
# build.sh [SCALE]: the whole film. Pictures from the take, music, every frame, then one MP4.
# SCALE 1 is 1920x1080 (default), 2 is 3840x2160. Needs Node 20+, Python 3, FFmpeg, and the Sandbox film's packages:
# (cd ../fluid-sandbox/edit && npm ci).
set -eu
cd "$(dirname "$0")"
SCALE=${1:-1}
mkdir -p out
[ -d out/assets/final ] || python3 assets.py
# the music: 33 s of the track from 1:36.00, its own ending kept (music/CREDIT.md)
ffmpeg -v error -y -ss 96.0 -t 33.0 -i music/swing-has-swung.mp3 -af "afade=t=in:d=0.02,afade=t=out:st=32.35:d=0.6" -ar 48000 out/music.wav
node render.mjs frames "$SCALE"
NAME=out/fluid-sandboxes-render-swarm-$([ "$SCALE" = 2 ] && echo 2160p || echo 1080p).mp4
ffmpeg -v error -y -framerate 24 -i out/frames/f_%05d.png -i out/music.wav -t 33.0 \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
