// Main-thread side: the voice panel on the Converter page. Loaded as a classic script.
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'anatilBrowserVoice';
  let worker, nextId = 0, lastWav = null;
  const pending = new Map();

  const status = (msg, pct) => {
    $('voice-status').textContent = msg;
    $('voice-progress').hidden = pct === undefined;
    if (pct !== undefined) $('voice-progress').value = pct;
  };

  function start() {
    if (worker) return;
    worker = new Worker('tts/tts-worker.js', { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.type === 'progress') return status('Downloading voice…', (100 * data.loaded) / data.total);
      if (data.type === 'reading') return status(`Reading ${data.done + 1} of ${data.total}…`);
      const job = pending.get(data.id);
      pending.delete(data.id);
      if (data.type === 'error') { status(data.message); job?.resolve(null); return; }
      lastWav = new Blob([data.wav], { type: 'audio/wav' });
      $('voice-save').hidden = false;
      status('');
      job?.resolve(lastWav);
    };
    worker.onerror = () => {
      status('The voice could not start in this browser.');
      pending.forEach((j) => j.resolve(null));
      pending.clear();
      worker = null;
    };
  }

  const request = (text) => new Promise((resolve) => {
    start();
    status('Preparing voice…');
    pending.set(++nextId, { resolve });
    worker.postMessage({ id: nextId, text });
  });

  window.anatilVoice = {
    enabled: () => localStorage.getItem(KEY) === '1',
    // Resolves to a WAV Blob, or null if it could not be made.
    synth: (text) => request(text.slice(0, 2000)),
    async enable() {
      $('voice-enable').disabled = true;
      // A one-word run downloads, caches and checks the model.
      const ok = await request('ئانا');
      $('voice-enable').disabled = false;
      if (!ok) return;
      localStorage.setItem(KEY, '1');
      navigator.storage?.persist?.();
      $('voice-enable').hidden = true;
      $('voice-save').hidden = true;
      status('Voice ready. It now works offline on this device.');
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
