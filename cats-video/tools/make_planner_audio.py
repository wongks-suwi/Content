"""Synthesises the soundtrack (mid-century jazz + cartoon SFX) for the 45 s film.
Cue times are in seconds and match the animation frames at 30 fps (see scenes/*.tsx)."""
import numpy as np, wave, sys
sr = 44100
DUR = 85.0
N = int(sr * DUR)
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(sr * d)) / sr
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def lp(x, w):  # crude lowpass (moving average)
    return np.convolve(x, np.ones(w) / w, mode="same")
def hp(x):
    return np.concatenate([[0], np.diff(x)])
def noise(d): return rng.uniform(-1, 1, int(sr * d))

def add(buf, t, w, g=1.0):
    i = int(t * sr)
    if i >= len(buf) or i < 0: return
    e = min(len(buf), i + len(w))
    buf[i:e] += w[: e - i] * g

# ---------- instruments ----------
def vibes(m, d=0.5):
    t = T(d + 0.7); f = mtof(m)
    w = np.sin(2*np.pi*f*t) + 0.25*np.sin(2*np.pi*4*f*t)*np.exp(-5*t) + 0.1*np.sin(2*np.pi*10*f*t)*np.exp(-12*t)
    return w * np.exp(-2.6*t) * (1 - np.exp(-t*300)) * (1 + 0.18*np.sin(2*np.pi*5.5*t))
def pluck(m, d=0.35, dec=7):
    t = T(d + 0.3); f = mtof(m)
    w = np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*2*f*t) + 0.25*np.sin(2*np.pi*3*f*t)
    return w * np.exp(-dec*t) * (1 - np.exp(-t*600))
def bass(m):
    t = T(0.6); f = mtof(m)
    w = np.sin(2*np.pi*f*t) + 0.45*np.sin(2*np.pi*2*f*t)*np.exp(-6*t) + 0.2*np.sin(2*np.pi*3*f*t)*np.exp(-10*t)
    return w * np.exp(-4.2*t) * (1 - np.exp(-t*400))
def hat(open_=False):
    t = T(0.18 if open_ else 0.06); return hp(noise(len(t)/sr)) * np.exp(-t*(18 if open_ else 70))
def brush():
    t = T(0.22); return lp(noise(0.22), 5) * np.exp(-t*14) * 0.9
def wood(hi=False):
    t = T(0.1); f = 1250 if hi else 880
    return (np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*f*2.3*t)) * np.exp(-t*55)
def shaker():
    t = T(0.07); return hp(noise(0.07)) * np.exp(-t*50) * 0.7
def pad(ms, d):
    t = T(d); w = sum(np.sin(2*np.pi*mtof(m)*t) + 0.3*np.sin(2*np.pi*mtof(m)*2.003*t) for m in ms) / len(ms)
    a = np.minimum(1, t/0.35); r = np.minimum(1, (d - t)/0.35)
    return w * a * r * (1 + 0.06*np.sin(2*np.pi*5*t))

# ---------- SFX ----------
def chirp(f0, f1, d, dec=8, harm=0.0, vib=0.0, vf=8):
    t = T(d); f = f0 + (f1 - f0) * (t / d)
    if vib: f = f * (1 + vib*np.sin(2*np.pi*vf*t))
    ph = 2*np.pi*np.cumsum(f)/sr
    return (np.sin(ph) + harm*np.sin(2*ph)) * np.exp(-dec*t)
def sfx_bonk(): t = T(0.2); f = 180 + 520*np.exp(-t*10); return np.sin(2*np.pi*np.cumsum(f)/sr) * np.exp(-t*20) + 0.3*lp(noise(0.2),4)*np.exp(-t*60)
def sfx_boip(up=True): return chirp(320, 980, 0.14, 12, 0.3) if up else chirp(900, 300, 0.14, 12, 0.3)
def sfx_boing():
    t = T(0.7); f = 170 + 110*np.exp(-t*4); f = f*(1 + 0.3*np.sin(2*np.pi*16*t)*np.exp(-t*4.5))
    return np.sin(2*np.pi*np.cumsum(f)/sr) * np.exp(-t*4.5)
def sfx_thud(): t = T(0.3); f = 45 + 90*np.exp(-t*14); return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*12) + 0.25*lp(noise(0.3),30)*np.exp(-t*18)
def sfx_soft_thud(): return sfx_thud() * 0.55
def sfx_ping(f0=1568):
    t = T(0.9); return sum(a*np.sin(2*np.pi*f0*r*t)*np.exp(-d*t) for r, a, d in [(1,1,4),(2.76,.4,7),(5.4,.2,12)])
