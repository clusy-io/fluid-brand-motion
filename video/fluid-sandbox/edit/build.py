#!/usr/bin/env python3
"""Build the Fluid Sandbox launch video from the camera originals.

    python3 edit/build.py cut       levelled, graded, re-paced assembly, no overlays -> edit/out/fluid-sandbox_cut.mov
    python3 edit/build.py timeline  word timings on the edit timeline            -> edit/overlay/timeline.js
    python3 edit/build.py preview   soundtrack + small proxy for the live preview -> edit/out/audio_mix.wav, preview.mp4
    python3 edit/build.py overlay   render the overlay frames                     -> edit/out/overlay_front/
    python3 edit/build.py final     cut + overlays                                -> edit/out/fluid-sandbox_launch.mp4
    python3 edit/build.py all       everything above, in order
    python3 edit/build.py draft     a quick 540p look, a few minutes              -> edit/out/fluid-sandbox_draft-540p.mp4
    python3 edit/build.py clip ID [FIG] [NAME]   one scene on its own             -> edit/out/clips/
    python3 edit/build.py joins     print every join in the edit and the pause it leaves
    python3 edit/build.py checks    before/after stills of the levelling and grade -> edit/out/checks/

The picture is decoded from the camera files, levelled, framed and graded (look.py), and encoded once.
The voice is the 24-bit mic WAV, cut sample-accurately. Nothing here writes to the take folders.
"""
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

import look as LOOK

EDIT = Path(__file__).resolve().parent
ROOT = EDIT.parent
OUT = EDIT / "out"
FRONT = OUT / "overlay_front"      # the overlay frames at full size, from render_overlay.mjs
EDL = json.loads((EDIT / "edl.json").read_text())
FPS = EDL["fps"]
SR = 48000
SPF = SR // FPS  # audio samples per video frame (2000 at 24 fps)
W, H = EDL["width"], EDL["height"]
PAPER = "0xffffff"


def frames(sec):
    return int(round(sec * FPS))


def run(cmd, **kw):
    print("\n$ " + " ".join(f'"{c}"' if " " in str(c) else str(c) for c in cmd), flush=True)
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


# ---- the edit: segments -> pieces ---------------------------------------------------------------
_audio, _quiet, _words, _plan = {}, {}, {}, None


def delay_of(take):
    return EDL["audio"]["sync_delay"].get(take, EDL["audio"]["sync_delay_default"])


def take_audio(take):
    """The take's mic recording as mono float samples at 48 kHz."""
    if take not in _audio:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / take / EDL["audio"]["file"]), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        _audio[take] = np.frombuffer(raw, np.float32)
    return _audio[take]


def quiet_runs(take):
    """Every stretch of the take where he is not speaking, as (start, end) in picture time. Speech is
    anything more than pacing.speech_db_above_floor above the room's noise floor; clicks shorter than
    30 ms do not count as speech."""
    if take in _quiet:
        return _quiet[take]
    x = take_audio(take).astype(np.float64)
    x = x - np.convolve(x, np.ones(240) / 240, mode="same")        # take out rumble below ~100 Hz
    hop, win = SR // 200, SR // 50                                    # 5 ms steps, 20 ms windows
    c = np.concatenate([[0.0], np.cumsum(x * x)])
    idx = np.arange(0, len(x) - win, hop)
    db = 10 * np.log10((c[idx + win] - c[idx]) / win + 1e-12)
    loud = db > np.percentile(db, 8) + EDL["pacing"]["speech_db_above_floor"]
    runs, i = [], 0                                                   # runs of loud windows
    while i < len(loud):
        if loud[i]:
            j = i
            while j < len(loud) and loud[j]:
                j += 1
            if j - i >= 6:
                runs.append((i, j))
            i = j
        else:
            i += 1
    centre = lambda k: (k * hop + win / 2) / SR + delay_of(take)
    quiet, last = [], 0
    for i, j in runs + [(len(loud), len(loud))]:
        if i > last:
            quiet.append((centre(last) if last else 0.0, centre(i)))
        last = j
    _quiet[take] = quiet
    return quiet


def take_words(take):
    if take not in _words:
        tx = json.loads((EDIT / "transcripts" / f"{take}.json").read_text())
        _words[take] = [w for seg in tx["segments"] for w in seg.get("words", [])]
    return _words[take]


def punctuation(seg):
    """What follows each transcribed word of a segment: "." "," or "". Taken from the segment's "says"
    text in edl.json where the two line up (the transcriber drops and invents full stops)."""
    import difflib
    norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
    ws = [w for w in take_words(seg["take"]) if seg["in"] - 0.3 <= (w["start"] + w["end"]) / 2 <= seg["out"] + 0.3]
    says = seg.get("says", "").split()
    mark = lambda w: "." if re.search(r"[.?!]$", w) else "," if w.endswith(",") else ""
    out = {id(w): mark(w["word"].strip()) for w in ws}
    for i, j, n in difflib.SequenceMatcher(None, [norm(w["word"]) for w in ws], [norm(x) for x in says], autojunk=False).get_matching_blocks():
        for k in range(n):
            out[id(ws[i + k])] = mark(says[j + k])
    return out


def said_around(seg, a, b):
    """The kind of pause between take times a and b of a segment (after a sentence, a comma, or
    mid-phrase) and the words either side of it."""
    if "_punct" not in seg:
        seg["_punct"] = punctuation(seg)
    ws = take_words(seg["take"])
    prev = [w for w in ws if (w["start"] + w["end"]) / 2 < a + 0.05][-2:]
    after = [w["word"].strip() for w in ws if (w["start"] + w["end"]) / 2 > b - 0.05][:2]
    m = seg["_punct"].get(id(prev[-1]), "") if prev else ""
    kind = "sentence" if m == "." else "comma" if m == "," else "phrase"
    return kind, " ".join(w["word"].strip() for w in prev), " ".join(after)


