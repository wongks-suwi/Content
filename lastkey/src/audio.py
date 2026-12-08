"""Synthesised soundtrack for THE LAST KEY ep.01 (original mystery bed + effects).
Usage: python3 audio.py out.wav
Everything is generated from scratch (numpy only); no samples, no borrowed melodies.
"""
import sys, wave
import numpy as np

SR = 44100
DUR = 85.0
TAIL = 3.0
N = int((DUR + TAIL) * SR)
rng = np.random.default_rng(7)
L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)

BEAT = 60 / 66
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

def bell(f, d=6.0, g=1.0):
    t = tt(d); out = np.zeros(len(t))
    for k, (r, a) in enumerate([(.56, 1), (.92, .6), (1.19, .8), (1.7, .5), (2.0, .9), (2.74, .4), (3.0, .35), (4.07, .2)]):
        out += a * np.sin(2 * np.pi * f * r * t + k) * np.exp(-t / (3.2 / (1 + .45 * k)))
    out *= np.minimum(1, t / .003)
    return out / 3.2 * g

def creak(d=2.2, g=1.0):
    t = tt(d)
    wob = np.convolve(rng.standard_normal(len(t)), np.ones(2000) / 2000, 'same') * 40
    f = 85 + 35 * np.sin(2 * np.pi * 2.3 * t) + 25 * t / d * 3 + wob * 6
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sign(np.sin(ph)) * .5 + np.sin(ph) * .5)
    pulse = (np.sin(2 * np.pi * 17 * t + 3 * np.sin(2 * np.pi * .7 * t)) > .2) * 1.0
    pulse = np.convolve(pulse, np.ones(300) / 300, 'same')
    return s * pulse * np.sin(np.pi * t / d) ** 1.5 * g

def swell(freqs, d, g=1.0):
    t = tt(d); out = np.zeros(len(t))
    for f in freqs:
        for det in (1.0, 1.006):
            for h in range(1, 6):
                out += np.sin(2 * np.pi * f * det * h * t + h) / h ** 1.1
    return out * (np.sin(np.pi * t / d) ** 2) * g / (len(freqs) * 2)

def riser(d, g=1.0):
    n = bandnoise(d, 1200, 9000); t = tt(d)
    return n * (t / d) ** 2.2 * g

def rev_swell(d, g=1.0):
    n = bandnoise(d, 200, 3000); t = tt(d)
    return n * (t / d) ** 3 * g

tl = np.arange(N) / SR
# ---------- beds (never silent) ----------
wind = bandnoise(DUR + TAIL, 250, 2200)
wlfo = 1 + .55 * np.sin(2 * np.pi * tl / 9.1) + .3 * np.sin(2 * np.pi * tl / 4.3 + 1)
wamp = .045 * np.clip(wlfo, .15, 2)
# quieter on the clock tower, whispers gap hush 67-72
wamp *= 1 - .6 * ((tl > 67) & (tl < 72))
drone = (np.sin(2 * np.pi * 55 * tl) + .6 * np.sin(2 * np.pi * 55.4 * tl) + .35 * np.sin(2 * np.pi * 82.4 * tl + 1) + .15 * np.sin(2 * np.pi * 110.3 * tl))
dsw = .5 + .5 * np.sin(2 * np.pi * tl / 14 - 1.2)
damp = .035 + .03 * dsw
damp *= 1 + .8 * np.clip((tl - 58) / 15, 0, 1) * (tl < 73.5)
hiss = bandnoise(DUR + TAIL, 4000, 11000) * .006
L += wind * wamp + drone * damp + hiss
R += np.roll(wind, 900) * wamp + np.roll(drone, 300) * damp + np.roll(hiss, 500)

# ---------- title 0-6 : twang riff + brass stab ----------
A, C, E, G, D = 220.0, 261.63, 329.63, 392.0, 293.66
for i, (ts, f) in enumerate([(.4, A / 2), (1.1, A / 2), (1.8, C / 2), (2.45, E / 2)]):
    put(ts, bass(f, .8, .55))
for ts, f in [(.8, E), (1.5, A * 2), (2.15, G), (2.8, E * 1.0)]:
    put(ts, twang(f, 1.4, .5), 1, -.15)
