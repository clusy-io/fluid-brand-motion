#!/bin/sh
# build.sh: the film, 1920x1080, 60 pictures a second; SHAPE=tall sh build.sh: the tall one, 1080x1920, same sound. Needs film/take.js, out/assets/desk (the recorded desktop), Node 20+,
# FFmpeg and a browser on a GPU (CHROME_PATH, CHROME_ARGS).
set -eu
cd "$(dirname "$0")"; mkdir -p out
[ "${1:-}" = mux ] || node render.mjs frames 1
# the music: "The Snail" (music/CREDIT.md), a waltz at 129 beats a minute. From its beat 83 (the band comes in 10 bars
# later, on the flight over the wall) to beat 137, then its own ending from beat 374: the same bar of the same phrase, cut on the one.
ffmpeg -v error -y -i music/the-snail.mp3 -filter_complex \
 "[0:a]atrim=39.023:64.150,asetpts=PTS-STARTPTS,afade=t=in:d=0.03[a];[0:a]atrim=174.353:186,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=0.03:c1=tri:c2=tri,aresample=48000[m]" -map "[m]" out/music.wav
LEN=$(node -e "const s=require('fs').readFileSync('film/film.js','utf8');console.log(((24*3*60/129)+Number(s.match(/RING = ([0-9.]+)/)[1])).toFixed(3))")
OUT=out/fluid-sandboxes-chess-1080p.mp4; [ "${SHAPE:-}" != tall ] || OUT=out/fluid-sandboxes-chess-vertical-1080x1920p60.mp4
# one gain for the whole track, to -14 LUFS (nothing is squeezed), and a ceiling at -1.5 dB
I=$(ffmpeg -hide_banner -t "$LEN" -i out/music.wav -af ebur128 -f null - 2>&1 | awk '/^ *I:/ {v=$2} END {print v}')
GAIN=$(node -e "console.log((-14-($I)).toFixed(2))"); echo "music $I LUFS, gain $GAIN dB, film $LEN s"
ffmpeg -v error -y -framerate 60 -i out/frames/f_%05d.jpg -i out/music.wav -t "$LEN" -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -profile:v high \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -af "volume=${GAIN}dB,alimiter=limit=0.84:level=false,afade=t=out:st=$(node -e "console.log(($LEN-0.5).toFixed(2))"):d=0.5" -movflags +faststart $OUT
ls -la $OUT
