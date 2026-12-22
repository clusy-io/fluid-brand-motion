"""check.py FILM.mp4 [SHEET.jpg]: does it flash, is it silent where it should not be, and a contact sheet to look at.

A flash is a pair of opposite changes of a tenth or more of the full range of light, where the darker one is under 0.8 (WCAG 2.3.1). More
than three in any one second, over a quarter of the picture or more, is too many: people with epilepsy watch films too, and the platforms
have the same rule. Needs numpy and FFmpeg.   uv run --with numpy python check.py out/film-wide.mp4 out/sheet.jpg
"""
import json
import subprocess
import sys

import numpy as np

film = sys.argv[1]
info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", film], capture_output=True, text=True, check=True).stdout)
video = next(s for s in info["streams"] if s["codec_type"] == "video")
w, h = video["width"], video["height"]
a, b = map(int, video["r_frame_rate"].split("/"))
fps, seconds = a / b, float(info["format"]["duration"])
W, H = (16, 9) if w > h else (9, 16)
print(f"{w}x{h}, {fps:g} pictures a second, {seconds:.2f} s, {int(info['format']['size']) / 1e6:.1f} MB")

raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", film, "-vf", f"scale={W * 8}:{H * 8}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.uint8).reshape(-1, H * 8, W * 8, 3) / 255.0
light = np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4) @ np.array([0.2126, 0.7152, 0.0722])
fields = light.reshape(len(light), H, 8, W, 8).mean((2, 4))


def turns(s, d=0.10):
    """The moments of the changes of d or more, each the other way than the one before."""
    out, lo, hi, way = [], s[0], s[0], 0
    for i, v in enumerate(s):
        if way >= 0 and hi - v >= d and v < 0.8:
            out.append(i); way = -1; lo = hi = v
        elif way <= 0 and v - lo >= d and lo < 0.8:
            out.append(i); way = 1; lo = hi = v
        lo, hi = min(lo, v), max(hi, v)
    return out


second = round(fps)
flips = np.zeros((len(light), H, W), bool)
for r in range(H):
    for c in range(W):
        flips[turns(fields[:, r, c]), r, c] = True
worst = max(((float((flips[i:i + second].sum(0) > 6).mean()), i / fps) for i in range(0, max(1, len(light) - second), 3)), default=(0.0, 0.0))
print(f"flashes: {worst[0]:.0%} of the picture has more than three in one second, at {worst[1]:.2f} s (a quarter is the limit): {'TOO MANY' if worst[0] >= 0.25 else 'fine'}")

still = np.abs(fields - fields[-1]).max((1, 2)) < 0.02  # (as the last picture is, but for what compressing it moves)
print(f"the last picture stands still for {(len(still) - (np.flatnonzero(~still)[-1] + 1 if (~still).any() else 0)) / fps:.1f} s (an end card needs two or more)")

if any(s["codec_type"] == "audio" for s in info["streams"]):
    said = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", film, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr[-700:]
    print("sound:", said.rsplit("I:", 1)[1].split("LUFS")[0].strip(), "LUFS (about -14), peak", said.rsplit("Peak:", 1)[1].split("dBFS")[0].strip(), "dBFS (under -1)")
else:
    print("sound: none")

if len(sys.argv) > 2:
    columns = 4 if w > h else 8
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", film, "-vf", f"fps=16/{seconds},scale={480 if w > h else 270}:-1,tile={columns}x{16 // columns}:padding=6", "-frames:v", "1", sys.argv[2]], check=True)
    print("contact sheet:", sys.argv[2])
