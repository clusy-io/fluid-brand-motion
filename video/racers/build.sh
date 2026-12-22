#!/bin/bash
# build.sh: the film, 1920x1080, 60 frames a second; SHAPE=tall bash build.sh: the tall one, 1080x1920, from out/assets-tall. Needs out/assets (the race, drawn in the sandbox by the research
# folder's viewer), film/take.js, Node 20+, FFmpeg and playwright-core (../fluid-sandbox/edit).
set -eu
cd "$(dirname "$0")"
mkdir -p out
read -r STOP OUTRO < <(node clock.mjs)
# "Techno Fights": from 19.886 s of the track; from the end card on, its own last bars, so that the film ends on its last hit
END=${MUSIC_END:-104.87}
CUT=$(echo "19.886 + $OUTRO + 0.012" | bc -l)
FROM=$(echo "$END - ($STOP - 0.34 - $OUTRO) - 0.012" | bc -l)
FADE=$(echo "$STOP - 0.12" | bc -l)
ffmpeg -v error -y -i music/techno-fights.mp3 -filter_complex "[0:a]atrim=19.886:$CUT,asetpts=PTS-STARTPTS[a];[0:a]atrim=$FROM,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=0.024:c1=tri:c2=tri,afade=t=in:d=0.02,apad=whole_dur=$STOP,atrim=0:$STOP,afade=t=out:st=$FADE:d=0.12" -ar 48000 out/music.wav
# KEEP=1: the frames as they are; ONLY="20-24 30.5-33": those seconds drawn again, the rest kept
[ -n "${KEEP:-}" ] || WORKERS=${WORKERS:-6} node render.mjs frames 1 ${ONLY:-}
NAME=out/fluid-sandboxes-racers-${DRAFT:-draft1}-1080p.mp4; [ "${SHAPE:-}" != tall ] || NAME=out/fluid-sandboxes-racers-vertical-1080x1920p60.mp4
ffmpeg -v error -y -framerate 60 -i out/frames/f_%05d.png -i out/music.wav -t "$STOP" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
