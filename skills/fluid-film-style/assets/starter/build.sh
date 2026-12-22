#!/bin/bash
# build.sh NAME: the film as an MP4 for X, YouTube, Reels and Shorts. Needs Node 20+, FFmpeg and `npm install` once.
#   ./build.sh racers                       out/racers-wide.mp4, 1920x1080
#   SHAPE=tall ./build.sh racers            out/racers-tall.mp4, 1080x1920
#   MUSIC=music/track.mp3 FROM=19.89 ...    the track from that second (beat 0 of the film); without MUSIC the film is silent
#   KEEP=1 ...                              the pictures that are already there;  ONLY="20-24 30-32": only those seconds again
set -eu
cd "$(dirname "$0")"
NAME=${1:?a name for the film}; SHAPE=${SHAPE:-wide}; export SHAPE
[ -n "${KEEP:-}" ] || node render.mjs frames ${ONLY:-}
FPS=$(node -e "global.window = global; require('./film/words.js'); console.log(FILM.fps)")
STOP=$(node -e "global.window = global; require('./film/words.js'); console.log(T.stop.toFixed(3))")
SOUND=(); CODEC=(-an)
if [ -n "${MUSIC:-}" ]; then
  FADE=$(echo "$STOP - 0.12" | bc -l)
  ffmpeg -nostdin -v error -y -ss "${FROM:-0}" -i "$MUSIC" -af "afade=t=in:d=0.02,apad=whole_dur=$STOP,atrim=0:$STOP,afade=t=out:st=$FADE:d=0.12" -ar 48000 out/music.wav
  SOUND=(-i out/music.wav); CODEC=(-c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11")
fi
FILM="out/$NAME-$SHAPE.mp4"
ffmpeg -nostdin -v error -y -framerate "$FPS" -i "out/frames/$SHAPE/%05d.png" ${SOUND[@]+"${SOUND[@]}"} -t "$STOP" \
  -c:v libx264 -preset slow -crf 17 -profile:v high -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 "${CODEC[@]}" -movflags +faststart "$FILM"
echo "$FILM"
