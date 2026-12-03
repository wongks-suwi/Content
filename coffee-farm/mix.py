"""Builds out/mix.wav (48 kHz stereo): voice + original synthesised score + foley/ambience from events.json.
Run from anywhere: LIB=/root/lemo-opuscar python3 mix.py"""
import os, sys, json, re
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d
from core.audio import sfx as X, pluck as P
from core.audio.sfx import SR, add, bp, lp, hp, noise, norm, t_, limit, compress
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(45)
X._rng = np.random.default_rng(7)
DUR = 45.0; N = int(DUR * SR) + SR
def buf(): return np.zeros((N, 2), np.float32)

# ---------- parse VO table from film.js ----------
src = open(os.path.join(HERE, 'film.js'), encoding='utf-8').read()
VO = [(m[0], float(m[1]), float(m[2])) for m in re.findall(r"\['(v\d+)', ([\d.]+), ([\d.]+),", src)]
EV = json.load(open(os.path.join(HERE, 'events.json')))['ev']

# ---------- score ----------
BPM = 78; BEAT = 60 / BPM; BAR = 4 * BEAT
G = {'G': ['G3', 'B3', 'D4', 'G4', 'B4', 'D5'], 'Em': ['E3', 'G3', 'B3', 'E4', 'G4', 'B4'],
     'C': ['C3', 'E3', 'G3', 'C4', 'E4', 'G4'], 'D': ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']}
PROG = ['G', 'Em', 'C', 'D']
BASS = {'G': 'G2', 'Em': 'E2', 'C': 'C3', 'D': 'D3'}
HI = {'G': ['D5', 'G5', 'B5'], 'Em': ['E5', 'G5', 'B5'], 'C': ['E5', 'G5', 'C6'], 'D': ['F#5', 'A5', 'D6']}
mus = buf()

def bar_t(b): return b * BAR
def chord_at(b): return PROG[b % 4]

def kalimba_bar(b, t0, vel=.55, dens=1.0):
    ch = chord_at(b); notes = HI[ch] + [G[ch][4]]
    pat = [0, 2, 1, 3, 2, 1, 0, 2]            # eighth notes
    for i, k in enumerate(pat):
        if rng.random() > dens: continue
        at = t0 + i * BEAT / 2
        x = P.pluck('kalimba', notes[k % len(notes)], 1.6, vel * (.8 + .25 * rng.random()))
        add(mus, x, at + rng.normal(0, .006), .9, -.25 + .1 * (i % 3))

def guitar_bar(b, t0, vel=.55):
    ch = chord_at(b); s = G[ch]
    order = [0, 2, 3, 2, 4, 2, 3, 2]
    add(mus, P.pluck('nylon_guitar', BASS[ch], 2.6, vel * 1.1), t0, .9, .1)
    for i, k in enumerate(order[1:], 1):
        add(mus, P.pluck('nylon_guitar', s[k], 1.4, vel * (.75 + .2 * (i % 2))), t0 + i * BEAT / 2, .8, .15)

def bell(pitch, dur=2.2, v=1.0):
    f = 440 * 2 ** ((P.midi(pitch) - 69) / 12); tt = t_(dur)
    mod = np.sin(2 * np.pi * f * 3.5 * tt) * 2.2 * np.exp(-tt / .35)
    y = np.sin(2 * np.pi * f * tt + mod) * np.exp(-tt / .9) + .3 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / .5)
    y *= np.minimum(1, tt / .003)
    return (y * .12 * v).astype(np.float32)

def pad(chord, t0, d, v=1.0):
    tt = t_(d); y = np.zeros(len(tt))
    for n in [G[chord][0], G[chord][1], G[chord][2], G[chord][3]]:
        f = 440 * 2 ** ((P.midi(n) - 69) / 12)
        for det in (-4, 0, 5):
            ff = f * 2 ** (det / 1200); ph = rng.random()
            y += 2 * ((ff * tt + ph) % 1) - 1
    y = lp(y, 1100, 2) / 12
    e = np.minimum(1, tt / 2.2) * np.minimum(1, (d - tt) / 2.0)
    add(mus, (y * e * v).astype(np.float32), t0, .5, 0)

# Section A: solo kalimba 0..10 (starts a beat before the first line so that the room is felt first)
b0 = 0.9
for b in range(0, 3):
    kalimba_bar(b, b0 + bar_t(b), .5, dens=.8 if b == 0 else .95)
# Section B: 10..31
t = b0 + bar_t(3)                                  # bar 4 enters guitar (~10.1 s)
nb = int((31.0 - t) / BAR)
for k in range(nb):
    b = 3 + k; tb = t + k * BAR
    if tb + BAR > 31.2: break
    guitar_bar(b, tb, .5 + .06 * min(k, 3))
    if k % 2 == 0 or k > 2: kalimba_bar(b, tb, .38, dens=.55)
    if tb >= 15.4: pass
