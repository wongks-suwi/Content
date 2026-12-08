"""Synthesised soundtrack for THE BISHOP ep.1 (original spy-jazz bed + rain + effects).
Usage: python3 audio.py out.wav
Everything is generated from scratch (numpy only); no samples, no borrowed melodies.
"""
import sys, wave
import numpy as np

SR = 44100
DUR = 105.0
TAIL = 3.0
N = int((DUR + TAIL) * SR)
rng = np.random.default_rng(7)
L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)

BEAT = 60 / 96
BAR = BEAT * 4
EIGHTH = BEAT / 2

def put(t, sig, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i]
    lg = gain * (1 - max(pan, 0)); rg = gain * (1 + min(pan, 0))
    L[i:i + len(sig)] += sig * lg
    R[i:i + len(sig)] += sig * rg

def tt(d):
    return np.arange(int(d * SR)) / SR

def env_ad(d, a=0.005, tau=0.3):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / tau)

def bandnoise(d, lo, hi):
    n = int(d * SR)
    w = rng.standard_normal(n)
    F = np.fft.rfft(w)
    f = np.fft.rfftfreq(n, 1 / SR)
    m = np.clip((f - lo) / (lo * 0.3 + 1), 0, 1) * np.clip((hi - f) / (hi * 0.3 + 1), 0, 1)
    out = np.fft.irfft(F * m, n)
    return out / (np.std(out) + 1e-9)

# ---------------- instruments ----------------
def bass(f, d, g=1.0):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)
    return s * env_ad(d, .006, .33) * g

def ks(f, d, decay=0.996, bright=1.0):
    n = int(d * SR); P = max(2, int(SR / f))
    chunk = rng.uniform(-1, 1, P) * bright
    chunk = np.convolve(chunk, np.ones(3) / 3, mode='same')
    out = np.zeros(n + P); out[:P] = chunk; prev = chunk
    k = 1
    while k * P < n:
        sh = np.concatenate(([prev[-1]], prev[:-1]))
        prev = decay * 0.5 * (prev + sh)
        out[k * P:(k + 1) * P] = prev; k += 1
    out = out[:n]
    return out / (np.max(np.abs(out)) + 1e-9)

def twang(f, d, g=1.0):
    s = ks(f, d, .9965)
    t = tt(d)
    trem = 1 + .18 * np.sin(2 * np.pi * 6 * t)
    return s * trem * np.exp(-t / (d * .6)) * g

def brass(freqs, d, g=1.0, tau=.28):
    t = tt(d); out = np.zeros(len(t))
    for f in freqs:
        for det in (1.0, 1.004):
            for h in range(1, 8):
                out += np.sin(2 * np.pi * f * det * h * t + h) / (h ** .95)
    a = np.minimum(1, t / .025)
    return out * a * np.exp(-t / tau) * g / (len(freqs) * 3)

def vibes(f, d, g=1.0):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 3.97 * t) + .1 * np.sin(2 * np.pi * f * 9.2 * t)
    return s * (1 + .25 * np.sin(2 * np.pi * 5 * t)) * np.exp(-t / 1.3) * g

def harpsi(f, d, g=1.0):
    s = ks(f, d, .992, bright=1.6)
    return s * np.exp(-tt(d) / .5) * g

def kick(g=1.0, d=.22):
    t = tt(d); f = 45 + 60 * np.exp(-t / .03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .07) * g

def brush(d=.16, g=1.0):
    n = bandnoise(d, 2500, 9000)
    return n * np.exp(-tt(d) / .06) * g

def hat(g=1.0):
    n = bandnoise(.06, 6000, 12000)
    return n * np.exp(-tt(.06) / .015) * g

def bongo(f, g=1.0):
    t = tt(.12); ph = 2 * np.pi * np.cumsum(f * (1 + .35 * np.exp(-t / .015))) / SR
    return np.sin(ph) * np.exp(-t / .035) * g

def tick(f=1800, g=1.0):
    t = tt(.04)
    return np.sin(2 * np.pi * f * t) * np.exp(-t / .004) * g

def click(g=1.0):
    t = tt(.015)
    return bandnoise(.015, 2500, 9000) * np.exp(-t / .003) * g

def thud(g=1.0, d=.4):
    t = tt(d)
    return (np.sin(2 * np.pi * (55 + 40 * np.exp(-t / .05)) * t) * np.exp(-t / .12) + .4 * bandnoise(d, 80, 1200) * np.exp(-t / .05)) * g

def wood(g=1.0):
    t = tt(.09)
    return (np.sin(2 * np.pi * 760 * t) + .5 * np.sin(2 * np.pi * 1210 * t)) * np.exp(-t / .018) * g

