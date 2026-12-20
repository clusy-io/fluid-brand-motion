#!/bin/sh
# build.sh: one film. With EP unset, the one-minute film; with EP=sf1 | sf2 | final, that match's own film.
# Needs out/assets (the matches' pictures, cut by the research folder's cut.py), film/take.js (pick.py), Node 20+,
# FFmpeg and playwright-core (../fluid-sandbox/edit). 1920x1080, 60 frames a second.
set -eu
cd "$(dirname "$0")"
mkdir -p out
# the music: "Swing is the Answer" from a bar of its own to its last hit (music/CREDIT.md); take.js says from where
read LEN START <<X
$(node -e "global.window={};eval(require('fs').readFileSync('film/take.js','utf8').replace('const K0','var K0'));const e=process.env.EP;console.log(e?K0.ep_length[e]:K0.length_s, e?K0.ep_music[e]:K0.music_start)")
X
ffmpeg -v error -y -ss "$START" -t "$LEN" -i music/swing-is-the-answer.mp3 -af "afade=t=in:d=0.02,apad=whole_dur=$LEN" -ar 48000 out/music.wav
rm -rf out/frames
WORKERS=${WORKERS:-6} node render.mjs frames 1
NAME=out/fluid-sandboxes-quake-${EP:+episode-}${EP:-tournament}-1080p60.mp4
ffmpeg -v error -y -framerate 60 -i out/frames/f_%05d.png -i out/music.wav -t "$LEN" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -movflags +faststart "$NAME"
echo "$NAME"
