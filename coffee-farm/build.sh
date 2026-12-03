#!/bin/sh
# One-command build: sh build.sh   (needs Lemo-Opuscar at $LIB, ffmpeg 7+, the library's venv)
LIB=${LIB:-/root/lemo-opuscar}
cd "$(dirname "$0")" || exit 1
HERE=$(pwd)
mkdir -p out voices
(cd "$LIB" && .venv/bin/python core/tts/tts.py "$HERE/lines.json" "$HERE/voices") || exit 1   # narration (see lines.json)
(cd "$LIB" && node core/render/events.mjs "$HERE") || exit 1
LIB="$LIB" "$LIB/.venv/bin/python" mix.py || exit 1
(cd "$LIB" && node core/render/video.mjs "$HERE" --fps 24 --workers 3 --out "$HERE/out/video.mp4") || exit 1
sh "$LIB/core/render/mux.sh" out/video.mp4 out/mix.wav coffee-farm.mp4 24 1
