// Main-thread side: the voice panel on the Converter page. Loaded as a classic script.
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'anatilBrowserVoice';
  let worker, nextId = 0, lastWav = null;
  const pending = new Map();

  // ---- status bar: spinner + what is happening + seconds elapsed
  let tick, t0 = 0, stage = '';
  const bar = () => $('voice-busy');
  const render = () => {
    const s = Math.round((Date.now() - t0) / 1000);
    const slow = s >= 8 ? ' Longer text takes longer, still working.' : '';
    $('voice-status').textContent = `${stage}${s >= 2 ? ` · ${s}s` : ''}${slow}`;
  };
  const busy = (msg, pct) => {
    if (!tick) { t0 = Date.now(); tick = setInterval(render, 1000); }
    stage = msg;
    bar().hidden = false; bar().dataset.state = 'busy';
    $('voice-progress').hidden = pct === undefined;
    if (pct !== undefined) $('voice-progress').value = pct;
    document.querySelectorAll('[data-read-aloud]').forEach((b) => { b.classList.add('is-busy'); b.setAttribute('aria-busy', 'true'); });
    render();
  };
  const idle = (msg, state = 'done', ms = 0) => {
    clearInterval(tick); tick = 0;
    $('voice-progress').hidden = true;
    document.querySelectorAll('[data-read-aloud]').forEach((b) => { b.classList.remove('is-busy'); b.removeAttribute('aria-busy'); });
    $('voice-status').textContent = msg || '';
    bar().dataset.state = state;
    bar().hidden = !msg;
    if (msg && ms) setTimeout(() => { if (!tick && $('voice-status').textContent === msg) bar().hidden = true; }, ms);
  };
  const status = (msg, pct) => (pct === undefined ? idle(msg, 'error') : busy(msg, pct));

  // ---- audio cache: same text means no regeneration (memory, plus Cache Storage so it survives reloads)
  const CACHE = 'anatil-voice-v1', IDX = 'anatilVoiceAudioIdx', MAX = 40;
  const mem = new Map();
  const inflight = new Map();
  const norm = (t) => t.normalize('NFC').replace(/\s+/g, ' ').trim();
  const hash = (str) => { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  };
  const keyUrl = (t) => new URL(`tts-audio/${hash(t)}-${t.length}.wav`, location.href).href;
  const idx = () => { try { return JSON.parse(localStorage.getItem(IDX) || '[]'); } catch { return []; } };
  async function diskGet(t) {
    try {
      const c = await caches.open(CACHE); const r = await c.match(keyUrl(t));
      if (!r) return null;
      const list = idx().filter((k) => k !== keyUrl(t)); list.push(keyUrl(t));
      localStorage.setItem(IDX, JSON.stringify(list));
      return new Blob([await r.arrayBuffer()], { type: 'audio/wav' });
    } catch { return null; }
  }
  async function diskPut(t, blob) {
    try {
      const c = await caches.open(CACHE);
      await c.put(keyUrl(t), new Response(blob, { headers: { 'content-type': 'audio/wav' } }));
      const list = idx().filter((k) => k !== keyUrl(t)); list.push(keyUrl(t));
      while (list.length > MAX) await c.delete(list.shift());
      localStorage.setItem(IDX, JSON.stringify(list));
    } catch {}
  }

  function start() {
    if (worker) return;
    worker = new Worker('tts/tts-worker.js', { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.type === 'progress') return busy(`Downloading the voice, one time only… ${Math.round((100 * data.loaded) / data.total)}%`, (100 * data.loaded) / data.total);
      if (data.type === 'reading') return busy(data.total > 1 ? `Generating audio: part ${data.done + 1} of ${data.total}` : 'Generating audio');
      const job = pending.get(data.id);
      pending.delete(data.id);
      if (data.type === 'error') { idle(data.message, 'error'); job?.resolve(null); return; }
      lastWav = new Blob([data.wav], { type: 'audio/wav' });
      $('voice-save').hidden = false;
      idle('');
      job?.resolve(lastWav);
    };
    worker.onerror = () => {
      idle('The voice could not start in this browser.', 'error');
      pending.forEach((j) => j.resolve(null));
      pending.clear();
      worker = null;
    };
  }

  const generate = (text) => new Promise((resolve) => {
    start();
    busy('Getting the voice ready');
    pending.set(++nextId, { resolve });
    worker.postMessage({ id: nextId, text });
  });

  // Cached by the exact (cleaned) text. Resolves to a WAV Blob, or null.
  async function request(raw) {
    const text = norm(raw);
    if (!text) return null;
    const hit = mem.get(text) || (await diskGet(text));
    if (hit) {
      mem.delete(text); mem.set(text, hit); lastWav = hit;
      $('voice-save').hidden = false;
      idle('Same text as before: playing the saved audio, nothing to generate.', 'cached', 2500);
      return hit;
    }
    if (!inflight.has(text)) {
      inflight.set(text, generate(text).then(async (blob) => {
        inflight.delete(text);
        if (blob) { mem.set(text, blob); if (mem.size > MAX) mem.delete(mem.keys().next().value); await diskPut(text, blob); }
        return blob;
      }));
    }
    return inflight.get(text);
  }

  window.anatilVoice = {
    enabled: () => localStorage.getItem(KEY) === '1',
    // Resolves to a WAV Blob, or null if it could not be made.
    synth: (text) => request(text.slice(0, 2000)),
    async enable() {
      $('voice-enable').disabled = true;
      // A one-word run downloads, caches and checks the model.
      const ok = await generate('ئانا');
      $('voice-enable').disabled = false;
      if (!ok) return;
      localStorage.setItem(KEY, '1');
      navigator.storage?.persist?.();
      $('voice-enable').hidden = true;
      $('voice-save').hidden = true;
      idle('Voice ready. It now works offline on this device.', 'done', 6000);
    },
    save() {
      if (!lastWav) return;
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(lastWav), download: 'anatil.wav' });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
  };

  // Show the panel only when the model has been published next to the app.
  fetch('voice/voice.json')
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => caches.match(new URL('voice/voice.json', location.href).href).then((r) => r?.json()))
    .then((v) => {
      if (!v) return;
      $('voice-panel').hidden = false;
      $('voice-enable').textContent = `Enable Voice (${Math.round(v.bytes / 1e6) + 14} MB download)`;
      $('voice-enable').hidden = window.anatilVoice.enabled();
    });
})();