def marker_pause(seg, b):
    """If the speech that starts at take time b opens one of the numbered reasons ("First,", "Second,",
    "Third,", "Last but not least"): the pause to leave before it, else None. It is pacing.marker_pause
    for all of them, less the whole frames pacing.marker_trim_frames takes off one (a frame or two, so
    that the cuts after it fall on the music's beat)."""
    P = EDL["pacing"]
    w = next((w for w in take_words(seg["take"]) if w["end"] > b + 0.05), None)
    word = re.sub(r"[^a-z]", "", w["word"].lower()) if w else ""
    for m in P.get("markers", []):
        if m.lower() == word:
            return P["marker_pause"] - P.get("marker_trim_frames", {}).get(m, 0) / FPS
    return None


def plan():
    """Turn the EDL's segments into the pieces that are actually joined, and describe every join.

    Inside the stretches a segment lists as "covered" (always under an animation), a pause longer than
    pacing.max_pause is shortened: the middle of the silence is dropped, so one segment becomes
    several pieces. At a splice between two segments the silence either side is trimmed to
    pacing.section_pause, but only on a side that is covered. Returns (pieces, total frames, joins)."""
    global _plan
    if _plan:
        return _plan
    P = EDL["pacing"]
    edge = P["edge_frames"] / FPS
    segs = []
    for s in EDL["segments"]:
        q = quiet_runs(s["take"])
        f_in, f_out = frames(s["in"]), frames(s["out"])
        t_in, t_out = f_in / FPS, f_out / FPS
        cov = s.get("covered", [])
        head = next(((a, b) for a, b in q if a <= t_in + 1e-6 <= b + 1e-6), None)      # silence the in-point sits in
        tail = next(((a, b) for a, b in q if a - 1e-6 <= t_out <= b + 1e-6), None)
        segs.append({"s": s, "q": q, "f_in": f_in, "f_out": f_out, "cuts": [], "inner": [],
                     "head": head, "tail": tail,
                     "head_free": any(a <= t_in + 1e-6 < b for a, b in cov), "tail_free": any(a < t_out - 1e-6 <= b + 1e-6 for a, b in cov)})
    joins = []
    # splices between segments
    for A, B in zip(segs, segs[1:]):
        tail = A["f_out"] / FPS - A["tail"][0] if A["tail"] else 0.0
        head = B["head"][1] - B["f_in"] / FPS if B["head"] else 0.0
        before = tail + head
        _, said, _ = said_around(A["s"], A["f_out"] / FPS - tail, A["f_out"] / FPS)
        _, _, nxt = said_around(B["s"], B["f_in"] / FPS, B["f_in"] / FPS + head)
        kind = "sentence" if re.search(r"[.?!]$", A["s"].get("says", "").strip()) else "comma" if A["s"].get("says", "").strip().endswith(",") else "phrase"
        want = marker_pause(B["s"], B["f_in"] / FPS + head) or P["section_pause"]
        n = int(round((before - want) * FPS))                         # whole frames to take out
        if n > 0 and (A["tail_free"] or B["head_free"]):
            room_t = int((tail - P["tail_keep"]) * FPS + 1e-6) if A["tail_free"] else 0     # frames each side can give
            room_h = int((head - P["lead_keep"]) * FPS + 1e-6) if B["head_free"] else 0
            dt = min(max(room_t, 0), max(0, int(round((tail - 0.6 * want) * FPS))) if B["head_free"] else n, n)
            dh = min(max(room_h, 0), n - dt)
            dt = min(max(room_t, 0), n - dh)
            A["f_out"] -= dt
            B["f_in"] += dh
        tail = A["f_out"] / FPS - A["tail"][0] if A["tail"] else 0.0
        head = B["head"][1] - B["f_in"] / FPS if B["head"] else 0.0
        joins.append({"where": f'{A["s"]["id"]} -> {B["s"]["id"]}', "type": "splice", "kind": kind, "said": said, "next": nxt,
                      "before": before, "after": tail + head})
    # long pauses inside covered stretches
    for S in segs:
        s = S["s"]
        t_in, t_out = S["f_in"] / FPS, S["f_out"] / FPS
        for a, b in S["q"]:
            if a <= t_in or b >= t_out or b - a <= P["max_pause"]:
                continue
            kind, said, nxt = said_around(s, a, b)
            want = marker_pause(s, b) or P[kind + "_pause"]
            best = None
            for c0, c1 in s.get("covered", []):
                lo = max(a + P["tail_keep"], c0 + (edge if c0 > t_in + 1e-6 else 0))
                hi = min(b - P["lead_keep"], c1 - (edge if c1 < t_out - 1e-6 else 0))
                if hi - lo > 0 and (best is None or hi - lo > best[1] - best[0]):
                    best = (lo, hi)
            row = {"where": s["id"], "kind": kind, "said": said, "next": nxt, "before": b - a, "after": b - a}
            S["inner"].append(row)
            if not best:
                row["type"] = "on camera"
                continue
            f_lo, f_hi = math.ceil(best[0] * FPS - 1e-6), math.floor(best[1] * FPS + 1e-6)     # the most that may go
            n = min(f_hi - f_lo, int(round((b - a - want) * FPS)))
            if n < 2:
                row["type"] = "kept"
                continue
            f0 = min(max(int(round((a + 0.6 * want) * FPS)), f_lo), f_hi - n)     # leave most of what stays after the word that ended
            S["cuts"].append((f0, f0 + n))
            row.update(type="shortened", after=b - a - n / FPS, frame=f0)
    pieces, pos, table = [], 0, []
    for k, S in enumerate(segs):
        s = S["s"]
        edges = [S["f_in"]] + [f for cut in sorted(S["cuts"]) for f in cut] + [S["f_out"]]
        for f0, f1 in zip(edges[0::2], edges[1::2]):
            pieces.append({"id": s["id"], "take": s["take"], "cam": s["cam"], "f_in": f0, "n": f1 - f0, "tl_start": pos,
                           "delay": delay_of(s["take"]), "seg": s})
            pos += f1 - f0
        for j in S["inner"]:
            if "frame" in j:
                j["t"] = next(p["tl_start"] + p["n"] for p in pieces if p["id"] == s["id"] and p["f_in"] + p["n"] == j["frame"]) / FPS
            table.append(j)
        if k < len(joins):
            joins[k]["t"] = pos / FPS
            table.append(joins[k])
    for j in table:
        need = P["min_sentence"] if j["kind"] == "sentence" else P["min_comma"] if j["kind"] == "comma" else 0.0
        j["tight"] = j["type"] in ("splice", "shortened") and j["after"] < need - 0.021      # half a frame of tolerance
    _plan = (pieces, pos, table)
    return _plan


