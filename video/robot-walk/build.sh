#!/bin/sh
# build.sh [SCALE]: the whole film. Pictures from the take, music, every frame, then one MP4.
# SCALE 1 is 1920x1080 (default), 2 is 3840x2160. Needs Node 20+, Python 3, FFmpeg, and the Sandbox film's packages:
# (cd ../fluid-sandbox/edit && npm ci). RAW names the take's raw folder for assets.py when it is not the default.
set -eu
cd "$(dirname "$0")"
SCALE=${1:-1}
mkdir -p out
[ -d out/assets/final ] || python3 assets.py ${RAW:+"$RAW"}
# the music: the track from 1:05.22 (four bars before the first film's cut) to its own last hit, then quiet under the
# lockup (music/CREDIT.md)
LEN=39.83
ffmpeg -v error -y -ss 65.217 -t $LEN -i music/swing-is-the-answer.mp3 -af "afade=t=in:d=0.02,apad=whole_dur=$LEN" -ar 48000 out/music.wav
node render.mjs frames "$SCALE"
NAME=out/fluid-sandboxes-robot-walk-$([ "$SCALE" = 2 ] && echo 2160p || echo 1080p).mp4
ffmpeg -v error -y -framerate 24 -i out/frames/f_%05d.png -i out/music.wav -t $LEN \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
