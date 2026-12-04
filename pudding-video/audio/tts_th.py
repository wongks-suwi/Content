"""Thai narration via Microsoft edge-tts (online). python tts_th.py [voice]   -> voices/<id>.wav (24 kHz mono) + voices/dur.json
Uses the sandbox proxy + CA bundle; retries because the service closes some requests."""
import asyncio, json, os, sys, subprocess
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); VOICE = sys.argv[1] if len(sys.argv) > 1 else 'th-TH-NiwatNeural'
RATE = os.environ.get('RATE', '+0%'); PITCH = os.environ.get('PITCH', '+0Hz')
os.environ.setdefault('SSL_CERT_FILE', '/root/.ccr/ca-bundle.crt')
import edge_tts
os.makedirs(f'{HERE}/voices/.cache', exist_ok=True)
async def one(L):
    mp3 = f"{HERE}/voices/.cache/{L['id']}.mp3"
    for k in range(8):
        try:
            await edge_tts.Communicate(L['text'], VOICE, rate=RATE, pitch=PITCH, proxy=os.environ.get('HTTPS_PROXY')).save(mp3)
            if os.path.getsize(mp3) > 2000: return mp3
        except Exception as e: print('retry', L['id'], type(e).__name__)
        await asyncio.sleep(2 + k)
    raise SystemExit(f"cannot fetch {L['id']}")
async def main():
    lines = json.load(open(f'{HERE}/lines.json', encoding='utf-8')); dur = {}
    for L in lines:
        mp3 = await one(L); wav = f"{HERE}/voices/{L['id']}.wav"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', mp3, '-ar', '24000', '-ac', '1', wav], check=True)
        x, sr = sf.read(wav); nz = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, nz[0] - 480): nz[-1] + 720]
        sf.write(wav, x, sr); dur[L['id']] = round(len(x) / sr, 3); print(L['id'], dur[L['id']])
        await asyncio.sleep(1.5)
    json.dump(dur, open(f'{HERE}/voices/dur.json', 'w'))
asyncio.run(main())
