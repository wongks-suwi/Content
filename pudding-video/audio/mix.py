"""Builds out/mix.wav (48 kHz stereo, 30 s): Thai narration + original synthesised score + foley/ambience from ../src/timeline.json.
LIB=/root/lemo-opuscar python3 mix.py"""
import os, sys, json
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d
from scipy.signal import fftconvolve
from core.audio import sfx as X, pluck as P
from core.audio.sfx import SR, add, bp, lp, hp, noise, t_, limit, compress
HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(f'{HERE}/../src/timeline.json'))
rng = np.random.default_rng(30); X._rng = np.random.default_rng(5)
DUR = float(TL['total']); N = int(DUR * SR) + SR
def buf(): return np.zeros((N, 2), np.float32)
mus, fol, amb, voice = buf(), buf(), buf(), buf()
f32 = lambda x: np.asarray(x, np.float32)

# ---------------- score: warm, light, 88 bpm, C major ----------------
BEAT = 60 / 88; BAR = 4 * BEAT
PROG = ['C', 'Am', 'F', 'G']
CH = {'C': ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 'Am': ['A2', 'E3', 'A3', 'C4', 'E4', 'A4'], 'F': ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4', 'G4']}
MEL = {'C': ['E5', 'G5', 'C6', 'G5'], 'Am': ['E5', 'A5', 'C6', 'A5'], 'F': ['F5', 'A5', 'C6', 'A5'], 'G': ['D5', 'G5', 'B5', 'G5']}
def bell(pitch, d=1.8, v=1.0):
    f = 440 * 2 ** ((P.midi(pitch) - 69) / 12); tt = t_(d)
    y = np.sin(2 * np.pi * f * tt + 2.0 * np.sin(2 * np.pi * f * 3.5 * tt) * np.exp(-tt / .3)) * np.exp(-tt / .7) + .25 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / .4)
    return f32(y * np.minimum(1, tt / .003) * .12 * v)
nbars = int(DUR / BAR) + 1
for b in range(nbars):
    t0 = 0.15 + b * BAR; ch = PROG[b % 4]; s = CH[ch]
    if t0 > DUR - 0.5: break
    last = (t0 + BAR > DUR - 1.0)
    # guitar arpeggio from bar 2 on, with the kalimba carrying the tune
    if b >= 1:
        for i, k in enumerate([0, 2, 3, 4, 3, 2, 3, 5] if not last else [0, 2, 3, 4, 5]):
            add(mus, P.pluck('nylon_guitar', s[k], 1.3, .5 + .1 * (i % 2)), t0 + i * BEAT / 2, .8, .12)
    for i, p in enumerate(MEL[ch]):
        if b == 0 and i % 2: continue
        add(mus, P.pluck('kalimba', p, 1.4, .5 + .1 * rng.random()), t0 + (i * 2 + (1 if b % 2 else 0)) * BEAT / 2, .85, -.2 + .1 * i)
    if b >= 3 and not last:
        pt = t_(BAR + .6); y = np.zeros(len(pt))
        for n in s[:4]:
            f = 440 * 2 ** ((P.midi(n) - 69) / 12)
            for det in (-5, 5): y += 2 * ((f * 2 ** (det / 1200) * pt + rng.random()) % 1) - 1
        y = lp(y, 900, 2) / 8 * np.minimum(1, pt / 1.2) * np.minimum(1, (len(pt) / SR - pt) / 1.0); add(mus, f32(y), t0, .4, 0)
# final chord + bell at the closing shot
end0 = [s for s in TL['scenes'] if s['id'] == 's10'][0]['start']
for k, p in enumerate(['C3', 'G3', 'C4', 'E4', 'G4', 'C5']): add(mus, P.pluck('nylon_guitar', p, 3.5, .6), end0 + .25 + k * .04, .9, .1)
for i, p in enumerate(['G5', 'C6', 'E6']): add(mus, bell(p, 2.4, .7), end0 + 1.6 + i * .12, .7, -.2 + .2 * i)
fadeout = np.interp(np.arange(N) / SR, [0, DUR - 1.4, DUR], [1, 1, 0]); mus *= fadeout[:, None].astype(np.float32)

# ---------------- foley ----------------
def tapx(v=1, f=900):
    d = .08; tt = t_(d); return f32((bp(noise(d), f * .6, f * 1.8, 2) * np.exp(-tt / .012) * .5 + np.sin(2 * np.pi * f * .5 * tt) * np.exp(-tt / .02) * .35) * v)
