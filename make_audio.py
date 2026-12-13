"""Creates the app's MP3 files. Run beside index.html and audio_list.json (needs ffmpeg).
pip install torch transformers scipy
Model licence: CC BY-NC 4.0 (non-commercial use only)."""
import json, os, subprocess, tempfile
import numpy as np
import scipy.io.wavfile, torch
from transformers import AutoTokenizer, VitsModel

ID = "ixxan/mms-tts-uig-script_arabic-UQSpeech"
tok, model = AutoTokenizer.from_pretrained(ID), VitsModel.from_pretrained(ID)
torch.manual_seed(1)


def clean(wave, rate):
    """Trim silence, even out loudness, then pad 80 ms so mobiles don't clip the start."""
    loud = np.flatnonzero(np.abs(wave) > 0.02 * np.abs(wave).max())
    if loud.size:
        keep = int(0.02 * rate)
        wave = wave[max(loud[0] - keep, 0):loud[-1] + keep + 1]
        rms = np.sqrt(np.mean(wave ** 2))
        wave = wave * min(0.126 / rms, 0.89 / np.abs(wave).max())  # -18 dB RMS, peak -1 dB
    pad = np.zeros(int(0.08 * rate), dtype=wave.dtype)
    return np.concatenate([pad, wave, pad]).astype(np.float32)


items = json.load(open("audio_list.json", encoding="utf-8"))
# Compare hard letters alone and with a short word (listen in audio/tests/)
for name, letter, word in [("b", "ب", "بىلىم"), ("p", "پ", "پىل"), ("q", "ق", "قۇش"), ("ng", "ڭ", "تاڭ")]:
    items[f"audio/tests/{name}_alone.mp3"] = letter
    items[f"audio/tests/{name}_with_word.mp3"] = f"{letter}، {word}"

vocab, missing = tok.get_vocab(), []
for path, text in items.items():
    unknown = sorted({c for c in text if c.isalpha() and c not in vocab})
    if unknown:  # the model would silently drop these letters and say the wrong thing
        missing.append(f"{path}  {text}  (model lacks: {' '.join(unknown)})")
        continue
    if os.path.exists(path):  # never overwrite, so real recordings are kept
        continue
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with torch.no_grad():
        wave = model(**tok(text, return_tensors="pt")).waveform[0].numpy()
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, "a.wav")
        rate = model.config.sampling_rate
        scipy.io.wavfile.write(wav, rate, clean(wave, rate))
        subprocess.run(["ffmpeg", "-loglevel", "error", "-i", wav, path], check=True)
    print(path)

print(f"\nSkipped {len(missing)} item(s) the model cannot say:")
print("\n".join(missing))
