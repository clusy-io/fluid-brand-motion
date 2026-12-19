#!/bin/sh
# build.sh [SCALE]: the whole film. Music, every frame, then one MP4. SCALE 1 is 1920x1080 (default), 2 is 3840x2160.
# Needs Node 20+, Python 3 with numpy, FFmpeg, and the Sandbox film's packages: (cd ../fluid-sandbox/edit && npm ci).
set -eu
cd "$(dirname "$0")"
SCALE=${1:-1}
mkdir -p out
python3 music.py out/music.wav
node render.mjs frames "$SCALE"
NAME=out/fluid-desktops-swarm-$([ "$SCALE" = 2 ] && echo 2160p || echo 1080p).mp4
ffmpeg -v error -y -framerate 24 -i out/frames/f_%05d.png -i out/music.wav -t 30.0 \
  -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
