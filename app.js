    let currentLetter = null;
    let isSlow = false;
    let speedMode = (() => { try { return localStorage.getItem('anatilSpeed') || 'auto'; } catch { return 'auto'; } })();
    let showSyllables = true;
    let currentFilter = 'all';
    let currentKidsTheme = 'family';
    let wordPracticeMode = 'words';
    let currentTraceForm = 'iso';
    let drillQueue = [];
    let drillDone = 0;
    let drillLocked = false;
    let quizLocked = false;

    // Safari/iOS-safe Uyghur syllable splitter & Canvas-clipped renderer
    // Keeps every Uyghur word intact (no <span> splits, no ZWJ) so cursive joining & لا ligatures never break.
    const UY_VOWELS = new Set(['ا', 'ە', 'و', 'ۇ', 'ۆ', 'ۈ', 'ې', 'ى']);

    function splitUyghurWord(word) {
        const chars = Array.from(word);
        const vowelIdx = [];
        for (let i = 0; i < chars.length; i++) {
            if (UY_VOWELS.has(chars[i])) vowelIdx.push(i);
        }
        if (vowelIdx.length <= 1) return [word];

        const cuts = [0];
        for (let v = 0; v < vowelIdx.length - 1; v++) {
            const curV = vowelIdx[v];
            const nextV = vowelIdx[v + 1];
            const gap = nextV - curV - 1;
            if (gap === 0) {
                cuts.push(nextV);
            } else if (gap === 1) {
                cuts.push(curV + 1);
            } else {
                cuts.push(nextV - 1);
            }
        }
        cuts.push(chars.length);

        const syllables = [];
        for (let i = 0; i < cuts.length - 1; i++) {
            syllables.push(chars.slice(cuts[i], cuts[i + 1]).join(''));
        }
        return syllables;
    }

    function getSyllablePalette() {
        const st = getComputedStyle(document.documentElement);
        return [
            st.getPropertyValue('--syl-a').trim() || '#007A5E',
            st.getPropertyValue('--syl-b').trim() || '#d97706',
            st.getPropertyValue('--syl-c').trim() || '#2563eb'
        ];
    }

    function normalizePdfColor(hex) {
        const c = (hex || '#000000').toLowerCase();
        if (c === '#000000' || c === '#000' || c === 'black') return '#2C1E16';
        if (c === '#ffbf00' || c === '#ffc000') return '#A46F10';
        return hex || '#2C1E16';
    }

    function formatUyghurHTML(text, forceSyllables = null, customSegments = null) {
        const useSyl = forceSyllables !== null ? forceSyllables : showSyllables;
        const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        if (!useSyl) return `<bdi dir="rtl" lang="ug">${esc(text)}</bdi>`;

        // If custom PDF syllable segments are provided for a single word token
        if (customSegments && customSegments.length > 1 && !/\s/.test(text.trim())) {
            const payload = esc(JSON.stringify(customSegments.map(s => ({ t: s.text, c: s.color }))));
            return `<span class="syl-canvas-host" dir="rtl" lang="ug" data-word="${esc(text)}" data-segs="${payload}">${esc(text)}</span>`;
        }

        // Process each Uyghur word token while keeping the whole word intact for Safari/iOS shaping
        return String(text).replace(/[\u0620-\u06FF]+/g, word => {
            const syls = splitUyghurWord(word);
            if (syls.length <= 1) return `<bdi class="syl-0" dir="rtl" lang="ug">${esc(word)}</bdi>`;
            const payload = esc(JSON.stringify(syls.map((s, idx) => ({ t: s, i: idx % 3 }))));
            return `<span class="syl-canvas-host" dir="rtl" lang="ug" data-word="${esc(word)}" data-segs="${payload}">${esc(word)}</span>`;
        });
    }

    let hydrateTimer = null;
    function scheduleHydrateSyllables() {
        if (hydrateTimer) cancelAnimationFrame(hydrateTimer);
        hydrateTimer = requestAnimationFrame(() => hydrateSyllableCanvases(document));
    }

    function hydrateSyllableCanvases(root = document) {
        const hosts = root.querySelectorAll('.syl-canvas-host');
        if (!hosts.length) return;
        const palette = getSyllablePalette();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        hosts.forEach(host => {
            const word = host.dataset.word;
            if (!word) return;
            let segs;
            try { segs = JSON.parse(host.dataset.segs || '[]'); } catch { return; }
            if (segs.length <= 1) return;

            const cs = getComputedStyle(host);
            const fontSize = parseFloat(cs.fontSize) || 24;
            const fontWeight = cs.fontWeight || '700';
            const fontFamily = cs.fontFamily || "'UKIJ Tuz Tom', 'Noto Sans Arabic', sans-serif";
            const fontStr = `${fontWeight} ${fontSize}px ${fontFamily}`;

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            ctx.font = fontStr;
            ctx.direction = 'rtl';

            const fullMetrics = ctx.measureText(word);
            const padX = Math.ceil(fontSize * 0.14);
            const w = Math.ceil(fullMetrics.width) + padX * 2;
            const ascent = Math.ceil(fullMetrics.actualBoundingBoxAscent || fontSize * 0.85);
            const descent = Math.ceil(fullMetrics.actualBoundingBoxDescent || fontSize * 0.45);
            const h = Math.max(Math.ceil(fontSize * 1.48), ascent + descent + 8);
            const baseline = Math.round((h + ascent - descent) / 2);

            canvas.width = Math.max(1, Math.round(w * dpr));
            canvas.height = Math.max(1, Math.round(h * dpr));
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            canvas.style.margin = `0 -${padX}px`;
            canvas.style.verticalAlign = `${baseline - h}px`;
            canvas.setAttribute('role', 'img');
            canvas.setAttribute('aria-label', word);

            ctx.scale(dpr, dpr);
            ctx.font = fontStr;
            ctx.direction = 'rtl';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'alphabetic';

            // Measure where each segment ends inside the shaped word. The trailing ZWJ (measurement only)
            // keeps the last letter of the prefix in its joined shape; isolated widths cut letters in half.
            const totalW = fullMetrics.width;
            let prefix = '';
            const ends = segs.map((s, idx) => {
                prefix += s.t;
                if (idx === segs.length - 1) return totalW;
                return Math.min(totalW, ctx.measureText(prefix + '\u200D').width);
            });

            // In RTL, segment 0 sits at the RIGHT edge (w - padX) and moves leftward
            segs.forEach((seg, idx) => {
                const clipLeft = idx === segs.length - 1 ? 0 : w - padX - ends[idx];
                const clipRight = idx === 0 ? w : w - padX - ends[idx - 1];
                const color = seg.c ? normalizePdfColor(seg.c) : palette[seg.i % palette.length];

                ctx.save();
                ctx.beginPath();
                ctx.rect(clipLeft, 0, Math.max(0, clipRight - clipLeft), h);
                ctx.clip();
                ctx.fillStyle = color;
                ctx.fillText(word, w - padX, baseline);
                ctx.restore();
            });

            host.innerHTML = '';
            host.appendChild(canvas);
        });
    }

    // Navigation between major views
    function toggleMobileMore() {
        const sheet = document.getElementById('mobile-more-sheet');
        const btn = document.getElementById('bottom-more-btn');
        if (!sheet) return;
        const open = sheet.classList.toggle('open');
        if (btn) btn.classList.toggle('active', open);
    }

    function switchSection(sectionId, btn) {
        document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
        document.querySelectorAll('.nav-tab, .bottom-tab').forEach(tab => tab.classList.remove('active'));
        const sheet = document.getElementById('mobile-more-sheet');
        if (sheet) sheet.classList.remove('open');
        document.getElementById(`section-${sectionId}`).classList.add('active');
        if (btn) btn.classList.add('active');
        document.querySelectorAll(`.nav-tab[data-section="${sectionId}"], .bottom-tab[data-section="${sectionId}"]`).forEach(t => t.classList.add('active'));
        if (['pronouns', 'converter', 'culture'].includes(sectionId)) {
            const moreBtn = document.getElementById('bottom-more-btn');
            if (moreBtn) moreBtn.classList.add('active');
        }
        if (sectionId === 'alphabet') resizeCanvas();
        if (sectionId === 'quiz') playQuizSound();
        if (sectionId === 'reading' && !readingLoaded) initReadingPractice();
        if (sectionId === 'reading' && (readingSubMode === 'path' || readingSubMode === 'sent') && typeof PathUI !== 'undefined') PathUI.show(readingSubMode === 'sent' ? 'sent' : 'words');
        scheduleHydrateSyllables();
    }

    function goToSection(sectionId) {
        switchSection(sectionId, null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function quickContinue() {
        const lastId = parseInt(localStorage.getItem('uyghurLastLetter') || '', 10);
        let target = ALPHABET.find(l => l.id === lastId);
        if (!target) target = ALPHABET.find(l => !masteredLetters.has(l.id)) || ALPHABET[0];
        selectLetter(target, true);
    }

    function quickBlend() {
        goToSection('reading');
        setReadingSubMode('blend', document.getElementById('tab-reading-blend'));
    }

    function getPhraseOfDay() {
        const list = (typeof KIDS_THEMES !== 'undefined' && KIDS_THEMES.sentences) ? KIDS_THEMES.sentences : [];
        if (!list.length) return null;
        const day = Math.floor(Date.now() / 86400000);
        return list[day % list.length];
    }

    function playPhraseOfDay() {
        const p = getPhraseOfDay();
        if (p) playUyghurText(p.uy);
    }

    function updateQuickStrip() {
        const lastId = parseInt(localStorage.getItem('uyghurLastLetter') || '', 10);
        const last = ALPHABET.find(l => l.id === lastId);
        const label = document.getElementById('quick-continue-label');
        if (label) label.textContent = last ? `Letter ${last.uey} (${last.uly})` : 'Start with ئا (a)';
        const p = getPhraseOfDay();
        const pl = document.getElementById('quick-phrase-label');
        if (pl && p) pl.textContent = p.uy;
    }

    // Font Switcher
    function changeUyghurFont(styleKey) {
        const root = document.documentElement;
        const map = {
            'tuz-tom': ["'UKIJ Tuz Tom', 'Noto Sans Arabic', sans-serif", "700"],
            'qara':    ["'UKIJ Qara', 'Noto Sans Arabic', sans-serif", "700"],
            'kufi':    ["'UKIJ Kufi', 'Noto Sans Arabic', sans-serif", "600"],
            'nasq':    ["'UKIJ Nasq', 'Noto Sans Arabic', serif", "400"],
            'basma':   ["'UKIJ Basma', 'Noto Sans Arabic', sans-serif", "400"]
        };
        const chosen = map[styleKey] || map['tuz-tom'];
        root.style.setProperty('--uyghur-font', chosen[0]);
        root.style.setProperty('--uyghur-weight', chosen[1]);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => scheduleHydrateSyllables());
        } else {
            setTimeout(scheduleHydrateSyllables, 120);
        }
    }

    // 32-Letter Star Map & Local Progress Tracking
    let masteredLetters = new Set(JSON.parse(localStorage.getItem('uyghurMasteredLetters') || '[]'));

    function markLetterMastered(letterId) {
        masteredLetters.add(letterId);
        localStorage.setItem('uyghurMasteredLetters', JSON.stringify([...masteredLetters]));
        updateMasteryUI();
        renderAlphabet(currentFilter);
    }

    function updateMasteryUI() {
        const count = masteredLetters.size;
        const countEl = document.getElementById('mastery-count');
        const fillEl = document.getElementById('mastery-fill');
        if (countEl) countEl.textContent = count;
        if (fillEl) fillEl.style.width = `${Math.round((count / 32) * 100)}%`;
    }

    function resetProgress() {
        masteredLetters.clear();
        localStorage.removeItem('uyghurMasteredLetters');
        updateMasteryUI();
        renderAlphabet(currentFilter);
    }

    // Render Alphabet Grid
    function renderAlphabet(filter = 'all') {
        currentFilter = filter;
        const grid = document.getElementById('alphabet-grid');
        grid.innerHTML = '';
        const showUly = document.getElementById('uly-toggle').checked;

        ALPHABET.forEach(item => {
            if (filter !== 'all' && item.type !== filter) return;
            const isMastered = masteredLetters.has(item.id);
            const tile = document.createElement('div');
            tile.className = `letter-tile ${item.type === 'vowel' ? 'is-vowel' : ''} ${showUly ? '' : 'hide-uly'} ${currentLetter && currentLetter.id === item.id ? 'selected' : ''} ${isMastered ? 'mastered' : ''}`;
            tile.onclick = () => selectLetter(item, true);

            tile.innerHTML = `
                <span class="badge-type" title="${item.type}"></span>
                ${item.rightJoinOnly ? '<span class="right-join-dot" title="Right-joining only">⇢</span>' : ''}
                ${isMastered ? '<span class="star-badge" title="Mastered!">⭐</span>' : ''}
                <span class="main-char uy-text">${item.uey}</span>
                <span class="uly-hint">${item.uly}</span>
            `;
            grid.appendChild(tile);
        });
        updateMasteryUI();
    }

    function filterAlphabet(type, btn) {
        document.querySelectorAll('#section-alphabet .filter-pills button').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        renderAlphabet(type);
    }

    // Select a Letter & Populate Detail View
    function selectLetter(item, userTriggered = false) {
        currentLetter = item;
        currentTraceForm = 'iso';
        renderAlphabet(currentFilter);

        const detailView = document.getElementById('detail-view');
        const workspace = document.getElementById('alphabet-workspace');
        const alphaSec = document.getElementById('section-alphabet');
        detailView.classList.add('active');
        if (workspace) workspace.classList.add('detail-open');
        if (alphaSec) alphaSec.classList.add('detail-open');

        document.getElementById('detail-char').textContent = item.uey;
        document.getElementById('detail-name').textContent = `ULY: "${item.uly}"`;
        document.getElementById('detail-ipa').innerHTML = `IPA: ${item.ipa}  •  <bdi class="uy-text" dir="rtl" lang="ug">${item.type === 'vowel' ? 'سوزۇق تاۋۇش' : 'ئۈزۈك تاۋۇش'}</bdi> (${item.type === 'vowel' ? 'Vowel' : 'Consonant'})${item.uey === 'ڭ' ? '  •  No word starts with this letter' : ''}`;

        const joinFlag = document.getElementById('detail-join-flag');
        joinFlag.innerHTML = item.rightJoinOnly
            ? '⇢ <bdi class="uy-text" dir="rtl" lang="ug">ئوڭدىنلا ئۇلىنىدۇ</bdi> (Right-Joining Only)'
            : '↔ <bdi class="uy-text" dir="rtl" lang="ug">تۆت شەكىللىك</bdi> (4-Way Connecting)';
        joinFlag.classList.toggle('four-way', !item.rightJoinOnly);

        // Vowels list two shapes ("plain / on a hamza seat"); the cards show only the seat shape
        const seatOnly = v => String(v).split(' / ').pop();
        document.getElementById('form-iso').textContent = seatOnly(item.iso);
        document.getElementById('form-init').textContent = item.init;
        // Medial is the plain joining shape; Final is the hamza-seat shape
        {
            let med = String(item.med).split(' / ')[0];
            // Right-joining vowels also appear as the bare letter inside a word (e.g. گۈزەل)
            if (item.type === 'vowel' && item.rightJoinOnly) med += ' / ' + String(item.iso).split(' / ')[0];
            document.getElementById('form-med').textContent = med;
        }
        document.getElementById('form-fin').textContent = seatOnly(item.fin);

        // Reset active form highlight to Isolated
        document.querySelectorAll('.forms-grid .form-box').forEach((box, i) => {
            box.classList.toggle('active-trace', i === 0);
        });

        renderLetterWords();
        if (wordPracticeMode === 'drill') {
            startLetterDrill();
        }

        // Update tracing guide & reset canvas
        document.getElementById('canvas-guide').textContent = item.uey;

        if (userTriggered) {
            localStorage.setItem('uyghurLastLetter', String(item.id));
            updateQuickStrip();
            playLetterSound();
            if (window.innerWidth < 860) {
                detailView.classList.add('mobile-modal-open');
                document.getElementById('mobile-modal-backdrop').classList.add('open');
                detailView.scrollTop = 0;
            }
        }

        resizeCanvas();
        clearCanvas();
    }

    function closeMobileLetterModal() {
        const detailView = document.getElementById('detail-view');
        const workspace = document.getElementById('alphabet-workspace');
        const alphaSec = document.getElementById('section-alphabet');
        detailView.classList.remove('mobile-modal-open', 'active');
        document.getElementById('mobile-modal-backdrop').classList.remove('open');
        if (workspace) workspace.classList.remove('detail-open');
        if (alphaSec) alphaSec.classList.remove('detail-open');
        currentLetter = null;
        renderAlphabet(currentFilter);
    }

    function toggleSettingsDrawer() {
        const drawer = document.getElementById('settings-drawer');
        const btn = document.getElementById('settings-toggle-btn');
        const isOpen = drawer.classList.toggle('open');
        if (btn) {
            btn.textContent = isOpen ? '✕' : '⚙️';
            btn.classList.toggle('active', isOpen);
        }
    }

    function stepLetter(delta) {
        if (!currentLetter) return;
        const list = currentFilter === 'all' ? ALPHABET : ALPHABET.filter(l => l.type === currentFilter);
        const idx = list.findIndex(l => l.id === currentLetter.id);
        const nextIdx = (idx + delta + list.length) % list.length;
        selectLetter(list[nextIdx], true);
    }

    function setTraceForm(formKey, boxEl) {
        currentTraceForm = formKey;
        document.querySelectorAll('.forms-grid .form-box').forEach(b => b.classList.remove('active-trace'));
        if (boxEl) boxEl.classList.add('active-trace');
        const raw = currentLetter[formKey] || currentLetter.uey;
        // Show the first form cleanly on the tracing canvas guide
        const guideText = raw.split('/')[0].trim();
        document.getElementById('canvas-guide').textContent = guideText;
        clearCanvas();
    }

    function renderLetterWords() {
        if (!currentLetter) return;
        const examplesContainer = document.getElementById('detail-examples');
        examplesContainer.innerHTML = '';
        currentLetter.words.forEach(w => {
            const card = document.createElement('div');
            card.className = 'example-card';
            const slug = audioName(w.uly);
            card.onclick = () => playHybridAudio(`./audio/examples/${slug}.mp3`, w.uly);
            card.innerHTML = `
                <div class="example-word-main">
                    <span class="example-word-uy uy-text">${w.emoji || ''} ${formatUyghurHTML(w.uy)}</span>
                    ${w.pos ? `<span class="word-pos-tag">${w.pos}</span>` : ''}
                </div>
                <div class="example-word-info">
                    <strong>${w.uly}</strong>
                    <span>${w.en}</span>
                </div>
                <button class="btn-secondary" style="padding:6px 10px;" onclick="event.stopPropagation(); playHybridAudio('./audio/examples/${slug}.mp3', '${w.uly.replace(/'/g, "\\'")}')" title="Listen">🔊</button>
            `;
            examplesContainer.appendChild(card);
        });
        renderLetterSentences();
    }

    function renderLetterSentences() {
        const container = document.getElementById('detail-sentences');
        if (!container) return;
        container.innerHTML = '';
        const list = LETTER_SENTENCES[currentLetter.id] || [];
        list.forEach(s => {
            const card = document.createElement('div');
            card.className = 'sentence-card';
            card.onclick = () => speakUyghurPhrase(s.uly);
            card.innerHTML = `
                <div style="flex:1;">
                    <span class="sentence-uy uy-text">${formatUyghurHTML(s.uy)}</span>
                    <div class="sentence-meta"><strong>${s.uly}</strong> — ${s.en}</div>
                </div>
                <button class="btn-secondary" style="padding:6px 10px;" onclick="event.stopPropagation(); speakUyghurPhrase('${s.uly.replace(/'/g, "\\'")}')" title="Listen">🔊</button>
            `;
            container.appendChild(card);
        });
        scheduleHydrateSyllables();
    }

    function setWordPracticeMode(mode, btn) {
        wordPracticeMode = mode;
        document.querySelectorAll('#word-practice-panel .panel-tab').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        const listEl = document.getElementById('detail-examples');
        const drillEl = document.getElementById('letter-drill-container');
        if (mode === 'drill') {
            listEl.style.display = 'none';
            drillEl.style.display = 'block';
            startLetterDrill();
        } else {
            drillEl.style.display = 'none';
            listEl.style.display = 'grid';
        }
    }

    function toggleWordHints(show) {
        document.getElementById('word-practice-panel').classList.toggle('hide-word-hints', !show);
        const sentPanel = document.getElementById('letter-sentences-panel');
        if (sentPanel) sentPanel.classList.toggle('hide-word-hints', !show);
    }

    function startLetterDrill() {
        drillQueue = [...currentLetter.words].sort(() => Math.random() - 0.5);
        drillDone = 0;
        renderLetterDrillQuestion();
    }

    function renderLetterDrillQuestion() {
        const container = document.getElementById('letter-drill-container');
        drillLocked = false;
        const total = currentLetter.words.length;

        if (drillQueue.length === 0) {
            markLetterMastered(currentLetter.id);
            container.innerHTML = `
                <div class="letter-drill-box">
                    <div style="font-size:2.4rem;">🎉</div>
                    <strong class="uy-text" style="font-size:1.3rem; color:var(--accent-primary);">ئاپىرىن! ناھايىتى ياخشى!</strong>
                    <div style="font-size:0.9rem; color:var(--text-secondary); direction:ltr;">
                        You practiced all ${total} words for <strong>${currentLetter.uey} (${currentLetter.uly})</strong>!
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                        <button class="btn-secondary" onclick="startLetterDrill()">↻ Practice Again</button>
                        <button class="btn-primary" onclick="stepLetter(1)">Next Letter →</button>
                    </div>
                </div>
            `;
            openCelebration(
                `Letter ${currentLetter.uey} (${currentLetter.uly}) Complete!`,
                `You mastered all ${total} practice words for "${currentLetter.uly}".`,
                () => { closeCelebration(); stepLetter(1); },
                'Next Letter →'
            );
            return;
        }

        const target = drillQueue[0];
        const choices = [...currentLetter.words].sort(() => Math.random() - 0.5);
        const slug = audioName(target.uly);

        container.innerHTML = `
            <div class="letter-drill-box">
                <div class="drill-progress">Word ${drillDone + 1} of ${total} • Tap the matching Uyghur word</div>
                <div class="drill-prompt">
                    <span class="drill-emoji">${target.emoji || '🔊'}</span>
                    <div style="text-align:left;">
                        <strong style="font-size:1.05rem; display:block;">${target.en}</strong>
                        <span style="font-size:0.82rem; color:var(--text-secondary);">(${target.pos || 'word'})</span>
                    </div>
                    <button class="btn-primary" style="padding:7px 13px;" onclick="playHybridAudio('./audio/examples/${slug}.mp3', '${target.uly.replace(/'/g, "\\'")}')">🔊 Listen</button>
                </div>
                <div class="drill-choices" id="drill-choices"></div>
                <div id="drill-feedback" style="font-size:0.88rem; font-weight:700; min-height:20px;"></div>
            </div>
        `;

        const choicesEl = document.getElementById('drill-choices');
        choices.forEach(w => {
            const btn = document.createElement('button');
            btn.className = 'drill-choice-btn uy-text';
            btn.innerHTML = formatUyghurHTML(w.uy);
            btn.onclick = () => {
                if (drillLocked) return;
                const fb = document.getElementById('drill-feedback');
                if (w === target) {
                    drillLocked = true;
                    btn.classList.add('correct');
                    fb.textContent = `توغرا! ${w.uly} — ${w.en}`;
                    playHybridAudio(`./audio/examples/${audioName(w.uly)}.mp3`, w.uly);
                    drillQueue.shift();
                    drillDone += 1;
                    setTimeout(renderLetterDrillQuestion, 1000);
                } else {
                    btn.classList.add('wrong');
                    fb.textContent = "قايتا سىناپ بېقىڭ (Try again!)";
                }
            };
            choicesEl.appendChild(btn);
        });

        // Auto-play the target word prompt
        scheduleHydrateSyllables();
        playHybridAudio(`./audio/examples/${slug}.mp3`, target.uly);
    }

    function toggleULY(show) {
        document.querySelectorAll('.letter-tile').forEach(tile => {
            tile.classList.toggle('hide-uly', !show);
        });
    }

    function toggleSyllables(enabled) {
        showSyllables = enabled;
        renderLetterWords();
        if (wordPracticeMode === 'drill') renderLetterDrillQuestion();
        renderKidsTheme(currentKidsTheme);
        if (readingLoaded) renderReadingPage();
        convertScripts();
        scheduleHydrateSyllables();
    }

    function toggleSpeed(mode) {
        speedMode = SPEEDS[mode] ? mode : 'auto';
        isSlow = speedMode === 'slow' || speedMode === 'vslow';
        try { localStorage.setItem('anatilSpeed', speedMode); } catch {}
        const sel = document.getElementById('speed-select');
        if (sel) sel.value = speedMode;
        if (player && !player.paused) player.playbackRate = rateFor();
    }

    // MP3 file name for a ULY string (ULY 2008: e = ە, ë = ې). Files keep the older spelling: ae, ee, oe, ue.
    function audioName(uly) {
        const map = { 'e': 'ae', 'ë': 'ee', 'ö': 'oe', 'ü': 'ue' };
        return uly.toLowerCase().replace(/[eëöü]/g, c => map[c]).replace(/[^a-z]/g, '');
    }

    // Hybrid Audio Pipeline: Clear Native (native letters + 244 native words + Anadil sentences)
    // and Anadil Warm (audio/soft/examples/ Anadil words + Anadil sentences, native fallback for letters & bala)
    // One shared player, so rapid taps never overlap
    const player = new Audio();
    const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
    let playRequest = 0;
    const VOICES = ['native', 'soft', 'female'];
    let currentVoice = VOICES.includes(localStorage.getItem('uyghurVoice')) ? localStorage.getItem('uyghurVoice') : 'native';

    function resolveVoicePath(mp3Path) {
        if (currentVoice === 'soft' && mp3Path.startsWith('./audio/examples/')) {
            return mp3Path.replace('./audio/', './audio/soft/');
        }
        if (currentVoice === 'female') {
            // Missing clips fall back to the usual file
            return mp3Path.replace(/^\.\/audio\/(examples|phrases|anadil|dict)\//, './audio/female/$1/');
        }
        return mp3Path;
    }

    function changeVoice(voiceMode) {
        currentVoice = VOICES.includes(voiceMode) ? voiceMode : 'native';
        localStorage.setItem('uyghurVoice', currentVoice);
        const sel = document.getElementById('voice-select');
        if (sel) sel.value = currentVoice;
    }

    // Speed picker: sentences (phrase clips, Learning Path sentences) and words/letters/syllables each get a rate.
    // Auto = sentences 0.75, words 1.0 (default). Slow = 0.6 / 0.75. Very slow = 0.5 / 0.6. Normal = 1.0 / 1.0.
    const SPEEDS = { auto: [0.75, 1.0], slow: [0.6, 0.75], vslow: [0.5, 0.6], normal: [1.0, 1.0] };
    let playSentence = false;
    function rateFor() {
        const sent = playSentence || (player.src || '').includes('/phrases/');
        return SPEEDS[speedMode][sent ? 0 : 1];
    }

    function playHybridAudio(mp3Path, fallbackUly, sentence) {
        playSentence = !!sentence;
        const request = ++playRequest;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        player.pause();
        player.playbackRate = rateFor();

        const tryNativeThenFallback = () => {
            if (request !== playRequest) return;
            player.src = mp3Path;
            player.playbackRate = rateFor();
            player.play().catch(() => {
                if (request === playRequest) speakUyghurPhrase(fallbackUly);
            });
        };

        const preferredPath = resolveVoicePath(mp3Path);
        if (preferredPath !== mp3Path) {
            player.src = preferredPath;
            player.play().catch(() => {
                if (request === playRequest) tryNativeThenFallback();
            });
            return;
        }
        tryNativeThenFallback();
    }

    function playLetterSound() {
        if (!currentLetter) return;
        playHybridAudio(`./audio/letters/${audioName(currentLetter.uly)}.mp3`, currentLetter.words[0].uly);
    }

    function speakUyghurPhrase(ulyText) {
        playSentence = true;
        const request = ++playRequest;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        player.pause();
        const phrasePath = `./audio/phrases/${audioName(ulyText)}.mp3`;
        const usePhrase = () => {
            player.src = phrasePath;
            player.playbackRate = rateFor();
            player.play().catch(() => {
                if (request === playRequest) browserSpeak(ulyText);
            });
        };
        const preferred = resolveVoicePath(phrasePath);
        if (preferred === phrasePath) return usePhrase();
        player.src = preferred;
        player.playbackRate = rateFor();
        player.play().catch(() => { if (request === playRequest) usePhrase(); });
    }

    function browserSpeak(ulyText) {
        if (!('speechSynthesis' in window)) return;
        player.pause();
        window.speechSynthesis.cancel();

        // Map ULY phonetics to closest Turkic phonetic pronunciation for clear speech synthesis
        const phonetic = ulyText
            .replace(/ë/g, 'e')
            .replace(/gh/g, 'ğ')
            .replace(/sh/g, 'ş')
            .replace(/ch/g, 'ç')
            .replace(/zh/g, 'j')
            .replace(/q/g, 'k')
            .replace(/x/g, 'h');

        const utterance = new SpeechSynthesisUtterance(phonetic);
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const trVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('tr'));
        if (trVoice) {
            utterance.voice = trVoice;
            utterance.lang = trVoice.lang;
        } else {
            utterance.lang = 'tr-TR';
        }
        utterance.rate = isSlow ? 0.65 : 0.92;
        window.speechSynthesis.speak(utterance);
    }

    // Typed text: checks pre-recorded phrase MP3 first (instant, preserves user gesture),
    // then local serve.py /tts if running on localhost, then browser speech fallback.
    async function speakCustomText() {
        convertScripts();
        const text = document.getElementById('uey-input').value.trim();
        const ulyText = document.getElementById('uly-output').textContent.trim();
        if (!text) return;
        playSentence = false;
        const request = ++playRequest;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        player.pause();

        if (window.anatilVoice?.enabled()) {
            player.src = SILENCE;
            player.play().catch(() => {}); // unlocks the player while the tap is still "fresh" (iOS)
        }

        // 1. Try matching pre-recorded phrase or single-word MP3 immediately (keeps user gesture active)
        const slug = audioName(ulyText);
        if (slug) {
            try {
                player.src = `./audio/phrases/${slug}.mp3`;
                player.playbackRate = rateFor();
                await player.play();
                return;
            } catch {}
            if (request !== playRequest) return;
            try {
                player.src = `./audio/examples/${slug}.mp3`;
                player.playbackRate = rateFor();
                await player.play();
                return;
            } catch {}
            if (request !== playRequest) return;
        }

        // 2. In-browser voice: works offline and on the live site, no server needed
        if (window.anatilVoice?.enabled()) {
            const blob = await anatilVoice.synth(text);
            if (request !== playRequest) return;
            if (blob) {
                if (player.src.startsWith('blob:')) URL.revokeObjectURL(player.src);
                player.src = URL.createObjectURL(blob);
                player.playbackRate = rateFor();
                player.play().catch(() => {});
                return;
            }
        }

        // 3. If running locally with serve.py, try local /tts endpoint
        const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
        if (isLocal) {
            try {
                const res = await fetch('tts?text=' + encodeURIComponent(text));
                const ct = res.headers.get('content-type') || '';
                if (!res.ok || !ct.startsWith('audio/')) throw new Error('no local tts');
                const blob = await res.blob();
                if (request !== playRequest) return;
                if (player.src && player.src.startsWith('blob:')) URL.revokeObjectURL(player.src);
                player.src = URL.createObjectURL(blob);
                player.playbackRate = rateFor();
                await player.play();
                return;
            } catch {}
        }

        // 3. Word-by-word MP3 stitching: if every typed word exists in audio/examples/, play them sequentially!
        const wordSlugs = ulyText.split(/\s+/).map(w => audioName(w)).filter(Boolean);
        if (wordSlugs.length >= 2 && wordSlugs.length <= 12) {
            try {
                const urls = wordSlugs.map(s => resolveVoicePath(`./audio/examples/${s}.mp3`));
                const checks = await Promise.all(urls.map(async (u, i) => {
                    let r = await fetch(u, { method: 'HEAD' });
                    if (r.ok) return u;
                    const fb = `./audio/examples/${wordSlugs[i]}.mp3`;
                    if (fb !== u) {
                        r = await fetch(fb, { method: 'HEAD' });
                        if (r.ok) return fb;
                    }
                    return null;
                }));
                if (request !== playRequest) return;
                if (checks.every(Boolean)) {
                    for (const srcUrl of checks) {
                        if (request !== playRequest) return;
                        await new Promise((resolve) => {
                            player.onended = resolve;
                            player.onerror = resolve;
                            player.src = srcUrl;
                            player.playbackRate = rateFor();
                            player.play().catch(resolve);
                        });
                    }
                    player.onended = null;
                    player.onerror = null;
                    return;
                }
            } catch {}
        }

        // 4. Fallback to browser phonetic TTS
        if (request === playRequest) browserSpeak(ulyText);
    }

    // Render Everyday Vocabulary Themes
    function renderKidsTheme(themeKey = 'family') {
        currentKidsTheme = themeKey;
        const container = document.getElementById('kids-theme-container');
        container.innerHTML = '';

        if (themeKey === 'dialogues') {
            const list = document.createElement('div');
            list.className = 'kid-dialogue-list';
            KIDS_THEMES.dialogues.forEach(d => {
                const card = document.createElement('div');
                card.className = 'dialogue-card';
                card.innerHTML = `
                    <strong style="font-size:0.95rem; color:var(--accent-primary); direction:ltr; text-align:left;">${d.title}</strong>
                    <div class="dialogue-line">
                        <span class="role-label">👩 ئاپا (Mom)</span>
                        <div class="uy-text" style="font-size:1.25rem; margin-bottom:2px;">${formatUyghurHTML(d.momUy)}</div>
                        <div style="font-size:0.82rem; color:var(--text-secondary); direction:ltr; text-align:left;">${d.momUly} — <em>${d.momEn}</em></div>
                        <button class="btn-secondary" style="margin-top:6px; padding:4px 10px; font-size:0.8rem;" onclick="speakUyghurPhrase('${d.momUly.replace(/'/g, "\\'")}')">🔊 Mom</button>
                    </div>
                    <div class="dialogue-line kid-role">
                        <span class="role-label">🧒 بالا (Kid)</span>
                        <div class="uy-text" style="font-size:1.25rem; margin-bottom:2px;">${formatUyghurHTML(d.kidUy)}</div>
                        <div style="font-size:0.82rem; color:var(--text-secondary); direction:ltr; text-align:left;">${d.kidUly} — <em>${d.kidEn}</em></div>
                        <button class="btn-secondary" style="margin-top:6px; padding:4px 10px; font-size:0.8rem;" onclick="speakUyghurPhrase('${d.kidUly.replace(/'/g, "\\'")}')">🔊 Kid</button>
                    </div>
                `;
                list.appendChild(card);
            });
            container.appendChild(list);
            scheduleHydrateSyllables();
            return;
        }

        if (themeKey === 'sentences') {
            const grid = document.createElement('div');
            grid.className = 'letter-sentences-grid';
            KIDS_THEMES.sentences.forEach(item => {
                const card = document.createElement('div');
                card.className = 'sentence-card';
                card.onclick = () => speakUyghurPhrase(item.uly);
                card.innerHTML = `
                    <div style="flex:1;">
                        <span class="sentence-uy uy-text">${item.emoji} ${formatUyghurHTML(item.uy)}</span>
                        <div class="sentence-meta"><strong>${item.uly}</strong> — ${item.en}</div>
                    </div>
                    <button class="btn-secondary" style="padding:6px 10px;" onclick="event.stopPropagation(); speakUyghurPhrase('${item.uly.replace(/'/g, "\\'")}')" title="Listen">🔊</button>
                `;
                grid.appendChild(card);
            });
            container.appendChild(grid);
            scheduleHydrateSyllables();
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'kids-grid';
        (KIDS_THEMES[themeKey] || KIDS_THEMES.family).forEach(item => {
            const card = document.createElement('div');
            card.className = 'kid-card';
            const slug = audioName(item.uly.split('/')[0]);
            card.onclick = () => playHybridAudio(item.a ? './' + item.a : `./audio/examples/${slug}.mp3`, item.uly.split('/')[0].trim());
            card.innerHTML = `
                ${kidPic(item, themeKey)}
                <div class="kid-uy uy-text">${formatUyghurHTML(item.uy)}</div>
                <div class="kid-uly">${item.uly}</div>
                <div class="kid-en">${item.en}</div>
            `;
            grid.appendChild(card);
        });
        container.appendChild(grid);
        scheduleHydrateSyllables();
    }

    // Gemini pictures from the Learning Path data, matched by Uyghur word or English name; emoji stays as fallback.
    let kidPics = null;
    function loadKidPics(themeKey) {
        if (kidPics !== null) return;
        kidPics = {};
        fetch('./data/word_path.json?v=26').then(r => r.json()).then(d => {
            d.items.forEach(x => { if (!x.p || x.s) return; kidPics['u:' + x.u] = x.p; const e = x.e.toLowerCase().replace(/ \(.*\)$/, ''); if (!kidPics['e:' + e]) kidPics['e:' + e] = x.p; });
            renderKidsTheme(themeKey);
        }).catch(() => {});
    }
    function kidPic(item, themeKey) {
        loadKidPics(themeKey);
        const p = kidPics && (kidPics['u:' + item.uy] || kidPics['e:' + item.en.toLowerCase().replace(/ \(.*\)$/, '')]);
        return p ? `<div class="kid-emoji"><img class="kid-pic" src="assets/words/${p}.webp" alt="" loading="lazy"></div>` : `<div class="kid-emoji">${item.emoji}</div>`;
    }

    function filterKidsTheme(themeKey, btn) {
        document.querySelectorAll('#section-kids .filter-pills button').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        renderKidsTheme(themeKey);
    }

    // Handwriting / Tracing Canvas Logic
    const canvas = document.getElementById('trace-canvas');
    const ctx = canvas.getContext('2d');
    let isDrawing = false;

    function resizeCanvas() {
        const wrapper = canvas.parentElement;
        if (!wrapper) return;
        const rect = wrapper.getBoundingClientRect();
        if (rect.width === 0) return;
        canvas.width = rect.width;
        canvas.height = rect.height;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 7;
        const stroke = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#B8333A';
        ctx.strokeStyle = stroke;
    }

    function clearCanvas() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function getCanvasCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    }

    function startDraw(e) {
        isDrawing = true;
        const { x, y } = getCanvasCoords(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
    }

    function moveDraw(e) {
        if (!isDrawing) return;
        if (e.cancelable) e.preventDefault();
        const { x, y } = getCanvasCoords(e);
        ctx.lineTo(x, y);
        ctx.stroke();
    }

    function endDraw() {
        isDrawing = false;
    }

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', moveDraw);
    window.addEventListener('mouseup', endDraw);

    canvas.addEventListener('touchstart', startDraw, { passive: true });
    canvas.addEventListener('touchmove', moveDraw, { passive: false });
    canvas.addEventListener('touchend', endDraw);
    window.addEventListener('resize', resizeCanvas);

    // Render Native Pronouns
    function renderPronouns(cat = 'all') {
        const grid = document.getElementById('pronouns-grid');
        grid.innerHTML = '';

        PRONOUNS.forEach(p => {
            if (cat !== 'all' && p.category !== cat) return;
            const card = document.createElement('div');
            card.className = 'pronoun-card';
            card.innerHTML = `
                <div>
                    <div class="pronoun-top">
                        <span class="pronoun-uy uy-text">${p.uy}</span>
                        <span class="pronoun-tag">${p.tag}</span>
                    </div>
                    <div class="pronoun-meaning" style="margin-top:8px;">
                        <strong>${p.uly} — "${p.en}"</strong>
                        <span>${p.note}</span>
                    </div>
                </div>
                <div class="pronoun-example">
                    <span class="uy-sent uy-text">${p.exUy}</span>
                    <span class="en-sent"><strong>${p.exUly}</strong> • ${p.exEn}</span>
                    <button class="btn-secondary" style="margin-top:8px; width:100%;" onclick="speakUyghurPhrase('${p.exUly.replace(/'/g, "\\'")}')">🔊 Listen Example</button>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    function filterPronouns(cat, btn) {
        document.querySelectorAll('#section-pronouns .filter-pills button').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        renderPronouns(cat);
    }

    // UEY -> ULY Transliteration Engine
    // The typing box grows with its text, so nothing is ever hidden inside it.
    function fitInput() {
        const el = document.getElementById('uey-input');
        if (!el || !el.offsetParent) return;
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
    }
    window.addEventListener('resize', fitInput);
    // also covers opening the screen and web fonts arriving late
    new ResizeObserver(() => requestAnimationFrame(fitInput)).observe(document.getElementById('section-converter'));
    if (document.fonts) document.fonts.ready.then(fitInput);

    function convertScripts() {
        fitInput();
        const input = document.getElementById('uey-input').value;
        const ulyMap = {
            'ا': 'a', 'ە': 'e', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ج': 'j', 'چ': 'ch',
            'خ': 'x', 'د': 'd', 'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh',
            'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'گ': 'g', 'ڭ': 'ng', 'ل': 'l',
            'م': 'm', 'ن': 'n', 'ھ': 'h', 'و': 'o', 'ۇ': 'u', 'ۆ': 'ö', 'ۈ': 'ü',
            'ۋ': 'w', 'ې': 'ë', 'ى': 'i', 'ي': 'y', '؟': '?', '،': ',', '؛': ';', '«': '"', '»': '"'
        };
        // Strip word-initial hamza (ئ) before vowels, use apostrophe mid-word if needed
        const cleaned = latinReady(input);

        let uly = '';
        for (const ch of cleaned) {
            uly += ulyMap[ch] !== undefined ? ulyMap[ch] : ch;
        }

        document.getElementById('uly-output').textContent = uly;
        const sylPreview = document.getElementById('syllable-preview');
        if (sylPreview) {
            sylPreview.innerHTML = formatUyghurHTML(input, true);
            scheduleHydrateSyllables();
        }
    }

    // ULY 2008: drop ئ at the start of a word, write ' for it inside a word, and keep
    // two separate letters from reading as one digraph (ن+گ = n'g, س+ھ = s'h).
    function latinReady(text) {
        return text.replace(/[\u0640\u200c-\u200f]/g, '')
            .replace(/(^|[^\u0621-\u064A\u0671-\u06D5])ئ/g, '$1').replace(/ئ/g, "'")
            .replace(/ن(?=[غگ])|[سگز](?=ھ)/g, "$&'");
    }

    function ueyToUly(text) {
        const ulyMap = {
            'ا': 'a', 'ە': 'e', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ج': 'j', 'چ': 'ch',
            'خ': 'x', 'د': 'd', 'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh',
            'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'گ': 'g', 'ڭ': 'ng', 'ل': 'l',
            'م': 'm', 'ن': 'n', 'ھ': 'h', 'و': 'o', 'ۇ': 'u', 'ۆ': 'ö', 'ۈ': 'ü',
            'ۋ': 'w', 'ې': 'ë', 'ى': 'i', 'ي': 'y', '؟': '?', '،': ',', '؛': ';', '«': '"', '»': '"'
        };
        const cleaned = latinReady(String(text));
        let out = '';
        for (const ch of cleaned) out += ulyMap[ch] !== undefined ? ulyMap[ch] : ch;
        return out;
    }

    async function playUyghurText(uyText) {
        const cleanText = String(uyText || '').trim();
        if (!cleanText) return;
        playSentence = false;
        const uly = ueyToUly(cleanText);
        const slug = audioName(uly);
        const request = ++playRequest;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        player.pause();

        // 1. Try pre-recorded word MP3 (respecting voice switcher), then phrase MP3.
        // Anadil phrase clips (audio/soft/phrases) play when "Anadil Warm" is chosen, and for lines
        // with ڭ (ng), which Anadil says much better; if a line has none, the original plays.
        if (slug) {
            const wantsAnadil = currentVoice === 'soft' || cleanText.includes('ڭ');
            const phraseCandidates = [...(wantsAnadil ? [`./audio/soft/phrases/${slug}.mp3`] : []), `./audio/phrases/${slug}.mp3`];
            const femaleFirst = currentVoice === 'female' ? [`./audio/female/examples/${slug}.mp3`, `./audio/female/phrases/${slug}.mp3`] : [];
            for (const candidate of [...femaleFirst, resolveVoicePath(`./audio/examples/${slug}.mp3`), `./audio/examples/${slug}.mp3`, ...phraseCandidates]) {
                try {
                    player.src = candidate;
                    player.playbackRate = rateFor();
                    await player.play();
                    return;
                } catch {}
                if (request !== playRequest) return;
            }
        }

        // 2. If running locally with serve.py, synthesize live via /tts
        const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
        if (isLocal) {
            try {
                const res = await fetch('tts?text=' + encodeURIComponent(cleanText));
                const ct = res.headers.get('content-type') || '';
                if (!res.ok || !ct.startsWith('audio/')) throw new Error('no local tts');
                const blob = await res.blob();
                if (request !== playRequest) return;
                if (player.src && player.src.startsWith('blob:')) URL.revokeObjectURL(player.src);
                player.src = URL.createObjectURL(blob);
                player.playbackRate = rateFor();
                await player.play();
                return;
            } catch {}
        }

        // 3. Last-resort browser phonetic fallback
        if (request === playRequest) browserSpeak(uly);
    }

    // =========================================================================
    // READING PRACTICE / CURRICULUM EXPLORER (25 Sanitized Docs locally + Built-In Fallback)
    // =========================================================================
    let readingLoaded = false;
    let readingDocs = [];
    let readingCategory = 'all';
    let readingSubMode = 'path';
    let currentReadingDoc = null;

    // Friendly pack name: use the curated title when present, else the file name without the PDF clutter
    function readingDocTitle(doc) {
        return doc.title || String(doc.filename || '').replace(/\.pdf$/i, '').replace(/_/g, ' ');
    }


    // Every card shows the Uyghur name first (large) and the English name under it (small)
    function readingDocNames(doc) {
        const iso = t => String(t || '').replace(/[\u2066-\u2069]/g, '');
        let fn = iso(doc.filename).replace(/\.pdf$/i, '').trim();
        let en = iso(doc.title);
        const m = fn.match(/^(.*?)\s*\(([^()]*[A-Za-z][^()]*)\)\s*$/);
        if (m) { fn = m[1].trim(); if (!en) en = m[2].trim(); }
        fn = fn.replace(/[()]/g, ' ').replace(/_+/g, ' ').replace(/(^|[^0-9])-+/g, '$1 ').replace(/\s+/g, ' ').trim();
        if (!/[\u0600-\u06FF]/.test(fn)) { en = en || fn; fn = ''; }
        return { uy: fn, en: en || '' };
    }

    const READING_CAT_LABELS = {
        all: 'ھەممىسى (All)',
        fast_literacy_vocab: 'تېز ساۋات چىقىرىش (Levels 5–6)',
        syllable_and_word_lists: 'بوغۇم ۋە سۆز (Word Lists)',
        words_and_sentences: 'سۆز ۋە جۈملە (Sentences)',
        letter_rhymes_and_exercises: 'قوشاقلار (Rhymes)',
        intermediate_exercises: 'ئوتتۇرا مەشىق (Intermediate)'
    };

    function buildBuiltInReadingDocs() {
        const allWords = ALPHABET.flatMap(l => l.words);
        const uniqueWords = [];
        const seen = new Set();
        allWords.forEach(w => { if (!seen.has(w.uy)) { seen.add(w.uy); uniqueWords.push(w); } });
        const twoSyl = uniqueWords.filter(w => splitUyghurWord(w.uy).length === 2);
        const threePlus = uniqueWords.filter(w => splitUyghurWord(w.uy).length >= 3);
        const toPage = (list, perPage = 16) => {
            const pages = [];
            for (let i = 0; i < list.length; i += perPage) {
                pages.push({
                    page: pages.length + 1,
                    lines: [{ y: 0, tokens: list.slice(i, i + perPage).map(w => ({ text: w.uy, has_syllable_colors: true, segments: [] })) }]
                });
            }
            return pages;
        };
        const sentPages = (sents, perPage = 10) => {
            const pages = [];
            for (let i = 0; i < sents.length; i += perPage) {
                pages.push({
                    page: pages.length + 1,
                    lines: sents.slice(i, i + perPage).map((s, idx) => ({ y: idx * 30, tokens: [{ text: s.uy, has_syllable_colors: true, segments: [] }] }))
                });
            }
            return pages;
        };
        return [
            { id: 'builtin_2syl', filename: 'ئىككى بوغۇملۇق سۆزلەر (2-Syllable Words)', category: 'syllable_and_word_lists', focus: '2-syllable', pages: toPage(twoSyl) },
            { id: 'builtin_3syl', filename: 'كۆپ بوغۇملۇق سۆزلەر (3+ Syllable Words)', category: 'fast_literacy_vocab', focus: '3+-syllable', pages: toPage(threePlus) },
            { id: 'builtin_ev_sent', filename: 'كۈندىلىك جۈملىلەر (Everyday Sentences)', category: 'words_and_sentences', focus: 'everyday', pages: sentPages(KIDS_THEMES.sentences) },
            { id: 'builtin_lt_sent', filename: 'ھەرپ جۈملىلىرى (All 32-Letter Sentences)', category: 'words_and_sentences', focus: '32 letters', pages: sentPages(Object.values(LETTER_SENTENCES).flat(), 12) }
        ];
    }

    async function initReadingPractice() {
        readingLoaded = true;
        try {
            const res = await fetch('./data/reading_packs.json?v=1', { cache: 'no-store' });
            if (!res.ok) throw new Error('reading packs not found');
            const data = await res.json();
            if (Array.isArray(data.documents) && data.documents.length > 0) {
                readingDocs = data.documents;
                const practiceCount = readingDocs.filter(d => d.category !== 'letter_rhymes_and_exercises').length;
                const rhymeCount = readingDocs.length - practiceCount;
                const subEl = document.getElementById('reading-subtitle');
                subEl.dataset.packs = `${practiceCount} reading packs: syllable ladders, word lists, sentences and Levels 5–6. Tap any card to listen!`;
                subEl.dataset.rhymes = `${rhymeCount} rhyme sheets, one per letter, plus the poems. Tap any card to listen!`;
                if (readingSubMode === 'packs') subEl.textContent = subEl.dataset.packs;
                if (readingSubMode === 'rhymes') subEl.textContent = subEl.dataset.rhymes;
            } else {
                readingDocs = buildBuiltInReadingDocs();
            }
        } catch {
            readingDocs = buildBuiltInReadingDocs();
            document.getElementById('reading-subtitle').dataset.packs =
                'Syllable-colored reading practice built from all 32 letters & everyday sentences. Tap any card to listen!';
        }
        const hasRhymes = readingDocs.some(d => d.category === 'letter_rhymes_and_exercises');
        const rhymeTab = document.getElementById('tab-reading-rhymes');
        if (rhymeTab) rhymeTab.style.display = hasRhymes ? '' : 'none';
        renderReadingCatPills();
        renderReadingDocList();
    }

    function getActiveReadingPool() {
        if (readingSubMode === 'rhymes') {
            return readingDocs.filter(d => d.category === 'letter_rhymes_and_exercises')
                .sort((x, y) => ueyCompare((x.title || '').split('·')[1], (y.title || '').split('·')[1]));
        }
        return readingDocs.filter(d => d.category !== 'letter_rhymes_and_exercises');
    }

    // Poems are listed in Uyghur alphabet order, not the order of the printed sheets
    const UEY_ORDER = 'اەبپتجچخدرزژسشغفقكگڭلمنھوۇۆۈۋېىي';
    const ueyKey = text => [...(text || '')].map(c => UEY_ORDER.indexOf(c)).filter(i => i >= 0)
        .map(i => String.fromCharCode(65 + i)).join('') || '~';
    const ueyCompare = (a, b) => ueyKey(a) < ueyKey(b) ? -1 : ueyKey(a) > ueyKey(b) ? 1 : 0;

    function renderReadingCatPills() {
        const pills = document.getElementById('reading-cat-pills');
        pills.innerHTML = '';
        if (readingSubMode === 'rhymes') {
            pills.style.display = 'none';
            return;
        }
        pills.style.display = '';
        const pool = getActiveReadingPool();
        const cats = ['all', ...new Set(pool.map(d => d.category))];
        if (!cats.includes(readingCategory)) readingCategory = 'all';
        cats.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = `uy-text ${readingCategory === cat ? 'active' : ''}`;
            btn.textContent = READING_CAT_LABELS[cat] || cat;
            btn.onclick = () => {
                readingCategory = cat;
                renderReadingCatPills();
                renderReadingDocList();
            };
            pills.appendChild(btn);
        });
    }

    function renderReadingDocList() {
        const listEl = document.getElementById('reading-doc-list');
        listEl.innerHTML = '';
        const pool = getActiveReadingPool();
        const filtered = (readingSubMode === 'rhymes' || readingCategory === 'all') ? pool : pool.filter(d => d.category === readingCategory);
        filtered.forEach((doc, idx) => {
            const btn = document.createElement('button');
            const isSel = currentReadingDoc && currentReadingDoc.id === doc.id;
            btn.className = `doc-item-btn ${isSel ? 'active' : ''}`;
            const nm = readingDocNames(doc);
            btn.innerHTML = `
                <span class="doc-item-title uy-text" dir="auto">${nm.uy || nm.en}</span>
                ${nm.uy && nm.en ? `<span class="doc-item-meta" dir="ltr">${nm.en}</span>` : ''}
            `;
            btn.onclick = () => {
                selectReadingDoc(doc);
                showReadingStage();
            };
            listEl.appendChild(btn);
            if (idx === 0 && (!currentReadingDoc || !filtered.includes(currentReadingDoc))) {
                selectReadingDoc(doc);
            }
        });
    }

    // Phones and tablets stack the pack list above the content, so jump to the content after a tap
    function isStackedReading() {
        return window.matchMedia('(max-width: 1023px)').matches;
    }

    function showReadingStage() {
        if (isStackedReading()) document.getElementById('reading-stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function showReadingList() {
        document.getElementById('reading-doc-list').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function selectReadingDoc(doc) {
        currentReadingDoc = doc;
        document.querySelectorAll('#reading-doc-list .doc-item-btn').forEach(b => b.classList.remove('active'));
        const pool = getActiveReadingPool();
        const filtered = (readingSubMode === 'rhymes' || readingCategory === 'all') ? pool : pool.filter(d => d.category === readingCategory);
        const idx = filtered.indexOf(doc);
        const btns = document.querySelectorAll('#reading-doc-list .doc-item-btn');
        if (btns[idx]) btns[idx].classList.add('active');
        renderReadingPage();
    }

    // Practice packs with "sections" (see scripts/build_sections.py) show on one page, grouped by kind
    function renderReadingSections(doc) {
        const content = document.getElementById('reading-content');
        document.getElementById('reading-doc-title').textContent = readingDocTitle(doc);
        document.getElementById('reading-doc-info').textContent = READING_CAT_LABELS[doc.category] || doc.category;
        document.getElementById('reading-page-controls').innerHTML = '';
        content.innerHTML = '';

        const el = (tag, cls, parent) => {
            const node = document.createElement(tag);
            if (cls) node.className = cls;
            if (parent) parent.appendChild(node);
            return node;
        };
        const plain = tokens => tokens.map(t => t.text).join(' ').trim();
        const coloured = tokens => tokens.map(t => formatUyghurHTML(t.text, null,
            t.has_syllable_colors && t.segments && t.segments.length > 1 ? t.segments : null)).join(' ');
        const tappable = (parent, cls, tokens) => {
            const node = el('div', cls, parent);
            node.onclick = () => playUyghurText(plain(tokens));
            node.innerHTML = `<div class="uy-text" dir="rtl">${coloured(tokens)}</div><div class="section-uly">${ueyToUly(plain(tokens))}</div>`;
            return node;
        };
        const heading = (parent, text, cls = 'section-heading') => {
            if (!text) return;
            const node = el('h4', `${cls} uy-text`, parent);
            node.dir = 'rtl';
            node.textContent = text;
        };

        doc.sections.forEach(sec => {
            const box = el('section', 'reading-section', content);
            if (sec.type === 'note') {
                const details = el('details', 'section-note', box);
                el('summary', '', details).textContent = 'For parents: how to practise';
                const p = el('p', 'uy-text', details);
                p.dir = 'rtl';
                p.textContent = sec.text;
                return;
            }
            heading(box, sec.heading);
            heading(box, sec.hint, 'section-hint');
            if (sec.type === 'poems') {
                const grid = el('div', 'poem-grid', box);
                [...sec.poems].sort((x, y) => ueyCompare(x.title, y.title)).forEach(poem => {
                    const card = el('article', 'poem-card', grid);
                    heading(card, poem.title, 'poem-title');
                    poem.lines.forEach(tokens => tappable(card, 'poem-line', tokens));
                });
            } else if (sec.type === 'story') {
                const card = el('article', 'poem-card story-card', box);
                sec.lines.forEach(tokens => tappable(card, 'poem-line', tokens));
            } else if (sec.type === 'words') {
                const grid = el('div', 'reading-tokens-grid', box);
                sec.tokens.forEach(tok => {
                    const card = el('div', 'reading-token-card', grid);
                    card.onclick = () => playUyghurText(tok.text);
                    card.innerHTML = `<span class="reading-token-uy uy-text">${coloured([tok])}</span><span class="reading-token-uly">${ueyToUly(tok.text)}</span>`;
                });
            } else {
                const grid = el('div', 'sentence-grid', box);
                sec.lines.forEach(tokens => tappable(grid, 'reading-line-card sentence-card', tokens));
            }
        });
        scheduleHydrateSyllables();
    }

    function renderReadingPage() {
        if (!currentReadingDoc) return;
        if (currentReadingDoc.sections) return renderReadingSections(currentReadingDoc);
        const pages = currentReadingDoc.pages.filter(p => p.lines && p.lines.length > 0);
        if (!pages.length) {
            document.getElementById('reading-content').innerHTML = '<p style="color:var(--text-secondary);">No readable text on this document.</p>';
            return;
        }
        const isWordGrid = currentReadingDoc.category === 'fast_literacy_vocab' || currentReadingDoc.category === 'syllable_and_word_lists';
        const isRhymeSheet = currentReadingDoc.category === 'letter_rhymes_and_exercises';
        const allLines = pages.flatMap(p => p.lines || []);
        const totalTokens = allLines.reduce((sum, l) => sum + (l.tokens ? l.tokens.length : 0), 0);

        // Detect syllable-addition equation packs (e.g. ['ئاس', '+', 'مان', 'ئاسمان'])
        const eqLines = allLines.filter(l => {
            const toks = (l.tokens || []).map(t => (t.text || '').trim()).filter(Boolean);
            return toks.length >= 4 && toks[1] === '+';
        });
        const isEquationPack = eqLines.length >= 3 && eqLines.length >= allLines.length * 0.6;

        // Everything scrolls on one page; rhyme sheets keep one block per printed sheet
        const nmH = readingDocNames(currentReadingDoc);
        document.getElementById('reading-doc-title').textContent = nmH.uy || nmH.en;
        document.getElementById('reading-doc-info').textContent =
            `${nmH.uy && nmH.en ? nmH.en + ' • ' : ''}${READING_CAT_LABELS[currentReadingDoc.category] || currentReadingDoc.category} • ${isEquationPack ? eqLines.length + ' blending equations' : totalTokens + ' items'}`;
        document.getElementById('reading-page-controls').innerHTML = '';
        const chunks = isRhymeSheet ? pages.map(p => p.lines) : [allLines];

        const content = document.getElementById('reading-content');
        content.innerHTML = '';

        chunks.forEach(activeLines => {
            if (isEquationPack) {
                const grid = document.createElement('div');
                grid.className = 'syl-eq-grid';
                eqLines.forEach(line => {
                    const toks = line.tokens.map(t => (t.text || '').trim()).filter(Boolean);
                    const word = toks[toks.length - 1];
                    const syls = toks.slice(0, -1).filter(t => t !== '+');
                    const wordTok = line.tokens[line.tokens.length - 1];
                    const customSegs = wordTok && wordTok.has_syllable_colors && wordTok.segments && wordTok.segments.length > 1 ? wordTok.segments : null;
                    const card = document.createElement('div');
                    card.className = 'syl-eq-card';
                    card.onclick = () => playUyghurText(word);
                    card.innerHTML = `
                        <div class="syl-eq-parts">
                            ${syls.map(syl => `<span class="syl-eq-pill"><bdi class="uy-text" dir="rtl" lang="ug">${syl}</bdi><small>${ueyToUly(syl)}</small></span>`).join('<span class="syl-eq-op">+</span>')}
                            <span class="syl-eq-op">=</span>
                            <span class="syl-eq-result"><bdi class="uy-text" dir="rtl" lang="ug">${formatUyghurHTML(word, null, customSegs)}</bdi><small>${ueyToUly(word)}</small></span>
                        </div>
                        <button class="btn-secondary" style="padding:5px 9px; flex-shrink:0;" onclick="event.stopPropagation(); playUyghurText('${word.replace(/'/g, "\\'")}')" title="Listen">🔊</button>
                    `;
                    grid.appendChild(card);
                });
                content.appendChild(grid);
            } else if (isWordGrid) {
                const grid = document.createElement('div');
                grid.className = 'reading-tokens-grid';
                activeLines.forEach(line => {
                    (line.tokens || []).forEach(tok => {
                        const txt = (tok.text || '').trim();
                        if (!txt) return;
                        const card = document.createElement('div');
                        card.className = 'reading-token-card';
                        card.onclick = () => playUyghurText(txt);
                        const customSegs = tok.has_syllable_colors && tok.segments && tok.segments.length > 1 ? tok.segments : null;
                        card.innerHTML = `
                            <span class="reading-token-uy uy-text">${formatUyghurHTML(txt, null, customSegs)}</span>
                            <span class="reading-token-uly">${ueyToUly(txt)}</span>
                        `;
                        grid.appendChild(card);
                    });
                });
                content.appendChild(grid);
            } else if (isRhymeSheet) {
                const pageLines = activeLines
                    .map(l => ({ line: l, text: (l.tokens || []).map(t => t.text).join(' ').trim() }))
                    .filter(x => x.text);

                // Detect worksheet/word-list pages inside Rhyme PDFs (e.g. letter-hunt or 3-word drills)
                const shortLines = pageLines.filter(x => x.text.length <= 24 && !/[.،]/.test(x.text));
                const isWorksheetPage = pageLines.length >= 2 && shortLines.length >= pageLines.length * 0.6;

                if (isWorksheetPage) {
                    // Separate any instruction line (e.g. contains ! or ؟ or 'تېپىڭ') from clickable word/letter tiles
                    const headers = pageLines.filter(x => /[؟!]|تېپىڭ|چاپلاڭ|يېزىڭ/.test(x.text));
                    const bodyLines = pageLines.filter(x => !headers.includes(x));
                    if (headers.length) {
                        const hdr = document.createElement('div');
                        hdr.style.cssText = 'text-align:center; margin-bottom:14px; padding:10px 14px; background:var(--bg-accent-soft); border-radius:12px; border:1px solid var(--border-color);';
                        hdr.innerHTML = headers.map(h => `
                            <div class="uy-text" style="font-size:1.35rem; color:var(--accent-primary);">${formatUyghurHTML(h.text)}</div>
                            <div style="font-size:0.8rem; color:var(--text-secondary); direction:ltr;">${ueyToUly(h.text)}</div>
                        `).join('');
                        content.appendChild(hdr);
                    }
                    const grid = document.createElement('div');
                    grid.className = 'reading-tokens-grid';
                    bodyLines.forEach(({ line }) => {
                        (line.tokens || []).forEach(tok => {
                            const words = (tok.text || '').trim().split(/\s+/).filter(Boolean);
                            words.forEach(w => {
                                const card = document.createElement('div');
                                card.className = 'reading-token-card';
                                card.onclick = () => playUyghurText(w);
                                const customSegs = words.length === 1 && tok.has_syllable_colors && tok.segments && tok.segments.length > 1 ? tok.segments : null;
                                card.innerHTML = `
                                    <span class="reading-token-uy uy-text">${formatUyghurHTML(w, null, customSegs)}</span>
                                    <span class="reading-token-uly">${ueyToUly(w)}</span>
                                `;
                                grid.appendChild(card);
                            });
                        });
                    });
                    content.appendChild(grid);
                } else {
                    // Render actual poems/rhymes centered like a clean storybook page
                    const sheet = document.createElement('div');
                    sheet.className = 'reading-line-card';
                    sheet.style.cssText = 'display:block; max-width:740px; margin:0 auto; padding:22px 26px; margin-bottom:16px; cursor:default; background:var(--bg-secondary);';
                    const fullText = pageLines.map(x => x.text).join(' ');
                    const linesHtml = pageLines.map(({ line, text: lineText }) => {
                        const renderedTokens = (line.tokens || []).map(tok => {
                            const customSegs = tok.has_syllable_colors && tok.segments && tok.segments.length > 1 ? tok.segments : null;
                            return formatUyghurHTML(tok.text, null, customSegs);
                        }).join(' ');
                        return `<div style="margin-bottom:12px; cursor:pointer;" onclick="playUyghurText('${lineText.replace(/'/g, "\\'")}')">
                            <div class="uy-text" style="font-size:1.55rem; line-height:2.05;">${renderedTokens}</div>
                            <div class="uly-label" style="font-size:0.82rem; color:var(--text-secondary); direction:ltr; text-align:center; margin-top:2px;">${ueyToUly(lineText)}</div>
                        </div>`;
                    }).join('');
                    sheet.innerHTML = `
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; padding-bottom:10px; border-bottom:1px solid var(--border-color); direction:ltr;">
                            <span style="font-size:0.82rem; font-weight:600; color:var(--text-secondary);">📖 Whole-Page Reading (قوشاق ئوقۇش)</span>
                            <button class="btn-secondary" style="padding:6px 12px;" onclick="playUyghurText('${fullText.replace(/'/g, "\\'")}')" title="Listen to whole page">🔊 Read Page</button>
                        </div>
                        <div style="text-align:center; direction:rtl;">${linesHtml}</div>
                    `;
                    content.appendChild(sheet);
                }
            } else {
                const nonEmptyLines = activeLines
                    .map(line => ({ line, text: (line.tokens || []).map(t => t.text).join(' ').trim() }))
                    .filter(x => x.text);
                const avgLen = nonEmptyLines.length ? nonEmptyLines.reduce((a, x) => a + x.text.length, 0) / nonEmptyLines.length : 0;
                // Short-sentence packs keep the card grid on every page, not just pages with a low average
                const shortPack = allLines.every(l => (l.tokens || []).map(t => t.text).join(' ').trim().length <= 60);
                const useCompactGrid = nonEmptyLines.length >= 3 && (shortPack || avgLen <= 28);

                const list = document.createElement('div');
                list.className = 'reading-lines-list';
                if (useCompactGrid) {
                    list.style.cssText = 'display:grid; grid-template-columns:repeat(auto-fill, minmax(230px, 1fr)); gap:10px;';
                }
                nonEmptyLines.forEach(({ line, text: lineText }) => {
                    const card = document.createElement('div');
                    card.className = 'reading-line-card';
                    card.style.cssText = useCompactGrid
                        ? 'display:flex; flex-direction:column; align-items:stretch; gap:6px; padding:12px 14px;'
                        : 'display:flex; align-items:center; justify-content:space-between; gap:14px; padding:12px 16px;';
                    card.onclick = () => playUyghurText(lineText);
                    const renderedTokens = (line.tokens || []).map(tok => {
                        const customSegs = tok.has_syllable_colors && tok.segments && tok.segments.length > 1 ? tok.segments : null;
                        return formatUyghurHTML(tok.text, null, customSegs);
                    }).join(' ');
                    if (useCompactGrid) {
                        card.innerHTML = `
                            <div class="uy-text" style="font-size:1.45rem; text-align:right; direction:rtl;">${renderedTokens}</div>
                            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; direction:ltr;">
                                <span style="font-size:0.8rem; color:var(--text-secondary);">${ueyToUly(lineText)}</span>
                                <button class="btn-secondary" style="padding:4px 8px; flex-shrink:0;" onclick="event.stopPropagation(); playUyghurText('${lineText.replace(/'/g, "\\'")}')" title="Listen">🔊</button>
                            </div>
                        `;
                    } else {
                        card.innerHTML = `
                            <div style="flex:1; text-align:right;">
                                <div class="uy-text" style="font-size:1.45rem;">${renderedTokens}</div>
                                <div style="font-size:0.8rem; color:var(--text-secondary); direction:ltr; text-align:right; margin-top:2px;">${ueyToUly(lineText)}</div>
                            </div>
                            <button class="btn-secondary" style="padding:6px 10px; flex-shrink:0;" onclick="event.stopPropagation(); playUyghurText('${lineText.replace(/'/g, "\\'")}')" title="Listen">🔊</button>
                        `;
                    }
                    list.appendChild(card);
                });
                content.appendChild(list);
            }
        });
        scheduleHydrateSyllables();
    }

    // =========================================================================
    // SYLLABLE BLENDING LAB & BUILD-THE-WORD PUZZLE (قوشۇپ ئوقۇش)
    // =========================================================================
    const BLEND_VOWELS = [
        { bare: 'ا', uly: 'a' }, { bare: 'ە', uly: 'e' }, { bare: 'و', uly: 'o' }, { bare: 'ۇ', uly: 'u' },
        { bare: 'ۆ', uly: 'ö' }, { bare: 'ۈ', uly: 'ü' }, { bare: 'ې', uly: 'ë' }, { bare: 'ى', uly: 'i' }
    ];
    const BLEND_CONSONANTS = ALPHABET.filter(l => l.type === 'consonant' && l.uey !== 'ڭ');
    let blendCons = BLEND_CONSONANTS[0]; // ب
    let blendVowel = BLEND_VOWELS[0];    // ا
    let blendInitialized = false;
    let builderWords = [];
    let builderTarget = null;
    let builderPicked = [];
    let builderSolved = 0;

    function setReadingSubMode(mode, btn) {
        readingSubMode = mode;
        playRequest++; player.pause(); // never carry a sound over to another screen
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        document.querySelectorAll('#section-reading .panel-tab').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        const showPacksShell = mode === 'packs' || mode === 'rhymes';
        document.getElementById('reading-build-view').style.display = mode === 'build' ? 'block' : 'none';
        if (mode === 'build') { const t = document.getElementById('tab-reading-path'); if (t) t.classList.add('active'); }
        document.getElementById('reading-packs-view').style.display = showPacksShell ? 'block' : 'none';
        document.getElementById('reading-blend-view').style.display = mode === 'blend' ? 'block' : 'none';
        const pathView = document.getElementById('reading-path-view');
        if (pathView) pathView.style.display = (mode === 'path' || mode === 'sent') ? 'block' : 'none';
        const sub = document.getElementById('reading-subtitle');
        if (sub) {
            if (!sub.dataset.packs && mode !== 'path' && mode !== 'sent' && mode !== 'build' && mode !== 'blend') sub.dataset.packs = sub.textContent;
            sub.textContent = mode === 'path' ? 'Pick a lesson: look and listen, match the word, then read it. Level by level.'
                : mode === 'sent' ? 'Ready after words: short phrases first, then full sentences.' : mode === 'build' ? 'Put the syllables in order.' : mode === 'blend' ? 'Put a consonant and a vowel together and hear it.' : mode === 'rhymes' ? (sub.dataset.rhymes || sub.dataset.packs || sub.textContent) : (sub.dataset.packs || sub.textContent);
        }
        if ((mode === 'path' || mode === 'sent') && typeof PathUI !== 'undefined') PathUI.show(mode === 'sent' ? 'sent' : 'words');
        if (showPacksShell) {
            renderReadingCatPills();
            renderReadingDocList();
        }
        if ((mode === 'blend' || mode === 'build') && !blendInitialized) initBlendLab();
        else if (mode === 'build') playBuilderAudio();
        scheduleHydrateSyllables();
    }

    function initBlendLab() {
        blendInitialized = true;
        // Render vowel keys
        const vGrid = document.getElementById('blend-vowels');
        vGrid.innerHTML = '';
        BLEND_VOWELS.forEach((v, i) => {
            const b = document.createElement('button');
            b.className = `blend-key vowel-key uy-text ${i === 0 ? 'active' : ''}`;
            b.textContent = v.bare;
            b.onclick = () => {
                blendVowel = v;
                vGrid.querySelectorAll('.blend-key').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                updateBlendDisplay(true);
            };
            vGrid.appendChild(b);
        });
        // Render consonant keys
        const cGrid = document.getElementById('blend-consonants');
        cGrid.innerHTML = '';
        BLEND_CONSONANTS.forEach((c, i) => {
            const b = document.createElement('button');
            b.className = `blend-key uy-text ${i === 0 ? 'active' : ''}`;
            b.textContent = c.uey;
            b.onclick = () => {
                blendCons = c;
                cGrid.querySelectorAll('.blend-key').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                updateBlendDisplay(true);
            };
            cGrid.appendChild(b);
        });
        updateBlendDisplay(false);

        // Build-the-Word pool (all unique 2+ syllable single words from ALPHABET + KIDS_THEMES with real audio)
        const seen = new Set();
        builderWords = [];
        const addCandidate = (w) => {
            const cleanUy = String(w.uy || '').split('/')[0].trim();
            const cleanUly = String(w.uly || '').split('/')[0].trim();
            if (!cleanUy || /\s/.test(cleanUy) || seen.has(cleanUy)) return;
            const syls = splitUyghurWord(cleanUy);
            if (syls.length >= 2) {
                seen.add(cleanUy);
                builderWords.push({ ...w, uy: cleanUy, uly: cleanUly, syls });
            }
        };
        ALPHABET.forEach(l => l.words.forEach(addCandidate));
        ['family', 'animals', 'food', 'nature', 'home', 'school', 'travel', 'music', 'colors', 'numbers'].forEach(k => {
            (KIDS_THEMES[k] || []).forEach(addCandidate);
        });
        nextBuilderWord();
    }

    function updateBlendDisplay(speak) {
        const joined = blendCons.uey + blendVowel.bare;
        const uly = blendCons.uly + blendVowel.uly;
        document.getElementById('blend-formula').innerHTML = `<span class="uy-text">${blendCons.uey}</span> + <span class="uy-text">${blendVowel.bare}</span> =`;
        document.getElementById('blend-result').textContent = joined;
        document.getElementById('blend-uly').textContent = `${uly} (${blendCons.rightJoinOnly ? 'unjoined' : 'joined'})`;
        if (speak) speakBlendedSyllable();
    }

    function speakBlendedSyllable() {
        const joined = blendCons.uey + blendVowel.bare;
        const uly = blendCons.uly + blendVowel.uly;
        const slug = audioName(uly);
        // Play our Anadil CV syllable MP3 in audio/examples/<slug>.mp3 first; fallback to letter/phrase/tts
        if (slug) {
            playUyghurText(joined);
        } else if (blendVowel.bare === 'ە') {
            playHybridAudio(`./audio/letters/${audioName(blendCons.uly)}.mp3`, uly);
        } else {
            browserSpeak(uly);
        }
    }

    function nextBuilderWord() {
        if (!builderWords.length) return;
        builderTarget = builderWords[Math.floor(Math.random() * builderWords.length)];
        builderPicked = [];
        document.getElementById('builder-emoji').textContent = builderTarget.emoji || '✨';
        document.getElementById('builder-en').textContent = `${builderTarget.en} (${builderTarget.syls.length} syllables)`;
        document.getElementById('builder-feedback').textContent = '';
        renderBuilderState();
        if (readingSubMode === 'build') playBuilderAudio();
    }

    function playBuilderAudio() {
        if (!builderTarget) return;
        playHybridAudio(`./audio/examples/${audioName(builderTarget.uly)}.mp3`, builderTarget.uly);
    }

    function resetBuilderAnswer() {
        builderPicked = [];
        document.getElementById('builder-feedback').textContent = '';
        renderBuilderState();
    }

    function renderBuilderState() {
        const ansEl = document.getElementById('builder-answer');
        const chipsEl = document.getElementById('builder-chips');
        const built = builderPicked.map(idx => builderTarget.syls[idx]).join('');
        ansEl.innerHTML = built ? formatUyghurHTML(built) : '<span style="opacity:0.35; font-size:1.1rem; direction:ltr;">Tap syllables in order...</span>';

        if (!builderTarget._order) {
            builderTarget._order = builderTarget.syls.map((_, i) => i).sort(() => Math.random() - 0.5);
            if (builderTarget._order.every((v, i) => v === i) && builderTarget._order.length > 1) {
                builderTarget._order.reverse();
            }
        }
        chipsEl.innerHTML = '';
        builderTarget._order.forEach(idx => {
            const btn = document.createElement('button');
            btn.className = 'syl-chip uy-text';
            btn.textContent = builderTarget.syls[idx];
            btn.disabled = builderPicked.includes(idx);
            btn.onclick = () => {
                builderPicked.push(idx);
                renderBuilderState();
                if (builderPicked.length === builderTarget.syls.length) {
                    const attempt = builderPicked.map(i => builderTarget.syls[i]).join('');
                    const fb = document.getElementById('builder-feedback');
                    if (attempt === builderTarget.uy) {
                        builderSolved += 1;
                        document.getElementById('builder-score').textContent = `Solved: ${builderSolved} ⭐`;
                        fb.style.color = '#10b981';
                        fb.textContent = `ئاپىرىن! ${builderTarget.uy} (${builderTarget.uly})`;
                        playBuilderAudio();
                        delete builderTarget._order;
                        setTimeout(nextBuilderWord, 1250);
                    } else {
                        fb.style.color = '#ef4444';
                        fb.textContent = 'قايتا سىناپ بېقىڭ (Try another order!)';
                        setTimeout(resetBuilderAnswer, 850);
                    }
                }
            };
            chipsEl.appendChild(btn);
        });
        scheduleHydrateSyllables();
    }

    // 8 Voiced / Voiceless Minimal Pairs for Phonics Practice
    const MINIMAL_PAIRS = [
        { a: { uey: "ب", uly: "b", word: "بالا", wordUly: "bala", en: "child" }, b: { uey: "پ", uly: "p", word: "پىل", wordUly: "pil", en: "elephant" }, label: "b vs p (ب / پ)" },
        { a: { uey: "د", uly: "d", word: "دادا", wordUly: "dada", en: "father" }, b: { uey: "ت", uly: "t", word: "تاغ", wordUly: "tagh", en: "mountain" }, label: "d vs t (د / ت)" },
        { a: { uey: "ز", uly: "z", word: "زېمىن", wordUly: "zëmin", en: "earth" }, b: { uey: "س", uly: "s", word: "سۇ", wordUly: "su", en: "water" }, label: "z vs s (ز / س)" },
        { a: { uey: "گ", uly: "g", word: "گۈل", wordUly: "gül", en: "flower" }, b: { uey: "ك", uly: "k", word: "كىتاب", wordUly: "kitab", en: "book" }, label: "g vs k (گ / ك)" },
        { a: { uey: "غ", uly: "gh", word: "غاز", wordUly: "ghaz", en: "goose" }, b: { uey: "خ", uly: "x", word: "خەت", wordUly: "xet", en: "letter" }, label: "gh vs x (غ / خ)" },
        { a: { uey: "ج", uly: "j", word: "جام", wordUly: "jam", en: "bowl" }, b: { uey: "چ", uly: "ch", word: "چاي", wordUly: "chay", en: "tea" }, label: "j vs ch (ج / چ)" },
        { a: { uey: "ژ", uly: "zh", word: "ژۇرنال", wordUly: "zhurnal", en: "magazine" }, b: { uey: "ش", uly: "sh", word: "شىر", wordUly: "shir", en: "lion" }, label: "zh vs sh (ژ / ش)" },
        { a: { uey: "ۋ", uly: "w", word: "ۋاقىت", wordUly: "waqit", en: "time" }, b: { uey: "ف", uly: "f", word: "فانۇس", wordUly: "fanus", en: "lantern" }, label: "w vs f (ۋ / ف)" }
    ];

    function copyConverted(elementId) {
        const text = document.getElementById(elementId).textContent;
        const temp = document.createElement('textarea');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
    }

    // Quiz: pick a topic, play a short round, earn stars, unlock the next level.
    // Questions missed in a round come back once before it ends.
    const QUIZ_TOPICS = [
        { id: 'letter', icon: 'ئا', name: 'Letters', note: 'Sound to letter' },
        { id: 'pairs', icon: 'ئو', name: 'Sound pairs', note: 'Tell close sounds apart' },
        { id: 'form', icon: 'ـبـ', name: 'Letter shapes', note: 'Middle shapes' },
        { id: 'picture', icon: '🍎', name: 'Words', note: 'Picture words' },
        { id: 'pronoun', icon: '👋', name: 'Pronouns', note: 'I, you, we, they' },
        { id: 'sentence', icon: '💬', name: 'Sentences', note: 'Short sentences' }
    ];
    const QUIZ_LEVELS = [{ name: 'Easy', choices: 2 }, { name: 'Medium', choices: 3 }, { name: 'Hard', choices: 4 }];
    const quizStore = (key, fallback) => {
        try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch { return { ...fallback }; }
    };
    const quizSaveStore = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
    let quizStars = quizStore('anatilQuizStars', {});       // "letter:0" -> best stars
    let quizPrefs = quizStore('anatilQuizPrefs', { length: 10, sound: true, auto: true, latin: false });
    let quizRound = null;
    let quizTimer = null;
    let quizSay = null;

    function playQuizSound() {
        if (quizSay && document.getElementById('section-quiz').classList.contains('active')) quizSay();
    }

    const quizShuffle = list => {
        const a = [...list];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    function quizPool(topic) {
        if (topic === 'letter') return ALPHABET;
        if (topic === 'form') return ALPHABET.filter(l => l.med !== l.iso);
        if (topic === 'pairs') return MINIMAL_PAIRS.flatMap(p => [{ ...p.a, other: p.b, label: p.label }, { ...p.b, other: p.a, label: p.label }]);
        if (topic === 'pronoun') return PRONOUNS;
        const list = topic === 'sentence'
            ? [...KIDS_THEMES.sentences, ...Object.values(LETTER_SENTENCES).flat()]
            : ['family', 'colors', 'animals', 'food', 'nature', 'home'].flatMap(k => KIDS_THEMES[k]);
        return [...new Map(list.map(x => [x.uy, x])).values()];
    }

    const quizText = (topic, item) => (topic === 'letter' || topic === 'form' || topic === 'pairs') ? item.uey : item.uy;
    const quizLatin = (topic, item) => item.uly;

    function quizSpeaker(topic, item) {
        if (topic === 'pairs') return () => playHybridAudio(`./audio/examples/${audioName(item.wordUly)}.mp3`, item.wordUly);
        if (topic === 'letter' || topic === 'form') return () => playHybridAudio(`./audio/letters/${audioName(item.uly)}.mp3`, item.words[0].uly);
        return () => speakUyghurPhrase(item.uly.split('/')[0].trim());
    }

    const quizEl = (tag, cls, parent, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        if (parent) parent.appendChild(node);
        return node;
    };
    const quizButton = (cls, parent, text, onClick) => {
        const b = quizEl('button', cls, parent, text);
        b.type = 'button';
        b.onclick = onClick;
        return b;
    };
    const quizStarText = n => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);
    const quizUnlocked = (topic, level) => level === 0 || (quizStars[`${topic}:${level - 1}`] || 0) >= 2;

    function quizClear() {
        clearTimeout(quizTimer);
        quizSay = null;
        const box = document.getElementById('quiz-container');
        box.innerHTML = '';
        return box;
    }

    // The first screen: topics, their levels, and settings
    function startQuiz() {
        quizRound = null;
        const box = quizClear();
        const earned = Object.values(quizStars).reduce((a, b) => a + b, 0);
        const head = quizEl('div', 'qz-head', box);
        quizEl('h2', '', head, 'Quiz');
        quizEl('span', 'qz-total', head, `★ ${earned} / ${QUIZ_TOPICS.length * 9}`);
        const grid = quizEl('div', 'qz-topics', box);
        QUIZ_TOPICS.forEach(t => {
            const card = quizEl('div', 'qz-topic', grid);
            const top = quizEl('div', 'qz-topic-top', card);
            quizEl('span', 'qz-icon uy-text', top, t.icon);
            const words = quizEl('div', '', top);
            quizEl('strong', '', words, t.name);
            quizEl('small', '', words, t.note);
            const row = quizEl('div', 'qz-levels', card);
            QUIZ_LEVELS.forEach((lv, i) => {
                const open = quizUnlocked(t.id, i);
                const b = quizButton('qz-level', row, '', () => quizBegin(t.id, i));
                b.disabled = !open;
                quizEl('span', '', b, open ? lv.name : `🔒 ${lv.name}`);
                quizEl('span', 'qz-stars', b, quizStarText(quizStars[`${t.id}:${i}`] || 0));
            });
        });
        quizEl('p', 'qz-hint', box, 'Get 2 stars (8 out of 10) to unlock the next level.');

        const opts = quizEl('details', 'qz-options-box', box);
        quizEl('summary', '', opts, 'Options');
        const lengths = quizEl('div', 'qz-row', opts);
        quizEl('span', '', lengths, 'Questions per round');
        const seg = quizEl('div', 'qz-seg', lengths);
        [5, 10, 15].forEach(n => {
            const b = quizButton('', seg, String(n), () => {
                quizPrefs.length = n;
                quizSaveStore('anatilQuizPrefs', quizPrefs);
                [...seg.children].forEach(c => c.setAttribute('aria-pressed', c === b));
            });
            b.setAttribute('aria-pressed', quizPrefs.length === n);
        });
        [['sound', 'Play the sound automatically'], ['auto', 'Go to the next question by itself'], ['latin', 'Latin letters under word answers']].forEach(([key, label]) => {
            const row = quizEl('label', 'qz-row', opts);
            quizEl('span', '', row, label);
            const check = quizEl('input', '', row);
            check.type = 'checkbox';
            check.checked = quizPrefs[key];
            check.onchange = () => { quizPrefs[key] = check.checked; quizSaveStore('anatilQuizPrefs', quizPrefs); };
        });
        quizButton('qz-reset', opts, 'Reset my stars', () => {
            if (!confirm('Erase all quiz stars on this device?')) return;
            quizStars = {};
            quizSaveStore('anatilQuizStars', quizStars);
            startQuiz();
        });
    }

    function quizBegin(topic, level) {
        const pool = quizPool(topic);
        const items = quizShuffle(pool).slice(0, Math.min(quizPrefs.length, pool.length));
        quizRound = { topic, level, pool, queue: items.map(item => ({ item, retry: false })), total: items.length,
            at: 0, right: 0, streak: 0, missed: [] };
        quizAsk();
    }

    function quizAsk() {
        const r = quizRound;
        if (r.at >= r.queue.length) return quizFinish();
        const box = quizClear();
        const { item, retry } = r.queue[r.at];
        const { topic, level } = r;
        quizLocked = false;

        const bar = quizEl('div', 'qz-bar', box);
        quizButton('qz-quit', bar, '✕', startQuiz).setAttribute('aria-label', 'Leave this round');
        const track = quizEl('div', 'qz-track', bar);
        quizEl('i', '', track).style.width = `${(r.at / r.queue.length) * 100}%`;
        quizEl('span', 'qz-count', bar, `${r.at + 1}/${r.queue.length}`);
        const sub = quizEl('div', 'qz-sub', box);
        quizEl('span', '', sub, `${QUIZ_TOPICS.find(t => t.id === topic).name} · ${QUIZ_LEVELS[level].name}${retry ? ' · try again' : ''}`);
        quizEl('span', '', sub, r.streak > 1 ? `🔥 ${r.streak} in a row` : '');

        const card = quizEl('div', 'qz-card', box);
        const ask = quizEl('div', 'qz-ask', card);
        const listenOnly = level === 2 && (topic === 'letter' || topic === 'picture');
        if (topic === 'pairs') quizEl('p', '', ask, `Listen. Which letter does the word start with? (${item.label})`);
        else if (topic === 'form') { quizEl('p', '', ask, 'Which letter has this middle shape?'); quizEl('div', 'qz-big uy-text', ask, item.med); }
        else if (topic === 'letter') quizEl('p', '', ask, listenOnly ? 'Listen. Which letter is it?' : `Which letter is “${item.uly}” (${item.ipa})?`);
        else if (topic === 'picture') { quizEl('div', 'qz-pic', ask, item.emoji); quizEl('p', '', ask, listenOnly ? 'Listen and pick the word.' : `Which word is “${item.en}”?`); }
        else quizEl('p', '', ask, `Which means “${item.en}”?`);
        const say = quizSpeaker(topic, item);
        quizSay = say;
        quizButton('qz-listen', ask, '🔊 Listen', say);

        let others;
        if (topic === 'pairs') others = [item.other];
        else {
            const seen = new Set([quizText(topic, item)]);
            const candidates = topic === 'form' ? ALPHABET : r.pool;
            others = quizShuffle(candidates).filter(c => !seen.has(quizText(topic, c)) && seen.add(quizText(topic, c)))
                .slice(0, QUIZ_LEVELS[level].choices - 1);
        }
        const answers = quizEl('div', `qz-answers${topic === 'sentence' ? ' qz-long' : ''}`, card);
        const feedback = quizEl('div', 'qz-feedback', card);
        feedback.setAttribute('aria-live', 'polite');
        const showLatin = quizPrefs.latin && !['letter', 'form', 'pairs'].includes(topic);
        quizShuffle([item, ...others]).forEach(choice => {
            const correct = quizText(topic, choice) === quizText(topic, item);
            const b = quizButton('qz-answer', answers, '', () => {
                if (quizLocked) return;
                quizLocked = true;
                [...answers.children].forEach(c => { c.disabled = true; if (c.dataset.correct) c.classList.add('right'); });
                if (correct) {
                    r.streak += 1;
                    if (!retry) r.right += 1;
                } else {
                    b.classList.add('wrong');
                    r.streak = 0;
                    if (!retry) {
                        r.missed.push(item);
                        r.queue.push({ item, retry: true });
                    }
                }
                feedback.className = `qz-feedback ${correct ? 'good' : 'bad'}`;
                const line = quizEl('p', '', feedback);
                quizEl('strong', '', line, correct ? 'توغرا! Correct' : 'Not quite');
                const answer = topic === 'pairs' ? `${item.word} (${item.wordUly}, ${item.en})`
                    : `${quizText(topic, item)} = ${quizLatin(topic, item)}${item.en ? `, ${item.en}` : ''}`;
                quizEl('span', '', line, answer);
                const next = () => { r.at += 1; quizAsk(); };
                const wait = correct && quizPrefs.auto;
                if (wait) quizTimer = setTimeout(next, 1300);
                else {
                    quizButton('qz-next', feedback, 'Next →', next);
                    if (!correct) say();
                }
            });
            if (correct) b.dataset.correct = '1';
            quizEl('span', 'uy-text', b, quizText(topic, choice)).dir = 'rtl';
            if (showLatin) quizEl('small', '', b, quizLatin(topic, choice));
        });
        if (quizPrefs.sound) playQuizSound();
    }

    function quizFinish() {
        const r = quizRound;
        const box = quizClear();
        const score = r.right / r.total;
        const stars = score === 1 ? 3 : score >= 0.8 ? 2 : score >= 0.5 ? 1 : 0;
        const key = `${r.topic}:${r.level}`;
        if (stars > (quizStars[key] || 0)) {
            quizStars[key] = stars;
            quizSaveStore('anatilQuizStars', quizStars);
        }
        const card = quizEl('div', 'qz-card qz-end', box);
        quizEl('div', 'qz-end-stars', card, quizStarText(stars));
        quizEl('h2', '', card, stars === 3 ? 'ئاپىرىن! Perfect!' : stars === 2 ? 'Very good!' : stars === 1 ? 'Good start' : 'Keep practicing');
        quizEl('p', '', card, `${r.right} of ${r.total} right on the first try`);
        if (r.missed.length) {
            quizEl('p', 'qz-hint', card, 'Tap to hear the ones you missed');
            const list = quizEl('div', 'qz-missed', card);
            r.missed.forEach(item => {
                const b = quizButton('', list, '', quizSpeaker(r.topic, item));
                quizEl('span', 'uy-text', b, quizText(r.topic, item)).dir = 'rtl';
                quizEl('small', '', b, quizLatin(r.topic, item));
            });
        }
        const actions = quizEl('div', 'qz-actions', card);
        if (r.level < 2 && quizUnlocked(r.topic, r.level + 1)) {
            quizButton('qz-next', actions, `Next level: ${QUIZ_LEVELS[r.level + 1].name} →`, () => quizBegin(r.topic, r.level + 1));
        }
        quizButton(actions.children.length ? 'qz-plain' : 'qz-next', actions, 'Play again', () => quizBegin(r.topic, r.level));
        quizButton('qz-plain', actions, 'All topics', startQuiz);
    }

    // Everyday Traditions & Words 12-Item Illustrated Deck (cropped hand-painted artwork from cultural-poster.jpg)
    const CULTURE_ITEMS = [
        { img: "assets/culture/items/doppa.webp", uy: "دوپپا", uly: "doppa", en: "Embroidered Hat" },
        { img: "assets/culture/items/rawap.webp", uy: "راۋاپ", uly: "rawap", en: "Rawap Lute" },
        { img: "assets/culture/items/nan.webp", uy: "نان", uly: "nan", en: "Naan Bread" },
        { img: "assets/culture/items/anar.webp", uy: "ئانار", uly: "anar", en: "Pomegranate" },
        { img: "assets/culture/items/dutar.webp", uy: "دۇتار", uly: "dutar", en: "Two-String Dutar" },
        { img: "assets/culture/items/aetlis.webp", uy: "ئەتلەس", uly: "etles", en: "Atlas Silk" },
        { img: "assets/culture/items/chaydan.webp", uy: "چايدان", uly: "chaydan", en: "Teapot" },
        { img: "assets/culture/items/badam.webp", uy: "بادام", uly: "badam", en: "Almond Motif" },
        { img: "assets/culture/items/chapan.webp", uy: "چاپان", uly: "chapan", en: "Traditional Robe" },
        { img: "assets/culture/items/dap.webp", uy: "داپ", uly: "dap", en: "Frame Drum" },
        { img: "assets/culture/items/polu.webp", uy: "پولۇ", uly: "polu", en: "Uyghur Pilaf" },
        { img: "assets/culture/items/samsa.webp", uy: "سامسا", uly: "samsa", en: "Baked Samsa" }
    ];

    function renderCultureDeck() {
        const grid = document.getElementById('culture-deck-grid');
        if (!grid) return;
        grid.innerHTML = '';
        CULTURE_ITEMS.forEach(item => {
            const card = document.createElement('div');
            card.className = 'kid-card';
            const slug = audioName(item.uly);
            card.onclick = () => playHybridAudio(`./audio/examples/${slug}.mp3`, item.uly);
            card.innerHTML = `
                <img class="culture-item-img" src="${item.img}" loading="lazy" alt="${item.en}">
                <div class="kid-uy uy-text">${formatUyghurHTML(item.uy)}</div>
                <div class="kid-uly">${item.uly}</div>
                <div class="kid-en">${item.en}</div>
            `;
            grid.appendChild(card);
        });
        scheduleHydrateSyllables();
    }

    // Theme Toggle (Warm Heritage vs Clean Focus) & Hero Art Toggle
    let currentTheme = localStorage.getItem('uyghurTheme') || 'heritage';
    let heroStorybook = false;
    let pendingCelebrationNext = null;

    function applyTheme(theme) {
        currentTheme = theme;
        if (theme === 'focus') {
            document.documentElement.setAttribute('data-theme', 'focus');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        const btn = document.getElementById('theme-toggle-btn');
        if (btn) btn.textContent = theme === 'focus' ? '✨ Clean Focus' : '🎨 Heritage';
        localStorage.setItem('uyghurTheme', theme);
        resizeCanvas();
        scheduleHydrateSyllables();
    }

    function toggleTheme() {
        applyTheme(currentTheme === 'focus' ? 'heritage' : 'focus');
    }

    const HERO_VIEWS = [
        { src: 'assets/culture/hero-family-supa.webp', nextLabel: '🏡 Courtyard View' },
        { src: 'assets/culture/hero-courtyard.webp', nextLabel: '📖 Storybook View' },
        { src: 'assets/culture/illustration-study.webp', nextLabel: '👨‍👩‍👧‍👦 Family View' }
    ];
    let heroViewIdx = 0;

    function toggleHeroArt() {
        heroViewIdx = (heroViewIdx + 1) % HERO_VIEWS.length;
        const img = document.getElementById('heritage-hero-img');
        const btn = document.getElementById('hero-art-btn');
        if (img) img.src = HERO_VIEWS[heroViewIdx].src;
        if (btn) btn.textContent = HERO_VIEWS[heroViewIdx].nextLabel;
    }

    // Full-screen gallery: first 3 entries match HERO_VIEWS order so the hero opens on the photo shown
    const GALLERY = [
        { src: 'assets/culture/hero-family-supa.webp', uy: 'سۇپادا بىللە ئوقۇش', en: 'Reading together as a family on the courtyard supa' },
        { src: 'assets/culture/hero-courtyard.webp', uy: 'ھويلىدا كىتاب ئوقۇش', en: 'A family reading in a sunlit courtyard' },
        { src: 'assets/culture/illustration-study.webp', uy: 'بىللە ئۆگىنىش', en: 'Children studying together (watercolor)' },
        { src: 'assets/culture/illustration-dance.webp', uy: 'بايرام ئۇسسۇلى', en: 'A festive dance celebration (watercolor)' },
        { src: 'assets/culture/kids-dance-photo.webp', uy: 'مۇزىكا ۋە ئۇسسۇل', en: 'Children dancing in the courtyard with a dap drum' },
        { src: 'assets/culture/kids-classroom.webp', uy: 'مەكتەپتە ئۆگىنىش', en: 'Children learning together around a table' }
    ];
    let lightboxIdx = 0;

    function renderPhotoGallery() {
        const el = document.getElementById('photo-gallery');
        if (!el) return;
        el.innerHTML = GALLERY.map((p, i) => `
            <button class="photo-thumb" type="button" onclick="openLightbox(${i})" title="${p.en}">
                <img src="${p.src}" loading="lazy" alt="${p.en}">
            </button>`).join('');
    }

    function showLightboxPhoto() {
        const p = GALLERY[lightboxIdx];
        const img = document.getElementById('lightbox-img');
        img.src = p.src;
        img.alt = p.en;
        document.getElementById('lightbox-caption').innerHTML =
            `<bdi class="uy-text" dir="rtl" lang="ug">${p.uy}</bdi>${p.en}`;
        document.getElementById('lightbox-counter').textContent = `${lightboxIdx + 1} / ${GALLERY.length}`;
    }

    function openLightbox(idx = 0) {
        lightboxIdx = ((idx % GALLERY.length) + GALLERY.length) % GALLERY.length;
        showLightboxPhoto();
        document.getElementById('lightbox').classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function openLightboxBySrc(src) {
        const idx = GALLERY.findIndex(p => p.src === src);
        openLightbox(idx >= 0 ? idx : 0);
    }

    function closeLightbox() {
        document.getElementById('lightbox').classList.remove('open');
        document.body.style.overflow = '';
    }

    function stepLightbox(delta) {
        lightboxIdx = (lightboxIdx + delta + GALLERY.length) % GALLERY.length;
        showLightboxPhoto();
    }

    document.addEventListener('keydown', (e) => {
        const lb = document.getElementById('lightbox');
        if (!lb || !lb.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowRight') stepLightbox(1);
        else if (e.key === 'ArrowLeft') stepLightbox(-1);
    });

    (function enableLightboxSwipe() {
        let startX = null;
        document.addEventListener('touchstart', (e) => {
            if (e.target.closest && e.target.closest('#lightbox')) startX = e.touches[0].clientX;
        }, { passive: true });
        document.addEventListener('touchend', (e) => {
            if (startX === null) return;
            const dx = e.changedTouches[0].clientX - startX;
            startX = null;
            if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
        }, { passive: true });
    })();

    function openCelebration(title, msg, onNext, nextLabel = 'Next →') {
        document.getElementById('celebration-title').textContent = title;
        document.getElementById('celebration-msg').textContent = msg;
        const nextBtn = document.getElementById('celebration-next-btn');
        nextBtn.textContent = nextLabel;
        pendingCelebrationNext = onNext || closeCelebration;
        document.getElementById('celebration-modal').classList.add('open');
    }

    function closeCelebration() {
        document.getElementById('celebration-modal').classList.remove('open');
    }

    function celebrationNextAction() {
        if (typeof pendingCelebrationNext === 'function') pendingCelebrationNext();
        else closeCelebration();
    }

    // Initialize App on Load
    window.onload = function () {
        applyTheme(currentTheme);
        changeVoice(currentVoice);
        toggleSpeed(speedMode);
        renderAlphabet();
        renderKidsTheme('family');
        renderPronouns();
        renderCultureDeck();
        renderPhotoGallery();
        updateQuickStrip();
        convertScripts();
        startQuiz();
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => scheduleHydrateSyllables());
        } else {
            scheduleHydrateSyllables();
        }
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
    };
