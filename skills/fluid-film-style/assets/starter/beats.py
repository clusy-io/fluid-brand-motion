"""beats.py TRACK...: how a track goes, so that a film can be cut to it without hearing it.

Says its beats a minute, the second of its first beat, how far the beats drift from an even clock, and how loud each bar is, low end and
high end apart (. quiet, @ loud): a drop is a bar where the low end jumps, a breath is a bar where it is gone. Then its last hit, which
belongs on the end card.   uv run --with librosa --with numpy python beats.py music/track.mp3
"""
import sys

import librosa
import numpy as np

for path in sys.argv[1:]:
    y, sr = librosa.load(path, sr=22050, mono=True)
    hop, seconds = 256, len(y) / sr
    onsets = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    _, frames = librosa.beat.beat_track(onset_envelope=onsets, sr=sr, hop_length=hop, tightness=400)
    beats = librosa.frames_to_time(frames, sr=sr, hop_length=hop)
    n = np.arange(len(beats))
    step, first = np.polyfit(n, beats, 1)                                   # an even clock through all the beats
    drift = np.abs(beats - (first + n * step)).max()
    power = np.abs(librosa.stft(y, hop_length=hop)) ** 2
    pitch = librosa.fft_frequencies(sr=sr)
    print(f"{path}: {60 / step:.2f} beats a minute, first beat at {first:.3f} s, drift up to {drift:.3f} s, {seconds:.1f} s long")
    starts = np.arange(first, seconds - 4 * step, 4 * step)
    for name, part in (("low ", pitch < 150), ("high", pitch > 2000)):
        e = power[part].sum(0)
        bar = [10 * np.log10(e[int(a * sr / hop):int((a + 4 * step) * sr / hop)].mean() / e.max() + 1e-9) for a in starts]
        print(f"  {name} {''.join(' .:-=+*#%@'[int(np.clip((b + 34) / 3.4, 0, 9))] for b in bar)}")
    print("  bars start at", " ".join(f"{a:.1f}" for a in starts[::8]), "(every eighth)")
    strong = np.flatnonzero(onsets > 0.35 * onsets.max())
    print(f"  last hit at {strong[-1] * hop / sr:.3f} s")