def sfx_pop(): return chirp(250, 1100, 0.07, 30)
def sfx_whoosh(d=0.6, peak=0.4):
    t = T(d); x = lp(noise(d), 25) * 3; env = np.sin(np.pi * np.clip(t/d, 0, 1))**2 ; env = np.where(t < d*peak, t/(d*peak), (d-t)/(d*(1-peak)))
    return x * np.clip(env, 0, 1)
def sfx_buzz(d):
    t = T(d); w = (2*((190*t) % 1) - 1) + (2*((196*t) % 1) - 1); w = lp(w, 5)
    env = np.minimum(1, t/0.15) * np.minimum(1, (d-t)/0.4)
    return w * (0.65 + 0.35*np.sin(2*np.pi*31*t)) * env * 0.5
def sfx_splash(): t = T(0.35); return lp(noise(0.35), 9) * np.exp(-t*9)
def sfx_dig():
    t = T(0.16); return lp(noise(0.16), 7)*np.exp(-t*28) + 0.7*np.sin(2*np.pi*95*t)*np.exp(-t*30)
def sfx_splat(): t = T(0.25); return lp(noise(0.25), 12)*np.exp(-t*16) + 0.5*np.sin(2*np.pi*70*t)*np.exp(-t*20)
def sfx_clunk():
    t = T(0.6)
    return (np.sin(2*np.pi*190*t)*np.exp(-t*14) + 0.7*np.sin(2*np.pi*318*t)*np.exp(-t*18) + 0.35*np.sin(2*np.pi*740*t)*np.exp(-t*28)) + 0.6*hp(noise(0.6))*np.exp(-t*220)
def sfx_creak(d=0.5):
    t = T(d); f = 95 + 45*np.sin(2*np.pi*6*t) + 60*t/d
    w = 2*((np.cumsum(f)/sr) % 1) - 1
    return lp(w, 10) * np.minimum(1, t/0.05) * np.minimum(1, (d-t)/0.15) * 0.5
def sfx_sigh(): t = T(1.0); return lp(noise(1.0), 80) * 6 * np.sin(np.pi*np.clip(t/1.0, 0, 1))**1.5 * 0.7
def sfx_wah(m, d=0.38):
    t = T(d); f = mtof(m) * (1 + 0.03*np.sin(2*np.pi*6*t)); w = 2*((np.cumsum(f)/sr) % 1) - 1
    w = lp(w, 14); env = np.minimum(1, t/0.04) * np.minimum(1, (d-t)/0.08) * (0.6 + 0.4*np.sin(np.pi*t/d))
    return w * env
def sfx_harp(notes, gap=0.05):
    out = np.zeros(int(sr*(gap*len(notes) + 1.6)))
    for i, m in enumerate(notes): add(out, i*gap, pluck(m, 0.9, 3.0) * 0.5)
    return out
def sfx_twinkle(n=14, span=1.6):
    out = np.zeros(int(sr*(span + 0.8)))
    for _ in range(n):
        m = int(rng.choice([96, 98, 100, 103, 105, 108]))
        add(out, rng.uniform(0, span), sfx_ping(mtof(m)) * rng.uniform(0.15, 0.4))
    return out

# ---------- music: mid-century swing in C, 120 BPM ----------
BPM = 120; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]]   # Cmaj7 Am7 Dm7 G7
BASS = [[36, 40, 43, 45], [33, 36, 40, 43], [38, 41, 45, 41], [31, 35, 38, 35]]
MEL = [(0,76,.5),(.5,79,.5),(1,76,1),(2.5,72,.5),(3,74,.5),(3.5,76,.5),
       (4,72,1.5),(6,69,.5),(6.5,72,.5),(7,76,1),
       (8,77,.5),(8.5,74,.5),(9,77,.5),(10,74,1),(11,71,.5),(11.5,74,.5),
       (12,79,1),(13,77,.5),(13.5,74,.5),(14,71,1),(15,67,1)]
def tb(b):
    base = np.floor(b); fr = b - base
    return (base + (2/3 if abs(fr-.5) < 1e-6 else fr)) * BEAT
def on(t, spans): return any(a <= t < b for a, b in spans)

