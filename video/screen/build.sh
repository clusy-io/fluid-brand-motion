#!/bin/sh
# build.sh: the whole film. Needs out/assets (the recordings: the research folder's scripts/inside/make2.sh) and film/take.js
# (its scripts/recut.py), Node 20+, FFmpeg, Chrome (CHROME_PATH) and playwright-core in ../fluid-sandbox/edit. 1920x1080, 60 a second.
set -eu
cd "$(dirname "$0")"
FRAMES=out/frames FILM=out/film.mp4; [ "${SHAPE:-}" = tall ] && FRAMES=out/tall/frames FILM=out/film-tall.mp4   # SHAPE=tall: 1080x1920
mkdir -p out
# the music: from the track's beat 12 (counted from 60.009 s, 121 a minute); at the film's beat 42 it stops, eight beats of
# complete silence, and goes on from the same sample, so that the track's last hit falls on the film's beat 65
python3 - <<'PY'
import re, subprocess
B, T0, FADE, FF = 60 / 121, 60.009, 0.006, ["ffmpeg", "-hide_banner", "-nostats", "-y"]
a0, cut, end = T0 + 12 * B, T0 + 54 * B, T0 + 72 * B
part = lambda s, e, fin: f"[0:a]aresample=48000,atrim=start={s:.6f}:end={e:.6f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d={fin},afade=t=out:st={e - s - FADE:.6f}:d={FADE}"
g = f"{part(a0, cut, 0.02)}[a];anullsrc=r=48000:cl=stereo,atrim=duration={8 * B:.6f},asetpts=PTS-STARTPTS[q];{part(cut, end, FADE)}[b];[a][q][b]concat=n=3:v=0:a=1,apad=whole_dur={68 * B:.6f}[o]"
subprocess.run(FF + ["-v", "error", "-i", "music/ode-to-synths.mp3", "-filter_complex", g, "-map", "[o]", "-t", f"{68 * B:.6f}", "out/cut.wav"], check=True)
loud = lambda f: float(re.findall(r"I:\s+(-?[\d.]+) LUFS", subprocess.run(FF + ["-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
gain = 0.0                                                           # one gain for the whole film, so that the silence stays silent
for _ in range(3):
    if gain: print("loudness", loud("out/music.wav"))
    gain += -14 - (loud("out/music.wav") if gain else loud("out/cut.wav"))
    subprocess.run(FF + ["-v", "error", "-i", "out/cut.wav", "-af", f"volume={gain:.3f}dB,alimiter=limit=0.82:level=false:attack=2:release=40", "-ar", "48000", "out/music.wav"], check=True)
print("gain", round(gain, 2), "loudness", loud("out/music.wav"))
PY
LEN=$(python3 -c "print(round(68 * 60 / 121, 3))")
[ "${1:-}" = music ] && exit 0
rm -rf "$FRAMES"
WORKERS=${WORKERS:-6} node render.mjs frames 1
ffmpeg -v error -y -framerate 60 -i "$FRAMES/f_%05d.png" -i out/music.wav -t "$LEN" \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$FILM"
echo "$FILM"