def swish(d, g=1.0):
    n = bandnoise(d, 1500, 7000); t = tt(d)
    return n * np.sin(np.pi * t / d) ** 2 * g

def beep(f, d, g=1.0):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.minimum(1, t / .005) * np.minimum(1, (d - t) / .005) * g

# ---------------- beds ----------------
# rain + city hum under everything (never silent)
rain = bandnoise(DUR + TAIL, 1200, 9500)
rain_amp = 0.075 * (1 + .25 * np.sin(2 * np.pi * np.arange(N) / SR / 7.3))
tl = np.arange(N) / SR
# rain dips briefly at 56.0 -> 56.7 (script: "ฝนหยุดชั่วครู่")
rain_amp *= 1 - .85 * ((tl > 56.0) & (tl < 56.7))
hum = bandnoise(DUR + TAIL, 40, 220) * .07 + np.sin(2 * np.pi * 55 * tl) * .02
L += rain * rain_amp; R += np.roll(rain, 900) * rain_amp
L += hum; R += hum

# ---------------- timeline helpers ----------------
BASS_A = [82.41, 98.0, 110.0, 123.47]
BASS_B = [110.0, 98.0, 82.41, 73.42]

def bass_line(t0, t1, g=.8, full=True):
    b = int(np.ceil(t0 / BAR))
    while b * BAR < t1:
        pat = BASS_A if b % 2 == 0 else BASS_B
        if full:
            for k in range(4):
                tm = b * BAR + k * BEAT
                if t0 <= tm < t1: put(tm, bass(pat[k], BEAT * .95), g * .55)
        else:
            tm = b * BAR
            if t0 <= tm < t1: put(tm, bass(pat[0] / 1.0, BAR * .9), g * .6)
        b += 1

def drums(t0, t1, g=.6, bongos=False):
    k = int(np.ceil(t0 / EIGHTH))
    while k * EIGHTH < t1:
        tm = k * EIGHTH; beat8 = k % 8
        swing = EIGHTH * .12 if k % 2 else 0
        put(tm + swing, hat(g * .35), 1, .25)
        if beat8 in (2, 6): put(tm, brush(.18, g * .5), 1, -.1)
        if beat8 == 0: put(tm, kick(g * .5), 1)
        if bongos and k % 2 == 1: put(tm, bongo(300 if k % 4 == 1 else 410, g * .45), 1, -.3)
        k += 1

RIFF = [164.81, 164.81, 196.0, 185.0, 164.81, 146.83, 164.81, None]
def guitar(t0, t1, g=.5, every=1):
    b = int(np.ceil(t0 / BAR))
    while b * BAR < t1:
        if b % every == 0:
            for k, f in enumerate(RIFF):
                if f is None: continue
                tm = b * BAR + k * EIGHTH
                if t0 <= tm < t1: put(tm, twang(f, .55, g * .55), 1, .35)
        b += 1

CH_STAB = [164.81, 246.94, 329.63, 392.0]          # Em
CH_FINAL = [164.81, 246.94, 392.0, 587.33, 739.99]  # Em add9 / maj7 colour

# ---------------- score ----------------
bass_line(0, 8, .5, full=False)                   # intro: single bass notes under rain
bass_line(8, 28, .75); drums(8, 28, .55)          # drums + bass
guitar(10, 18, .45, every=2); guitar(18, 28, .5)
put(18.0, vibes(659.25, 3.0, .35), 1, -.2)        # diamond 'ting'
put(18.0, tick(2400, .5)); put(19.2, vibes(493.88, 2.5, .22), 1, .2)
bass_line(28, 38, .5, full=False)                 # music thins to bass only
put(38.4, brass(CH_STAB, .9, .8, .3)); put(38.55, wood(.7))
bass_line(38, 47, .8); drums(38.4, 47, .65); guitar(38.4, 47, .6)
for ts in (47.0, 49.25, 51.5, 53.75):             # disguise changes
    put(ts, brass([196, 293.66, 392, 466.16], .35, .7, .12))
bass_line(47, 56, .7); drums(47, 56, .45, bongos=True); guitar(49, 56, .4, every=2)
# 56-58 music stops, rain dips; 58-66 bass returns very softly
bass_line(58, 66, .38, full=False)
# 66-76 tension: pulse + accelerating snare roll, hard stop at 76
k = 0; tm = 66.0
while tm < 76.0:
    prog = (tm - 66) / 10
    put(tm, brush(.06, .25 + .8 * prog), 1, (-.2 if k % 2 else .2))
    tm += .55 * (1 - prog) + .055; k += 1
