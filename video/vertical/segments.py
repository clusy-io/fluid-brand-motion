#!/usr/bin/env python3
"""segments.py OUT: the seconds of the Quake matches' screen recordings that the films show, copied out of the recordings
(no picture is coded again), so that a sandbox gets 700 MB and not 8 GB. The seconds are the wide films' own
(the research folder's raw/film/cuts-a.json and cuts-b.json). A copy keeps the recording's own times and begins at a key
frame before the wanted moment; segments.json says how far in that moment lies ("at", from the copy's first picture)."""
import json
import pathlib
import subprocess
import sys

RAW = pathlib.Path.home() / "Desktop/clusy v2/fluid-research/sandbox/2026-12-20_quake-tournament/raw"
OUT = pathlib.Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
SIZE = {"main": (1080, 1920), "pip": (640, 360), "a": (1080, 608), "b": (1080, 608)}
rows = []
for box in "ab":
    for c in json.loads((RAW / "film" / f"cuts-{box}.json").read_text()):
        src = RAW / c["file"].split("/out/")[1].split("/")[0] / "files" / c["file"].rsplit("/", 1)[1]
        start, to = c["start"], OUT / (c["dir"].replace("/", "_") + ".mkv")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, start - 1):.3f}", "-copyts", "-i", str(src), "-to", f"{start + c['dur'] + 1:.3f}",
                        "-map", "0:v", "-c", "copy", str(to)], check=True)
        first = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=start_time", "-of", "csv=p=0", str(to)],
                                     capture_output=True, text=True, check=True).stdout)
        assert start - 12 < first <= start, (c["dir"], first, start)
        w, h = SIZE[c["dir"].rsplit("/", 1)[1]]
        rows.append({"dir": c["dir"], "file": to.name, "at": round(start - first, 4), "dur": c["dur"], "scale": c["scale"], "fps": c["fps"], "frames": c["frames"], "w": w, "h": h})
        print(c["dir"], src.name, f"from {first:.1f}, {start - first:.2f} s in,", to.stat().st_size >> 20, "MB", flush=True)
(OUT / "segments.json").write_text(json.dumps(rows, indent=1))
print(len(rows), "segments,", sum(p.stat().st_size for p in OUT.glob("*.mkv")) >> 20, "MB")