# scene boundaries in seconds (frames / 30), see src/planner/timeline.ts
B = dict(title=(0, 7), warm=(7, 12.5), ex=(12.5, 42.5), cool=(42.5, 47), meals=(47, 74), mission=(74, 80), end=(80, 85))
SP = dict(
    bass=[(0, 84.0)],
    comp=[(0, 12.5), (42.5, 84.0)],
    ride=[(0, 84.0)],
    wood=[(12.5, 42.5)],
    shake=[(7, 12.5), (12.5, 42.5)],
    mel=[(1.5, 7), (12.5, 20), (26, 30), (36, 42.5), (47, 74), (80, 84)],
    pad=[(42.5, 47), (74, 80)],
    sparse=[(42.5, 47), (74, 80)],
)
music = np.zeros(N); sfx = np.zeros(N)
nb = int(DUR / BEAT) + 8
for b in range(nb):
    bar, beat = divmod(b, 4); ci = bar % 4; t = b * BEAT
    if t >= DUR - 0.5: break
    if on(t, SP["bass"]): add(music, t, bass(BASS[ci][beat] + (12 if on(t, SP["sparse"]) and beat % 2 else 0)), 0.72)
    if beat in (1, 3) and on(t, SP["comp"]):
        for m in CH[ci]: add(music, t, pluck(m, 0.25, 9), 0.085)
    if on(t, SP["ride"]):
        add(music, t, hat(True), 0.09); add(music, t + BEAT * 2/3, hat(), 0.07)
        if beat in (1, 3): add(music, t, brush(), 0.06)
    if on(t, SP["wood"]):
        add(music, t, wood(beat % 2 == 1), 0.28)
        if beat % 2 == 1: add(music, t + BEAT * 2/3, wood(True), 0.18)
    if on(t, SP["shake"]):
        add(music, t, shaker(), 0.34); add(music, t + BEAT / 2, shaker(), 0.24)
    if on(t, SP["pad"]) and beat == 0:
        add(music, t, pad(CH[ci], BAR + 0.1), 0.10)
phrase = 16 * BEAT
for rep in range(int(DUR / phrase) + 2):
    for (bs, m, d) in MEL:
        t = rep * phrase + tb(bs)
        if t < DUR - 0.5 and on(t, SP["mel"]):
            add(music, t, vibes(m + (12 if on(t, [(47, 74)]) else 0), d * BEAT), 0.26)
for m in [60, 64, 67, 72, 76]: add(music, 84.0, vibes(m, 0.9), 0.30); add(music, 84.0, pluck(m - 12, 0.7, 3), 0.14)
add(music, 84.0, hat(True) * 2, 0.22)

# ---------- SFX ----------
def cue(t, w, g=1.0): add(sfx, t, w, g)
starts = [0, 7, 12.5, 17.5, 22.5, 27.5, 32.5, 37.5, 42.5, 47] + [47 + 4.5 * k for k in range(1, 6)] + [74, 80]
for s0 in starts[1:]:
    cue(s0 - 0.42, sfx_whoosh(0.7, 0.55), 0.38)     # stripe wipe
cue(0.8, sfx_pop(), 0.6); cue(2.0, sfx_boip(), 0.45)
for i, s0 in enumerate([1.7 + 0.4 * k for k in range(3)]): cue(s0 + 0.0, sfx_ping(1175 * (1.25 ** i)), 0.4)   # stat cards
for s0 in [12.5 + 5 * k for k in range(6)]:
    cue(s0 + 0.75, sfx_ping(1568), 0.45)              # reps number pops in
    for j, dt in enumerate([1.15, 1.30, 1.45]): cue(s0 + dt, sfx_pop(), 0.28)   # tips
for k in range(6):
    s0 = 47 + 4.5 * k
    cue(s0 + 0.6, sfx_pop(), 0.6)                     # dish drops in
    cue(s0 + 0.87, sfx_ping(1318), 0.4)               # kcal number
cue(74.3, sfx_pop(), 0.5); cue(77.2, sfx_boip(), 0.5)  # note / disclaimer
for k in range(6): cue(80.5 + 0.2 * k, sfx_pop(), 0.35)  # bars grow
cue(82.1, sfx_ping(1568), 0.4); cue(82.4, sfx_ping(1760), 0.4); cue(82.7, sfx_ping(2093), 0.45)

mix = music * 0.55 + sfx * 0.9
tt = np.arange(N) / sr
mix *= np.minimum(1, tt / 0.15) * np.minimum(1, (DUR - tt) / 0.6)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.max(np.abs(mix)) * 0.89
st = np.stack([mix, mix], 1)
d = int(0.0004 * sr); st[d:, 1] = mix[:-d]
out = (st * 32767).astype(np.int16)
path = sys.argv[1] if len(sys.argv) > 1 else "public/planner-mc.wav"
with wave.open(path, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(out.tobytes())
print("wrote", path, f"{len(out)/sr:.2f}s", "peak", float(np.max(np.abs(mix))))
