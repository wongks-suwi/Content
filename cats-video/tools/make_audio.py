"""Synthesises the soundtrack (mid-century jazz + cartoon SFX) for the 45 s film.
Cue times are in seconds and match the animation frames at 30 fps (see scenes/*.tsx)."""
import numpy as np, wave, sys
sr = 44100
DUR = 45.0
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

# ---------- music ----------
BPM = 132; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [59, 62, 65, 67]]   # Cmaj7 Am7 Dm7 G7
BASS = [[36, 40, 43, 45], [33, 36, 40, 43], [38, 41, 45, 41], [43, 47, 50, 47]]
MEL = [(0,76,.5),(.5,79,.5),(1,76,1),(2.5,72,.5),(3,74,.5),(3.5,76,.5),
       (4,72,1.5),(6,69,.5),(6.5,72,.5),(7,76,1),
       (8,77,.5),(8.5,74,.5),(9,77,.5),(10,74,1),(11,71,.5),(11.5,74,.5),
       (12,79,1),(13,77,.5),(13.5,74,.5),(14,71,1),(15,67,1)]
def tb(b):  # beat -> seconds with swing
    base = np.floor(b); fr = b - base
    return (base + (2/3 if abs(fr-.5) < 1e-6 else fr)) * BEAT
def on(t, spans): return any(a <= t < b for a, b in spans)

music = np.zeros(N); sfx = np.zeros(N)
SPANS = dict(
    bass=[(0, 35.8), (36.35, 44.1)],
    comp=[(0, 28), (37, 44.1)],
    ride=[(0, 28), (37, 44.1)],
    mel=[(1.82, 4.0), (8, 28), (37, 44.1)],
    pad=[(37, 44.1)],
    wood=[(32, 35.8)],
    shake=[(23, 28)],
    tiptoe=[(28, 32)],
)
nbeats = int(DUR / BEAT) + 8
for b in range(nbeats):
    bar, beat = divmod(b, 4); ci = bar % 4; t = b * BEAT
    if t >= DUR: break
    if on(t, SPANS["bass"]):
        if on(t, SPANS["tiptoe"]): add(music, t, pluck(BASS[ci][beat] + 12, 0.2, 14), 0.5)
        else: add(music, t, bass(BASS[ci][beat]), 0.8)
    if beat in (1, 3) and on(t, SPANS["comp"]):
        for m in CH[ci]: add(music, t + 0.0, pluck(m, 0.25, 9), 0.09)
    if on(t, SPANS["ride"]):
        add(music, t, hat(True), 0.10); add(music, tb(b + 2/3 - 1/3 + 0) if False else t + BEAT*2/3, hat(), 0.08)
        if beat in (1, 3): add(music, t, brush(), 0.07)
    if on(t, SPANS["wood"]):
        add(music, t, wood(beat % 2 == 1), 0.35); add(music, t + BEAT/2, wood(True), 0.2)
    if on(t, SPANS["shake"]):
        add(music, t, shaker(), 0.4); add(music, t + BEAT/2, shaker(), 0.3)
    if on(t, SPANS["pad"]) and beat == 0 and bar % 1 == 0:
        add(music, t, pad([m for m in CH[ci]], BAR + 0.1), 0.10)
# melody: 16-beat phrase repeating
t0 = 0.0; phrase = 16 * BEAT
for rep in range(int(DUR / phrase) + 2):
    for (bs, m, d) in MEL:
        t = rep * phrase + tb(bs)
        if t >= DUR: continue
        if on(t, SPANS["mel"]):
            if 23 <= t < 28: add(music, t, pluck(m + 12, 0.15, 14), 0.22)
            else:
                add(music, t, vibes(m + (12 if t >= 37 else 0), d * BEAT), 0.26)
# at the very end: big finish chord
for m in [60, 64, 67, 72, 76]: add(music, 44.12, vibes(m, 0.8), 0.32); add(music, 44.12, pluck(m - 12, 0.6, 3), 0.15)
add(music, 44.12, hat(True) * 2, 0.25)

