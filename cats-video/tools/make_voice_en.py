"""English narration with an offline Piper voice (sherpa-onnx).
usage: python3 make_voice_en.py <vits-piper-en_US-lessac-high dir> <out_dir> [speed]"""
import sys, json, wave, numpy as np, sherpa_onnx
NARR = [
  "Tomorrow is a rest day. Two drinks, three hundred and six calories.",
  "First, cocoa milk. Stir the cocoa smooth with a splash of warm milk, add milk at sixty-five degrees, never let it boil, then shake and pour.",
  "Second, cinnamon milk before bed. No caffeine, no sugar. Warm it three minutes, rest it two.",
  "Prep tonight: four hundred milliliters of milk. And no coffee today.",
  "Finish with a heart. Sift cocoa over the paper, then lift it slowly.",
]
def main(model, out, speed=1.0):
    name = [f for f in __import__("os").listdir(model) if f.endswith(".onnx")][0]
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{model}/{name}", tokens=f"{model}/tokens.txt", data_dir=f"{model}/espeak-ng-data", noise_scale=0.5, noise_scale_w=0.6), num_threads=4))
    tts = sherpa_onnx.OfflineTts(cfg)
    for i, t in enumerate(NARR, 1):
        a = tts.generate(t, sid=0, speed=speed)
        x = (np.array(a.samples) * 32767).astype(np.int16)
        with wave.open(f"{out}/v{i}.wav", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate); w.writeframes(x.tobytes())
        print(i, round(len(x) / a.sample_rate, 2), "s")
if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.0)
