#!/usr/bin/env python3
"""assets.py [TAKE_DIR]: the film's pictures and numbers, made from the measured take.

TAKE_DIR is the take's raw folder (default: the take of 19 December 2026 in the research folder). It reads the take's
record (take-*.json, state.json), every sandbox's iteration log and rollout clips (swarm/sK/), the recording of the
source desktop (rec/hero.mkv) and film.json (which stages the wall shows, and the policy shown walking), and writes:

    out/assets/hero/NNNN.jpg            the source desktop, 24 pictures a second, 1920 wide
    out/assets/tile/sK/STAGE/NNNN.jpg   each sandbox's rollout at each stage, 25 pictures a second, 960 wide
    out/assets/whole/sK/STAGE/NNNN.jpg  the same at 1920 wide for the sandbox the film goes into
    out/assets/final/NNNN.jpg           that sandbox's last policy walking, 1920 wide
    out/assets/trio/sK/NNNN.jpg         the forks shown walking large: an upright cut of each one's last policy
    film/take.js                        window.TAKE: every time and number the film states

A rollout is filmed at 50 pictures a second; every second one is kept and the film plays one to a frame (24 a second:
4% under the robot's own speed). Needs FFmpeg. Nothing here is invented: a number that is not in the take's files is
not written."""
import glob
import json
import pathlib
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
RAW = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path.home() /
                   "Desktop/clusy v2/fluid-research/sandbox/2026-12-19_robot-walk/raw")
OUT = HERE / "out" / "assets"
ENVS, STEPS = 4096, 24


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def fresh(path):
    shutil.rmtree(path, ignore_errors=True)
    path.mkdir(parents=True)
    return path


def pictures(clip, to, start, count, width):
    """COUNT pictures of CLIP from its picture START (25 a second: every second one of the clip's 50)."""
    d = fresh(to)
    ff("-i", clip, "-vf", f"select='not(mod(n\\,2))*gte(n\\,{2 * start})*lt(n\\,{2 * (start + count)})',scale={width}:-2",
       "-vsync", "0", "-q:v", "3", "-start_number", "1", d / "%04d.jpg")
    n = len(list(d.glob("*.jpg")))
    assert n == count, (clip, n, count)
    return n


take = json.loads(pathlib.Path(sorted(glob.glob(str(RAW / "take-*.json")))[-1]).read_text())
state = json.loads((RAW / "state.json").read_text())
film = json.loads((RAW / "film.json").read_text())
END, t_ask = film["end_iteration"], take["t_ask"]


def iters(k):
    out = {}
    for line in (RAW / "swarm" / f"s{k}" / "iters.log").read_text().splitlines():
        w = line.split()
        if len(w) == 2:
            out.setdefault(int(w[1]), float(w[0]))
    return out


src = next(t for t in state["tiles"] if t.get("source"))
at_src = iters(src["tile"])
t0 = at_src[0]
trunk_s = t_ask - t0
ends = {t["tile"]: iters(t["tile"])[END] for t in state["tiles"]}
branch_src_s = ends[src["tile"]] - t_ask
run_s = ends[src["tile"]] - t0
swarm_s = max(ends.values()) - t0
one_gpu_s = trunk_s + len(ends) * branch_src_s          # one T4: the shared start once, then the nine branches in turn
one_gpu_scratch_s = len(ends) * run_s                    # one T4: nine whole runs in turn
sandbox_seconds = trunk_s + sum(v - t_ask for v in ends.values())
fork_it = take["iteration_at_ask"]
steps_per_s = ENVS * STEPS * (END - fork_it - 1) / (ends[src["tile"]] - at_src[fork_it + 1])

stages = []
for i, n in enumerate(film["stages"]):
    stages.append({"it": n, "at_s": round(at_src[n] - t0, 1), "from": film["stage_from"][i], "pictures": film["stage_pictures"][i]})
