"""THE LAST KEY EP.01 draft renderer: animates still plates (Ken Burns + light/fire/star overlays).
Usage: python3 render.py out.mp4 audio.wav   |   python3 render.py --preview t1,t2,... sheet.png
"""
import sys, os, subprocess
import numpy as np
from PIL import Image, ImageFilter
from multiprocessing import Pool

W, H, FPS, TOTAL = 1280, 720, 24, 87.0
XF = 0.8
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/')
CREAM = np.array([239, 228, 201], np.float32); BLACK = np.array([14, 12, 10], np.float32)
GOLD = np.array([255, 200, 90], np.float32); WARM = np.array([255, 120, 40], np.float32)

def ease(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k

# name, file, t0, t1, z0,z1, c0,c1, fx
SC = [
 ('s1', 's1_skyline.jpg',     6.0, 16.0, 1.00, 1.20, (.50, .55), (.64, .56), dict(stars=1, win=1)),
 ('s2', 's2_chase.jpg',      16.0, 27.0, 1.04, 1.14, (.45, .55), (.58, .55), dict(stars=1, win=1)),
 ('s3a','s3a_alley_walk.jpg',27.0, 33.0, 1.10, 1.22, (.50, .50), (.64, .58), dict(stars=1, glint=(.743, .686))),
 ('s3b','s3b_clock_tower.jpg',33.0, 43.0, 1.40, 1.08, (.55, .80), (.46, .50), dict(stars=1, chimes=(36.0, 38.8, 41.4), face=(.63, .38))),
 ('s4a','s4a_key_glow.jpg',  43.0, 49.0, 1.00, 1.14, (.55, .50), (.60, .47), dict(glow=(.60, .43), rays=1.0, flash=43.4, big=1)),
 ('s4b','s4b_alley_door.jpg',49.0, 58.0, 1.00, 1.26, (.50, .50), (.66, .50), dict(glow=(.65, .45), rays=.35, flash=49.0, stars=1)),
 ('s5a','s5a_roof_door.jpg', 58.0, 66.0, 1.00, 1.16, (.50, .55), (.68, .45), dict(glow=(.693, .377), rays=.4, stars=1)),
 ('s5b','s5b_door_close.jpg',66.0, 73.4, 1.00, 1.32, (.60, .55), (.72, .52), dict(glow=(.752, .568), rays=.8, build=1, stars=1)),
 ('s5c','s5c_door_open.jpg', 73.4, 80.0, 1.00, 1.12, (.60, .55), (.70, .50), dict(fire=(.778, .50), flash=73.4, stars=1)),
]
SRC = {}; STARS = {}; WINMASK = {}

def load():
    rs = np.random.default_rng(3)
    for name, f, *_rest in SC:
        im = Image.open(A + f).convert('RGB'); a = np.asarray(im)
        SRC[name] = im
        fx = _rest[-1]
        if fx.get('stars'):
            g = a.max(2); pts = []
            for _ in range(4000):
                x = rs.integers(12, a.shape[1] - 12); y = rs.integers(8, int(a.shape[0] * .5))
                if g[y - 6:y + 7, x - 6:x + 7].max() < 38: pts.append((x / a.shape[1], y / a.shape[0]))
                if len(pts) >= 38: break
            STARS[name] = np.array(pts)
        if fx.get('win'):
            r, gg, b = [a[..., i].astype(np.float32) for i in range(3)]
            m = ((r > 190) & (gg > 120) & (gg < 215) & (b < 110)).astype(np.float32)
            WINMASK[name] = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32)[..., None] / 255
    # runner cut-out
    r = np.asarray(Image.open(A + 'runner.png').convert('RGB')).astype(np.float32)
    border = np.concatenate([r[:20].reshape(-1, 3), r[-20:].reshape(-1, 3), r[:, :20].reshape(-1, 3), r[:, -20:].reshape(-1, 3)])
    paper = np.median(border, 0)
    d = np.sqrt(((r - paper) ** 2).sum(2))
    al = np.clip((d - 38) / 50, 0, 1)
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.8)), np.float32) / 255
    ys, xs = np.where(al > .3)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    rgba = np.dstack([r, al * 255])[y0:y1 + 1, x0:x1 + 1].astype(np.uint8)
    spr = Image.fromarray(rgba, 'RGBA'); sh = 400; spr = spr.resize((int(spr.width * sh / spr.height), sh), Image.LANCZOS)
    SRC['runner'] = spr
    for k in ('t_the', 't_last', 't_key', 't_ep', 'e_the', 'e_q'):
        SRC[k] = np.asarray(Image.open(A + k + '.png').convert('RGBA'), np.float32) / 255
    g = np.random.default_rng(5)
    SRC['grain'] = [g.normal(0, 7, (H, W, 1)).astype(np.float32) for _ in range(6)]
    yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    SRC['vig'] = (1 - .22 * np.clip(d - .55, 0, 1) ** 1.5)[..., None].astype(np.float32)

