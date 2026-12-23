"""check.py FILM.mp4: does it flash? The relative luminance (WCAG) of every picture, whole and in 16 x 9 fields (upright 9 x 16). A flash is a pair of opposite
changes of a tenth or more of the full range where the darker of the two is under 0.8. Says the most in any one second for the whole picture, and for
the largest share of the picture that flashes together; more than three is too many. Then the light of each cut."""
import json, pathlib, re, subprocess, sys
import numpy as np
f = sys.argv[1]; w, h = (int(x) for x in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip().split(","))
W, H = (16, 9) if w > h else (9, 16)
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", f, "-vf", f"scale={W * 8}:{H * 8}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.uint8).reshape(-1, H * 8, W * 8, 3) / 255.0; x = np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4); y = x @ np.array([.2126, .7152, .0722])
fields = y.reshape(len(y), H, 8, W, 8).mean((2, 4)); mean = y.mean((1, 2))


def turns(s, d=.10):
    """The moments of the changes of d or more, each in the other direction than the one before."""
    out, lo, hi, way = [], s[0], s[0], 0
    for i, v in enumerate(s):
        if way >= 0 and hi - v >= d and v < .8: out.append(i); way = -1; lo = hi = v
        elif way <= 0 and v - lo >= d and lo < .8: out.append(i); way = 1; lo = hi = v
        lo, hi = min(lo, v), max(hi, v)
    return out


def worst(t, n=60):
    return max(((sum(a <= b < a + n for b in t), a / 60) for a in t), default=(0, 0))


t = turns(mean); n, a = worst(t); print(f"whole picture: {n} changes ({n / 2:.1f} flashes) in the worst second, from {a:.2f} s; all: {[round(i / 60, 2) for i in t]}")
F = np.zeros((len(y), H, W), bool)
for r in range(H):
    for c in range(W): F[turns(fields[:, r, c]), r, c] = True
best = []
for a in range(0, len(y) - 60, 3):
    k = F[a:a + 60].sum(0); best.append((float((k > 6).mean()), a / 60))        # more than three flashes there: more than six changes
print("share of the picture with more than three flashes in one second:", f"{max(best)[0]:.0%} at {max(best)[1]:.2f} s (a quarter is the limit)")
cuts = [float(eval(m)) for m in re.findall(r"\{ at: ([^,}]+?)[ ,}]*(?:,|\})", (pathlib.Path(__file__).parent / "film/cuts.js").read_text())]; shots = re.findall(r"shot: '(\w+)'", (pathlib.Path(__file__).parent / "film/cuts.js").read_text())
print("light of each cut:", " ".join(f"{a:.2f}:{s}:{mean[round(a * 60) + 1]:.2f}-{mean[min(len(mean), round(b * 60)) - 1]:.2f}" for a, b, s in zip(cuts, cuts[1:], shots)))
