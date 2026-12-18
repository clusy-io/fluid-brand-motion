"""Export a Fluid Sandbox scene or the full timeline without the original camera takes."""
import argparse
import itertools
import json
import math
import os
from pathlib import Path
import subprocess
import tempfile

EDIT = Path(__file__).resolve().parents[1]
OUT = EDIT / "out"
EXPORTS = OUT / "exports"
FPS = 24
FF = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error"]


def composite(frames, first, last, target, master, mute):
    # The clean cut stops at the end of speech. Pad before trimming so the end
    # card can also be exported by itself. All inputs use 2,000 samples/frame.
    source = OUT / ("fluid-sandbox_cut.mov" if master else "preview.mp4")
    args = [*FF, "-f", "rawvideo", "-pix_fmt", "yuva420p", "-s", "1920x1080",
            "-framerate", str(FPS), "-i", "pipe:0", "-i", str(source)]
    if master and not mute:
        args += ["-i", str(OUT / "audio_mix.wav")]
    graph = ("[1:v]tpad=stop_mode=add:stop_duration=4:color=white,"
             f"trim=start_frame={first}:end_frame={last},setpts=PTS-STARTPTS,"
             "scale=1920:1080:flags=lanczos,setsar=1[base];"
             "[base][0:v]overlay=shortest=1:format=yuv420[v]")
    args += ["-filter_complex", graph, "-map", "[v]"]
    if not mute:
        args += ["-map", "2:a" if master else "1:a", "-af",
                 f"atrim=start_sample={first*2000}:end_sample={last*2000},asetpts=PTS-STARTPTS",
                 "-c:a", "aac", "-b:a", "320k"]
    args += ["-c:v", "libx264", "-crf", "15", "-g", "48", "-pix_fmt", "yuv420p",
             "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
             "-color_range", "tv", "-movflags", "+faststart", str(target)]

    # Chrome switches between RGB and RGBA PNGs. Decode each contiguous run
    # separately to prevent FFmpeg resetting the compositor at a format change.
    def kind(i):
        with (frames / f"f_{i:05d}.png").open("rb") as f:
            return f.read(26)[25]  # PNG IHDR colour type

    with subprocess.Popen(args, stdin=subprocess.PIPE) as encoder:
        with encoder.stdin as pipe:
            for _, group in itertools.groupby(range(last - first), key=kind):
                start = next(group)
                count = 1 + sum(1 for _ in group)
                subprocess.run([*FF, "-framerate", str(FPS), "-start_number", str(start),
                                "-i", str(frames / "f_%05d.png"), "-frames:v", str(count),
                                "-vf", "scale=1920:1080:out_color_matrix=bt709:out_range=limited,format=yuva420p",
                                "-f", "rawvideo", "pipe:1"], stdout=pipe, check=True)
        if encoder.wait():
            raise SystemExit("FFmpeg could not composite the movie.")
    got = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
                                   "-show_entries", "stream=nb_frames", "-of", "csv=p=0", str(target)])
    if int(got) != last - first:
        raise SystemExit(f"Expected {last-first} frames, got {got.decode().strip()}.")


def main():
    scenes = json.loads(subprocess.check_output(["node", "tools/scenes.mjs"], cwd=EDIT))
    by_id = {s["id"]: s for s in scenes}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scene", choices=["all", *by_id])
    parser.add_argument("--mute", action="store_true", help="omit the soundtrack")
    parser.add_argument("--no-captions", action="store_true", help="hide burned-in subtitles")
    parser.add_argument("--overlay-only", action="store_true", help="save the overlay PNG sequence instead of MP4")
    parser.add_argument("--logo-only", action="store_true", help="omit both lines of launch copy on the end card")
    opt = parser.parse_args()
    if opt.logo_only and opt.scene not in {"end", "all"}:
        parser.error("--logo-only applies to end or all")
    # Match the renderer's half-open intervals. The timeline stores total
    # duration rounded to milliseconds, so round the final frame count once.
    total = round(scenes[-1]["to"] * FPS)
    scene = by_id.get(opt.scene, {"from": 0, "to": scenes[-1]["to"]})
    first = math.ceil(scene["from"] * FPS - 1e-6)
    last = min(total, math.ceil(scene["to"] * FPS - 1e-6))
    env = os.environ.copy()
    if opt.no_captions:
        env["NO_CAPTIONS"] = "1"
    if opt.logo_only:
        env["LOGO_ONLY"] = "1"
    name = opt.scene + ("-logo-only" if env.get("LOGO_ONLY") == "1" else "")
    name += "-no-captions" if env.get("NO_CAPTIONS") == "1" else ""
    dest = EXPORTS / (name + ("-frames" if opt.overlay_only else "-mute.mp4" if opt.mute else ".mp4"))
    if opt.overlay_only and dest.exists():
        parser.error(f"Move the existing PNG sequence first: {dest}")
    master = (OUT / "fluid-sandbox_cut.mov").is_file() and (opt.mute or (OUT / "audio_mix.wav").is_file())
    if not opt.overlay_only and not master:
        if not (OUT / "preview.mp4").is_file():
            parser.error("Supply out/preview.mp4 or the clean cut and audio mix in out/.")
        print("Using the 540p preview as the background, upscaled to 1080p.", flush=True)
    EXPORTS.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=EXPORTS) as tmp:
        frames = Path(tmp) / "png"
        subprocess.run(["node", "render_overlay.mjs", "clip", str(first / FPS), str(last / FPS),
                        str(frames)], cwd=EDIT, env=env, check=True)
        if len(list(frames.glob("f_*.png"))) != last - first:
            raise SystemExit("Incomplete overlay sequence.")
        if opt.overlay_only:
            frames.rename(dest)
        else:
            movie = Path(tmp) / "scene.mp4"
            composite(frames, first, last, movie, master, opt.mute)
            movie.replace(dest)
    print(f"{dest} ({last-first} frames at {FPS} fps)")


if __name__ == "__main__":
    main()
