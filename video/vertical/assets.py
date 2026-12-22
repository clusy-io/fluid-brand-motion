#!/usr/bin/env python3
"""assets.py swarm | model | quake IN: the upright films' pictures, made from the same recordings as the wide films'.

Run where the films are drawn (a sandbox), after the sources are put in IN; writes out/assets/<film>/. Needs FFmpeg.

swarm   IN/frames/frame_NNNN.jpg   the 144 rendered frames, 1920x1080
        IN/pics/...                the wide film's own pictures that this page asks for (need.mjs lists them): copied
        -> final/NNNN.jpg          the middle 607 x 1080 of each frame at 1080 x 1920, blended over five as in the wide film
model   IN/images/VIEW.jpg         the 22 finished pictures, 3840x2160
        IN/rec-gui.mkv             the source desktop's recording
        -> hero/, tile/VIEW.jpg    as the wide film's, the tiles cut to 692 x 332
        -> tall/VIEW.jpg           an upright 1215 x 2160 part of the four large pictures, at 1080 x 1920 (CUT says from where)
quake   IN/segments.json, IN/*.mkv the seconds of the matches' screen recordings that the films show (segments.py)
        -> .../main                the middle 607 x 1080 of the player's screen at 1080 x 1920, 60 a game second
        -> .../pip, .../a, .../b   the other player's screen, and the two of the introduction, whole
"""
import json
import pathlib
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
WHAT, IN = sys.argv[1], pathlib.Path(sys.argv[2])
OUT = HERE / "out" / "assets" / WHAT
TALL = "crop=608:1080,scale=1080:1920:flags=lanczos,setsar=1"       # (608: a picture's width is even; 1080 of the 1080.9 px it makes)
# where each large view's upright part begins, in pixels of the 3840-wide file: the island with its stools, the pink
# partitions, the pierced wall in its length, the blue rooms along the wall
CUT = {"c10": 1960, "c00": 20, "c08": 1200, "c45": 560}


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def fresh(path):
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True)
    return path


if WHAT == "swarm":
    for p in sorted((IN / "pics").rglob("*.jpg")):
        to = OUT / p.relative_to(IN / "pics")
        to.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(p, to)
    d = fresh(OUT / "final")
    ff("-framerate", "24", "-start_number", "1", "-i", IN / "frames" / "frame_%04d.jpg", "-vf", f"tmix=frames=5:weights='1 2 3 2 1',{TALL}",
       "-q:v", "1", "-qmin", "1", "-start_number", "1", d / "%04d.jpg")
    assert len(list(d.glob("*.jpg"))) == 144
elif WHAT == "model":
    hero = fresh(OUT / "hero")
    ff("-t", 40, "-i", IN / "rec-gui.mkv", "-vf", "fps=12,scale=1920:1080:flags=lanczos", "-q:v", 2, hero / "%04d.jpg")
    tile, tall = fresh(OUT / "tile"), fresh(OUT / "tall")
    for p in sorted((IN / "images").glob("*.jpg")):
        ff("-i", p, "-vf", "scale=692:-2:flags=lanczos,crop=692:332", "-q:v", 2, tile / p.name)
    for view, x in CUT.items():
        ff("-i", IN / "images" / f"{view}.jpg", "-vf", f"crop=1216:2160:{x}:0,scale=1080:1920:flags=lanczos,setsar=1", "-q:v", 1, "-qmin", 1, tall / f"{view}.jpg")
    assert len(list(tile.glob("*.jpg"))) == 22
elif WHAT == "quake":
    for s in json.loads((IN / "segments.json").read_text()):
        d = fresh(OUT / s["dir"])
        big = s["dir"].endswith("/main")
        size = TALL if big else f"scale={s['w']}:{s['h']}:flags=lanczos"
        # (as the research folder's cut.py: a recording runs at the wall clock's speed, the game ran ten times slower)
        ff("-ss", f"{s['at']:.3f}", "-t", f"{s['dur']:.3f}", "-i", IN / s["file"], "-vf", f"setpts=PTS/{1 / s['scale']:g},fps={s['fps']},{size}",
           "-frames:v", s["frames"], "-q:v", 2, "-start_number", 1, d / "%04d.jpg")
        n = len(list(d.glob("*.jpg")))
        print(s["dir"], n, "of", s["frames"], "" if n == s["frames"] else "SHORT", flush=True)
print(WHAT, "ready:", OUT)
