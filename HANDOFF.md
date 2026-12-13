# Handoff (Sun 2026-12-13)

Read `AGENTS.md` first for project rules.

## Done
- **Git & checkpoints**: Local repo initialized on `main`, pushed to `https://github.com/Akbar300/uyghur-elipbe-explorer.git`, with reversible checkpoint commit `a1f266f` before the Gemini research upgrades.
- **Full-screen desktop layout**: Compact unified top bar (`1680px` max width), 4×8 32-letter sidebar, enlarged target letter (`116×116px`) and positional forms (bare vowel shown in Isolated form, click any form to trace it), side-by-side Word Practice + Tracing Pad, and Per-Letter Sentence Practice strip below.
- **Expanded curriculum & practice**:
  - **4 words + 2 sentences per letter** across all 32 letters (128 word slots, 64 sentences), fixed `ژ` examples to real `ژ` words (`ژۇرنال`, `پىژاما`, `ئىنژېنېر`, `گاراژ`).
  - **Per-letter `Practice` (`مەشىق`) drill** inside the Alphabet detail stage.
  - **Everyday Words**: Added `Sentences` (`جۈملىلەر`) tab (12 sentences) and expanded Family (12), Colors (12), Numbers (15), Animals (12), Food & Fruit (12), and Dialogues (6).
  - **Pronouns**: Expanded to 18 cards (added possessives & Where/When/How).
  - **Quiz**: Added **Sentences** mode and **Sound Pairs** (`تاۋۇش پەرقى`) 8-pair voiced/voiceless minimal-pair phonics drill (`ب-پ`, `د-ت`, `ز-س`, `گ-ك`, `غ-خ`, `ج-چ`, `ژ-ش`, `ۋ-ف`).
- **Safari/iOS-safe Syllable Coloring & BiDi Hygiene**:
  - Replaced `<span>` + ZWJ with a HiDPI Canvas-clipped renderer that keeps every Uyghur word intact so cursive joining and `لا` ligatures never break in Safari/iOS WebKit.
  - Enforced `letter-spacing: 0` on `.uy-text` and `<bdi>` hygiene on mixed Uyghur/English labels.
- **Reading Practice (`ئوقۇش`) Tab + 25-Doc Curriculum Sanitizer**:
  - Added `scripts/clean_curriculum.py` and sanitized all 25 homework PDFs into gitignored `private_data/uyghur_curriculum_clean.json` (2,738 clean tokens, 677 syllable-colored tokens).
  - Reading tab loads `private_data/uyghur_curriculum_clean.json` locally and falls back cleanly to a built-in 4-pack syllable reading deck when deployed publicly without `private_data/`.
- **Audio upgrades**:
  - Fixed `audio/letters/ae.mp3` (`ئە`) to a clean pure `/ɛ/` vowel (old take backed up in `audio/letters_bare/ae_old.mp3`).
  - Generated 104+ new MP3s for all new words, sentences, dialogues, and pronouns via `make_audio.py`.
  - Filled missing `audio/letters/zh.mp3` (`ژ`) and `audio/examples/zhurnal.mp3` (`ژۇرنال`) from `gheyret/uyghur-dictionary` — all 32/32 letters now have real Uyghur audio.

## Open / Next
- **Native speaker review**: Check dialogues, new sentences, and word choices (`خەيرلىك كەچ`, "drink" with bread, `ئۇچقۇچ`, purple/orange).
- **Remaining `ژ` example words**: `pizhama`, `inzhënër`, `garazh`, and the 2 `ژ` sentences still fall back to browser TTS until recorded or synthesized with `Anadilorg/Anadil_Uyghur_TTS` (MIT).
- **Audio hydration for 25-doc curriculum**: Optionally generate MP3s (or map `gheyret/uyghur-dictionary` MP3s) for Level 5 & 6 words in `private_data/uyghur_curriculum_clean.json`.
- **More PDFs**: Drop any newly downloaded PDFs into `private_pdfs/` to extract and add to `private_data/`.

## Private / Gitignored
- `private_pdfs/` and `private_data/` are in both `.gitignore` and `.vercelignore` so third-party PDFs stay private.