def segments():
    """The pieces of the cut, in order, and its length in frames."""
    pieces, total, _ = plan()
    return pieces, total


def print_joins():
    pieces, total, table = plan()
    authored = sum(frames(s["out"]) - frames(s["in"]) for s in EDL["segments"])
    print(f"\n{'at':>7}  {'where':24} {'what':10} {'pause before':>12} {'after':>6}   around it")
    for j in table:
        at = f'{j["t"]:7.2f}' if "t" in j else "      -"
        flag = "  << TIGHT" if j["tight"] else ""
        print(f'{at}  {j["where"]:24} {j["type"]:10} {j["before"]:11.2f}s {j["after"]:5.2f}s   "{j["said"]}" | "{j["next"]}"{flag}')
    cut = sum(j["before"] - j["after"] for j in table)
    print(f"\n{len(pieces)} pieces, {total} frames = {total / FPS:.2f}s of speech; {cut:.2f}s of silence removed "
          f"({(authored - total) / FPS:.2f}s against the segments as written in edl.json)")
    if any(j["tight"] for j in table):
        sys.exit("a join is tighter than pacing.min_* allows: move that segment's in/out in edl.json")


# ---- sound -------------------------------------------------------------------------------------
# The mic is mono; both outputs carry it on two identical channels. Loudness is always measured on
# that two-channel signal, because that is what a platform's meter sees: the same voice reads 3 LU
# higher as dual-mono stereo than as a single mono channel.
STEREO = "pan=stereo|c0=c0|c1=c0"


def voice_raw():
    """The voice for the whole cut before mastering: each piece taken from its take's mic WAV at the
    exact sample, with a short fade at both ends, joined end to end. Written as a 32-bit float WAV."""
    segs, total = segments()
    fade = int(EDL["audio"]["edge_fade"] * SR)
    ramp = np.linspace(0, 1, fade, dtype=np.float32)
    parts = []
    for p in segs:
        x = take_audio(p["take"])
        start = int(round((p["f_in"] / FPS - p["delay"]) * SR))
        n = p["n"] * SPF
        y = np.zeros(n, np.float32)
        lo, hi = max(start, 0), min(start + n, len(x))
        y[lo - start:hi - start] = x[lo:hi]
        y[:fade] *= ramp
        y[-fade:] *= ramp[::-1]
        parts.append(y)
    out = OUT / "voice_raw.wav"
    OUT.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_f32le", str(out)],
                   input=np.concatenate(parts).tobytes(), check=True)
    assert sum(len(y) for y in parts) == total * SPF
    return out


