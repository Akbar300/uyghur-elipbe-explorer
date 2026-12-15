// Loads the voice and runs it off the main thread.
import * as ort from '../vendor/ort/ort.wasm.min.mjs';
import { normalizeText, chunkText, tokenize, unknownLetters, encodeWav } from './uyghur-text.js';

ort.env.wasm.wasmPaths = new URL('../vendor/ort/', import.meta.url).href;
ort.env.wasm.numThreads = 1; // more threads would need COOP/COEP headers

const CACHE = 'anatil-voice-v1';
let loading;

async function load() {
  const base = new URL('../voice/', import.meta.url);
  const cache = await caches.open(CACHE);
  const infoUrl = new URL('voice.json', base).href;
  let res = await fetch(infoUrl, { cache: 'no-cache' }).catch(() => null);
  if (res?.ok) await cache.put(infoUrl, res.clone()); else res = await cache.match(infoUrl);
  if (!res) throw new Error('Voice files are not on this site yet.');
  const voice = await res.json();

  const modelUrl = new URL(`model.onnx?v=${voice.version}`, base).href;
  let bytes;
  const hit = await cache.match(modelUrl);
  if (hit) {
    bytes = new Uint8Array(await hit.arrayBuffer());
  } else {
    const dl = await fetch(modelUrl);
    if (!dl.ok) throw new Error(`Voice download failed (${dl.status}).`);
    bytes = new Uint8Array(voice.bytes);
    let got = 0;
    for (const reader = dl.body.getReader(); ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      if (got + value.length > voice.bytes) throw new Error('Voice file does not match voice.json.');
      bytes.set(value, got);
      got += value.length;
      postMessage({ type: 'progress', loaded: got, total: voice.bytes });
    }
    if (got !== voice.bytes) throw new Error('Voice download was cut off. Try again.');
    for (const old of await cache.keys()) if (old.url.includes('model.onnx')) await cache.delete(old);
    await cache.put(modelUrl, new Response(bytes));
  }
  const session = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] });
  return { voice, session };
}

async function speak(id, raw) {
  const { voice, session } = await (loading ??= load().catch((e) => { loading = null; throw e; }));
  const text = normalizeText(raw);
  const unknown = unknownLetters(text, voice);
  if (unknown.length) throw new Error(`The voice can't read: ${unknown.join(' ')}`);
  const chunks = chunkText(text);
  if (!chunks.length) throw new Error('Nothing to read.');

  const rate = voice.sampling_rate;
  const parts = [];
  for (let i = 0; i < chunks.length; i++) {
    postMessage({ type: 'reading', id, done: i, total: chunks.length });
    const ids = tokenize(chunks[i].text, voice);
    const dims = [1, ids.length];
    const out = await session.run({
      input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), dims),
      attention_mask: new ort.Tensor('int64', new BigInt64Array(ids.length).fill(1n), dims),
    });
    parts.push(out.waveform.data, new Float32Array(Math.round(rate * (i < chunks.length - 1 ? chunks[i].pause : 0.08))));
  }
  parts.unshift(new Float32Array(Math.round(rate * 0.08))); // so phones don't clip the start

  const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0, peak = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  for (const x of all) peak = Math.max(peak, Math.abs(x));
  if (peak > 0) for (let i = 0; i < all.length; i++) all[i] *= 0.89 / peak;
  const wav = encodeWav(all, rate);
  postMessage({ type: 'audio', id, wav }, [wav]);
}

let queue = Promise.resolve();
onmessage = ({ data: { id, text } }) => {
  queue = queue.then(() => speak(id, text)).catch((e) => postMessage({ type: 'error', id, message: e.message }));
};
