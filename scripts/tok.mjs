import fs from 'fs';
import { normalizeText, chunkText, tokenize } from '../tts/uyghur-text.js';
const voice = JSON.parse(fs.readFileSync('voice/voice.json','utf8'));
const words = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const out = words.map(w => ({ u: w, chunks: chunkText(normalizeText(w)).map(c => ({ ids: tokenize(c.text, voice), pause: c.pause })) }));
fs.writeFileSync(process.argv[3], JSON.stringify(out));
