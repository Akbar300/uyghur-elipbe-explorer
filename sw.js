const CACHE_NAME = 'anatil-v56';
const VOICE_CACHE = 'anatil-voice-v1'; // large files: must survive app updates
const CORE_ASSETS = ['./', './index.html', './styles.css', './data.js', './app.js', './path.js', './fixll.js', './data/word_path.json', './tts/voice-client.js', './tts/tts-worker.js', './tts/uyghur-text.js', './vendor/uyghur-keyboard.js', './keyboard.js', './data/reading_packs.json', './manifest.json', './icon.svg', './icon-180.png', './icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.allSettled(CORE_ASSETS.map((a) => c.add(a)))).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== VOICE_CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/tts') || url.pathname.includes('private_data/')) return;

  if (url.pathname.includes('/voice/')) return; // the voice worker caches the model itself
  if (url.pathname.includes('/vendor/ort/')) {
    e.respondWith(caches.open(VOICE_CACHE).then(async (c) => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) await c.put(e.request, res.clone());
      return res;
    }));
    return;
  }

  // Cache-first for static audio, fonts, and WebP images (fast + offline-capable)
  if (url.pathname.includes('/audio/') || url.pathname.includes('/fonts/') || url.pathname.includes('/assets/')) {
    e.respondWith(
      caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      }))
    );
    return;
  }

  // Network-first for HTML/CSS/JS so updates appear immediately
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