def meter(voice, chain=None):
    """Integrated loudness (LUFS), loudness range (LU) and true peak (dBFS) of the assembled voice
    as delivered (two channels), optionally after an audio filter chain."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(voice), "-af", (chain + "," if chain else "") + STEREO + ",ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True, check=True)
    tail = r.stderr[r.stderr.rfind("Summary:"):]
    return (float(re.search(r"I:\s+(-?[\d.]+) LUFS", tail).group(1)),
            float(re.search(r"LRA:\s+(-?[\d.]+) LU", tail).group(1)),
            float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", tail).group(1)))


def master_audio(voice):
    """The audio filter chain for the whole programme, the same for every output.

    Without "limiter" in edl.json: one static gain, stopping at the true-peak ceiling if the loudness
    target is out of reach. With it: gain up to the loudness target, then a lookahead limiter that
    holds the few peaks above the ceiling. The limiter runs at 4x oversampling so it catches peaks
    between samples, and compensates its own lookahead so the voice stays in sync.
    No compression, EQ or noise reduction either way."""
    a = EDL["audio"]
    target, ceiling = a["target_lufs"], a["true_peak_ceiling_db"]
    i_in, lra_in, tp_in = meter(voice)
    info = {"source_lufs": i_in, "source_true_peak_db": tp_in, "source_loudness_range_lu": lra_in}
    lim = a.get("limiter")
    if not lim:
        gain = min(target - i_in, ceiling - tp_in)
        chain = f"volume={gain:.2f}dB"
        info.update(mode="gain only", gain_db=round(gain, 2))
    else:
        limit = 10 ** ((ceiling - 0.1) / 20)  # 0.1 dB of margin for the resample back to 48 kHz
        gain = target - i_in
        for _ in range(4):  # limiting shaves a little loudness off, so nudge the gain until the target is met
            chain = (f"volume={gain:.2f}dB,aresample={SR * 4},"
                     f"alimiter=limit={limit:.4f}:attack={lim['attack_ms']}:release={lim['release_ms']}:level=0:latency=1,"
                     f"aresample={SR}")
            i_out, _, _ = meter(voice, chain)
            if abs(target - i_out) < 0.1:
                break
            gain += target - i_out
        info.update(mode="gain + limiter", gain_db=round(gain, 2),
                    peaks_reduced_by_up_to_db=round(max(0.0, tp_in + gain - ceiling), 1))
    i_out, lra_out, tp_out = meter(voice, chain)
    info.update(result_lufs=i_out, result_true_peak_db=tp_out, result_loudness_range_lu=lra_out)
    print("audio:", json.dumps(info))
    (OUT / "audio_levels.json").write_text(json.dumps(info, indent=2))
    return chain + "," + STEREO


def music_bed(voice, music, speech_sec, total_sec):
    """Filtergraph that lays the music track (input label `music`) under the mastered voice (`voice`)
    and returns it as [ao], plus the ffmpeg input for the track. The bed sits a fixed number of LU
    under the voice while he speaks, comes up for the end card, then fades out.
    Returns (None, None) when there is no music file."""
    m = EDL.get("music")
    path = EDIT / m["file"] if m else None
    if not path or not path.exists():
        return None, None
    a = EDL["audio"]
    delay = m.get("delay_sec", 0)
    pre = f"aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo"
    if m.get("even_out"):
        pre += ",acompressor=threshold=0.04:ratio=2:attack=1200:release=6000:knee=6:makeup=1"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-ss", str(m["start_sec"]), "-t", f"{total_sec - delay:.3f}", "-i", str(path),
                        "-af", pre + ",ebur128", "-f", "null", "-"], capture_output=True, text=True, check=True)
    tail = r.stderr[r.stderr.rfind("Summary:"):]
    level = float(re.search(r"I:\s+(-?[\d.]+) LUFS", tail).group(1))
    base = a["target_lufs"] + m["under_voice_lu"] - level          # dB of gain while he speaks
    lift = m["end_card_lu"] - m["under_voice_lu"]                  # extra dB once he has finished
    gain = f"pow(10,({base:.2f}+{lift:.2f}*clip((if(isnan(t),0,t)-{speech_sec - 0.3:.3f})/1.4,0,1))/20)"
    limit = 10 ** ((a["true_peak_ceiling_db"] - 0.1) / 20)
    graph = (f"{music}atrim=duration={total_sec - delay:.3f},asetpts=PTS-STARTPTS,{pre},adelay={int(delay * 1000)}:all=1,"
             f"volume=volume='{gain}':eval=frame,afade=t=in:st={delay}:d={m['fade_in_sec']},"
             f"afade=t=out:st={total_sec - m['fade_out_sec']:.3f}:d={m['fade_out_sec']}[bed];"
             f"{voice}[bed]amix=inputs=2:normalize=0:duration=first,aresample={SR * 4},"
             f"alimiter=limit={limit:.4f}:attack=5:release=50:level=0:latency=1,aresample={SR}[ao]")
    print(f"music: {path.name} ({level:.1f} LUFS as a bed) set {-m['under_voice_lu']} LU under the voice, "
          f"{-m['end_card_lu']} LU under it on the end card")
    return graph, ["-stream_loop", "-1", "-ss", str(m["start_sec"]), "-i", str(path)]



# ---- picture -----------------------------------------------------------------------------------
X264 = ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
        "-r", str(FPS), "-g", str(FPS * 2)]
RAW_IN = ["-f", "rawvideo", "-pix_fmt", "yuv420p", "-video_size", f"{W}x{H}", "-framerate", str(FPS), "-i", "-"]
TAGS = "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv"
FRAME_BYTES = W * H * 3 // 2
_look = {}


def look_files(seg):
    """The mask and the two lookup tables (him, the room) for a segment, written on first use."""
    d = OUT / "look"
    d.mkdir(parents=True, exist_ok=True)
    if "mask" not in _look:
        LOOK.write_mask(d / "mask.png", EDL["look"])
        _look["mask"] = d / "mask.png"
    if seg["id"] not in _look:
        g = EDL["look"]["grade"]
        take = g["take_stops"].get(seg["take"], 0.0)
        trim = g["even_face"] * 2.4 * math.log2(g["skin_target"] / seg["face"]["skin_luma"])   # code values -> stops (gamma 2.4)
        him, room = d / f'{seg["id"]}_him.cube', d / f'{seg["id"]}_room.cube'
        LOOK.write_lut(him, g, take + trim, False)
        LOOK.write_lut(room, g, take, True)
        _look[seg["id"]] = (him, room, take + trim)
    return _look["mask"], _look[seg["id"]]


def piece_cmd(seg, f_in, n):
    """ffmpeg command that writes n finished frames of a segment, starting at camera frame f_in, to
    stdout as raw yuv420p: decoded, levelled and framed in one cubic resample, graded, nothing else.
    The camera planes are relabelled as R = Cr, G = Y, B = Cb so the lookup table can decode and grade
    in one step without clipping the camera's highlights (look.py)."""
    mask, (him, room, _) = look_files(seg)
    cam = ROOT / seg["take"] / f"Cam {seg['cam']}.mp4"
    v_ss = max(0.0, (f_in - 0.5) / FPS)       # seek half a frame early so the first decoded frame is exactly f_in
    graph = (f"[0:v]trim=end_frame={n},setpts=PTS-STARTPTS,setsar=1,scale=flags=bicubic+accurate_rnd+full_chroma_int,format=yuv444p,"
             f"{LOOK.perspective(EDL['look'], seg['face']['eyes'])},extractplanes=y+u+v[y][u][v];"
             f"[y][u][v]mergeplanes=0x001020:gbrp,format=gbrp16le,split[a][b];"
             f"[a]lut3d=file={him}[him];[b]lut3d=file={room}[room];[1:v]format=gbrp16le[m];[room][him][m]maskedmerge[g];"
             f"[g]scale=out_color_matrix=bt709:out_range=limited:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p[o]")
    return ["ffmpeg", "-v", "error", "-ss", f"{v_ss:.6f}", "-i", str(cam), "-loop", "1", "-framerate", str(FPS), "-i", str(mask),
            "-filter_complex", graph, "-map", "[o]", "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"]


