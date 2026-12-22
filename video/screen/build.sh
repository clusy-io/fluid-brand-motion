#!/bin/sh
# build.sh: the whole film. Needs out/assets and film/take.js (the research folder's takes.py and takejs.py make them),
# Node 20+, FFmpeg, Chrome (CHROME_PATH) and playwright-core in ../fluid-sandbox/edit. 1920x1080, 60 frames a second.
set -eu
cd "$(dirname "$0")"
mkdir -p out
BEATS=${BEATS:-77}
LEN=$(python3 -c "print(round($BEATS * 60 / 121, 3))")
ffmpeg -v error -y -ss 58.026 -t "$LEN" -i music/ode-to-synths.mp3 -af "afade=t=in:d=0.02,apad=whole_dur=$LEN" -ar 48000 out/music.wav
rm -rf out/frames
WORKERS=${WORKERS:-6} node render.mjs frames 1
ffmpeg -v error -y -framerate 60 -i out/frames/f_%05d.png -i out/music.wav -t "$LEN" \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart out/film.mp4
echo out/film.mp4
