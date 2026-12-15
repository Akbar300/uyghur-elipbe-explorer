# Browser voice (typed text, read aloud on the device)

1. On the Mac, double-click `make_browser_voice.command`. It writes `voice/model.onnx` and `voice/voice.json`.
2. Listen to `voice/sample.wav`, and compare with `audio/tests/meta_voice/sample.wav` (Meta's original).
3. Run `serve.py`, open Converter, press **Enable Voice**, type and press Read Aloud.
4. Commit `voice/model.onnx`, `voice/voice.json` and `vendor/ort/` to publish.

The Enable Voice button stays hidden until the voice files exist.

Voice: facebook/mms-tts (Meta), fine-tuned as ixxan/mms-tts-uig-script_arabic-UQSpeech.
CC BY-NC 4.0, non-commercial use only. The model is converted to ONNX with weights stored as float16.
Runtime: onnxruntime-web (MIT).