def hash01(*a):
    h = 0
    for v in a: h = (h * 1103515245 + int(v) * 2654435761 + 12345) & 0xffffffff
    return ((h >> 8) & 0xffff) / 65535

def add_glow(f, cx, cy, R, col, k):
    if k <= 0.001: return
    x0, x1 = int(max(0, cx - 3 * R)), int(min(W, cx + 3 * R)); y0, y1 = int(max(0, cy - 3 * R)), int(min(H, cy + 3 * R))
    if x1 <= x0 or y1 <= y0: return
    yy, xx = np.mgrid[y0:y1, x0:x1]; d2 = ((xx - cx) ** 2 + (yy - cy) ** 2) / (R * R)
    g = np.exp(-d2 * 1.2) * k
    f[y0:y1, x0:x1] += g[..., None] * col

def add_rays(f, cx, cy, t, k, n=22, R=420):
    if k <= .001: return
    x0, x1 = int(max(0, cx - R)), int(min(W, cx + R)); y0, y1 = int(max(0, cy - R)), int(min(H, cy + R))
    if x1 <= x0 or y1 <= y0: return
    yy, xx = np.mgrid[y0:y1, x0:x1]; dx, dy = xx - cx, yy - cy
    th = np.arctan2(dy, dx); r = np.sqrt(dx * dx + dy * dy)
    ray = np.clip(np.sin(n * th + t * .5) * 1.8, 0, 1) ** 2 + .7 * np.clip(np.sin(n * 1.7 * th - t * .8) * 1.5 - .4, 0, 1) ** 2
    fall = np.exp(-r / (R * .32)) * np.clip(r / 25, 0, 1)
    f[y0:y1, x0:x1] += (ray * fall * k * 120)[..., None] * GOLD / 255