put(2.9, brass([A / 2, C, E], 1.8, .55, .5)); put(2.9, thud(.8))
put(3.0, swish(1.2, .08))
put(4.6, vibes(E * 2, 2.5, .15), 1, .2); put(5.1, vibes(A * 4, 2.5, .1), 1, -.2)

# ---------- S1 6-16 : question. sparse vibes motif over drone ----------
for k, (ts, f) in enumerate([(7.5, A * 2), (9.3, C * 2), (11.1, E * 2), (13.5, D * 2), (14.9, C * 2)]):
    put(ts, vibes(f, 3, .14), 1, -.3 + .15 * k)
put(6.0, rev_swell(1.6, .1))

# ---------- S2 16-27 : rumour. slow bass + soft twang ----------
for k, ts in enumerate(np.arange(17.0, 27.0, 2 * BEAT)):
    put(ts, bass([A / 2, A / 2, G / 2, E / 2][k % 4], 1.6, .4))
for ts, f in [(18.0, E), (20.7, G), (22.4, A), (24.9, C * 2)]:
    put(ts, twang(f, 2.0, .32), 1, .25)
for ts in np.arange(18.0, 27.0, BEAT * 2): put(ts, tick(1500, .05))
put(26.1, swish(1.0, .07))

# ---------- S3a 27-33 alley : footsteps, distant ----------
for ts in np.arange(27.4, 33.0, .62):
    put(ts, thud(.1, .16) * .6, 1, .1); put(ts, click(.5) * .5, 1, .1)
put(28.0, vibes(E * 2, 3, .09), 1, .3)

# ---------- S3b 33-43 clock tower: three chimes, stopped hands ----------
put(33.0, rev_swell(2.6, .12))
for ts in (36.0, 38.8, 41.4):
    put(ts, bell(196, 7, .75)); put(ts, thud(.35, .6))
put(42.2, vibes(A * 4, 3, .05), 1, .3)

# ---------- S4a 43-49 key glows: shimmer ----------
put(42.3, riser(1.3, .22))
for k, f in enumerate([E * 2, A * 2, C * 4, E * 4, A * 4, C * 8]):
    put(43.4 + k * .09, vibes(f, 3.4, .16), 1, -.4 + .16 * k)
put(43.4, brass([A, E * 2], 2.2, .22, .8)); put(43.4, thud(.7))
put(45.0, vibes(E * 4, 3, .06), 1, .4)

# ---------- S4b 49-58 door appears: creak + low swell ----------
put(49.0, swell([A / 2, C, E], 6.5, .26))
put(50.8, creak(2.6, .12), 1, .2)
put(53.2, wood(.6)); put(53.5, wood(.4))
put(55.0, bell(110, 6, .18))

# ---------- S5 58-80 : heartbeat accelerates, hush, door opens ----------
t_ = 58.0; gap = 1.1; gain_ = .35
while t_ < 73.4:
    put(t_, thud(gain_, .3)); put(t_ + .28, thud(gain_ * .6, .25))
    t_ += gap; gap = max(.55, gap * .93); gain_ = min(.7, gain_ * 1.03)
put(70.0, riser(3.5, .3)); put(70.0, rev_swell(3.5, .1))
# 73.5 door opens: boom, stab, fire
put(73.4, thud(1.1, .9)); put(73.4, brass([A / 2, C, E, A], 3.0, .62, .9))
put(73.4, swish(1.4, .25)); put(73.6, bell(98, 8, .5))
nf = 6.6
fire = bandnoise(nf, 100, 900) * (.5 + .5 * np.convolve(rng.standard_normal(int(nf * SR)), np.ones(4000) / 4000, 'same') * 14)
put(73.4, fire * np.minimum(1, tt(nf) / .5) * .05 * np.clip((6.6 - tt(nf)) / 2, 0, 1) , 1, 0)
for _ in range(220):
    ts = 73.5 + rng.uniform(0, 6.2)
    put(ts, click(rng.uniform(.15, .55)), 1, rng.uniform(-.5, .5))

# ---------- END 80-85 ----------
put(80.2, rev_swell(1.4, .1))
put(81.2, vibes(E * 2, 4, .2), 1, -.2); put(81.9, vibes(A * 2 * 1.0595, 4, .16), 1, .2)  # unresolved tritone-ish
put(82.4, bell(147, 6, .3))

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
mix = mix / np.max(np.abs(mix)) * 0.62
pcm = (mix * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], round(N / SR, 1), 's')