t = 66.0
while t < 76:
    put(t, bass(82.41, .3, .22 + .3 * (t - 66) / 10)); t += EIGHTH
# 76-86: harpsichord diagonal runs
run = [329.63, 369.99, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25]
b = int(np.ceil(76 / BAR))
while b * BAR < 86:
    for k, f in enumerate(run):
        tm = b * BAR + k * .15
        if tm < 86: put(tm, harpsi(f, .8, .5), 1, -.3 + k * .08)
    b += 1
bass_line(76, 86, .35, full=False); drums(76, 86, .25)
# 86-98: unresolved sustained chord (tritone) + heartbeat
t = tt(14.0)
sw = np.minimum(1, t / 5) * np.clip((12.0 - t) / 3.0, 0, 1) * (1 + .15 * np.sin(2 * np.pi * .4 * t))
dis = (np.sin(2 * np.pi * 164.81 * t) + .8 * np.sin(2 * np.pi * 233.08 * t) + .6 * np.sin(2 * np.pi * 349.23 * t) + .35 * np.sin(2 * np.pi * 3 * 164.81 * t)) * sw * .16
put(86.0, dis, 1, 0)
hb = 86.5
while hb < 98.0:
    put(hb, kick(.55, .25)); put(hb + .22, kick(.35, .25)); hb += .83
# 98+ title: full chord, twang, card thud
put(98.1, brass(CH_FINAL, 5.0, 1.0, 1.3))
put(98.1, bass(82.41, 5.0, .7)); put(98.1, bass(41.2, 4.0, .5))
put(99.6, twang(164.81, 3.0, .8), 1, .2)
put(103.45, thud(1.0)); put(103.5, bandnoise(.1, 400, 3000) * np.exp(-tt(.1) / .02) * .5)

# ---------------- effects timed to picture ----------------
# 02:00 tick-tock early
t = .4; n = 0
while t < 28:
    put(t, tick(1700 if n % 2 == 0 else 1300, .22), 1, .2); t += 1.0; n += 1
# counters 38 then 12 (scene 2 starts at 8.0)
for k in range(1, 39): put(8 + 1 + k * (4 / 38), click(.5), 1, -.3)
for k in range(1, 13): put(8 + 5.5 + k * (2.5 / 12), click(.55), 1, .3)
# diamond shimmer pings (scene 3 flicker)
for k in range(8): put(19.3 + k * .28, tick(3000, .12), 1, .4)
# alarm 29.0-31.0 then cut; laser hum fade
for k in range(4): put(29.0 + k * .5, beep(880, .25, .35)); put(29.25 + k * .5, beep(660, .2, .3))
for k in range(6): put(30.2 + 2.2 * 0 + k * 1.1, click(.2))  # relay clicks as lasers cut
# card
put(40.0, swish(.5, .12))
# scene change swishes
for ts in (8, 18, 28, 38, 47, 56, 66, 76, 86, 98): put(ts, swish(.35, .17), 1, 0)
# 12 guards appear (scene 8 at 66)
for i in range(12): put(66 + .8 + i * .45, wood(.28), 1, -.4 + i * .07)
put(72.5, thud(.7)); put(72.5, brass([164.81, 233.08], .6, .55, .25))
# cracking glass 87-92
for ts in (87.0, 87.4, 88.1, 88.3, 89.0, 89.6, 90.2):
    put(ts, bandnoise(.08, 3000, 11000) * np.exp(-tt(.08) / .015) * .35, 1, rng.uniform(-.4, .4))
put(89.5, vibes(1318.5, 2.5, .15)); put(90.4, vibes(1396.9, 2.5, .12), 1, .2)  # glass tinkle
for ts in (89.5, 90.0, 90.4): put(ts, tick(4000, .15))

# ---------------- master ----------------
def reverb(x):
    y = x.copy()
    for dly, g in ((.047, .28), (.083, .2), (.139, .14), (.211, .09)):
        s = int(dly * SR); y[s:] += x[:-s] * g
    return y
Lr = reverb(L); Rr = reverb(np.roll(R, 600))
mix = np.stack([Lr, Rr], 1)
# fades
tm = np.arange(N) / SR
fin = np.clip(tm / .8, 0, 1); fout = np.clip((DUR + TAIL - tm) / 1.5, 0, 1)
mix *= (fin * fout)[:, None]
mix = np.tanh(mix * 1.1)
mix = mix / np.max(np.abs(mix)) * 0.7
pcm = (mix * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], round(N / SR, 1), 's')
