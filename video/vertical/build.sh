#!/bin/sh
# build.sh: one upright film, 1080 x 1920. FILM=swarm | model | quake | episode (with EP=sf1 | sf2 | final).
# Every picture is drawn, then joined with the wide film's own sound, copied bit for bit: SOUND names its .m4a
# (ffmpeg -i WIDE.mp4 -vn -c:a copy X.m4a). Needs out/assets/<film> (assets.py), Node 20+, FFmpeg and playwright-core.
set -eu
cd "$(dirname "$0")"
case "$FILM" in
  swarm)   NAME=render-swarm FPS=24 LEN=34.5 CRF=16 ;;
  model)   NAME=model-render FPS=24 LEN=39.83 CRF=16 ;;
  quake)   NAME=quake-tournament FPS=60 LEN=59.54 CRF=17 ;;
  episode) NAME=quake-episode-$EP FPS=60 LEN=35.537 CRF=17 ;;
esac
DIR=out/$FILM${EP:+-$EP}
OUT=out/fluid-sandboxes-$NAME-vertical-1080x1920p$FPS.mp4
[ -s "$SOUND" ] || { echo "SOUND is missing: $SOUND"; exit 2; }
# FROM and TO (seconds): only those pictures are drawn again
WORKERS=${WORKERS:-6} node render.mjs frames ${FROM:-} ${TO:-}
ffmpeg -v error -y -framerate $FPS -i "$DIR/frames/f_%05d.png" -i "$SOUND" -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a copy -movflags +faststart "$OUT"
echo "$OUT"
