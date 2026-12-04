"""Thai narration with the offline MMS-TTS (sherpa-onnx) model.
usage: python3 make_voice.py <model_dir> <out_dir>   -> writes <out_dir>/v1.wav ... + timings.json
The model has no 'ำ', 'ๆ' or Thai digits, so text is normalised first (write numbers as words)."""
import sys, json, wave, numpy as np, sherpa_onnx

NARR = [
  "พรุ่งนี้วันพัก ดื่มสองแก้ว รวมสามร้อยหกแคลอรี โปรตีนสิบสี่กรัม",
  "แก้วแรก โกโก้นมสด ผสมโกโก้กับนมอุ่นนิดเดียวก่อน คนให้เนียน แล้วเติมนมอุ่นหกสิบห้าองศา อย่าให้เดือด ตีฟองแล้วเทลง",
  "แก้วสอง นมอุ่นอบเชย ก่อนนอน ไม่มีคาเฟอีน อุ่นสามสี่นาที แช่อีกสองนาที",
  "คืนนี้เตรียมนมสดสี่ร้อยมิลลิลิตร วันนี้งดกาแฟ",
  "ปิดท้ายโกโก้ลายหัวใจ วางกระดาษรูปหัวใจ โรยโกโก้ ยกขึ้นช้าช้า",
]
def norm(t): return t.replace("ำ", "ํา").replace("ๆ", "")

def main(model, out, speed=1.0):
    cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{model}/model.onnx", tokens=f"{model}/tokens.txt"), num_threads=4))
    tts = sherpa_onnx.OfflineTts(cfg)
    info = []
    for i, t in enumerate(NARR, 1):
        a = tts.generate(norm(t), sid=0, speed=speed)
        x = (np.array(a.samples) * 32767).astype(np.int16)
        with wave.open(f"{out}/v{i}.wav", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate); w.writeframes(x.tobytes())
        info.append({"i": i, "text": t, "sec": round(len(x) / a.sample_rate, 2), "chars": len(t)})
        print(info[-1])
    json.dump(info, open(f"{out}/timings.json", "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.0)