# pad from bar 6 (~15.4)
pt = b0 + bar_t(5)
while pt < 30.6:
    d = min(BAR * 2, 31.2 - pt)
    pad(chord_at(int(round((pt - b0) / BAR))), pt, d + .8, .8); pt += BAR * 2
# glockenspiel burst at 24.6
for i, p in enumerate(['G5', 'B5', 'D6', 'G6', 'B6']): add(mus, bell(p, 2.6, .9), 24.6 + i * .11, .8, -.3 + i * .15)
# Section C 31..34: silence (fade handled by chord tails + mask below)
# Section D: kalimba returns 34..45, guitar ~38.5, final chord rings
d0 = 34.0
for i, (p, dt) in enumerate([('D5', 0), ('G5', .5), ('B5', 1.0), ('D6', 1.5), ('B5', 2.3), ('G5', 2.8)]):
    add(mus, P.pluck('kalimba', p, 2.0, .5), d0 + dt, .9, -.2 + .1 * i % .4)
for k in range(2):
    guitar_bar(k * 2, 38.5 + k * BAR, .5)
for k, p in enumerate(['G2', 'D3', 'G3', 'B3', 'D4', 'G4']):
    add(mus, P.pluck('nylon_guitar', p, 5, .55), 43.6 + k * .045, .9, .1)
pad('G', 43.4, 3.4, 1.0)
for i, p in enumerate(['D6', 'B5', 'G6']): add(mus, bell(p, 2.2, .6), 43.9 + i * .3, .6, .2 - .2 * i)
# silence mask for the pause: smooth fade of music around 31-34 (keeps tails from leaking in)
tt = np.arange(N) / SR
mask = np.ones(N)
mask *= np.interp(tt, [0, 30.4, 31.3, 33.9, 34.0, 1e3], [1, 1, 0, 0, 1, 1])
mus *= mask[:, None].astype(np.float32)

# ---------- voice ----------
voice = buf(); vact = np.zeros(N)
for vid, st, dur in VO:
    v, sr = sf.read(os.path.join(HERE, 'voices', vid + '.wav'), dtype='float32')
    if v.ndim > 1: v = v.mean(1)
    if sr != SR: v = soxr.resample(v, sr, SR)
    v = hp(v, 90, 2).astype(np.float32)
    v = compress(v, .18, 3.0); v = limit(v, .5)
    rms = np.sqrt((v[np.abs(v) > .01] ** 2).mean()); v = v * (.11 / rms)
    v = limit(v, .6)
    add(voice, v, st, 1.0, 0)
    s = int(st * SR); vact[s:s + len(v)] = 1
# short room reverb on the voice
ir = rng.standard_normal(int(.28 * SR)) * np.exp(-np.arange(int(.28 * SR)) / (.07 * SR)); ir = lp(ir, 5000); ir /= np.abs(ir).sum() * .6
from scipy.signal import fftconvolve
for c in (0, 1):
    wet = fftconvolve(voice[:, c], ir)[:N]; voice[:, c] += (.14 * wet).astype(np.float32)

# ---------- foley + ambience ----------
fol = buf(); amb = buf()
def pencil(d, v=1.0):
    tt = t_(d); n = bp(noise(d), 2500, 7500, 2)
    seg = np.abs(np.sin(2 * np.pi * (6 + 4 * rng.random()) * tt + rng.random() * 6)) ** 1.5      # back-and-forth strokes
    return (n * seg * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .1) * .22 * v).astype(np.float32)
def brush(d, v=1.0):
    tt = t_(d); n = bp(noise(d), 350, 2400, 2); sw = np.sin(np.pi * tt / d) ** 1.4
    n += .5 * bp(noise(d), 3000, 6000, 1) * (rng.random(len(tt)) > .6)
    return (n * sw * .10 * v).astype(np.float32)
def petal(v=1.0):
    d = .09; tt = t_(d); return (bp(noise(d), 900, 3200, 2) * np.exp(-tt / .018) * .28 * v).astype(np.float32)
def paper(d, v=1.0):
    tt = t_(d); n = hp(noise(d), 1500, 2); gr = (rng.random(len(tt)) > .7) * rng.random(len(tt))
    return (n * (.35 + gr) * np.sin(np.pi * tt / d) * .16 * v).astype(np.float32)
def mist(d):
    tt = t_(d); n = lp(noise(d), 900, 2) + .5 * bp(noise(d), 1200, 3500, 1)
    return (n * np.sin(np.pi * tt / d) ** 2 * .22).astype(np.float32)
def pour(d):
    tt = t_(d); fl = 1 + .4 * np.sin(2 * np.pi * 23 * tt) * np.sin(2 * np.pi * 7 * tt)
    n = bp(noise(d), 900, 4200, 2) * fl; n += .5 * bp(noise(d), 200, 600, 1)
    return (n * np.minimum(1, tt / .12) * np.minimum(1, (d - tt) / .3) * .16).astype(np.float32)
def steam(d):
    tt = t_(d); n = bp(noise(d), 2500, 9000, 2); return (n * np.sin(np.pi * tt / d) ** 1.6 * .07).astype(np.float32)
