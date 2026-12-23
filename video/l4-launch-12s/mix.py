"""mix.py: the film's sound, cut from one track on its own beats, and three sounds. Writes out/music-NAME.wav (48 kHz, 12 s) and says how loud each half second is.
Needs numpy and ffmpeg. The files are the 20 second film's, in ../l4-launch/music, named in its CREDIT.md."""
import pathlib, subprocess, sys
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent; MUSIC = HERE.parent / "l4-launch/music"; SR, LEN = 48000, 12.0


def load(name, at=0.0, n=None):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", str(at), *(["-t", str(n)] if n else []), "-i", str(MUSIC / name), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).copy()


def put(bed, x, at, gain=1.0, fade_in=0.0, fade_out=0.0):
    n = len(x); t = np.arange(n) / SR; g = np.full(n, 10 ** (gain / 20))
    if fade_in: g *= np.clip(t / fade_in, 0, 1)
    if fade_out: g *= np.clip((n / SR - t) / fade_out, 0, 1) ** 1.5
    a = round(at * SR); x = x * g[:, None]
    if a < 0: x, a = x[-a:], 0
    x = x[:len(bed) - a]; bed[a:a + len(x)] += x


# film second, track second, how long, fade in, fade out. The joins stand 15 ms before a beat, two or four beats of the track are left out at each, so the drums
# go on as if nothing was missing. The first two seconds are the 20 second film's; the first hit is the track's own; so is the last.
MIXES = {
    # "Epical Drums 02": the phrase's first bar; the bar before the drop, and the drop (50.018); its last bar and a half, to the hit it dies away from (55.018); its own last hit (114.0)
    "drums": dict(file="epical-drums-02.mp3", parts=[(0.0, 42.019, 1.997, 0.0, 0.012), (1.985, 48.003, 3.012, 0.012, 0.012), (4.985, 52.003, 3.95, 0.012, 0.5), (8.78, 113.78, 3.22, 0.05, 0.9)], build=(-6.5, -5.85, -2.0)),
    # "Sparta": strings and kicks (24.0); the bar before the drop, and the drop (32.0); its last bar, to the stop (37.0); the last hit (48.0)
    "sparta": dict(file="sparta.mp3", parts=[(0.0, 24.0, 1.997, 0.0, 0.012), (1.985, 29.985, 4.012, 0.012, 0.012), (5.985, 34.985, 2.75, 0.012, 0.5), (8.97, 47.976, 3.03, 0.01, 1.0)], build=(-4.0, -3.5, -1.5)),
}
DROP, CARD = 4.0, 9.0


def ring(x, n=4.8, rt=9.0, seed=3):
    """The sound in a very large dark hall: what makes the last hit ring on under the end card."""
    r = np.random.default_rng(seed); k = round(n * SR); t = np.arange(k) / SR; out = []
    for c in range(2):
        f = np.fft.rfftfreq(k, 1 / SR); h = np.fft.irfft(np.fft.rfft(r.standard_normal(k)) / (1 + (f / 420) ** 2), k) * 10 ** (-3 * t / rt) * np.clip(t / .03, 0, 1)
        m = len(x) + k; y = np.fft.irfft(np.fft.rfft(x[:, c], m) * np.fft.rfft(h, m), m); out.append(y / np.abs(y).max())
    return np.stack(out, 1)


def mix(name):
    m = MIXES[name]; bed = np.zeros((round(LEN * SR), 2), np.float64); d = DROP
    for at, src, n, fi, fo in m["parts"]:
        put(bed, load(m["file"], src, n), at, 0.0, fi, fo)
    # the level: the first hit whole; then held back, and growing from the second bar; a quarter second of breath; the drop at full level
    t = np.arange(len(bed)) / SR; db = np.interp(t, [0, .35, .7, 2.0, d - .27, d - .2, d - .03, d - .005], [0, 0, *m["build"], -11, -11, 0]); bed *= 10 ** (db / 20)[:, None]
    bed /= np.abs(bed).max()
    hit, boom, riser = load("drum-deep-impact.wav"), load("movie-trailer-epic-impact.wav")[round(0.86 * SR):], load("cinematic-trailer-riser.wav")
    put(bed, hit, -0.105, -6.0)                                       # the first picture
    put(bed, riser, d - 2.54, -8.0, 0.7)                                   # into the drop
    put(bed, boom, d - 0.03, -6.0, 0.02)                              # the drop
    put(bed, boom, CARD - 0.03, -6.0, 0.02); put(bed, ring(boom[:round(1.2 * SR)], 3.0), CARD - 0.03, -9.0, 0.0, 1.0)          # the end card, and its hall
    x = np.tanh(bed * 1.1)                                            # soft at the very top
    x[-round(0.3 * SR):] *= np.linspace(1, 0, round(0.3 * SR))[:, None]
    out = HERE / "out"; out.mkdir(exist_ok=True); f = out / f"music-{name}.wav"; raw = ["-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-"]
    said = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", *raw, "-af", "ebur128", "-f", "null", "-"], input=x.tobytes(), capture_output=True).stderr.decode(); loud = float(said.rsplit("I:", 1)[1].split("LUFS")[0])
    # one gain for the whole film (its quiet parts stay quiet), then only the peaks are held under -1.5 dB
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *raw, "-af", f"volume={-13.6 - loud:.2f}dB,alimiter=limit=0.82:attack=2:release=60:level=false", "-ar", str(SR), "-c:a", "pcm_s24le", str(f)], input=x.tobytes(), check=True)
    said = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", str(f), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True).stderr.decode()[-700:]
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout, "<f4")
    print(name, len(y) / SR, "s,", said.rsplit("I:", 1)[1].split("LUFS")[0].strip(), "LUFS, peak", said.rsplit("Peak:", 1)[1].split("dBFS")[0].strip(), "dB; each half second:", " ".join(str(int(20 * np.log10(np.sqrt((y[k:k + SR // 2] ** 2).mean()) + 1e-6))) for k in range(0, len(y), SR // 2)))


for n in sys.argv[1:] or MIXES:
    mix(n)
