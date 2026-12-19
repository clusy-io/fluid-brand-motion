"""music.py OUT.wav: the film's own track, made here so nothing has to be licensed. 130 BPM, A minor, 65 beats
(30 s), cut to the same beats as film/lib.js: a pulse under the prompt (0-8), a light groove while the agent
builds (8-20), a held breath with a riser under the slow render (20-28), the drop on the fork (28), a second
layer on the swarm (40), one hit and a chord for the film (52), the end card's chord and tail (58-65)."""
import sys
import wave

import numpy as np

SR, BPM = 48000, 130.0
BEAT = 60.0 / BPM
TOTAL = 65 * BEAT + 0.6
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
mix = np.zeros((N, 2))


def put(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i] * gain
    left, right = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i:i + len(sig), 0] += sig * left
    mix[i:i + len(sig), 1] += sig * right


def t_of(d):
    return np.arange(int(d * SR)) / SR


def lp(x, cutoff):
    """One-pole low-pass; cutoff in Hz, a number or an array as long as x."""
    a = 1 - np.exp(-2 * np.pi * np.broadcast_to(np.asarray(cutoff, float), x.shape) / SR)
    y, s = np.empty_like(x), 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def hp(x, cutoff):
    return x - lp(x, cutoff)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def kick(amp=1.0):
    t = t_of(0.32)
    f = 46 + 150 * np.exp(-t * 34)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9.5)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 220) * 0.25
    return np.tanh((body + click) * 1.7) * amp


def clap():
    t = t_of(0.22)
    n = hp(lp(rng.standard_normal(len(t)), 6500), 900)
    env = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, 0.011, 0.024)) / 2.2 + np.exp(-t * 18) * 0.5
    return n * env * 0.55


def hat(open_=False):
    t = t_of(0.22 if open_ else 0.05)
    return hp(rng.standard_normal(len(t)), 7500) * np.exp(-t * (16 if open_ else 95)) * 0.28


def saw(freq, d, detune=0.0):
    t = t_of(d)
    out = np.zeros(len(t))
    for k, dt in enumerate((-detune, 0.0, detune) if detune else (0.0,)):
        ph = (t * freq * (1 + dt) + 0.31 * k) % 1.0
        out += 2 * ph - 1
    return out / (3 if detune else 1)


def bass(note, d):
    t = t_of(d)
    x = saw(midi(note), d) * 0.6 + np.sin(2 * np.pi * midi(note) * t) * 0.7
    return lp(x, 260 + 900 * np.exp(-t * 14)) * np.minimum(1, t * 400) * np.exp(-t * 3.2) * 0.75


def pluck(note, d=0.24, bright=3200):
    t = t_of(d)
    x = saw(midi(note), d, 0.006)
    return lp(x, 400 + bright * np.exp(-t * 20)) * np.minimum(1, t * 600) * np.exp(-t * 11) * 0.5


def pad(notes, d, bright=1400, swell=0.4):
    t = t_of(d)
    x = sum(saw(midi(n), d, 0.004) for n in notes) / len(notes)
    env = np.minimum(1, t / swell) * np.minimum(1, (d - t) / 0.35)
    return lp(x, bright) * env * 0.42


def riser(d):
    t = t_of(d)
    p = t / d
    n = lp(rng.standard_normal(len(t)), 300 + 9000 * p ** 2.2)
    tone = np.sin(2 * np.pi * np.cumsum(180 + 900 * p ** 2) / SR) * 0.25
    return (hp(n, 250) * 0.5 + tone) * p ** 2.2


def impact():
    t = t_of(2.2)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 6)) / SR) * np.exp(-t * 2.6)
    crash = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 2.2) * 0.3
    return np.tanh(sub * 1.6) * 0.9 + crash


# ---- the harmony: one bar a chord, Am F C G -------------------------------------------------------------
BARS = [(45, [57, 60, 64, 69]), (41, [53, 57, 60, 65]), (48, [60, 64, 67, 72]), (43, [55, 59, 62, 67])]