def tear(v=1.0):
    d = .6; tt = t_(d); n = hp(noise(d), 1200, 2) * (.5 + (rng.random(len(tt)) > .55)) * np.minimum(1, tt / .02) * np.exp(-tt / .35)
    return (n * .24 * v).astype(np.float32)
def crackle(d, v=1.0):
    y = np.zeros(int(d * SR))
    for _ in range(int(d * 22)):
        i = int(rng.random() * (len(y) - 1000)); k = 200 + int(rng.random() * 500)
        y[i:i + k] += hp(noise(k / SR), 1500, 2)[:k] * np.exp(-np.arange(k) / (k * .25)) * (.3 + rng.random())
    return (y * .35 * v).astype(np.float32)

for e in EV:
    t0, ty, pan = e['t'], e['type'], e.get('pan', 0); d = e.get('dur', 1.0)
    if ty == 'pencil': add(fol, pencil(d), t0, 1, -.2)
    elif ty == 'brush': add(fol, brush(d), t0, 1, rng.uniform(-.3, .3))
    elif ty == 'petal': add(fol, petal(rng.uniform(.6, 1)), t0, .9, pan)
    elif ty == 'page':
        add(fol, paper(.8), t0, 1, 0); add(fol, X.whoosh(.7, .5), t0 - .05, .35, 0)
    elif ty == 'pluck': add(fol, X.pop(.5), t0, .6, -.3); add(fol, bp(noise(.25), 2000, 6000, 1) * .05, t0 - .1, 1, -.3)
    elif ty == 'drop': add(fol, X.thump(.5, 120) * .5, t0, .8, pan); add(fol, paper(.25, .5), t0, .8, pan)
    elif ty == 'mist': add(fol, mist(d + .6), t0, 1, 0)
    elif ty == 'tear': add(fol, tear(), t0, 1, 0)
    elif ty == 'tick': add(fol, X.click(1.4, .5), t0, .6, 0)
    elif ty == 'stamp': add(fol, X.thump(.8, 90), t0, .8, 0); add(fol, X.clack(.8, .4), t0, .6, 0)
    elif ty == 'pour': add(fol, pour(d), t0, 1, .1)
    elif ty == 'steam': add(fol, steam(d), t0, 1, .1)
    elif ty == 'lift': add(fol, X.whoosh(.5, .4), t0, .5, .2)
# roast crackle in the roasting beat (~38.3-40.6) and a few sun-dry ticks
add(fol, crackle(2.3), 38.4, 1.0, 0)
# room tone (paper) throughout; wind/birds in B; the pause keeps only room tone + mist
rt = lp(noise(DUR + 1), 400, 2) * .012 + hp(noise(DUR + 1), 4000, 1) * .002
add(amb, rt.astype(np.float32), 0, 1, 0)
wind = lp(noise(21), 700, 2) * (.5 + .5 * np.sin(2 * np.pi * np.arange(int(21 * SR)) / SR / 6.5)) * .022
add(amb, (wind * np.minimum(1, t_(21) / 2) * np.minimum(1, (21 - t_(21)) / 2)).astype(np.float32), 10, 1, 0)
def chirp(f0=3200):
    d = .16; tt = t_(d); f = f0 * (1 + .25 * np.sin(2 * np.pi * 14 * tt)) * (1 + .15 * tt / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) * .05).astype(np.float32)
for bt in [11.8, 12.1, 15.6, 15.85, 16.1, 20.2, 20.45, 26.1, 28.9, 29.15, 29.4]:
    add(amb, chirp(rng.uniform(2800, 4200)), bt, 1, rng.uniform(-.6, .6))

# ---------- balance ----------
def rms_active(b, mask):
    x = b.mean(1)[mask > 0]; return np.sqrt((x ** 2).mean() + 1e-12)
vrms = rms_active(voice, vact)
active = np.zeros(N); active[: int(30.5 * SR)] = 1; active[int(34 * SR):] = 1
mrms = rms_active(mus, active)
mus *= (vrms / mrms) * 10 ** (-9 / 20)          # music ~9 dB under the voice, as on average
# duck the music ~4 dB while the voice speaks (0.3 s smoothed)
duck = 1 - (1 - 10 ** (-4 / 20)) * uniform_filter1d(uniform_filter1d(vact, int(.3 * SR)), int(.3 * SR))
mus *= duck[:, None].astype(np.float32)
fol *= (vrms / max(rms_active(fol, np.ones(N)), 1e-9)) * 10 ** (-12 / 20) * 1.0
amb *= 1.0
mix = voice + mus + fol + amb
for c in (0, 1): mix[:, c] = limit(mix[:, c], .9)
mix = mix[: int(DUR * SR)]
fade = np.minimum(1, (DUR - tt[: len(mix)]) / .35); mix *= fade[:, None].astype(np.float32)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR)
sf.write(os.path.join(HERE, 'out', 'stem_music.wav'), mus[: len(mix)], SR)
print('mix', mix.shape, 'peak', float(np.abs(mix).max()), 'vrms', float(vrms))