def scene_frame(i, t):
    name, fn, t0, t1, z0, z1, c0, c1, fx = SC[i]
    dur = t1 - t0
    tq = np.floor(t * 12) / 12                       # cut-paper stepping (12 fps camera)
    e = ease((tq - t0) / dur); z = lerp(z0, z1, e); cx = lerp(c0[0], c1[0], e); cy = lerp(c0[1], c1[1], e)
    im = SRC[name]; sw, sh = im.size
    if fx.get('win'):
        a = np.asarray(im, np.float32); m = WINMASK[name]
        gh, gw = sh // 24 + 1, sw // 24 + 1; ep = int(t * 2)
        gain = np.ones((gh, gw), np.float32)
        for gy in range(gh):
            for gx in range(gw):
                v = hash01(gy, gx, ep, i)
                if v < .18: gain[gy, gx] = .35 + .4 * hash01(gx, gy, ep)
        G = np.kron(gain, np.ones((24, 24), np.float32))[:sh, :sw, None]
        a = a * (1 - m * (1 - G)); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    cw, ch = sw / z, sh / z
    jx, jy = (hash01(int(t * 12), 1) - .5) * 2.4, (hash01(int(t * 12), 2) - .5) * 2.4
    x0 = float(np.clip(cx * sw - cw / 2 + jx, 0, sw - cw)); y0 = float(np.clip(cy * sh - ch / 2 + jy, 0, sh - ch))
    box = (x0, y0, x0 + cw, y0 + ch)
    f = np.asarray(im.resize((W, H), Image.BILINEAR, box=box), np.float32).copy()
    def S(nx, ny): return ((nx * sw - x0) / cw * W, (ny * sh - y0) / ch * H)
    sc = W / cw   # screen px per source px
    # stars
    if fx.get('stars'):
        for k, (sx, sy) in enumerate(STARS[name]):
            px, py = S(sx, sy)
            if 2 < px < W - 2 and 2 < py < H - 2:
                tw = .5 + .5 * np.sin(t * (1.5 + hash01(k, 9) * 3) + k * 1.9)
                if tw > .25:
                    add_glow(f, px, py, 2.0 + 2.2 * hash01(k, 3), CREAM * .9, tw * .9)
    # glints / glows
    if 'glint' in fx:
        px, py = S(*fx['glint']); add_glow(f, px, py, 18 * sc, GOLD, .35 + .25 * np.sin(t * 5) ** 2)
        add_rays(f, px, py, t, .15 + .1 * np.sin(t * 3), 10, 160)
    if 'chimes' in fx:
        for c in fx['chimes']:
            d = t - c
            if 0 <= d < 3.0:
                k = np.exp(-d / .5)
                px, py = S(*fx['face']); add_glow(f, px, py, 70 * sc, GOLD, .95 * k)
                f += (CREAM * .10 * k * np.exp(-d / .12))
    if 'glow' in fx:
        px, py = S(*fx['glow']); build = 1.0
        if fx.get('build'): build = .5 + 1.2 * ease((t - t0) / dur)
        pulse = .75 + .25 * np.sin(t * 4.0) + .1 * np.sin(t * 9.3)
        base = 42 if fx.get('big') else 24
        add_glow(f, px, py, base * sc * build, GOLD, (.75 if fx.get('big') else .5) * pulse)
        add_rays(f, px, py, t, fx.get('rays', .4) * build * (.85 + .15 * pulse), 22, 520 if fx.get('big') else 300)
    if 'fire' in fx:
        px, py = S(*fx['fire']); tt = t - t0
        fl = .6 + .25 * np.sin(t * 13) + .15 * np.sin(t * 29 + 1) + .2 * (hash01(int(t * 24), 5) - .5)
        add_glow(f, px, py, 70 * sc, WARM, .85 * fl * ease(tt / 1.2))
        add_glow(f, px, py - 20, 150 * sc, np.array([200, 50, 20], np.float32), .35 * fl * ease(tt / 1.5))
        f *= (1 + .05 * (fl - .6))[None]
        for k in range(70):
            sp = .08 + .12 * hash01(k, 1); p = (t * sp + hash01(k, 2)) % 1
            ex = px + (hash01(k, 3) - .5) * 160 * sc + np.sin(t * 2 + k) * 12 * sc
            ey = py + 30 * sc - p * 330 * sc
            add_glow(f, ex, ey, 1.7 + 1.5 * hash01(k, 4), WARM, np.sin(np.pi * p) * .9 * ease(tt / 1.5))
    if 'flash' in fx:
        d = t - fx['flash']
        if -.15 < d < 1.6:
            k = np.exp(-max(d, 0) / .35) * (1 if d >= 0 else ease((d + .15) / .15))
            f += GOLD * .9 * k + CREAM * .25 * k
    return f

def layer(f, rgba, alpha, dx=0, dy=0):
    if alpha <= 0: return
    a = rgba[..., 3:4] * alpha
    if dx or dy:
        a = np.roll(np.roll(a, int(dy), 0), int(dx), 1); rgb = np.roll(np.roll(rgba[..., :3], int(dy), 0), int(dx), 1)
    else: rgb = rgba[..., :3]
    f[:] = f * (1 - a) + rgb * 255 * a