# ---------- SFX cues (absolute seconds) ----------
def cue(t, w, g=1.0): add(sfx, t, w, g)
cue(4.93, sfx_boip(), 0.5)                              # ฟูตกใจ
cue(5.80, sfx_bonk(), 0.9)                              # ลูกโอ๊คโดนหัวส้ม
cue(5.95, sfx_boip(False), 0.3)
cue(6.93, sfx_soft_thud(), 0.8)                         # แผนที่ตกบนตักส้ม
cue(9.73, sfx_pop(), 0.8); cue(10.13, sfx_pop(), 0.8)   # กากบาท + ปลาโผล่
cue(10.60, sfx_ping(), 0.7)                             # ส้มได้ไอเดีย (ตาเป็นปลา)
cue(11.20, sfx_boing(), 0.5)                            # ส้มดีดตัวขึ้น
cue(14.13, sfx_whoosh(0.35), 0.5)                       # ฟูวิ่งกลับไปหาส้ม
cue(15.33, chirp(380, 1500, 0.55, 2.2, 0.2, 0.02), 0.45)  # สไลด์วิสเซิลตอนถูกดันไปข้างหน้า
cue(18.33, sfx_boip(), 0.55); cue(18.83, sfx_boip(), 0.55)   # ฟูกระโดดข้ามท่อนไม้
cue(20.47, sfx_boip(), 0.5)                             # ส้มกระโดดขึ้นท่อนไม้
cue(20.73, sfx_boing(), 0.95); cue(20.78, sfx_splash(), 0.5)  # ท่อนไม้กลายเป็นกระดานหก
cue(21.13, sfx_whoosh(0.9, 0.3), 0.7)                   # เทากระเด็น
cue(22.13, sfx_thud(), 0.85)                            # เทาลงพื้น
cue(24.33, sfx_boip(), 0.5)                             # ส้มกระโดดแตะรัง
cue(24.53, sfx_clunk(), 0.35)
cue(24.55, sfx_buzz(5.8), 0.65)                         # ฝูงผึ้ง (24.5–30.4)
cue(24.80, sfx_whoosh(0.5), 0.45)
cue(26.0, sfx_whoosh(0.5), 0.25)
cue(30.87, sfx_boip(), 0.35); cue(31.0, sfx_boip(), 0.35); cue(31.13, sfx_boip(), 0.35)  # โผล่หัวออกจากพุ่มไม้
cue(31.6, sfx_sigh(), 0.5)                              # ถอนใจโล่งอก
for k in range(9): cue(32 + (8 + 12*k)/30, sfx_dig(), 0.6)       # ขุดดิน
cue(34.20, sfx_whoosh(0.5), 0.4); cue(35.13, sfx_splat(), 0.7)   # ดินก้อนใหญ่หล่นใส่หัวส้ม
cue(36.00, sfx_clunk(), 1.0)                            # จอบกระทบหีบ ก๊อก!
for i, t in enumerate(np.linspace(37.2, 38.4, 5)): cue(t, sfx_creak(0.35), 0.28)   # ออกแรงงัดหีบ
cue(38.47, sfx_creak(0.5), 0.6)                         # ฝาหีบเปิด
cue(38.67, sfx_harp([60, 64, 67, 72, 76, 79, 84, 88, 91, 96]), 0.75)  # พิณไล่ขึ้น
cue(38.70, sfx_twinkle(), 0.8)                          # ประกายระยิบระยับ
cue(43.13, sfx_wah(63), 0.35); cue(43.5, sfx_wah(58, 0.5), 0.35)       # ส้มเลียปลา "วา-วา"
cue(43.80, sfx_ping(1318), 0.6)                         # กอดปลา
cue(44.12, sfx_ping(2093), 0.5)

# ---------- mix ----------
def duck(t):  # silence music just before the clunk and for the chest reveal
    g = np.ones_like(t)
    g *= np.where((t > 35.8) & (t < 36.35), 0.0, 1.0)
    g *= 1 - 0.55*np.clip((t - 37.0)/0.2, 0, 1)*np.clip((38.45 - t)/0.2, 0, 1)*((t > 37.0) & (t < 38.45))
    return g
tt = np.arange(N) / sr
music *= duck(tt)
mix = music * 0.55 + sfx * 0.9
mix *= np.minimum(1, tt/0.15) * np.minimum(1, (DUR - tt)/0.12)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.max(np.abs(mix)) * 0.89
st = np.stack([mix, mix], 1)
# tiny stereo widening: delay right channel by 0.4 ms
d = int(0.0004 * sr); st[d:, 1] = mix[:-d]
out = (st * 32767).astype(np.int16)
path = sys.argv[1] if len(sys.argv) > 1 else "public/cats-audio.wav"
with wave.open(path, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(out.tobytes())
print("wrote", path, f"{len(out)/sr:.2f}s", "peak", float(np.max(np.abs(mix))))
