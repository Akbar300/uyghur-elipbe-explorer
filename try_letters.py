"""Second take of the consonants as letter + ە (b -> بە). Originals are left alone."""
import json
exec(open("make_audio.py", encoding="utf-8").read().split("items = json.load")[0])

os.makedirs("audio/letters_try", exist_ok=True)
vocab = tok.get_vocab()
for path, letter in json.load(open("audio_list.json", encoding="utf-8")).items():
    if not path.startswith("audio/letters/") or letter.startswith("ئ") or letter not in vocab:
        continue
    with torch.no_grad():
        wave = model(**tok(letter + "ە", return_tensors="pt")).waveform[0].numpy()
    rate = model.config.sampling_rate
    out = path.replace("audio/letters/", "audio/letters_try/")
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, "a.wav")
        scipy.io.wavfile.write(wav, rate, clean(wave, rate))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, out], check=True)
    print(out)
    subprocess.run(["afplay", out])