def title_frame(t):
    f = np.empty((H, W, 3), np.float32); f[:] = CREAM
    f += SRC['grain'][int(t * 12) % 6] * 1.2
    spr = SRC['runner']; sw, sh = spr.size
    tq = np.floor(t * 12) / 12
    prog = ease(tq / 2.8)                        # slide in
    x = lerp(-sw - 40, 50, prog); bob = 16 * np.sin(tq * 2 * np.pi * 2.6) * (1 - .6 * prog); rot = 2.2 * np.sin(tq * 2 * np.pi * 2.6 + 1) * (1 - .6 * prog)
    y = 150 + bob
    s = spr.rotate(rot, Image.BICUBIC, expand=True)
    sa = np.asarray(s.split()[3], np.float32) / 255
    sh_img = Image.fromarray((sa * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shadow = Image.new('RGBA', s.size, (60, 40, 20, 0)); shadow.putalpha(sh_img.point(lambda v: int(v * .28)))
    canvas.alpha_composite(shadow, (int(x + 10), int(y + 14))) if x + 10 < W else None
    canvas.alpha_composite(s, (int(x), int(y))) if x < W else None
    ca = np.asarray(canvas, np.float32) / 255
    f[:] = f * (1 - ca[..., 3:4]) + ca[..., :3] * 255 * ca[..., 3:4]
    for k, t_in in (('t_the', 2.3), ('t_last', 2.75), ('t_key', 3.2), ('t_ep', 4.1)):
        a = ease((t - t_in) / .45)
        layer(f, SRC[k], a, dx=int((1 - a) * 60))
    return f

def end_frame(t):
    f = np.empty((H, W, 3), np.float32); f[:] = BLACK
    layer(f, SRC['e_the'], ease((t - 80.4) / .9))
    layer(f, SRC['e_q'], ease((t - 82.6) / 1.2))
    return f

def frame(n):
    t = n / FPS
    f = None
    if t < 6.0 + XF:
        f = title_frame(t)
        out_k = 1 - ease((t - 5.6) / 1.0) * 0  # no dip; dissolve into S1
    for i, s in enumerate(SC):
        t0, t1 = s[2], s[3]
        end = t1 + (XF if i + 1 < len(SC) else XF)
        if t0 <= t < end:
            sf = scene_frame(i, t); a = ease((t - t0) / XF) if True else 1
            f = sf if f is None else f * (1 - a) + sf * a
    if t >= 80.0:
        ef = end_frame(t); a = ease((t - 80.0) / XF)
        f = ef if f is None else f * (1 - a) + ef * a
    if f is None: f = np.zeros((H, W, 3), np.float32) + BLACK
    f = f * SRC['vig'] + SRC['grain'][int(t * 12) % 6]
    f *= float(np.clip((TOTAL - t) / 0.8, 0, 1)) * float(np.clip(t / .3, 0, 1))
    return np.clip(f, 0, 255).astype(np.uint8)

def main():
    load()
    if sys.argv[1] == '--preview':
        ts = [float(x) for x in sys.argv[2].split(',')]; ims = [Image.fromarray(frame(int(t * FPS))).resize((640, 360)) for t in ts]
        cols = 3; rows = (len(ims) + cols - 1) // cols; sh = Image.new('RGB', (cols * 640, rows * 360))
        for k, im in enumerate(ims): sh.paste(im, ((k % cols) * 640, (k // cols) * 360))
        sh.save(sys.argv[3]); return
    out, wav = sys.argv[1], sys.argv[2]
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav,
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-t', str(TOTAL), out], stdin=subprocess.PIPE)
    N = int(TOTAL * FPS)
    with Pool(max(2, os.cpu_count() or 2), initializer=load) as pool:
        for k, fr in enumerate(pool.imap(frame, range(N), chunksize=6)):
            p.stdin.write(fr.tobytes())
            if k % 240 == 0: print('frame', k, '/', N, flush=True)
    p.stdin.close(); p.wait(); print('done', out)

if __name__ == '__main__':
    main()
