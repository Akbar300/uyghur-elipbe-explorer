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
  - Replaced all **8 vowel letter MP3s** (`ئا، ئە، ئو، ئۇ، ئۆ، ئۈ، ئې، ئى`) + **`ژ`** + **`ژۇرنال`** with native `gheyret/uyghur-dictionary` recordings (all 32/32 letters now have clean Uyghur audio).
  - Updated `make_audio.py` (`synth_text()`) to insert a natural 380 ms pause at `!` / `؟` / `.` sentence boundaries and regenerated all 6 mid-phrase `!` phrases.
  - Generated 114+ new MP3s (including 10 new Culture Corner words).
  - Local-only `audio_preview.html` (gitignored) available at `http://localhost:8788/audio_preview.html` for A/B comparison of `ixxan` TTS vs native `uyghur-dictionary`.
- **Uyghur Heritage Theme & Cultural Assets (`assets/culture/`)**:
  - Warm Heritage palette (`#FDF8F0` parchment, `#FFFDF9` cards, `#B8333A` Pomegranate Crimson, `#2A7B7C` Kashgar Turquoise, `#C9973E` Reward Gold, `#2C1E16` ink) with 1-click **Warm Heritage / Clean Focus** toggle in the top bar.
  - Inline SVG Atlas Ikat geometric ribbon and subtle corner ornaments (hidden in Clean Focus mode).
  - Hero banner with 1-click **Photo (`hero-courtyard.jpg`) / Storybook (`illustration-study.jpg`)** toggle.
  - **"ئاپىرىن!" Celebration Modal** (`illustration-dance.jpg`) on letter drill completion and 5-streak Quiz milestones.
  - **Culture Corner (`مەدەنىيەت`)** tab with 12-item interactive heritage deck, `cultural-poster.jpg`, `kids-classroom.jpg`, and `kids-dance-photo.jpg`.
- **Interactive Syllable Blending Lab & Build-the-Word Puzzle (`قوشۇپ ئوقۇش`)**:
  - Inside `Reading` → `Blend & Build`: interactive Consonant + Vowel blender showing live joined/unjoined Uyghur syllables, plus a scrambled-syllable **Build-the-Word** puzzle with audio hints.
- **32-Letter Star Map & Local Progress Tracking**:
  - Tracks mastered letters (`⭐ 0 / 32`) in `localStorage` with gold star badges on mastered letter tiles and a `↻ Reset Stars` control in `⚙️ Settings`.
- **Voice Switcher & Hydrated Reading Audio**:
  - `⚙️ Settings` includes **Voice (`🎙️ Clear Native` / `🌙 Soft Warm`)** switcher backed by `audio/soft/` with automatic native fallback for the 8 pure vowels & `ژ` words.
  - Hydrated **162 native Level 5 & 6 reading word MP3s** into `audio/examples/` via `scripts/hydrate_reading_audio.py`.
  - Ready-to-run Google Colab notebook (`scripts/anadil_tts_colab.ipynb`) for `Anadilorg/Anadil_Uyghur_TTS` (MIT, 48 kHz).
- **Linguistic Polish & Mobile/Tablet UX**:
  - Fixed `نان يەپ، ئىسسىق سۈت ئىچىڭ`, `خەيرلىك تۈن!`, `ئۇسسۇل`, `سۆسۈن`, `ئاپېلسىن رەڭ`, and replaced `ژ` words with `ژۇرنال`, `ماروژنى`, `ئاژۇن`, `گاراژ` (all with native audio).
  - Compact top bar with collapsible `⚙️ Settings` drawer, `860px` tablet/desktop side-by-side split, auto-pronounce on letter click, mobile popup modal with `✕ Close`, 12 cropped hand-painted culture icons, and fixed Converter `Read Aloud`.
- **Production deployment**: Live on Vercel at `https://uyghur-elipbe-explorer.vercel.app`.

## Open / Next
- **Native speaker review**: Check dialogues, new sentences, and word choices (`خەيرلىك كەچ`, "drink" with bread, `ئۇچقۇچ`, purple/orange).
- **Remaining `ژ` example words**: `pizhama`, `inzhënër`, `garazh`, and the 2 `ژ` sentences still fall back to browser TTS until recorded or synthesized with `Anadilorg/Anadil_Uyghur_TTS` (MIT).
- **Audio hydration for 25-doc curriculum**: Optionally generate MP3s (or map `gheyret/uyghur-dictionary` MP3s) for Level 5 & 6 words in `private_data/uyghur_curriculum_clean.json`.
- **More PDFs**: Drop any newly downloaded PDFs into `private_pdfs/` to extract and add to `private_data/`.

## Private / Gitignored
- `private_pdfs/` and `private_data/` are in both `.gitignore` and `.vercelignore` so third-party PDFs stay private.
