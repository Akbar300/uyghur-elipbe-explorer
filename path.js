/* Reading Path: leveled, visual-first lessons (Look & listen -> Match -> Read it) */
const PathUI = (() => {
    const LEVELS = [
        { n: 1, name: 'Start here', tip: 'Short everyday words' },
        { n: 2, name: 'One-part words', tip: 'One syllable' },
        { n: 3, name: 'Two-part words', tip: 'Two syllables' },
        { n: 4, name: 'Longer words', tip: 'Three or more syllables, and two-word names' },
        { n: 5, name: 'Short sentences', tip: 'Up to three words' },
        { n: 6, name: 'Longer sentences', tip: 'Four words or more' }
    ];
    const CORE = ['family', 'colors', 'animals', 'food', 'body']; // topics a beginner meets first
    const CORE_SIZE = 12;
    let kind = 'words'; // 'words' = levels 1-4, 'sent' = levels 5-6
    const inKind = l => (l.level >= 5) === (kind === 'sent');
    const levelNo = n => kind === 'sent' ? n - 4 : n;
    const GROUP_ORDER = ['family','colors','numbers','ordinals','shapes','days','months','animals','food','body','clothes','home','nature','weather','questions','position','time','greetings','opposites','actions','feelings','travel','places','jobs','sports','kitchen','tech','materials','culture','school','tools','letters','talk'];
    const KEY = 'anatilPath', KEY_EN = 'anatilPathEn';
    let showEn = true; try { showEn = localStorage.getItem(KEY_EN) !== '0'; } catch {}
    const SETS = ['numbers', 'colors', 'shapes', 'days', 'months', 'ordinals', 'questions', 'position', 'weather']; // closed sets stay together in Level 1, whatever their syllable count
    let DATA = null, LESSONS = [], prog = {}, view = 'map', openLevel = null;
    let cur = null, stage = 1, q = null;

    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const root = () => document.getElementById('reading-path-view');
    const uly = x => x.l || ueyToUly(x.u);
    const wordCount = x => x.u.trim().split(/\s+/).length;
    const clean = u => u.replace(/[^ؠ-ۿ]/g, '');
    function levelOf(x) {
        const w = wordCount(x);
        if (x.s) return w >= 4 ? 6 : 5; // only real sentences and expressions go under Sentences
        if (w >= 2 && x.g !== 'numbers') return 4; // two-word names are vocabulary, not sentences
        if (w === 1 && (['colors', 'shapes', 'days'].includes(x.g) || (x.g === 'numbers' && x.n <= 10))) return 1;
        if (SETS.includes(x.g)) return 2;
        return Math.min(splitUyghurWord(clean(x.u) || x.u).length + 1, 4);
    }
    // The shortest pictured words of each core topic go to "Start here".
    function pickStarters() {
        const syl = x => splitUyghurWord(clean(x.u) || x.u).length;
        CORE.filter(g => g !== 'colors').forEach(g => {
            DATA.items.filter(x => x.g === g && wordCount(x) === 1 && (x.p || x.m) && syl(x) <= 2)
                .sort((a, b) => syl(a) - syl(b) || clean(a.u).length - clean(b.u).length)
                .slice(0, CORE_SIZE).forEach(x => { x.lv = 1; });
        });
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch {} }
    function load() { try { prog = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { prog = {}; } }
    const stars = id => (prog[id] && prog[id].stars) || 0;
    const done = id => !!(prog[id] && prog[id].done);

    function buildLessons() {
        const byLevel = {};
        DATA.items.forEach(x => { x.lv = levelOf(x); });
        pickStarters();
        DATA.items.forEach(x => { (byLevel[x.lv] = byLevel[x.lv] || []).push(x); });
        const rank = x => (x.p ? 0 : x.m ? 1 : 2);
        LESSONS = [];
        LEVELS.forEach(L => {
            const items = (byLevel[L.n] || []).slice().sort((a, b) => rank(a) - rank(b));
            const groups = {};
            items.forEach(x => (groups[x.g] = groups[x.g] || []).push(x));
            const pooled = [];
            GROUP_ORDER.forEach(g => {
                const list = groups[g] || [];
                if (g === 'numbers') {
                    list.sort((a, b) => a.n - b.n);
                    [['Numbers 0–10', list.filter(x => x.n <= 10)], ['Numbers 11–20', list.filter(x => x.n > 10 && x.n <= 20)], ['Tens and hundreds', list.filter(x => x.n > 20)]].forEach(([t, c], i) => c.length && LESSONS.push({
                        id: `L${L.n}-numbers-${i + 1}`, level: L.n, group: g, icon: DATA.groups[g].i, title: t, items: c }));
                    return;
                }
                if (['colors', 'shapes', 'days', 'months', 'ordinals', 'questions', 'position', 'weather'].includes(g)) { if (list.length) LESSONS.push({ id: `L${L.n}-${g}-1`, level: L.n, group: g, icon: DATA.groups[g].i, title: DATA.groups[g].n, items: list }); return; }
                if (list.length < 5) { pooled.push(...list); return; }
                chunk(list).forEach((c, i, all) => LESSONS.push({
                    id: `L${L.n}-${g}-${i + 1}`, level: L.n, group: g, icon: DATA.groups[g].i,
                    title: DATA.groups[g].n + (all.length > 1 ? ' ' + (i + 1) : ''), items: c }));
            });
            chunk(pooled).forEach((c, i, all) => LESSONS.push({
                id: `L${L.n}-mix-${i + 1}`, level: L.n, group: 'mix', icon: '🌟', title: 'Mixed ' + (all.length > 1 ? (i + 1) : 'words'), items: c }));
        });
    }
    function chunk(list, size = 8) {
        const out = [];
        for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
        if (out.length > 1 && out[out.length - 1].length < 4) { const last = out.pop(); out[out.length - 1].push(...last); }
        return out.filter(c => c.length >= 3);
    }

    // Voice switch: "Anadil Warm" prefers the Anadil clip (a2) when a word has both; "Clear Native" keeps the main clip (a).
    function clipFor(x) {
        const soft = typeof currentVoice !== 'undefined' && currentVoice === 'soft';
        // Female has no copy of most dictionary recordings, so use the Anadil take (a2) for those words
        const female = typeof currentVoice !== 'undefined' && currentVoice === 'female';
        const useA2 = x.a2 && (soft || (female && String(x.a).startsWith('audio/dict/')));
        return useA2 ? x.a2 : x.a;
    }
    function play(x) {
        const p = clipFor(x);
        const sentence = String(x.u || '').trim().split(/\s+/).length >= 3;
        p ? playHybridAudio('./' + p, uly(x), sentence) : speakUyghurPhrase(uly(x));
    }
    window.__pathPlay = i => { const x = (cur ? cur.items : [])[i]; if (x) play(x); };

    function visual(x, big) {
        const cls = 'pth-vis' + (big ? ' big' : '');
        if (!textOnly(x) && x.p) return `<div class="${cls}"><img src="assets/words/${x.p}.webp" alt="${esc(x.e)}" loading="lazy"></div>`;
        if (!textOnly(x) && x.m) return `<div class="${cls} emoji"><span>${x.m}</span></div>`;
        if (!showEn) return `<div class="${cls} emoji"><span>🔊</span></div>`;
        return `<div class="${cls} text"><span dir="ltr">${esc(x.e)}</span></div>`;
    }
    // Sentences (3+ words) are shown as plain text cards: no emoji or picture, just the Uyghur, the Latin and the English.
    const textOnly = x => !!x.s;
    const noPic = x => textOnly(x) || (!x.p && !x.m);
    const enLine = x => showEn ? `<div class="pth-en">${esc(x.e)}</div>` : '';
    const unit = () => kind === 'sent' ? 'sentences' : 'words';
    const enBtn = () => `<button class="btn-secondary pth-en-btn" type="button" onclick="PathUI.toggleEn()" title="Show or hide the English labels">🌐 English: ${showEn ? 'on' : 'off'}</button>`;
    const wordHTML = x => `<div class="pth-word uy-text ${wordCount(x) > 1 ? 'long' : ''}" dir="rtl" lang="ug">${formatUyghurHTML(x.u, true)}</div>`;

    /* ---------- map ---------- */
    function nextLesson() { const ls = LESSONS.filter(inKind); return ls.find(l => !done(l.id)) || ls[0]; }
    function renderMap() {
        view = 'map';
        const mine = LESSONS.filter(inKind), total = mine.length * 3, got = mine.reduce((s, l) => s + stars(l.id), 0);
        const nx = nextLesson();
        if (openLevel === null) openLevel = nx.level;
        let h = `<div class="pth-top">
            <div class="pth-next" onclick="PathUI.open('${nx.id}')">
                <div class="pth-next-ic">${nx.icon}</div>
                <div><div class="pth-kicker">Next up · Level ${levelNo(nx.level)}</div><div class="pth-next-t">${esc(nx.title)}</div>
                <div class="pth-sub">${nx.items.length} ${unit()}</div></div>
                <button class="btn-primary pth-go" type="button">Start ▶</button>
            </div>
            <div class="pth-score"><b>⭐ ${got}</b><span>of ${total} stars</span>
                <div class="pth-warm">${enBtn()}${kind === 'words' ? `<button class="btn-secondary" onclick="setReadingSubMode('build')">🧩 Build the word</button>` : ''}</div></div>
        </div><div class="pth-ladder">`;
        LEVELS.slice().forEach(L => {
            const ls = LESSONS.filter(l => l.level === L.n && inKind(l)); if (!ls.length) return;
            const g = ls.reduce((s, l) => s + stars(l.id), 0), isOpen = openLevel === L.n;
            const thumbs = ls.flatMap(l => l.items).filter(x => x.p || x.m).slice(0, 4).map(x => x.p ? `<img src="assets/words/${x.p}.webp" alt="" loading="lazy">` : `<i>${x.m}</i>`).join('');
            h += `<section class="pth-level ${isOpen ? 'open' : ''}">
                <button class="pth-level-head" type="button" onclick="PathUI.toggle(${L.n})">
                    <span class="pth-num">${levelNo(L.n)}</span>
                    <span class="pth-lt"><b>${L.name}</b><small>${L.tip} · ${ls.length} lessons</small></span>
                    <span class="pth-thumbs">${thumbs}</span>
                    <span class="pth-lstars">⭐ ${g}/${ls.length * 3}</span><span class="pth-chev">${isOpen ? '▾' : '▸'}</span>
                </button>`;
            if (isOpen) h += `<div class="pth-lessons">` + ls.map(l => {
                const s = stars(l.id);
                return `<button class="pth-lesson ${done(l.id) ? 'done' : ''} ${nx.id === l.id ? 'next' : ''}" type="button" onclick="PathUI.open('${l.id}')">
                    <span class="pth-li">${l.icon}</span><b>${esc(l.title)}</b><small>${l.items.length} ${unit()}</small>
                    <span class="pth-st">${'★'.repeat(s)}<i>${'★'.repeat(3 - s)}</i></span></button>`;
            }).join('') + `</div>`;
            h += `</section>`;
        });
        const extra = kind === 'sent' ? `<p class="pth-hint"><button class="btn-secondary" type="button" onclick="setReadingSubMode('packs')">📚 Extra practice sheets</button></p>` : '';
        root().innerHTML = h + `</div>` + extra;
        scheduleHydrateSyllables();
    }

    /* ---------- lesson ---------- */
    function open(id) {
        cur = LESSONS.find(l => l.id === id); if (!cur) return;
        view = 'lesson'; stage = 1; cur.heard = new Set(); renderLesson();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function shell(body) {
        const st = n => `<span class="pth-step ${stage === n ? 'on' : stage > n ? 'ok' : ''}">${n} ${['Look & listen', 'Match', 'Read it'][n - 1]}</span>`;
        root().innerHTML = `<div class="pth-lh"><button class="btn-secondary" type="button" onclick="PathUI.map()">← Path</button>
            <div class="pth-lt2"><b>${cur.icon} ${esc(cur.title)}</b><small>Level ${levelNo(cur.level)} · ${cur.items.length} ${unit()}</small></div>
            <div class="pth-steps">${st(1)}${st(2)}${st(3)}${enBtn()}</div></div><div class="pth-body">${body}</div>`;
        scheduleHydrateSyllables();
    }
    function renderLesson() { stage === 1 ? stage1() : stage === 2 ? stage2() : stage3(); }

    function stage1() {
        const cards = cur.items.map((x, i) => `<button type="button" class="pth-card ${textOnly(x) ? 'sent' : ''} ${cur.heard.has(i) ? 'heard' : ''}" onclick="PathUI.hear(${i}, this)">
            ${noPic(x) ? '' : visual(x)}${wordHTML(x)}<div class="pth-uly">${esc(uly(x))}</div>${enLine(x)}<span class="pth-spk">🔊</span></button>`).join('');
        shell(`<p class="pth-hint">${cur.items.every(textOnly) ? 'Tap each card to hear the sentence. Read along as you listen.' : 'Tap each card to hear it. Look at the picture, then at the word.'}</p>
            <div class="pth-grid ${cur.level >= 5 ? 'wide' : ''}">${cards}</div>
            <div class="pth-foot"><span id="pth-heard">Heard ${cur.heard.size}/${cur.items.length}</span>
            <button class="btn-primary" type="button" onclick="PathUI.go(2)">Ready to match ▶</button></div>`);
    }
    function hear(i, el) { cur.heard.add(i); el.classList.add('heard'); play(cur.items[i]); const h = document.getElementById('pth-heard'); if (h) h.textContent = `Heard ${cur.heard.size}/${cur.items.length}`; }
    function go(n) { stage = n; if (n === 2) q = { order: shuffle(cur.items.slice()), i: 0, miss: 0, firstTry: 0, tried: false }; if (n === 3) q = { queue: shuffle(cur.items.slice()), total: cur.items.length, shown: false }; renderLesson(); }
    function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

    function stage2() {
        if (q.i >= q.order.length) return finishMatch();
        const x = q.order[q.i];
        const pool = cur.items.filter(y => y !== x);
        pool.sort((a, b) => Math.abs(a.u.length - x.u.length) - Math.abs(b.u.length - x.u.length) + (Math.random() - .5));
        const opts = shuffle([x, ...pool.slice(0, cur.level >= 5 ? 2 : 3)]);
        q.cur = x; q.opts = opts; q.tried = false;
        shell(`<div class="pth-q"><div class="pth-qn">${q.i + 1} / ${q.order.length}</div>
            <div class="pth-qvis">${visual(x, true)}<button class="btn-secondary" type="button" onclick="PathUI.playQ()">🔊 Hear it</button></div>
            <div class="pth-hint">Which word is this?</div>
            <div class="pth-opts">${opts.map((o, i) => `<button type="button" class="pth-opt" data-i="${i}" onclick="PathUI.pick(${i}, this)">${wordHTML(o)}</button>`).join('')}</div></div>`);
        setTimeout(() => play(x), 250);
    }
    function playQ() { if (q && q.cur) play(q.cur); }
    function pick(i, el) {
        if (el.classList.contains('ok')) return;
        if (q.opts[i] === q.cur) {
            el.classList.add('ok'); if (!q.tried) q.firstTry++;
            document.querySelectorAll('.pth-opt').forEach(b => b.disabled = true);
            setTimeout(() => { q.i++; stage2(); }, 700);
        } else { q.tried = true; q.miss++; el.classList.add('bad'); el.disabled = true; }
    }
    function finishMatch() {
        const perfect = q.miss === 0;
        award({ match: true, perfect });
        shell(`<div class="pth-done"><div class="pth-big">${perfect ? '🌟' : '👏'}</div><h3>${perfect ? 'Perfect match!' : 'Nice work!'}</h3>
            <p>${q.firstTry} of ${q.order.length} right on the first try.</p>
            <button class="btn-primary" type="button" onclick="PathUI.go(3)">Now read it yourself ▶</button>
            <button class="btn-secondary" type="button" onclick="PathUI.go(2)">Match again</button></div>`);
    }

    function stage3() {
        if (!q.queue.length) return finishRead();
        const x = q.queue[0];
        shell(`<div class="pth-q"><div class="pth-qn">${q.total - q.queue.length + 1} / ${q.total}</div>
            <div class="pth-read">${wordHTML(x)}</div>
            <div id="pth-reveal" class="pth-reveal ${q.shown ? 'show' : ''}">${q.shown ? visual(x, true) + `<div class="pth-uly">${esc(uly(x))}</div>${enLine(x)}` : ''}</div>
            <div class="pth-hint">${q.shown ? 'Did you read it right?' : 'Read it out loud, then check.'}</div>
            <div class="pth-acts">${q.shown
                ? `<button class="btn-secondary" type="button" onclick="PathUI.mark(false)">↻ Again later</button><button class="btn-primary" type="button" onclick="PathUI.mark(true)">✓ I got it</button>`
                : `<button class="btn-primary" type="button" onclick="PathUI.check()">👀 Check</button>`}</div></div>`);
    }
    function check() { q.shown = true; play(q.queue[0]); stage3(); }
    function mark(ok) { const x = q.queue.shift(); if (!ok) q.queue.push(x); q.shown = false; stage3(); }
    function finishRead() {
        award({ read: true });
        const nx = LESSONS.filter(inKind)[LESSONS.filter(inKind).indexOf(cur) + 1];
        shell(`<div class="pth-done"><div class="pth-big">🏅</div><h3>Lesson complete!</h3><p class="pth-stars">${'⭐'.repeat(stars(cur.id))}</p>
            ${nx ? `<button class="btn-primary" type="button" onclick="PathUI.open('${nx.id}')">Next: ${nx.icon} ${esc(nx.title)} ▶</button>` : ''}
            <button class="btn-secondary" type="button" onclick="PathUI.map()">Back to path</button></div>`);
    }
    function award({ match, perfect, read }) {
        const p = prog[cur.id] = prog[cur.id] || { m: 0, r: 0, p: 0 };
        if (match) p.m = 1; if (perfect) p.p = 1; if (read) p.r = 1;
        p.stars = p.m + p.r + p.p; p.done = !!p.r; save();
    }

    async function init() {
        if (DATA) return;
        load();
        try {
            DATA = await (await fetch('./data/word_path.json?v=26')).json();
            buildLessons();
        } catch { root().innerHTML = '<p class="pth-hint">The word path could not load. Please refresh.</p>'; return; }
        renderMap();
    }
    return {
        show(k) { if (k && k !== kind) { kind = k; view = 'map'; openLevel = null; } init().then(() => { if (DATA && view === 'map') renderMap(); }); },
        map() { renderMap(); }, open, hear, go, pick, playQ, check, mark,
        toggleEn() { showEn = !showEn; try { localStorage.setItem(KEY_EN, showEn ? '1' : '0'); } catch {} view === 'map' ? renderMap() : renderLesson(); },
        toggle(n) { openLevel = openLevel === n ? 0 : n; renderMap(); }
    };
})();
