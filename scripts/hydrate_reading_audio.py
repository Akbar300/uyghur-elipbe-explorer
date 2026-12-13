#!/usr/bin/env python3
"""
Hydrate Level 5 & 6 words from private_data/uyghur_curriculum_clean.json
with loudness-normalized (-18 dB RMS) native MP3s from gheyret/uyghur-dictionary.
Never overwrites existing MP3s.
"""
import json, os, re, subprocess, tempfile, unicodedata, urllib.request
import numpy as np, scipy.io.wavfile

FOLDER_MAP = {
    "ئا":"A","ئە":"E","ب":"B","پ":"P","ت":"T","ج":"J","چ":"C","خ":"X",
    "د":"D","ر":"R","ز":"Z","ژ":"ZH","س":"S","ش":"SH","غ":"GH","ف":"F",
    "ق":"Q","ك":"K","گ":"G","ڭ":"NG","ل":"L","م":"M","ن":"N","ھ":"H",
    "ئو":"O","ئۇ":"U","ئۆ":"OE","ئۈ":"UE","ۋ":"W","ئې":"EE","ئى":"I","ي":"Y"
}

ULY_MAP = {
    'ا':'a','ە':'ae','ب':'b','پ':'p','ت':'t','ج':'j','چ':'ch','خ':'x','د':'d','ر':'r',
    'ز':'z','ژ':'zh','س':'s','ش':'sh','غ':'gh','ف':'f','ق':'q','ك':'k','گ':'g','ڭ':'ng',
    'ل':'l','م':'m','ن':'n','ھ':'h','و':'o','ۇ':'u','ۆ':'oe','ۈ':'ue','ۋ':'w','ې':'ee',
    'ى':'i','ي':'y'
}

def norm(s):
    s = unicodedata.normalize("NFKC", s or "").replace("ک", "ك")
    return "".join(ch for ch in s if "\u0600" <= ch <= "\u06FF")

def slug_for(uy):
    s = re.sub(r"(^|\s)ئ", r"\1", norm(uy)).replace("ئ", "")
    return "".join(ULY_MAP.get(ch, "") for ch in s)

def folder_for(word):
    w = norm(word)
    if len(w) >= 2 and w[:2] in FOLDER_MAP: return FOLDER_MAP[w[:2]]
    if len(w) >= 1 and w[0] in FOLDER_MAP: return FOLDER_MAP[w[0]]
    return None

def normalize_mp3(src_mp3, dst_mp3):
    with tempfile.TemporaryDirectory() as d:
        wav_in, wav_out = os.path.join(d, "in.wav"), os.path.join(d, "out.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src_mp3, "-ac", "1", "-ar", "22050", wav_in], check=True)
        rate, data = scipy.io.wavfile.read(wav_in)
        wave = data.astype(np.float32) / 32768.0
        loud = np.flatnonzero(np.abs(wave) > 0.02 * max(np.abs(wave).max(), 1e-6))
        if loud.size:
            keep = int(0.025 * rate)
            wave = wave[max(loud[0] - keep, 0):loud[-1] + keep + 1]
            rms = np.sqrt(np.mean(wave ** 2))
            if rms > 0:
                wave = wave * min(0.126 / rms, 0.89 / max(np.abs(wave).max(), 1e-6))
        pad = np.zeros(int(0.08 * rate), dtype=np.float32)
        scipy.io.wavfile.write(wav_out, rate, np.concatenate([pad, wave, pad]).astype(np.float32))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav_out, "-b:a", "64k", dst_mp3], check=True)

def main():
    data = json.load(open("private_data/uyghur_curriculum_clean.json", encoding="utf-8"))
    words = {}
    for doc in data.get("documents", []):
        if doc.get("category") != "fast_literacy_vocab":
            continue
        for page in doc.get("pages", []):
            for line in page.get("lines", []):
                for tok in line.get("tokens", []):
                    w = norm(tok.get("text", ""))
                    if len(w) >= 2:
                        sl = slug_for(w)
                        if sl and not os.path.exists(f"audio/examples/{sl}.mp3"):
                            words[sl] = w
    print(f"Unique Level 5 & 6 words needing audio: {len(words)}")
    cache, added = {}, 0
    with tempfile.TemporaryDirectory() as tmp:
        for sl, w in words.items():
            folder = folder_for(w)
            if not folder: continue
            if folder not in cache:
                url = f"https://raw.githubusercontent.com/gheyret/uyghur-dictionary/main/uyghur-dictionary/{folder}.json"
                entries = json.loads(urllib.request.urlopen(url).read().decode("utf-8"))["Entries"]
                idx = {}
                for e in entries:
                    ew = norm(e.get("word"))
                    if ew and e.get("audio") and ew not in idx:
                        idx[ew] = e["audio"]
                cache[folder] = idx
            fn = cache[folder].get(w)
            if not fn: continue
            raw = os.path.join(tmp, f"{sl}.mp3")
            aurl = f"https://raw.githubusercontent.com/gheyret/uyghur-dictionary/main/uyghur-dictionary-audio/{folder}/{fn}"
            try:
                urllib.request.urlretrieve(aurl, raw)
                normalize_mp3(raw, f"audio/examples/{sl}.mp3")
                added += 1
            except Exception:
                pass
    print(f"Hydrated {added} native Level 5 & 6 MP3s into audio/examples/!")

if __name__ == "__main__":
    main()
