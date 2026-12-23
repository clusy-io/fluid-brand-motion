#!/bin/sh
# build.sh wide|tall: the film in one shape. Needs ../l4-launch/out/assets (the 20 second film's shots; README.md), Node 20+, FFmpeg, Python with
# numpy, playwright-core (../fluid-sandbox/edit). PARTS="4 8" draws only those seconds again. MUSIC=sparta takes the second mix.
set -eu
cd "$(dirname "$0")"; export SHAPE=${1:-wide}; S=""; NAME=out/fluid-l4-launch-12s-v${V:-1}-1080p60.mp4; [ "$SHAPE" = tall ] && S=-tall && NAME=out/fluid-l4-launch-12s-v${V:-1}-vertical-1080x1920p60.mp4
M=${MUSIC:-drums}; [ "$M" = drums ] || NAME=${NAME%.mp4}-$M.mp4
[ -f out/music-$M.wav ] || ${PYTHON:-python3} mix.py $M
[ -n "${ONLYJOIN:-}" ] || WORKERS=${WORKERS:-6} node render.mjs frames 1 ${PARTS:-}
ffmpeg -nostdin -v error -y -framerate 60 -i out/frames$S/f_%05d.png -i out/music-$M.wav -t 12 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$NAME"
echo "$NAME"; ${PYTHON:-python3} check.py "$NAME"
