#!/usr/bin/env python3
"""assets.py [RAW_DIR]: the film's pictures and numbers, made from the measured run.

RAW_DIR is the run's raw folder (default: the run of 20 December 2026 in the research folder). It reads
run-swarm.json (22 sandboxes, one view each: every sandbox's own clock at its start and its end), run-baseline.json
(one sandbox, the same 22 views in turn), images/VIEW.jpg (each sandbox's finished 3840 x 2160 picture),
footage/rec-gui.mkv with rec-gui.times.txt (the source desktop: the model open in Blender, then one view rendered in
the window) and film.json (which four pictures are shown large), and writes:

    out/assets/hero/NNNN.jpg     the source desktop, 12 pictures a second, 1920 wide
    out/assets/tile/VIEW.jpg     each finished picture, 576 wide, for the wall
    out/assets/big/VIEW.jpg      each finished picture, 1920 wide
    film/take.js                 window.TAKE: every time and number the film states

Only processing is timed: a sandbox's clock from the moment Blender is started to its last picture written (the
model's load included). Starts and forks are not in either figure. Needs FFmpeg. Nothing here is invented: a number
that is not in the run's files is not written."""
import json
import pathlib
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
DRAFT = "--draft" in sys.argv          # for a preview while the baseline still runs: its end is estimated and marked
sys.argv = [x for x in sys.argv if x != "--draft"]
RAW = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path.home() /
                   "Desktop/clusy v2/fluid-research/sandbox/2026-12-20_rhino-render/raw")
OUT = HERE / "out" / "assets"
HERO_FPS, HERO_S = 12, 40


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def fresh(path):
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True)
    return path


swarm = json.loads((RAW / "run-swarm.json").read_text())
base = json.loads((RAW / "run-baseline.json").read_text())
film = json.loads((RAW / "film.json").read_text())
rows = swarm["rows"]
assert len(rows) == 22 and all(r.get("t_end") for r in rows), "the 22 sandboxes have not all ended"
if DRAFT and not base.get("t_end"):
    got = [r["render_s"] for r in base["results"]]
    base["t_end"] = base["t_start"] + base["results"][0]["import_s"] + sum(got) + (22 - len(got)) * sum(got[1:]) / max(1, len(got) - 1)
    base["results"] += [base["results"][-1]] * (22 - len(got))
else:
    DRAFT = False
assert base.get("t_end") and len(base["results"]) == 22, "the baseline has not ended: 22 views in turn on one T4"
t0 = min(r["t_start"] for r in rows)
tiles = [{"view": r["view"], "name": f"view {i + 1:02d}", "source": i == 0,
          "start_s": round(r["t_start"] - t0, 2), "done_s": round(r["t_end"] - t0, 1),
          "render_s": r["results"][0]["render_s"], "load_s": r["results"][0]["import_s"]} for i, r in enumerate(rows)]
swarm_s = round(max(r["t_end"] for r in rows) - t0, 1)
one_gpu_s = round(base["t_end"] - base["t_start"], 1)
done = sorted(t["done_s"] for t in tiles)
# the wall is a time-lapse in three speeds: fast to just before the first picture, slow while most arrive, fast to the last
late = [d for d in done if d > done[0] + 0.6 * (swarm_s - done[0])]            # the stragglers, if any
mid_end = (done[-len(late) - 1] if late else done[-1]) + 3
lapse = [[0.0, 0.0], [1.5, done[0] - 6], [5.2 if late else 6.0, mid_end]] + ([[6.0, swarm_s]] if late else [])

times = (RAW / "footage" / "rec-gui.times.txt").read_text().split()
rec_start = float(times[1])
asked = next(float(l.split()[0]) for l in (RAW / "footage" / "rec-gui.times.txt").read_text().splitlines() if "render asked" in l)
hero = fresh(OUT / "hero")
ff("-t", HERO_S, "-i", RAW / "footage" / "rec-gui.mkv", "-vf", f"fps={HERO_FPS},scale=1920:1080:flags=lanczos", "-q:v", 2, hero / "%04d.jpg")
for name, wide in (("tile", 576), ("big", 1920)):
    to = fresh(OUT / name)
    for t in tiles:
        ff("-i", RAW / "images" / f"{t['view']}.jpg", "-vf", f"scale={wide}:-2:flags=lanczos", "-q:v", 2, to / f"{t['view']}.jpg")

r0 = rows[0]["results"][0]
take = {
    **({"draft": "the one-GPU time is an estimate: the baseline had not ended"} if DRAFT else {}),
    "model": "an architect's Rhino model, converted to one mesh", "triangles": r0["triangles"],
    "size": r0["size"], "samples": r0["samples"], "device": r0["device"], "usd_per_hour": 1.0,
    "swarm_s": swarm_s, "one_gpu_s": one_gpu_s,
    "one_gpu_views_s": [r["render_s"] for r in base["results"]], "one_gpu_load_s": base["results"][0]["import_s"],
    "sandbox_seconds": round(sum(r["t_end"] - r["t_start"] for r in rows)),
    "lapse": [[a, round(b, 1)] for a, b in lapse],
    "hero": {"fps": HERO_FPS, "pictures": len(list(hero.glob("*.jpg"))), "desk_at_s": film["desk_at_s"],
             "job_at_s": film["job_at_s"], "render_asked_s": round(asked - rec_start, 2)},
    "show": film["show"],
    "tiles": tiles,
}
(HERE / "film" / "take.js").write_text("// Made by assets.py from the measured run. Do not edit: run it again and make it again.\nwindow.TAKE = "
                                       + json.dumps(take, indent=1) + ";\n")
print(json.dumps({k: take[k] for k in ("triangles", "size", "samples", "swarm_s", "one_gpu_s", "sandbox_seconds", "lapse")}))
print("speed-up", round(one_gpu_s / swarm_s, 2), "| pictures:", take["hero"]["pictures"], "hero,", len(tiles), "views")
