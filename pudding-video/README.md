# Pudding recipe video (Remotion, 9:16, 30 s)
Hand-drawn animated shots, no on-screen text; Thai narration + synthesised music and foley.

Build: `cd audio && python tts_th.py && python make_timeline.py && python mix.py`, then
`npx remotion render PuddingVideo out/video.mp4` and mux with the Lemo-Opuscar `core/render/mux.sh`.
Final: `pudding-video.mp4`. Narration voice: Microsoft edge-tts `th-TH-NiwatNeural` (online service; check its terms before commercial use).
