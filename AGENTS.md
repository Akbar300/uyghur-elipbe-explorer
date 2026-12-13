# Uyghur Elipbe Explorer

Single-file web app (`index.html`) teaching kids and families the 32-letter Uyghur Arabic script (UEY) with Latin (ULY).

## Files
- `index.html` – the whole app
- `fonts/` – self-hosted UKIJ fonts (see `fonts/LICENSE.txt`)
- `audio_list.json` – audio path to Uyghur text
- `make_audio.py` / `make_audio.command` – creates MP3s locally
- `audio/` – generated or recorded MP3s

## Rules
- No Cyrillic anywhere.
- Never set `font-feature-settings` to force init/medi/fina forms; it broke letter shaping.
- `ې` and `ى` join on both sides. `ا ە و ۇ ۆ ۈ` join only on the right.
- Audio goes through the single shared `player` in `index.html`.
- `make_audio.py` never overwrites existing files, so real recordings are kept.
- Voice model `ixxan/mms-tts-uig-script_arabic-UQSpeech` is CC BY-NC 4.0: non-commercial use only.
- Intel Mac: Python 3.12 and torch 2.2.2. Do not use Homebrew.
- Ask before publishing or deploying.

## Open items
- ژ example `ئەجدىھا` does not contain ژ.
- Vowel entries never show the bare letter as the isolated form.
- Turkish fallback voice mispronounces j, ng and w.
- A native speaker should check greetings, grammar and word choices.

Current status: see `HANDOFF.md`.