def feed(sink, tail_frames=0):
    """Write the whole cut, piece by piece, into `sink` (an encoder's stdin) as raw frames, then
    `tail_frames` of white for the end card. One small ffmpeg per piece, one after another: nothing
    is compressed in between and every piece is checked to be exactly as long as planned."""
    segs, total = segments()
    for k, p in enumerate(segs):
        proc = subprocess.Popen(piece_cmd(p["seg"], p["f_in"], p["n"]), stdout=subprocess.PIPE)
        got = 0
        while True:
            buf = proc.stdout.read(1 << 22)
            if not buf:
                break
            sink.write(buf)
            got += len(buf)
        if proc.wait() or got != p["n"] * FRAME_BYTES:
            sys.exit(f'piece {k} ({p["id"]} from frame {p["f_in"]}): got {got / FRAME_BYTES:.2f} frames, expected {p["n"]}')
        print(f'\r  picture: piece {k + 1}/{len(segs)}  {(p["tl_start"] + p["n"]) / FPS:6.1f}s', end="", flush=True)
    if tail_frames:
        white = bytes([235]) * (W * H) + bytes([128]) * (W * H // 2)
        for _ in range(tail_frames):
            sink.write(white)
    sink.close()
    print()


def encode(args, tail_frames=0):
    """Run an encoder that reads the cut's raw frames on stdin."""
    print("\n$ " + " ".join(str(a) for a in args), flush=True)
    enc = subprocess.Popen([str(a) for a in args], stdin=subprocess.PIPE)
    try:
        feed(enc.stdin, tail_frames)
    except BrokenPipeError:
        pass
    if enc.wait():
        sys.exit("encode failed")


def build_cut():
    OUT.mkdir(exist_ok=True)
    print_joins()
    segs, total = segments()
    voice = voice_raw()
    chain = master_audio(voice)
    out = OUT / "fluid-sandbox_cut.mov"
    encode(["ffmpeg", "-hide_banner", "-loglevel", "warning", "-y", *RAW_IN, "-i", voice,
            "-filter_complex", f"[0:v]{TAGS}[v];[1:a]{chain}[ao]", "-map", "[v]", "-map", "[ao]",
            *X264, "-crf", "14", "-c:a", "pcm_s24le", "-movflags", "+faststart", out])
    print(f"\ncut: {total} frames = {total/FPS:.2f}s -> {out}")


def speech_activity(path, hop=0.01):
    """Per-10ms flags: is someone speaking? From the assembled audio's level against its own noise floor."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    pcm = np.frombuffer(raw[: len(raw) // 2 * 2], np.int16).astype(np.float64)
    n = int(16000 * hop)
    e = (pcm[: len(pcm) // n * n].reshape(-1, n) ** 2).mean(1)
    db = 10 * np.log10(e + 1) - 90.3
    floor = np.sort(db)[len(db) // 10]
    return list(db > floor + 14), hop


def build_timeline():
    """Map every transcribed word onto the edit timeline so overlays can be timed to speech.
    The transcriber tends to start a word early, inside the pause before it, so each word's start is
    moved forward to where the voice actually begins. `segments` lists the pieces of the cut in
    order; a segment of edl.json whose pauses were shortened appears as several pieces with one id."""
    segs, total = segments()
    active, hop = speech_activity(OUT / "voice_raw.wav" if (OUT / "voice_raw.wav").exists() else voice_raw())
    words, seg_info = [], []

    def sounded(take, w):
        """Where in the take a transcribed word is really spoken: the middle of the last stretch of
        speech inside its time span. The transcriber often stretches a word back over the pause before it."""
        q = [(a, b) for a, b in quiet_runs(take) if b > w["start"] and a < w["end"]]
        edges = [w["start"]] + [x for a, b in q for x in (max(a, w["start"]), min(b, w["end"]))] + [w["end"]]
        loud = [(a, b) for a, b in zip(edges[0::2], edges[1::2]) if b - a > 0.02]
        return sum(loud[-1]) / 2 if loud else (w["start"] + w["end"]) / 2

    for s in segs:
        t0, t1 = s["f_in"] / FPS, (s["f_in"] + s["n"]) / FPS
        seg_info.append({"id": s["id"], "take": s["take"], "cam": s["cam"], "in": round(t0, 4), "out": round(t1, 4),
                         "start": round(s["tl_start"] / FPS, 4), "end": round((s["tl_start"] + s["n"]) / FPS, 4)})
        for w in take_words(s["take"]):
            if w["end"] < t0 - 1 or w["start"] > t1 + 1 or not t0 <= sounded(s["take"], w) < t1:
                continue
            off = s["tl_start"] / FPS - t0
            ws, we = max(s["tl_start"] / FPS, w["start"] + off), min(w["end"] + off, (s["tl_start"] + s["n"]) / FPS)
            k, k_end = int(ws / hop), int((we - 0.06) / hop)
            while k < k_end and k < len(active) and not active[k]:
                k += 1
            if k < len(active) and active[k]:
                ws = max(ws, k * hop)
            words.append({"w": w["word"].strip(), "s": round(ws, 2), "e": round(we, 2), "seg": s["id"]})
    data = {"fps": FPS, "speech_end": round(total / FPS, 3),
            "duration": round(total / FPS + EDL["end_card_sec"], 3), "segments": seg_info, "words": words}
    m = EDL.get("music")
    if m and m.get("bpm") and (EDIT / m["file"]).exists():  # where the track's beats fall on the timeline
        data["music"] = {"beat": round(60 / m["bpm"], 5), "beat0": round(m.get("delay_sec", 0) + m["first_beat_sec"] - m["start_sec"], 4)}
    (EDIT / "overlay" / "timeline.js").write_text("window.TIMELINE = " + json.dumps(data, indent=1) + ";\n")
    print(f"timeline: {len(seg_info)} pieces, {len(words)} words, {data['duration']}s -> edit/overlay/timeline.js")
    return data


def build_overlay():
    run(["node", EDIT / "render_overlay.mjs"], cwd=EDIT)


def build_audio():
    """The final video's soundtrack as its own file: the mastered voice, held silent through the end
    card, with the music bed under it when there is one. A sound-only render, so nothing about the
    picture pipeline can disturb its timing."""
    segs, total = segments()
    end = frames(EDL["end_card_sec"])
    voice = voice_raw()
    chain = master_audio(voice)
    args = ["-i", voice]
    parts = [f"[0:a]{chain},atrim=end_sample={total * SPF},apad=pad_len={end * SPF}[voice]"]
    bed, bed_input = music_bed("[voice]", "[1:a]", total / FPS, (total + end) / FPS)
    if bed:
        parts.append(bed)
        args += bed_input
    out = OUT / "audio_mix.wav"
    run(["ffmpeg", "-hide_banner", "-loglevel", "warning", "-y", *args, "-filter_complex", ";".join(parts),
         "-map", "[ao]" if bed else "[voice]", "-t", f"{(total + end) / FPS:.6f}", "-c:a", "pcm_s24le", out])
    return out


def build_final(out=None, front=None):
    """Cut + overlays + soundtrack, the picture encoded once. The cut is assembled piece by piece as
    uncompressed frames (feed) with white held for the end card; one encoder lays the overlay frames
    on top, attaches the soundtrack from build_audio and encodes."""
    segs, total = segments()
    end = frames(EDL["end_card_sec"])
    n_frames = total + end
    front = front or FRONT
    have = len(list(front.glob("f_*.png"))) if front.exists() else 0
    if not have or any(int(f.stem[2:]) >= n_frames for f in front.glob("f_*.png")):
        sys.exit(f"overlay frames in {front}: have {have}, the video is {n_frames} frames. Run: node edit/render_overlay.mjs")
    sound = build_audio()
    out = out or OUT / "fluid-sandbox_launch.mp4"
    # The overlay PNGs are rendered at twice the video size; layer_file scales them into one lossless file.
    # They are full-range RGB; converting with the BT.709 matrix keeps the brand indigo exact.
    layer = OUT / "overlay_layer.mkv"
    layer_file(front, layer, W, H, n_frames)
    n_layer = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets",
                                  "-of", "csv=p=0", str(layer)], capture_output=True, text=True, check=True).stdout.strip())
    if n_layer != n_frames:
        sys.exit(f"overlay layer has {n_layer} frames, expected {n_frames}")
    graph = (f"[0:v]{TAGS}[base];"
             # the layer file keeps time in whole milliseconds; number its frames exactly so frame n sits on frame n
             f"[1:v]setpts=N/({FPS}*TB)[ov];[base][ov]overlay=format=yuv420:eof_action=repeat[vo]")
    encode(["ffmpeg", "-hide_banner", "-loglevel", "warning", "-y", *RAW_IN, "-i", layer, "-i", sound,
            "-filter_complex", graph, "-map", "[vo]", "-map", "2:a", "-frames:v", str(n_frames),
            *X264, "-crf", "15", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", out], tail_frames=end)
    layer.unlink()
    got = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets",
                              "-of", "csv=p=0", str(out)], capture_output=True, text=True, check=True).stdout.strip())
    if got != n_frames:
        sys.exit(f"final video has {got} frames, expected {n_frames}")
    check_cuts(out, front)
    print(f"\nfinal: {n_frames} frames = {n_frames/FPS:.2f}s -> {out}")


def layer_file(frames_dir, out, width, height, n_frames):
    """Turn a folder of overlay PNGs into one lossless video with a single pixel format, exactly
    n_frames long. The renderer saves solid frames as RGB PNGs and see-through ones as RGBA, and a
    compositing filter fed that switch restarts and slips a few frames at every cut. So each run of
    same-format frames is converted on its own and the pieces are joined without re-encoding. Frames
    with no PNG become fully see-through."""
    kinds = []
    for i in range(n_frames):
        f = frames_dir / f"f_{i:05d}.png"
        kinds.append(open(f, "rb").read(26)[25] if f.exists() else None)
    runs, start = [], 0
    for i in range(1, n_frames + 1):
        if i == n_frames or kinds[i] != kinds[start]:
            runs.append((start, i - start, kinds[start]))
            start = i
    parts = out.parent / (out.stem + "_parts")
    parts.mkdir(exist_ok=True)
    listing = []
    enc = ["-c:v", "ffv1", "-level", "3", "-g", "1", "-slices", "16", "-r", str(FPS)]
    for k, (first, count, kind) in enumerate(runs):
        part = parts / f"part_{k:03d}.mkv"
        if kind is None:
            src = ["-f", "lavfi", "-i", f"color=c=black@0.0:s={width}x{height}:r={FPS},format=yuva420p"]
            vf = "format=yuva420p"
        else:
            src = ["-framerate", str(FPS), "-start_number", str(first), "-i", str(frames_dir / "f_%05d.png")]
            vf = f"scale={width}:{height}:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=limited,format=yuva420p"
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *src, "-frames:v", str(count), "-vf", vf, *enc, str(part)], check=True)
        listing.append(f"file '{part.name}'")
    (parts / "list.txt").write_text("\n".join(listing) + "\n")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(parts / "list.txt"), "-c", "copy", str(out)], check=True)
    for f in parts.iterdir():
        f.unlink()
    parts.rmdir()
    return kinds




def build_draft():
    """A quick look, not the deliverable: half-size overlay frames over the preview proxy, 960x540."""
    if not (OUT / "preview.mp4").exists():
        sys.exit("missing out/preview.mp4. Run: python3 edit/build.py preview")
    run(["node", EDIT / "render_overlay.mjs", "draft"], cwd=EDIT)
    _, total = segments()
    n = total + frames(EDL["end_card_sec"])
    front = OUT / "draft_front.mkv"
    layer_file(OUT / "draft_front", front, 960, 540, n)
    num = f"setpts=N/({FPS}*TB)"
    out = OUT / "fluid-sandbox_draft-540p.mp4"
    run(["ffmpeg", "-hide_banner", "-loglevel", "warning", "-y", "-i", OUT / "preview.mp4", "-i", front,
         "-filter_complex", f"[0:v]{num}[base];[1:v]{num}[front];[base][front]overlay=format=yuv420[vo]", "-map", "[vo]", "-map", "0:a", "-frames:v", str(n),
         "-c:v", "libx264", "-preset", "fast", "-crf", "21", "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "copy", "-movflags", "+faststart", out])
    check_cuts(out, OUT / "draft_front")
    front.unlink()
    for d in (OUT / "draft_front", OUT / "draft_back"):
        if d.exists():
            for f in d.iterdir():
                f.unlink()
            d.rmdir()
    print(f"\ndraft: {out}")


def build_clip(scene_id, swap=None, name=None):
    """One scene on its own, at video size, with its sound: for reviewing a scene (or an alternative
    figure for it, via `swap`) without building the whole video.
        python3 edit/build.py clip fig-pause
        python3 edit/build.py clip fig-uptime uptimeTimer uptime-timer"""
    scenes = json.loads(subprocess.run(["node", str(EDIT / "tools" / "scenes.mjs")], capture_output=True, text=True, check=True).stdout)
    s = next((x for x in scenes if x["id"] == scene_id), None)
    if not s:
        sys.exit(f"no scene '{scene_id}'. Scenes: {', '.join(x['id'] for x in scenes)}")
    f0, f1 = math.ceil(s["from"] * FPS - 1e-6), math.ceil(s["to"] * FPS - 1e-6)
    n = f1 - f0
    frames_dir = OUT / "clip_frames"
    run(["node", EDIT / "render_overlay.mjs", "clip", f"{s['from']:.6f}", f"{s['to']:.6f}", frames_dir, *([f"{scene_id}:{swap}"] if swap else [])], cwd=EDIT)
    layer = OUT / "clip_layer.mkv"
    layer_file(frames_dir, layer, W, H, n)
    if not (OUT / "audio_mix.wav").exists():
        build_audio()
    (OUT / "clips").mkdir(exist_ok=True)
    out = OUT / "clips" / f"{name or scene_id}.mp4"
    num = f"setpts=N/({FPS}*TB)"
    _, total = segments()
    if f0 < total:   # the picture under the overlay; the end card has none
        base = ["-ss", f"{max(0, (f0 - 0.5) / FPS):.6f}", "-i", str(OUT / "fluid-sandbox_cut.mov")]
    else:
        base = ["-f", "lavfi", "-i", f"color=c={PAPER}:s={W}x{H}:r={FPS}"]
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *base, "-i", str(layer), "-ss", f"{f0 / FPS:.6f}", "-i", str(OUT / "audio_mix.wav"),
                    "-filter_complex", f"[0:v]{num},format=yuv420p[b];[1:v]{num}[o];[b][o]overlay=format=yuv420[v]", "-map", "[v]", "-map", "2:a",
                    "-frames:v", str(n), "-t", f"{n / FPS:.6f}", *X264, "-crf", "17", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(out)], check=True)
    layer.unlink()
    for f in frames_dir.iterdir():
        f.unlink()
    frames_dir.rmdir()
    print(f"clip: {n} frames = {n / FPS:.1f}s -> {out}")
    return out


def check_cuts(video, frames_dir):
    """Every cut between him and an animation must land on the frame the overlay says. Reads which
    overlay frames are solid (a figure or the end card) from the PNG headers, and compares with what
    the finished video shows either side of each change."""
    files = sorted(frames_dir.glob("f_*.png"))
    last = int(files[-1].stem[2:]) + 1
    solid = [False] * last
    for f in files:
        solid[int(f.stem[2:])] = open(f, "rb").read(26)[25] == 2   # PNG colour type 2 = RGB, no see-through
    cuts = [i for i in range(2, len(solid) - 1) if solid[i] != solid[i - 1]]
    bad = []
    for c in cuts:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"select='between(n,{c - 2},{c + 1})',scale=96:54,format=rgb24",
                              "-fps_mode", "passthrough", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
        seen = []
        for k in range(4):   # a frame is "figure" when it is mostly the indigo ground
            px = np.frombuffer(raw[k * 96 * 54 * 3:(k + 1) * 96 * 54 * 3], np.uint8).reshape(-1, 3).astype(int)
            blue = ((px[:, 2] > px[:, 0] + 30) & (px[:, 2] > px[:, 1] + 30)).sum()
            seen.append(bool(blue > 96 * 54 * 0.5))
        if seen != [solid[c - 2], solid[c - 1], solid[c], solid[c + 1]]:
            bad.append(c)
    print(f"cuts: {len(cuts) - len(bad)} of {len(cuts)} land on the planned frame" + (f"; off at frames {bad}" if bad else ""))
    if bad:
        sys.exit("cut check failed")


def build_preview():
    """What the live preview plays (node render_overlay.mjs serve) and what a draft is laid over: a small
    proxy of the cut with the finished soundtrack and a white tail for the end card."""
    tail = EDL["end_card_sec"]
    sound = build_audio()
    run(["ffmpeg", "-hide_banner", "-loglevel", "warning", "-y", "-i", OUT / "fluid-sandbox_cut.mov", "-i", sound,
         "-filter_complex", f"[0:v]scale=960:540:flags=bicubic,setsar=1,tpad=stop_mode=add:stop_duration={tail}:color={PAPER}[v]",
         "-map", "[v]", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-g", "12", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT / "preview.mp4"])


def still(seg, t, graded=True):
    """One frame of a segment at take time t as an RGB image: finished, or straight from the camera."""
    from PIL import Image
    if graded:
        raw = subprocess.run(piece_cmd(seg, frames(t), 1), capture_output=True, check=True).stdout
        return Image.frombytes("RGB", (W, H), subprocess.run(
            ["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-video_size", f"{W}x{H}", "-i", "-", "-vf", TAGS + ",scale=in_color_matrix=bt709,format=rgb24",
             "-f", "rawvideo", "-"], input=raw, capture_output=True, check=True).stdout)
    cam = ROOT / seg["take"] / f"Cam {seg['cam']}.mp4"
    return Image.frombytes("RGB", (W, H), subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", f"{max(0, (frames(t) - 0.5) / FPS):.6f}", "-i", str(cam), "-frames:v", "1", "-vf", "scale=in_color_matrix=bt709,format=rgb24", "-f", "rawvideo", "-"],
        capture_output=True, check=True).stdout)


def build_checks():
    """Before/after sheets for the levelling and the grade, one row per stretch where he is on camera."""
    from PIL import Image, ImageDraw
    d = OUT / "checks"
    d.mkdir(parents=True, exist_ok=True)
    by_id = {s["id"]: s for s in EDL["segments"]}
    shots = [("hook", 6.0), ("reasons-1", 10.0), ("reasons-2-3", 45.0), ("reason-4", 85.0), ("price-a", 117.0), ("outro", 5.0)]
    pairs = [(still(by_id[i], t, False), still(by_id[i], t, True)) for i, t in shots]
    ex, ey = EDL["look"]["eyes_at"]

    def grid(im):
        im = im.resize((960, 540), Image.LANCZOS)
        dr = ImageDraw.Draw(im, "RGBA")
        for x in range(0, 960, 80):
            dr.line([(x, 0), (x, 540)], fill=(255, 255, 255, 110))
        for y in range(0, 540, 90):
            dr.line([(0, y), (960, y)], fill=(255, 255, 255, 110))
        return im

    level = Image.new("RGB", (1920 + 8, len(pairs) * 548 - 8), "white")
    for r, (b, a) in enumerate(pairs):
        level.paste(grid(b), (0, r * 548))
        level.paste(grid(a), (968, r * 548))
    level.save(d / "level_before_after.png")
    grade = Image.new("RGB", (4 * 640 + 24, 3 * 560 + 16), "white")
    for k, ((i, _), (b, a)) in enumerate(zip(shots, pairs)):
        e0 = by_id[i]["face"]["eyes"]
        box = lambda cx, cy: (int(cx - 320), int(cy - 250), int(cx + 320), int(cy + 310))
        col, row = (k % 2) * 2, k // 2
        grade.paste(b.crop(box(*e0)), (col * 648, row * 568))
        grade.paste(a.crop(box(ex, ey)), ((col + 1) * 648, row * 568))
    grade.save(d / "grade_before_after.png")
    print(f"checks: {d}/level_before_after.png (camera | finished, with a grid), grade_before_after.png (pairs: camera | finished)")


STAGES = {"cut": build_cut, "timeline": build_timeline, "preview": build_preview,
          "overlay": build_overlay, "final": build_final}
EXTRA = {"draft": build_draft, "joins": print_joins, "checks": build_checks, "audio": build_audio}   # not part of "all"

if __name__ == "__main__":
    what = sys.argv[1:] or ["all"]
    if what[0] == "clip":
        build_clip(*what[1:4])
        sys.exit()
    for name in (list(STAGES) if what == ["all"] else what):
        {**STAGES, **EXTRA}[name]()