def plopx(v=1):
    d = .22; tt = t_(d); return f32((np.sin(2 * np.pi * (170 - 60 * tt / d) * tt) * np.exp(-tt / .06) * .8 + bp(noise(d), 300, 2500, 2) * np.exp(-tt / .02) * .3) * v)
def swell(d, lo, hi, v=.2, att=.15, rel=.25, wob=0):
    tt = t_(d); y = bp(noise(d), lo, hi, 2) * np.minimum(1, tt / att) * np.minimum(1, (d - tt) / rel)
    if wob: y = y * (1 + wob * np.sin(2 * np.pi * 9 * tt + 1))
    return f32(y * v)
def liquid(d, v=.22):
    tt = t_(d); fl = 1 + .5 * np.sin(2 * np.pi * 21 * tt) * np.sin(2 * np.pi * 6 * tt + 1)
    return f32((bp(noise(d), 700, 3800, 2) * fl + .4 * bp(noise(d), 150, 500, 1)) * np.minimum(1, tt / .08) * np.minimum(1, (d - tt) / .2) * v)
def honeyx(d, v=.2):
    tt = t_(d); fl = 1 + .3 * np.sin(2 * np.pi * 4 * tt)
    return f32(lp(noise(d), 700, 2) * fl * np.minimum(1, tt / .15) * np.minimum(1, (d - tt) / .3) * v * 1.6)
def ticks(d, n, v=.15, hi=3500, lo=1200):
    y = np.zeros(int(d * SR)); 
    for _ in range(n):
        i = int(rng.random() * (len(y) - 400)); k = 220; y[i:i + k] += hp(noise(k / SR), 2500, 2)[:k] * np.exp(-np.arange(k) / 40) * (.4 + rng.random())
    return f32(y * v)
def blend(d, v=.17):
    tt = t_(d); f0 = 130 + 40 * np.minimum(1, tt / .5); y = np.zeros(len(tt))
    for h in (1, 2, 3, 5): y += np.sin(2 * np.pi * np.cumsum(f0 * h) / SR) / h
    y = y * (1 + .25 * np.sin(2 * np.pi * 38 * tt)) * .35 + bp(noise(d), 800, 5000, 2) * .55
    return f32(y * np.minimum(1, tt / .25) * np.minimum(1, (d - tt) / .3) * v)
def hum(d, v=.1):
    tt = t_(d); y = np.sin(2 * np.pi * 100 * tt) + .5 * np.sin(2 * np.pi * 200 * tt) + .2 * np.sin(2 * np.pi * 300 * tt) + .15 * bp(noise(d), 400, 1500, 1)
    return f32(y * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .25) * v * .5)
def dingx(v=1): return bell('E7', 1.3, v * 1.3)
def clinkx(v=1, f=3400): d = .35; tt = t_(d); return f32((np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt / .08) * .2 * v)
def tickock(d, v=.18, rate=4):
    y = np.zeros(int(d * SR))
    for i in range(int(d * rate)):
        s0 = int(i / rate * SR); k = 300; tt = np.arange(k) / SR; y[s0:s0 + k] += np.sin(2 * np.pi * (1500 if i % 2 else 1100) * tt) * np.exp(-tt / .008)[:len(y[s0:s0 + k])][:k] if s0 + k <= len(y) else 0
    return f32(y * v)