def bar_at(beat):
    return BARS[(int(beat) // 4) % 4]


b = lambda n: n * BEAT  # noqa: E731

# 0-8: a pulse and a soft pad under the prompt
for n in range(0, 8, 4):
    root, chord = bar_at(n)
    put(pad(chord, 4 * BEAT + 0.3, 900, 0.9), b(n), 0.5)
for k in range(16):
    root, _ = bar_at(k / 2)
    put(bass(root - 12, BEAT * 0.45), b(k / 2), 0.38 + 0.02 * k)
    put(hat(), b(k / 2), 0.25 + 0.03 * k, 0.3 if k % 2 else -0.3)
put(impact(), 0, 0.5)

# 8-20: the groove while the agent builds: four on the floor, light; an arpeggio that climbs
for n in range(8, 20):
    root, chord = bar_at(n)
    put(kick(0.8), b(n))
    put(hat(True), b(n + 0.5), 0.55, 0.2)
    if n % 2:
        put(clap(), b(n), 0.6)
    for s in range(4):
        put(pluck(chord[(s + n) % 4] + (12 if n >= 14 else 0), 0.2, 2400 + 150 * (n - 8)), b(n + s / 4), 0.42, 0.5 if s % 2 else -0.5)
    put(bass(root - 12, BEAT * 0.9), b(n), 0.62)
    put(bass(root - 12, BEAT * 0.4), b(n + 0.5), 0.5)
for n in range(8, 20, 4):
    put(pad(bar_at(n)[1], 4 * BEAT + 0.3, 1300), b(n), 0.42)

# 20-28: the slow render: the drums stop, a clock ticks, the riser builds to the fork
for n in range(20, 28, 4):
    put(pad(bar_at(n)[1], 4 * BEAT + 0.3, 800 + 500 * (n - 20) / 4, 1.2), b(n), 0.6)
for k in range(16):
    put(hat(), b(20 + k / 2), 0.5, -0.4 if k % 2 else 0.4)
    put(pluck(69 if k % 4 == 0 else 64, 0.12, 1200), b(20 + k / 2), 0.3)
put(riser(6 * BEAT), b(22), 0.95)
for k in range(8):                                      # a roll into the drop
    put(clap(), b(27 + k / 8), 0.3 + 0.07 * k)
for k in range(4):
    put(kick(0.6 + 0.1 * k), b(26 + k / 2))

# 28-52: the drop on the fork; a second, higher layer when the swarm starts
put(impact(), b(28), 1.0)
for n in range(28, 52):
    root, chord = bar_at(n)
    put(kick(1.0), b(n))
    put(hat(True), b(n + 0.5), 0.8, 0.25)
    for s in (0.25, 0.75):
        put(hat(), b(n + s), 0.6, -0.35)
    if n % 2:
        put(clap(), b(n), 0.95)
    for s in range(4):
        put(bass(root - 12 if s != 2 else root, BEAT * 0.24), b(n + s / 4), 0.78 if s else 0.0)
        put(pluck(chord[(s * 3 + n) % 4] + 12, 0.2, 4200), b(n + s / 4), 0.5, 0.6 if s % 2 else -0.6)
        if n >= 40:
            put(pluck(chord[(s + n * 2) % 4] + 24, 0.16, 5600), b(n + s / 4 + 0.125), 0.34, -0.7 if s % 2 else 0.7)
for n in range(28, 52, 4):
    put(pad(bar_at(n)[1], 4 * BEAT + 0.3, 2200 if n < 40 else 3000, 0.1), b(n), 0.5)
put(impact(), b(40), 0.8)
put(riser(3 * BEAT), b(49), 0.7)
for k in range(8):
    put(clap(), b(51 + k / 8), 0.35 + 0.07 * k)

# 52-58: the film: one hit, a bright held chord, the arpeggio alone
put(impact(), b(52), 1.0)
put(pad([57, 60, 64, 69, 72, 76], 6 * BEAT + 0.4, 3400, 0.05), b(52), 0.75)
for k in range(24):
    put(pluck([69, 72, 76, 81][k % 4] + (12 if k % 8 >= 4 else 0), 0.22, 5000), b(52 + k / 4), 0.36, 0.5 if k % 2 else -0.5)
for n in range(52, 58):
    put(hat(True), b(n + 0.5), 0.4)

# 58-65: the end card: a last hit and the home chord, let go
put(impact(), b(58), 0.95)
put(pad([45, 57, 60, 64, 69, 76], 7 * BEAT, 2600, 0.05), b(58), 0.8)
put(bass(33, 2.4), b(58), 0.9)
for k, note in enumerate([69, 76, 81, 88]):
    put(pluck(note, 0.6, 5200), b(58.5 + k * 0.5), 0.4, (-1) ** k * 0.5)

# ---- the kick pushes everything else down a little (the pump), then a room, then the ceiling -----------------
duck = np.ones(N)
for n in list(range(8, 20)) + list(range(28, 52)):
    i = int(b(n) * SR)
    t = np.arange(min(int(0.28 * SR), N - i)) / SR
    duck[i:i + len(t)] = np.minimum(duck[i:i + len(t)], 0.45 + 0.55 * np.minimum(1, t / 0.24) ** 1.5)
kicks = np.zeros((N, 2))
for n in list(range(8, 20)) + list(range(28, 52)):
    k = kick(0.8 if n < 20 else 1.0)
    i = int(b(n) * SR)
    kicks[i:i + len(k)] += (k * 0.9)[: N - i, None]
mix = (mix - kicks * 0.0) * duck[:, None] * 0.82 + kicks * 0.35
# a short room: an exponentially decaying noise tail, convolved by FFT
tail = rng.standard_normal((int(1.6 * SR), 2)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 4.2)[:, None]
size = 1 << int(np.ceil(np.log2(N + len(tail))))
wet = np.stack([np.fft.irfft(np.fft.rfft(hp(mix[:, c], 300), size) * np.fft.rfft(tail[:, c], size), size)[:N] for c in range(2)], axis=1)
mix = mix + wet * (0.16 / np.max(np.abs(wet)) * np.max(np.abs(mix)))
fade = np.minimum(1, (TOTAL - np.arange(N) / SR) / 1.6).clip(0, 1) ** 1.5
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * 1.15) * 0.89 * fade[:, None]
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((mix * 32767).astype("<i2").tobytes())
print(f"{sys.argv[1]}: {TOTAL:.2f} s, peak {np.max(np.abs(mix)):.2f}")
