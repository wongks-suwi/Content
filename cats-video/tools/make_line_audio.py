import numpy as np, wave, sys, json
SR = 44100
D = 35.0
N = int(SR * D)
rng = np.random.default_rng(7)
def tone(f, d, a=0.3, dec=3.0, harm=(1, .5, .25, .12)):
    t = np.arange(int(SR * d)) / SR
    y = sum(h * np.sin(2 * np.pi * f * (i + 1) * t + i) for i, h in enumerate(harm))
    return a * y * np.exp(-dec * t) * np.minimum(1, t / 0.005)
def add(buf, y, at):
    i = int(at * SR)
    if i >= len(buf): return
    y = y[: len(buf) - i]
    buf[i:i + len(y)] += y
def lp(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")
mus = np.zeros(N)
bpm = 96; beat = 60 / bpm
chords = [(48, [60, 64, 67, 71]), (45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (43, [59, 62, 65, 67])]
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
t = 0; bar = 0
while t < D:
    root, ch = chords[bar % 4]
    add(mus, tone(mf(root - 12), 1.6, .22, 2.2, (1, .4, .1)), t)
    for k, off in enumerate([0, 1, 2]):
        for j, m in enumerate(ch):
            if (k, j) in [(0, 0), (1, 1), (1, 3), (2, 2)]:
                add(mus, tone(mf(m + 12 * (j % 2 == 0)), 1.2, .13, 3.5), t + off * beat + j * 0.03)
    # brush swish
    for k in range(3):
        n = lp(rng.standard_normal(int(SR * 0.12)), 12) * np.exp(-np.arange(int(SR * 0.12)) / (SR * 0.03)) * (0.05 if k else 0.09)
        add(mus, n, t + k * beat)
    t += 3 * beat; bar += 1
mus *= 1.0
# voice: cleaned up (EQ for intelligibility, gentle compression)
import os
VDIR = os.environ.get("VOICE_DIR", "voice_en")   # voice_en | voice_th
def clarify(x, sr):
    try:
        from scipy.signal import resample_poly
        x = resample_poly(x, SR, sr)
    except Exception:
        x = np.interp(np.arange(0, len(x), sr / SR), np.arange(len(x)), x)
    n = len(x); X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(fr)
    g *= np.clip((fr - 70) / 90, 0, 1)                      # high-pass ~100 Hz
    th = VDIR.endswith("th")
    g *= 1 + (0.9 if th else 0.35) * np.exp(-((fr - 3000) / 1400) ** 2)   # presence
    if th:
        g *= 1 + 0.5 * np.exp(-((fr - 1200) / 500) ** 2)
        g *= 1 / (1 + (fr / 7600) ** 6)
    x = np.fft.irfft(X * g, n)
    x = x / (np.abs(x).max() + 1e-9)
    x = np.tanh(x * (2.2 if th else 1.6)) / np.tanh(2.2 if th else 1.6)                     # soft compression: evens out loud/quiet syllables
    return x / (np.abs(x).max() + 1e-9) * 0.9
voice = np.zeros(N)
starts = [10, 195 + 10, 501 + 10, 702 + 10, 858 + 10]
for i, s in enumerate(starts):
    w = wave.open(f"/home/user/Content/cats-video/tools/{VDIR}/v{i+1}.wav")
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    add(voice, clarify(x, w.getframerate()), s / 30)
# duck music under voice
env = np.abs(voice); k = int(SR * 0.25)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.8 * np.clip(env * 12, 0, 1)
mus *= duck * 0.7
# sfx
sfx = np.zeros(N)
def swoosh(at, d=0.5, up=True):
    n = int(SR * d); x = rng.standard_normal(n)
    x = lp(x, 30) - lp(x, 200)
    e = np.sin(np.pi * np.arange(n) / n) ** 2
    add(sfx, x * e * 0.8, at)
def ping(at, m=88, a=.18): add(sfx, tone(mf(m), 0.8, a, 5, (1, .3)), at)
def pop(at, f=500, a=.3):
    t_ = np.arange(int(SR * .12)) / SR
    add(sfx, a * np.sin(2 * np.pi * (f + 600 * np.exp(-t_ * 40)) * t_) * np.exp(-t_ * 30), at)
def scratch(at):
    n = int(SR * 0.035); x = lp(rng.standard_normal(n), 3) * np.hanning(n) * 0.05
    add(sfx, x, at)
def pour(at, d=1.2):
    n = int(SR * d); x = lp(rng.standard_normal(n), 6) * np.hanning(n) * 0.18
    add(sfx, x, at)
def shake(at, d=3.4):
    for k in range(int(d * 7)):
        n = int(SR * .05); x = lp(rng.standard_normal(n), 3) * np.hanning(n) * 0.25
        add(sfx, x, at + k / 7)
def whisk(at, d=3.5):
    for k in range(int(d * 9)):
        n = int(SR * .08); x = (lp(rng.standard_normal(n), 4) - lp(rng.standard_normal(n), 30)) * np.hanning(n) * .12
        add(sfx, x, at + k / 9)
def sec(f): return f / 30
for tr in (195, 501, 702, 858):
    swoosh(sec(tr - 13), .6)
pop(sec(14)); pop(sec(30), 420); pop(sec(44), 620)
ping(sec(92), 93); ping(sec(98), 96); ping(sec(104), 100)
whisk(sec(195 + 100), 3.6)
pour(sec(195 + 22), 1.0)
shake(sec(195 + 130), 3.5)
pour(sec(195 + 254), 1.3)
ping(sec(195 + 206), 96); ping(sec(195 + 214), 100)
ping(sec(195 + 290), 98); ping(sec(195 + 296), 101)
pop(sec(501 + 28), 380)
for k in range(5): pop(sec(702 + 14 + 20 * k), 400 + 60 * k, .22)
for fr in (26, 46, 66): ping(sec(702 + fr), 91 + fr // 20, .14)
add(sfx, tone(mf(50), 0.4, .25, 6), sec(702 + 96))
add(sfx, tone(mf(60), 0.4, .25, 6), sec(702 + 116)); ping(sec(702 + 124), 96)
ping(sec(702 + 134), 62, .2)
swoosh(sec(858 + 118), .5)
for k, m in enumerate([84, 88, 91, 96]): ping(sec(858 + 160 + 4 * k), m, .2)
ping(sec(858 + 158), 96); ping(sec(858 + 164), 100); ping(sec(858 + 170), 103)
mix = mus + voice * 1.25 + sfx * 0.8
mix = np.tanh(mix * 1.1)
fade = np.minimum(1, (N - np.arange(N)) / (SR * 0.8))
mix *= fade
mix = mix / np.abs(mix).max() * 0.92
out = (mix * 32767).astype(np.int16)
w = wave.open("/home/user/Content/cats-video/public/line.wav", "wb")
w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes()); w.close()
print("ok", len(out) / SR)