def doorx(): d = .5; tt = t_(d); return f32(lp(noise(d), 500, 2) * np.exp(-tt / .12) * .6 + bp(noise(d), 1500, 4000, 1) * np.exp(-tt / .04) * .3)
def whooshx(d=.4, v=.25): return f32(X.whoosh(d, 1.0) * v)
SOUND = {}
for sc in TL['scenes']:
    t0 = sc['start']
    for e in sc['ev']:
        ty, a = e[0], t0 + e[1]; b = t0 + e[2] if len(e) > 2 else None; pan = float(rng.uniform(-.3, .3))
        if ty == 'brush': add(fol, swell(.5, 400, 3000, .18, .1, .3), a, 1, pan)
        elif ty == 'fill': add(fol, liquid(b - a, .12), a, 1, 0)
        elif ty == 'tap': add(fol, tapx(.9, rng.uniform(800, 1100)), a, 1, pan)
        elif ty == 'honey': add(fol, honeyx(b - a), a, 1, 0)
        elif ty == 'seed': add(fol, ticks(b - a + .3, 14, .22), a, 1, pan)
        elif ty == 'sparkle': add(fol, bell(['G6', 'C7', 'E7'][int(rng.integers(0, 3))], 1.4, .6), a, .8, pan)
        elif ty == 'plop': add(fol, plopx(.85), a, 1, pan)
        elif ty == 'spoon': add(fol, clinkx(.5, 3000), a, 1, .2); add(fol, whooshx(.3, .15), a - .1, 1, .2)
        elif ty == 'powder': add(fol, swell(b - a, 3000, 9000, .12, .15, .25, .5), a, 1, .1)
        elif ty == 'tick': add(fol, tickock(b - a, .2, 4 if sc['id'] == 's03' else 6), a, 1, 0)
        elif ty == 'thud': add(fol, f32(X.thump(.5, 110) * .6), a, 1, 0)
        elif ty == 'milk': add(fol, liquid(b - a + .1, .18), a, 1, .2)
        elif ty == 'blend': add(fol, blend(b - a), a, 1, 0)
        elif ty == 'hum': add(fol, hum(b - a), a, 1, 0)
        elif ty == 'ding': add(fol, dingx(), a, 1, 0)
        elif ty == 'stir':
            for k in range(int((b - a) * 6)): add(fol, clinkx(.35, 2600 + 300 * (k % 3)), a + k / 6, .8, .1)
        elif ty == 'tilt': add(fol, whooshx(.45, .2), a, 1, 0)
        elif ty == 'pour': add(fol, liquid(b - a, .24), a, 1, .1)
        elif ty == 'ripple': add(fol, tapx(.4, 600), a, .8, 0)
        elif ty == 'dooropen': add(fol, doorx(), a, 1, 0); add(fol, whooshx(.5, .2), a, 1, 0)
        elif ty == 'slide': add(fol, swell(.35, 500, 2500, .2, .05, .2), a, 1, pan); add(fol, plopx(.6), a + .3, 1, pan)
        elif ty == 'doorclose': add(fol, f32(X.thump(.7, 85) * .8), a + .25, 1, 0); add(fol, doorx(), a, .8, 0)
        elif ty == 'dip': add(fol, plopx(.6), a + .3, 1, 0)
        elif ty == 'clink': add(fol, clinkx(.9, 3600), a, 1, .3)
        elif ty == 'chime': pass
# paper room tone + soft airy bed
rt = lp(noise(DUR + 1), 500, 2) * .010 + hp(noise(DUR + 1), 4000, 1) * .0015; add(amb, f32(rt), 0, 1, 0)

# ---------------- narration ----------------
vact = np.zeros(N)
for sc in TL['scenes']:
    v, sr = sf.read(f"{HERE}/voices/{sc['id']}.wav", dtype='float32')
    if v.ndim > 1: v = v.mean(1)
    if sr != SR: v = soxr.resample(v, sr, SR)
    v = hp(v, 90, 2).astype(np.float32); v = compress(v, .18, 3.0); v = limit(v, .5)
    rms = np.sqrt((v[np.abs(v) > .01] ** 2).mean()); v = limit(v * (.11 / rms), .6)
    at = sc['start'] + sc['voiceAt']; add(voice, v, at, 1.0, 0); s = int(at * SR); vact[s:s + len(v)] = 1
ir = rng.standard_normal(int(.25 * SR)) * np.exp(-np.arange(int(.25 * SR)) / (.06 * SR)); ir = lp(ir, 5000); ir /= np.abs(ir).sum() * .6
for c in (0, 1): voice[:, c] += (.12 * fftconvolve(voice[:, c], ir)[:N]).astype(np.float32)

# ---------------- balance ----------------
def rms_(b, m): x = b.mean(1)[m > 0]; return np.sqrt((x ** 2).mean() + 1e-12)
vr = rms_(voice, vact); act = np.zeros(N); act[:int(DUR * SR)] = 1
mus *= (vr / rms_(mus, act)) * 10 ** (-9.5 / 20)
duck = 1 - (1 - 10 ** (-4 / 20)) * uniform_filter1d(uniform_filter1d(vact, int(.3 * SR)), int(.3 * SR)); mus *= duck[:, None].astype(np.float32)
fol *= (vr / max(rms_(fol, act), 1e-9)) * 10 ** (-11 / 20) * 1.0
mix = voice + mus + fol + amb
for c in (0, 1): mix[:, c] = limit(mix[:, c], .9)
mix = mix[: int(DUR * SR)]; os.makedirs(f'{HERE}/../out', exist_ok=True)
sf.write(f'{HERE}/../out/mix.wav', mix, SR); print('mix', mix.shape, 'peak', float(np.abs(mix).max()))
