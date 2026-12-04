"""Builds ../src/timeline.json (scene starts/durations + sound/picture events) from voices/dur.json. Target total: 30 s."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); dur = json.load(open(f'{H}/voices/dur.json'))
auth = {'s01': 2.8, 's02': 4.6, 's03': 2.8, 's04': 3.0, 's05': 3.0, 's06': 2.2, 's07': 3.0, 's08': 2.0, 's09': 2.8, 's10': 3.8}
VA = {k: 0.3 for k in auth}
EV = {
 's01': [['brush', .1], ['brush', .3], ['fill', .3, .9], ['tap', .8], ['tap', .95], ['tap', 1.1], ['tap', 1.25], ['honey', 1.0, 2.0], ['seed', 1.9, 2.3], ['sparkle', 2.3]],
 's02': [['plop', .5], ['plop', 1.2], ['plop', 1.9], ['plop', 2.6], ['plop', 3.3], ['plop', 4.0]],
 's03': [['plop', .2], ['spoon', .4], ['powder', .6, 1.8], ['plop', 1.8], ['tick', 2.0, 2.8]],
 's04': [['plop', .2], ['thud', .5], ['milk', .6, 1.0], ['seed', 1.0, 1.3], ['blend', 1.3, 2.8]],
 's05': [['plop', .2], ['thud', .5], ['hum', .7, 2.3], ['ding', 2.3], ['stir', 2.4, 2.9]],
 's06': [['plop', .2], ['tilt', .4], ['pour', .5, 1.8], ['ripple', 1.8]],
 's07': [['plop', .2], ['dooropen', .4], ['slide', .9], ['slide', 1.2], ['sparkle', 1.1], ['doorclose', 1.7], ['tick', 1.9, 2.8]],
 's08': [['plop', .2], ['tap', .6], ['tap', .9], ['tap', 1.2], ['tap', 1.5], ['tap', 1.8]],
 's09': [['plop', .1], ['dip', .3], ['honey', .5, 1.6], ['seed', 1.7, 2.4]],
 's10': [['plop', .2], ['clink', 1.0], ['sparkle', 1.5], ['chime', 1.6]],
}
t = 0; sc = []; ids = sorted(dur)
for k in ids:
    d = max(auth[k], VA[k] + dur[k] + 0.5); sc.append([k, d])
tot = sum(d for _, d in sc); sc[-1][1] += 30.0 - tot            # last scene absorbs the rest so the film is exactly 30 s
out = []
for k, d in sc:
    d = round(d * 30) / 30; out.append({'id': k, 'start': round(t, 3), 'dur': d, 'voiceAt': VA[k], 'voiceDur': dur[k], 'ev': EV[k]}); t += d
json.dump({'fps': 30, 'total': round(t, 3), 'scenes': out}, open(f'{H}/../src/timeline.json', 'w'), ensure_ascii=False, indent=1)
print(round(t, 2), [(s['id'], round(s['dur'], 2), s['voiceDur']) for s in out])