tiles = []
for t in sorted(state["tiles"], key=lambda t: t["tile"]):
    k = t["tile"]
    big = k == film["winner"]
    stats = []
    for i, st in enumerate(stages):
        clip = RAW / "swarm" / f"s{k}" / "film" / f"{st['it']:05d}.mp4"
        pictures(clip, OUT / "tile" / f"s{k}" / str(i), st["from"], st["pictures"], 960)
        if big:
            pictures(RAW / "swarm" / f"s{k}" / "hd" / f"{st['it']:05d}.mp4", OUT / "whole" / f"s{k}" / str(i), st["from"], st["pictures"], 1920)
        d = json.loads(clip.with_suffix(".json").read_text())
        stats.append({"it": st["it"], "went_m": d["went_m"], "upright_s": d["upright_s"]})
    last = json.loads((RAW / "swarm" / f"s{k}" / "film" / f"{film['final_iteration']:05d}.json").read_text())
    tiles.append({"tile": k, "name": t["name"], "idea": t["idea"], "weights": t["weights"], "source": bool(t.get("source")),
                  "stages": stats, "last": {"it": film["final_iteration"], "went_m": last["went_m"], "upright_s": last["upright_s"], "speed_m_s": round(last["went_m"] / last["seconds"], 2)},
                  "end_at_s": round(ends[k] - t0, 1)})
    print(f"s{k} {t['name']}: " + ", ".join(f"{s['it']}: {s['went_m']} m, up {s['upright_s']} s" for s in stats), "(whole)" if big else "")

w = film["winner"]
fin = RAW / "swarm" / f"s{w}" / "final" / f"{film.get('final_clip', film['final_iteration']):05d}.mp4"
d = fresh(OUT / "final")
ff("-i", fin, "-vf", "select='not(mod(n\\,2))'", "-vsync", "0", "-q:v", "2", "-start_number", "1", d / "%04d.jpg")
final_n = len(list(d.glob("*.jpg")))
fin_doc = json.loads(fin.with_suffix(".json").read_text())

# The forks shown walking large: an upright cut (720 x 1080, the robot in the middle) of each one's last policy
trio = {"sets": film["trio"], "from": film.get("trio_from", 60), "pictures": film.get("trio_pictures", 76)}
for k in [k for row in trio["sets"] for k in row]:
    d = fresh(OUT / "trio" / f"s{k}")
    clip = RAW / "swarm" / f"s{k}" / "final" / f"{film['final_iteration']:05d}.mp4"
    ff("-i", clip, "-vf", f"select='not(mod(n\\,2))*gte(n\\,{2 * trio['from']})*lt(n\\,{2 * (trio['from'] + trio['pictures'])})',crop=720:1080:600:0",
       "-vsync", "0", "-q:v", "2", "-start_number", "1", d / "%04d.jpg")
    assert len(list(d.glob("*.jpg"))) == trio["pictures"], (k, len(list(d.glob("*.jpg"))))

d = fresh(OUT / "hero")
ff("-i", RAW / "rec" / "hero.mkv", "-t", film.get("hero_seconds", 14), "-q:v", "3", d / "%04d.jpg")
hero = {"fps": 24, "pictures": len(list(d.glob("*.jpg"))), "desk_at_s": film.get("hero_desk_at_s", 1.0), "job_at_s": film.get("hero_job_at_s", 6.0)}

went = take.get("went_on") or []
doc = {
    "task": "Mjlab-Velocity-Flat-Unitree-G1", "envs": ENVS, "steps_per_s": round(steps_per_s), "usd_per_hour": 1.00,
    "fork": {"iteration": fork_it, "answer_s": take["answer_s"], "all_running_s": take.get("all_running_s"),
             "source_went_on_s": next((r["went_on_s"] for r in went if r["tile"] == src["tile"]), None),
             "all_went_on_s": max((r["went_on_s"] for r in went if r["tile"] != src["tile"]), default=None)},
    "end_iteration": END, "trunk_s": round(trunk_s, 1), "run_s": round(run_s, 1), "swarm_s": round(swarm_s, 1),
    "one_gpu_s": round(one_gpu_s), "one_gpu_scratch_s": round(one_gpu_scratch_s),
    "sandbox_seconds": round(sandbox_seconds), "usd": round(sandbox_seconds / 3600, 2),
    "stages": stages, "winner": w,
    "final": {"it": film["final_iteration"], "pictures": final_n, "from": film.get("final_from", 1),
              "went_m": fin_doc["went_m"], "seconds": fin_doc["seconds"], "speed_m_s": round(fin_doc["went_m"] / fin_doc["seconds"], 2)},
    "trio": trio, "hero": hero, "tiles": tiles,
}
(HERE / "film" / "take.js").write_text(
    "// Made by assets.py from the measured take. Do not edit: run the take again and make it again.\n"
    "window.TAKE = " + json.dumps(doc, indent=1) + ";\n")
print(f"final: {final_n} pictures; hero: {hero}; take.js written")
print(json.dumps({k: doc[k] for k in ("fork", "trunk_s", "run_s", "swarm_s", "one_gpu_s", "one_gpu_scratch_s", "sandbox_seconds", "usd", "steps_per_s")}))
print("speed-up, shared start:", round(one_gpu_s / swarm_s, 2), "| nine whole runs:", round(one_gpu_scratch_s / swarm_s, 2))
