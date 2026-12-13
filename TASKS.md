# Tasks for Antigravity

Read `AGENTS.md`, `HANDOFF.md` and `private/SOURCES.md` first. Do one task at a time, show Ike the result, then commit.
Ask before downloading, publishing, deploying or pushing to a public place.

## Ground rules for content
- Take Uyghur text only from the sources. Do not invent or "correct" words or sentences; list doubts in `private/REVIEW.md`.
- PDF text extraction is scrambled (letters reversed inside syllables, word breaks lost). Render each page to an image and compare.
- Anything from the PDFs, including its audio, stays in `private/`.

## T1. Extract syllable words (levels 5 and 6)
Use PyMuPDF. Text color spans mark syllables. Write `private/content.js`:
`window.PRACTICE = { words: [{ uey, syllables: [..], colors: [..], level, source, page, checked: false }] }`
Done when: every word on every page is listed and `syllables.join('') === uey`. Make `private/check.html` showing words as colored syllables for Ike to compare with the PDF.

## T2. Syllable reading practice in the app
New tab. Loads `private/content.js` with a script tag (must work from file://; tab hidden if absent).
Tap a syllable to hear it, tap the word to hear it whole, then "read it yourself" mode.

## T3. Audio for new content
Extend `make_audio.py` to also read `private/audio_list.json`, writing to `private/audio/`. Never overwrite. Report skipped items (no ژ).
Check syllable clips by ear first: very short text may sound bad, as single letters did.

## T4. Word and sentence lists, then rhymes and intermediate drills
Same format, grouped by letter and level. Reading practice, listening quiz, pick-the-word, missing-letter, build-from-syllables.

## T5. Progress for kids
Stars and missed-item review, saved in localStorage.

## T6. Fixes
Open items in `AGENTS.md`; unit checks for letter forms and audio file names.
