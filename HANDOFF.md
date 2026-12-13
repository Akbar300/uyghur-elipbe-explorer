# Handoff (Sun 2026-12-13)

Read `AGENTS.md` first for project rules.

## Done
- App bugs fixed: detail view (letter forms, examples, tracing pad), duplicate converter code, apostrophe crash in example buttons, join flag, ڭ and ې/ى forms. Cyrillic removed.
- UKIJ fonts self-hosted; letter shaping fixed. Confirmed good by Ike.
- One shared audio player, so taps don't overlap.
- Local audio generation works on this Intel Mac: python.org Python 3.12, torch 2.2.2, `make_audio.command`. First run made 130 MP3s.
- Skipped: ژ and ژۇرنال (model has no ژ).
- `speakUyghurPhrase` now plays `audio/phrases/<slug>.mp3` first and uses the Turkish browser voice only if the file is missing. 124 phrase entries added to `audio_list.json`.
- A private preview was published earlier from a Claude session; it has no MP3s and predates the phrase change.

## Trying now
1. Phrase audio generated (123 of 124 files in `audio/phrases/`). Still to do: listen in the app and note bad clips.
2. Letter sounds: bare consonants came out bad. `try_letters.py` made consonant + ە versions in `audio/letters_try/`. They sound OK but end in an "a/ae" sound. Ike chose this take; it is now in `audio/letters/` (old bare takes in `audio/letters_bare/`).

## Options not yet taken
- `github.com/gheyret/uyghur-dictionary` has clips for 28 of 32 letters (not A, E, U, I) and ژۇرنال (`115231.mp3`; ژ is `115227.mp3`). Speaker and voice type unstated, no license file seen. Not downloaded; ask Ike first.
- Record a native speaker (most reliable). Drop files in under the same names.

## Needs a native speaker
- Dialogues and word choices: خەيرلىك كەچ, "drink" used with bread, "We are learning" grammar, ئۇچقۇچ for airplane, the words for purple and orange.

## Later
- Syllable-colored reading practice from Ike's level 5 and 6 PDFs (he needs to attach them). Keep that content private.

## Backups
`index.before-phrases.html`, `audio_list.before-phrases.json`

## Read Aloud (typed text)
`bash start.command` runs `serve.py` on 127.0.0.1:8765; the converter then uses the Uyghur model. Without it, the browser voice is used. Backup: `index.before-server.html`.
