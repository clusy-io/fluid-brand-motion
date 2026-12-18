"""The look of the camera footage: levelling, framing and the grade. Used by build.py; the numbers
live in edl.json under "look".

Geometry. The camera stood still for the whole shoot (the background lines up to a hundredth of a
pixel between takes) but it was rolled about 2.6 degrees and pitched down a little, so the room's
verticals lean and converge. One projective warp per segment turns the picture level, takes the
convergence out, enlarges it just enough to hide the corners that turning exposes, and slides it so
his eyes sit at the same point of the frame in every segment. It is a single cubic resample.

Grade. One 3D lookup table takes the camera's YCbCr straight to graded RGB, so nothing is clipped on
the way: the camera records highlights above nominal white, and on his forehead the red channel runs
far past it. The table cools the white balance (the room's walls and his skin read yellow-orange),
rolls those highlights off, adds a little contrast and trims saturation. There are two tables per
segment: one for him, one for the room, which is a touch darker and quieter so he stands out from it.
A soft oval mask around his head and shoulders blends between them. Small per-segment exposure
trims even out how bright his face is (he leans in and out of the light between takes).
"""
import math
from pathlib import Path

import numpy as np

W, H = 1920, 1080
LUT_SIZE = 49


# ---- geometry ----------------------------------------------------------------------------------
def warp(look, eyes_src, zoom=None):
    """Where in the source each corner of the output frame samples from (top-left, top-right,
    bottom-left, bottom-right), for ffmpeg's perspective filter with sense=source."""
    th = math.radians(look["roll_deg"])
    k = math.radians(look["keystone_deg_per_1000px"]) / 1000
    zoom = zoom or look["zoom"]
    c = np.array([W / 2, H / 2])
    R = np.array([[math.cos(th), -math.sin(th)], [math.sin(th), math.cos(th)]])
    Q = R.T @ (np.array(eyes_src, float) - c)
    P = Q / (1 + k * Q[1])                      # his eyes in levelled, straightened coordinates
    out = []
    for o in ((0, 0), (W, 0), (0, H), (W, H)):
        q = (np.array(o, float) - np.array(look["eyes_at"], float)) / zoom + P
        out.append(c + R @ (q / (1 - k * q[1])))
    return out


def min_zoom(look, eyes_src, margin=2.0):
    """The smallest enlargement that keeps every output pixel inside the source picture."""
    lo, hi = 1.0, 1.6
    for _ in range(40):
        z = (lo + hi) / 2
        ok = all(margin <= x <= W - 1 - margin and margin <= y <= H - 1 - margin for x, y in warp(look, eyes_src, z))
        lo, hi = (lo, z) if ok else (z, hi)
    return hi


def perspective(look, eyes_src):
    pts = warp(look, eyes_src)
    for x, y in pts:
        if not (1 <= x <= W - 2 and 1 <= y <= H - 2):
            raise SystemExit(f'look: zoom {look["zoom"]} leaves a corner outside the picture for eyes {eyes_src}; '
                             f'it needs at least {min_zoom(look, eyes_src):.4f}')
    return "perspective=" + ":".join(f"x{i}={x:.4f}:y{i}={y:.4f}" for i, (x, y) in enumerate(pts)) + ":interpolation=cubic:sense=source"


# ---- grade -------------------------------------------------------------------------------------
def _knee(v, start):
    """Soft shoulder: identity up to `start`, then eases towards 1.0 and never passes it."""
    over = np.maximum(v - start, 0)
    return np.where(v > start, start + (1 - start) * (1 - np.exp(-over / (1 - start))), v)


def grade(y, cb, cr, g, exposure_stops, room):
    """Camera YCbCr (8-bit code values as floats, BT.709 limited range) -> graded R'G'B' in 0..1."""
    yy = (y - 16) / 219
    pb, pr = (cb - 128) / 224, (cr - 128) / 224
    rgb = np.stack([yy + 1.5748 * pr, yy - 0.1873 * pb - 0.4681 * pr, yy + 1.8556 * pb], -1)
    lin = np.clip(rgb, 0, None) ** 2.4
    lin = lin * np.array(g["white_balance"]) * 2.0 ** (exposure_stops + (g["room_stops"] if room else 0))
    v = lin ** (1 / 2.4)
    # highlights: half per channel (which lets a blown orange patch ease to a pale highlight), half by
    # scaling all three channels together (which keeps the hue of what was not blown)
    m = v.max(-1, keepdims=True)
    together = v * (_knee(m, g["shoulder_from"]) / np.maximum(m, 1e-6))
    v = 0.5 * _knee(v, g["shoulder_from"]) + 0.5 * together
    # contrast: steeper through the middle, gentler at both ends, so blacks and whites keep their detail
    v = v - g["contrast"] * np.sin(2 * np.pi * np.clip(v, 0, 1)) / (2 * np.pi)
    luma = (v * np.array([0.2126, 0.7152, 0.0722])).sum(-1, keepdims=True)
    sat = g["saturation"] * (g["room_saturation"] if room else 1)
    # skin: saturated oranges are pulled back a little more than everything else
    chroma = v - luma
    orange = np.clip((chroma[..., 0:1] - chroma[..., 2:3]) / 0.5, 0, 1)      # 0 for neutrals, 1 for strong orange/red
    v = luma + chroma * sat * (1 - g["orange_trim"] * orange)
    return np.clip(v, 0, 1)


def write_lut(path, g, exposure_stops, room):
    """A .cube table for ffmpeg's lut3d. Its "RGB" input is really the camera's planes relabelled
    (R = Cr, G = Y, B = Cb, see build.py), so the table does the YCbCr decode and the grade together."""
    n = LUT_SIZE
    axis = np.linspace(0, 255, n)
    b, gg, r = np.meshgrid(axis, axis, axis, indexing="ij")     # .cube order: red changes fastest, blue slowest
    out = grade(gg, b, r, g, exposure_stops, room).reshape(-1, 3)
    lines = [f"LUT_3D_SIZE {n}"] + [f"{p[0]:.6f} {p[1]:.6f} {p[2]:.6f}" for p in out]
    Path(path).write_text("\n".join(lines) + "\n")


def write_mask(path, look):
    """The soft oval that marks him out from the room: white over his head and shoulders, fading to
    black towards the edges of the frame. 16-bit greyscale PNG."""
    from PIL import Image
    m = look["grade"]["mask"]
    ex, ey = look["eyes_at"]
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.hypot((xs - ex - m["dx"]) / m["rx"], (ys - ey - m["dy"]) / m["ry"])
    t = np.clip((r - m["inner"]) / (m["outer"] - m["inner"]), 0, 1)
    a = 0.5 + 0.5 * np.cos(np.pi * t)
    Image.fromarray((a * 65535 + 0.5).astype(np.uint16)).save(path)
