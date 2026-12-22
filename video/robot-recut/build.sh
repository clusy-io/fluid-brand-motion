#!/bin/bash
# build.sh: the film, 60 frames a second: 1920x1080, or with SHAPE=tall 1080x1920. Needs out/assets (the shots, drawn in the sandbox by the research folder's
# viewer, and the desktop's recording), music/techno-fest-vibes.mp3, Node 20+, FFmpeg and playwright-core (../fluid-sandbox/edit).
set -eu
cd "$(dirname "$0")"
mkdir -p out
read -r FALL HUSH WALK OUTRO LAST STOP < <(node clock.mjs)
# "Techno Fest Vibes", 124 beats a minute, first beat at 0.054 s. The film begins at its bar 17 (32.957 s). While the field falls the track is dull (only its low
# part), silent for the last beat, and whole again where the field walks (its bar 24). From the end card on, its own last bars, so that the film ends on its last hit (123.925 s).
S=32.957; X=$(echo "123.925 - ($LAST - $OUTRO)" | bc -l)
t() { echo "$S + $1" | bc -l; }
ffmpeg -v error -y -i music/techno-fest-vibes.mp3 -filter_complex "
[0:a]atrim=$S:$(t $FALL),asetpts=PTS-STARTPTS,afade=t=in:d=0.02[a];
[0:a]atrim=$(t $FALL):$(t $HUSH),asetpts=PTS-STARTPTS,lowpass=f=260,lowpass=f=260,volume=1.25,afade=t=out:st=$(echo "$HUSH - $FALL - 0.05" | bc -l):d=0.05,apad=whole_dur=$(echo "$WALK - $FALL" | bc -l),atrim=0:$(echo "$WALK - $FALL" | bc -l)[b];
[0:a]atrim=$(t $WALK):$(echo "$S + $OUTRO + 0.012" | bc -l),asetpts=PTS-STARTPTS[c];
[0:a]atrim=$(echo "$X - 0.012" | bc -l),asetpts=PTS-STARTPTS[d];
[a][b][c]concat=n=3:v=0:a=1[e];[e][d]acrossfade=d=0.024:c1=tri:c2=tri,apad=whole_dur=$STOP,atrim=0:$STOP,afade=t=out:st=$(echo "$STOP - 0.5" | bc -l):d=0.5" -ar 48000 out/music.wav
# KEEP=1: the frames as they are; ONLY="20-24 30.5-33": those seconds drawn again, the rest kept
[ -n "${KEEP:-}" ] || WORKERS=${WORKERS:-6} node render.mjs frames 1 ${ONLY:-}
if [ "${SHAPE:-wide}" = tall ]; then F=frames_tall NAME=out/fluid-sandboxes-robot-vertical-1080x1920p60.mp4; else F=frames NAME=out/fluid-sandboxes-robot-${DRAFT:-draft1}-1080p60.mp4; fi
ffmpeg -v error -y -framerate 60 -i out/$F/f_%05d.png -i out/music.wav -t "$STOP" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
