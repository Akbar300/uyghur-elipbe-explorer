// Uyghur text -> model input. Pure functions, used by the worker and by tests.
const ONES = ['نۆل','بىر','ئىككى','ئۈچ','تۆت','بەش','ئالتە','يەتتە','سەككىز','توققۇز'];
const TENS = ['','ئون','يىگىرمە','ئوتتۇز','قىرىق','ئەللىك','ئاتمىش','يەتمىش','سەكسەن','توقسان'];
const SCALES = [[1e9,'مىليارد'],[1e6,'مىليون'],[1e3,'مىڭ']];
const DECIMAL = {1:'ئوندىن',2:'يۈزدىن',3:'مىڭدىن'};
// "5-سىنىپ" means "fifth class": ordinal of the last word of the number.
const ORDINAL = {'نۆل':'نۆلىنچى','بىر':'بىرىنچى','ئىككى':'ئىككىنچى','ئۈچ':'ئۈچىنچى','تۆت':'تۆتىنچى','بەش':'بەشىنچى',
  'ئالتە':'ئالتىنچى','يەتتە':'يەتتىنچى','سەككىز':'سەككىزىنچى','توققۇز':'توققۇزىنچى','ئون':'ئونىنچى',
  'يىگىرمە':'يىگىرمىنچى','ئوتتۇز':'ئوتتۇزىنچى','قىرىق':'قىرقىنچى','ئەللىك':'ئەللىكىنچى','ئاتمىش':'ئاتمىشىنچى',
  'يەتمىش':'يەتمىشىنچى','سەكسەن':'سەكسىنىنچى','توقسان':'توقسىنىنچى','يۈز':'يۈزىنچى','مىڭ':'مىڭىنچى',
  'مىليون':'مىليونىنچى','مىليارد':'مىلياردىنچى'};

export function numberToWords(n) {
  if (n === 0) return ONES[0];
  const out = [];
  for (const [size, name] of SCALES) {
    if (n >= size) {
      const count = Math.floor(n / size);
      if (!(size === 1e3 && count === 1)) out.push(numberToWords(count)); // 1000 = مىڭ
      out.push(name);
      n %= size;
    }
  }
  if (n >= 100) {
    if (n >= 200) out.push(ONES[Math.floor(n / 100)]);
    out.push('يۈز');
    n %= 100;
  }
  if (n >= 10) { out.push(TENS[Math.floor(n / 10)]); n %= 10; }
  if (n) out.push(ONES[n]);
  return out.join(' ');
}

const digitsOneByOne = (s) => [...s].map((d) => ONES[+d]).join(' ');
const readInteger = (s) =>
  s.length > 12 || (s.length > 1 && s[0] === '0') ? digitsOneByOne(s) : numberToWords(Number(s));

export function normalizeText(raw) {
  let t = raw.normalize('NFKC'); // presentation forms -> base letters; ي + hamza -> ئ
  t = t.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf));
  t = t.replace(/[ً-ْـ​-‏‪-‮⁦-⁩]/g, ''); // vowel marks, tatweel, bidi
  t = t.replace(/ی/g, 'ى').replace(/ک/g, 'ك').replace(/ه/g, 'ھ'); // Persian/Arabic keyboards
  t = t.replace(/(\d)[,٬](?=\d{3}(\D|$))/g, '$1'); // 1,000 -> 1000
  t = t.replace(/(\d+)(?:[.٫](\d+))?\s*[%٪]/g, (_, a, b) => `يۈزدە ${b ? `${a}.${b}` : a}`);
  t = t.replace(/(\d+)[.٫](\d+)/g, (_, a, b) => DECIMAL[b.length]
    ? `${readInteger(a)} پۈتۈن ${DECIMAL[b.length]} ${numberToWords(Number(b))}`
    : `${readInteger(a)} پۈتۈن ${digitsOneByOne(b)}`);
  t = t.replace(/(\d+)-(?=\s*[ء-ە])/g, (_, a) => {
    const words = readInteger(a).split(' ');
    words.push(ORDINAL[words.pop()]);
    return words.join(' ') + ' ';
  });
  t = t.replace(/\d+/g, (d) => ` ${readInteger(d)} `);
  return t.replace(/[^\S\n]+/g, ' ').trim();
}

// The model has no punctuation, so pauses come from splitting here.
export function chunkText(text, max = 180) {
  const chunks = [];
  for (const m of text.matchAll(/([^.!?؟؛;،,:\n…]+)([.!?؟؛;،,:\n…]*)/g)) {
    const [, body, end] = m;
    const pause = /[.!?؟…\n]/.test(end) ? 0.38 : end ? 0.2 : 0.12;
    let line = '';
    const push = (p) => { if (/\p{L}/u.test(line)) chunks.push({ text: line.trim(), pause: p }); line = ''; };
    for (const word of body.trim().split(/\s+/)) {
      if (line && line.length + word.length >= max) push(0.05);
      line += (line ? ' ' : '') + word;
    }
    push(pause);
  }
  return chunks;
}

// Matches Hugging Face's VitsTokenizer for this model (no phonemizer, no uroman). The pad
// "token" can be a real letter; the tokenizer then splits the text on it, so we must too.
export function tokenize(text, voice) {
  const s = voice.normalize ? text.toLowerCase() : text;
  const clean = [...s].filter((c) => c in voice.vocab).join('').trim();
  const pad = Object.keys(voice.vocab).find((c) => voice.vocab[c] === voice.pad_id);
  const out = [];
  clean.split(pad).forEach((part, i) => {
    if (i) out.push(voice.pad_id);
    if (!part) return;
    const ids = [...part].map((c) => voice.vocab[c]);
    if (voice.add_blank) out.push(voice.pad_id, ...ids.flatMap((id) => [id, voice.pad_id]));
    else out.push(...ids);
  });
  return out;
}

export const unknownLetters = (text, voice) =>
  [...new Set([...text].filter((c) => /\p{L}/u.test(c) && !((voice.normalize ? c.toLowerCase() : c) in voice.vocab)))];

export function encodeWav(samples, rate) {
  const v = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, samples.length * 2, true);
  samples.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
  return v.buffer;
}
