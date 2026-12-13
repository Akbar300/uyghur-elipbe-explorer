#!/bin/bash
# Sets up Python 3.12 in this folder and creates the app's MP3 files.
cd "$(dirname "$0")" || exit 1
command -v ffmpeg >/dev/null || { echo "ffmpeg not found"; exit 1; }
PY=""
for c in python3.12 python3.11 python3.10 /Library/Frameworks/Python.framework/Versions/3.1[012]/bin/python3; do
  command -v "$c" >/dev/null && { PY="$(command -v "$c")"; break; }
done
[ -n "$PY" ] || { echo "Install Python 3.12 from https://www.python.org/downloads/release/python-31210/ then run this again."; exit 1; }
echo "Using $PY"
"$PY" -m venv .venv || exit 1
source .venv/bin/activate
pip install --only-binary=:all: "torch==2.2.2" "numpy<2" "transformers<4.50" scipy || exit 1
python make_audio.py 2>&1 | tee make_audio.log
[ -f audio/examples/alma.mp3 ] && afplay audio/examples/alma.mp3
echo "Done. MP3 files: $(find audio -name '*.mp3' | wc -l)"
