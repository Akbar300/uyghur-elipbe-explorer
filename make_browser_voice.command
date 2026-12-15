#!/bin/bash
# Double-click on the Mac: builds the browser voice, plus two samples to compare by ear.
cd "$(dirname "$0")" || exit 1
mkdir -p private
exec > >(tee private/voice_build.log) 2>&1
trap 'echo "Exit code $?. Press Return to close."; read -r' EXIT
PY="$PWD/.venv/bin/python"
[ -x "$PY" ] || { echo "No .venv here. Run the copy inside Desktop/uyghur-elipbe-explorer."; exit 1; }
"$PY" -m pip install -q "numpy<2" "onnx<1.18" "onnxruntime<1.20" || exit 1
"$PY" scripts/export_browser_voice.py || exit 1
# Meta's original voice, to compare with idirak. Not published with the app.
"$PY" scripts/export_browser_voice.py facebook/mms-tts-uig-script_arabic audio/tests/meta_voice
open voice/sample.wav
[ -f audio/tests/meta_voice/sample.wav ] && open -R audio/tests/meta_voice/sample.wav
echo "Done."
