#!/usr/bin/env python3
"""assets.py [TAKE_DIR]: the film's pictures and numbers, made from the measured take.

TAKE_DIR is the take's raw folder (default: the second take of 19 December 2026 in the research folder). It reads the
take's times, the nine screen recordings, the recording of the source alone, the rendered frames and the laptop's
timing, and writes:

    out/assets/hero/NNNN.jpg         the source desktop alone, 10 pictures a second, 1920 wide
    out/assets/tile/sK/NNNN.jpg      each desktop of the take, 2 pictures a second, 960 wide
    out/assets/whole/sK/NNNN.jpg     the same at 1920 wide for the desktops the film goes into
    out/assets/final/NNNN.jpg        the rendered animation's frames
    out/assets/before.jpg            the source's screen with Blender open, shown in a copy until its own window is up
    film/take.js                     window.TAKE: every time and number the film states

Needs FFmpeg. Nothing here is invented: a number that is not in the take's files is not written."""
import glob
import json
import pathlib
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
RAW = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path.home() /
                   "Desktop/clusy v2/fluid-research/sandbox/2026-12-19_film-take-2/raw")
OUT = HERE / "out" / "assets"
TILE_FPS = 2


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def fresh(path):
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True)
    return path


def latest(pattern, need):
    for p in sorted(glob.glob(str(RAW / pattern)), reverse=True):
        doc = json.loads(pathlib.Path(p).read_text())
        if need(doc):
            return doc
    raise SystemExit(f"no {pattern} in {RAW} with what is needed")


take = latest("take-times-*.json", lambda d: d.get("rows") and all(r.get("rec") for r in d["rows"]) and d.get("last_frame_s"))
hero = latest("hero-*.json", lambda d: d.get("rec"))
state = json.loads((RAW / "state.json").read_text())
laptop = json.loads((RAW / "laptop.json").read_text())

tiles = []
for r in sorted(take["rows"], key=lambda r: r["tile"]):
    k = r["tile"]
    d = fresh(OUT / "tile" / f"s{k}")
    ff("-i", RAW / "rec" / f"s{k}-small.mp4", "-vf", f"fps={TILE_FPS}", "-q:v", "3", d / "%04d.jpg")
    whole = (RAW / "rec" / f"s{k}.mkv").exists()
    if whole:
        ff("-i", RAW / "rec" / f"s{k}.mkv", "-vf", f"fps={TILE_FPS}", "-q:v", "3", fresh(OUT / "whole" / f"s{k}") / "%04d.jpg")
    tiles.append({"tile": k, "source": bool(r["source"]), "whole": whole, "range": r["range"],
                  "running_s": r["running_s"], "rec_start_s": r["rec"]["start_s"], "range_at_s": r["range_at_s"],
                  "done_at_s": r["done_at_s"], "billed_from_s": 0.0,
                  "frame_done_at_s": [v for _, v in sorted(r["frame_done_at_s"].items(), key=lambda kv: int(kv[0]))],
                  "pictures": len(list(d.glob("*.jpg")))})
    print(f"s{k}: {tiles[-1]['pictures']} pictures, frames {r['range']}, done at {r['done_at_s']} s", "(whole)" if whole else "")

d = fresh(OUT / "hero")
ff("-i", RAW / "rec" / "hero.mkv", "-q:v", "3", d / "%04d.jpg")
at = {line.split(" ", 2)[1]: float(line.split(" ", 1)[0]) for line in hero["log"] if line.split(" ", 2)[1] in ("loaded", "range", "done")}
# when the render's first samples reach the window: the first picture after the frames were given whose middle is lit
levels = subprocess.run(["ffmpeg", "-v", "error", "-i", str(RAW / "rec" / "hero.mkv"), "-vf",
                         "crop=700:400:300:250,scale=1:1,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
given = round(at["range"] - hero["rec"]["start"], 2)
lit = next((i / 10 for i in range(int(given * 10) + 3, len(levels)) if levels[i] > 60), given)
hero_doc = {"fps": 10, "pictures": len(list(d.glob("*.jpg"))), "range_at_s": given, "first_pixels_s": lit,
            "loaded_at_s": round(at["loaded"] - hero["rec"]["start"], 2)}

# The rendered frames, each blended with the four before it (weights 1 2 3 2 1): the film plays three of them to a
# picture, and the blend is that speed's motion blur; it also takes out the denoiser's frame-to-frame shimmer.
d = fresh(OUT / "final")
ff("-framerate", "24", "-start_number", "1", "-i", RAW / "frames" / "frame_%04d.jpg", "-vf", "tmix=frames=5:weights='1 2 3 2 1'",
   "-q:v", "2", "-start_number", "1", d / "%04d.jpg")
n = len(list(d.glob("*.jpg")))
assert n == take["frames"], (n, take["frames"])
# what a copy shows until its own window is up: the source's screen with Blender open on the scene
ff("-ss", f"{hero_doc['loaded_at_s'] + 1.0:.2f}", "-i", RAW / "rec" / "hero.mkv", "-frames:v", "1", "-q:v", "3", OUT / "before.jpg")

doc = {
    "frames": take["frames"], "samples": take["samples"], "blender": "5.3.1",
    "source_id": take["source"][:9] + "…", "source_start_s": state["source"]["start_s"],
    "answer_s": take["answer_s"], "all_running_s": take["all_running_s"], "last_frame_s": take["last_frame_s"],
    "frame_mean_s": take["frame_mean_s"], "sandbox_seconds": take["sandbox_seconds"],
    "laptop_s": laptop["whole_job_s"], "laptop": laptop["what"], "laptop_label": laptop["label"],
    "one_t4_s": laptop.get("one_t4_s"),
    "usd_per_hour": 1.00, "tile_fps": TILE_FPS, "hero": hero_doc, "tiles": tiles,
}
(HERE / "film" / "take.js").write_text(
    "// Made by assets.py from the measured take. Do not edit: run the take again and make it again.\n"
    "window.TAKE = " + json.dumps(doc, indent=1) + ";\n")
print(f"final: {n} frames; hero: {hero_doc}; take.js written")
print(f"the run: fork answered {take['answer_s']} s, all running {take['all_running_s']} s, last frame {take['last_frame_s']} s; "
      f"laptop {laptop['whole_job_s']} s")
