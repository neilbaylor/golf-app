"""v933 MUSIC (Neil 13 Dec): menu music made by Neil in Suno, cut and levelled here (all at -16 LUFS, AAC 96k, in src/music/).
  home         Tournament Swing: home screen + multiplayer lobby; the song from its start, fading out at 2:09, 1 s, again
  tour         Season Underway: a 58.7 s seamless loop (tour hub, money list, Trophy Room, boards, payday, finale)
  bed          Soft Groove: a 56.7 s seamless loop under Chip & Fern (booth, interview), quieter
  peach        Spring Major: The Peach intro, then quieter under its booth and interview; the whole song, 1.5 s, again
  stings       payday (Prize Time end), board (Final Chord end, the final leaderboard), moneyleader (Victory Fanfare),
               seasonover (A Calm, Hopeful End); the music ducks under them
No music on the course. Music follows the sound switch (Neil: "yes") and the phone's silent switch, like every game sound,
and starts on the first tap (no page may play sound before one). Loops are decoded (32 kHz, to keep memory down) and played
gapless; each loop file carries 0.5 s of its own end before its start and 1 s of its start after its end, so the loop points
are seamless whatever an AAC decoder does with its priming samples. Songs stream through one <audio> element routed into
the game's audio context (no 30-50 MB decoded buffer). The build hashes src/music/<n>.m4a into music/<n>.<hash>.m4a
(cache forever; the page names them in window.__MUS); the service worker keeps a track once it has played.
MUSIC = null turns all of it off. Run from the repo root: python3 tools/patches/v933_music.py"""
import re, pathlib, json
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue # already applied (b may contain a)
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)

# ---- build: hash the music too ----
edit('tools/build.py', [
("HASHED = re.compile(r'^([a-z0-9-]+)\\.[0-9a-f]{10}\\.js$')",
 "HASHED = re.compile(r'^([a-z0-9-]+)\\.[0-9a-f]{10}\\.js$')\nMUSIC = re.compile(r'^([a-z0-9-]+)\\.[0-9a-f]{10}\\.m4a$') # v933: src/music/<n>.m4a -> music/<n>.<hash>.m4a, named in the page as %%music/<n>%%"),
("    left = re.findall(r'%%[a-z0-9-]+%%', page)",
 "    mus = {}\n    mdir = os.path.join(SRC, 'music')\n    for fn in sorted(os.listdir(mdir)) if os.path.isdir(mdir) else []:\n        if not fn.endswith('.m4a'): continue\n        name = fn[:-4]; data = open(os.path.join(mdir, fn), 'rb').read(); h = hashlib.sha256(data).hexdigest()[:10]\n        mus[f'{name}.{h}.m4a'] = data; page = page.replace(f'%%music/{name}%%', f'music/{name}.{h}.m4a')\n    assert not re.findall(r'%%music/[a-z0-9-]+%%', page), 'unknown music names in src/index.html'\n    left = re.findall(r'%%[a-z0-9-]+%%', page)"),
("    if check: print('build check ok:', len(used), 'files'); return",
 "    mused = set(re.findall(r'music/([a-z0-9-]+\\.[0-9a-f]{10}\\.m4a)', page)); assert not (mused - set(mus)), mused - set(mus)\n    if check: print('build check ok:', len(used), 'files,', len(mused), 'music'); return\n    md = os.path.join(ROOT, 'music'); os.makedirs(md, exist_ok=True)\n    for k in mused:\n        p = os.path.join(md, k)\n        if not os.path.exists(p): open(p, 'wb').write(mus[k])\n    for f in os.listdir(md):\n        if MUSIC.match(f) and f not in mused: os.remove(os.path.join(md, f))"),
])

# ---- page: the music names ----
edit('src/index.html', [
("<script>/* SPLIT loader: starts every download at once;",
 "<script>window.__MUS = { home: '%%music/home%%', tour: '%%music/tour%%', bed: '%%music/bed%%', peach: '%%music/peach%%', payday: '%%music/payday%%', board: '%%music/board%%', moneyleader: '%%music/moneyleader%%', seasonover: '%%music/seasonover%%' }; /* v933 MUSIC: the hashed track names (gm-scenery's SND plays them) */</script>\n<script>/* SPLIT loader: starts every download at once;"),
])

# ---- server: serve /music/*.m4a (cache forever, never compressed) ----
edit('server.js', [
("if (SPLIT_FILES) for (const n of fs.readdirSync(__dirname)) if (HASHED.test('/' + n)) files['/' + n] = [fs.readFileSync(path.join(__dirname, n)), 'text/javascript; charset=utf-8'];",
 "if (SPLIT_FILES) for (const n of fs.readdirSync(__dirname)) if (HASHED.test('/' + n)) files['/' + n] = [fs.readFileSync(path.join(__dirname, n)), 'text/javascript; charset=utf-8'];\nconst MUSIC_RX = /^\\/music\\/[a-z0-9-]+\\.[0-9a-f]{10}\\.m4a$/; /* v933 MUSIC: the menu music (build.py's hashed names): cache forever, sent as is (AAC doesn't compress) */\nif (fs.existsSync(path.join(__dirname, 'music'))) for (const n of fs.readdirSync(path.join(__dirname, 'music'))) if (MUSIC_RX.test('/music/' + n)) files['/music/' + n] = [fs.readFileSync(path.join(__dirname, 'music', n)), 'audio/mp4'];"),
("const c = cache[k] = { buf, type, gz: zlib.gzipSync(buf, { level: 9 }),",
 "const raw = type === 'audio/mp4'; /* (v933: music is sent as is) */ const c = cache[k] = { buf, type, gz: raw ? null : zlib.gzipSync(buf, { level: 9 }),"),
("  if (BR_ASYNC && type !== 'image/png') zlib.brotliCompress(",
 "  if (BR_ASYNC && type !== 'image/png' && !raw) zlib.brotliCompress("),
("SPLIT_FILES && HASHED.test(url) ? 'public, max-age=31536000, immutable'",
 "(SPLIT_FILES && HASHED.test(url)) || MUSIC_RX.test(url) ? 'public, max-age=31536000, immutable'"),
("  if (req.headers['if-none-match'] === f.etag) { res.writeHead(304, h); return res.end(); }",
 "  if (req.headers['if-none-match'] === f.etag) { res.writeHead(304, h); return res.end(); }\n  if (f.type === 'audio/mp4') { h['Accept-Ranges'] = 'bytes'; const m = /^bytes=(\\d*)-(\\d*)$/.exec(req.headers.range || ''); if (m) { const len = f.buf.length, a = m[1] === '' ? len - +m[2] : +m[1], b = m[1] === '' || m[2] === '' ? len - 1 : Math.min(+m[2], len - 1); /* v933: Safari's <audio> asks for byte ranges */\n    if (!(a >= 0 && a <= b)) { res.writeHead(416, { 'Content-Range': `bytes */${len}` }); return res.end(); } h['Content-Range'] = `bytes ${a}-${b}/${len}`; h['Content-Length'] = b - a + 1; res.writeHead(206, h); return res.end(req.method === 'HEAD' ? undefined : f.buf.subarray(a, b + 1)); } }"),
("const ae = req.headers['accept-encoding'] || '', pngish = f.type === 'image/png';",
 "const ae = req.headers['accept-encoding'] || '', pngish = f.type === 'image/png' || f.type === 'audio/mp4';"),
])

# ---- service worker: keep a track once it has been fetched; drop ones the page no longer names ----
edit('sw.js', [
("self.addEventListener('install', () => self.skipWaiting());",
 "const MUS = /^\\/music\\/[a-z0-9-]+\\.[0-9a-f]{10}\\.m4a$/, MUSN = /music\\/[a-z0-9-]+\\.[0-9a-f]{10}\\.m4a/g; /* v933 MUSIC: kept once played (never fetched ahead) */\nself.addEventListener('install', () => self.skipWaiting());"),
("  for (const q of await c.keys()) { const p = new URL(q.url).pathname; if (HASHED.test(p) && !keep.has(p.slice(1))) await c.delete(q); }",
 "  const mkeep = new Set(text.match(MUSN) || []); for (const q of await c.keys()) { const p = new URL(q.url).pathname; if (HASHED.test(p) && !keep.has(p.slice(1))) await c.delete(q); else if (MUS.test(p) && !mkeep.has(p.slice(1))) await c.delete(q); }"),
("    if (HASHED.test(u.pathname)) { e.respondWith(keepFirst(u.origin + u.pathname)); return; }",
 "    if (MUS.test(u.pathname)) { const full = u.origin + u.pathname, rg = q.headers.get('range'); if (!rg) { e.respondWith(keepFirst(full)); return; } /* v933 MUSIC: the loops and stings (fetch) are kept; the songs' <audio> asks for byte ranges: served from the kept copy, else the network (and the whole file kept for next time) */\n      e.respondWith((async () => { const hit = await (await caches.open(CACHE)).match(full, IV); if (!hit) { e.waitUntil(keepFirst(full).catch(() => {})); return fetch(q); }\n        const buf = await hit.arrayBuffer(), len = buf.byteLength, m = /bytes=(\\d*)-(\\d*)/.exec(rg) || ['', '0', '']; const a = m[1] === '' ? Math.max(0, len - +m[2]) : +m[1], b = m[1] === '' || m[2] === '' ? len - 1 : Math.min(+m[2], len - 1);\n        return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Content-Range': `bytes ${a}-${b}/${len}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } }); })()); return; }\n    if (HASHED.test(u.pathname)) { e.respondWith(keepFirst(u.origin + u.pathname)); return; }"),
])

# ---- game: the config ----
info = json.loads((R / 'tools' / 'music_info.json').read_text())
edit('src/js/gm-shot.js', [
("const SND_TPTV = { v: .5 };",
 "const MUSIC = { v: .3, fade: .9, duck: .3, rate: 32000, /* v933 MUSIC (Neil 13 Dec): v the music's level under the game's sounds; fade s between tracks; duck the music's share under a sting; rate Hz the loops decode at; null = no music */\n  T: { home: { k: 'song', gap: 1, v: 1 }, peach: { k: 'song', gap: 1.5, v: 1 }, tour: { k: 'loop', pre: .5, L: %s, v: 1 }, bed: { k: 'loop', pre: .5, L: %s, v: .6 } }, /* (bed: under the voices) */\n  S: { payday: 1, board: 1, moneyleader: 1, seasonover: 1 } };\nconst SND_TPTV = { v: .5 };" % (info['tour']['L'], info['bed']['L'])),
])

# ---- game: the player (in SND, beside the context it shares) ----
MUS_CODE = r"""  /* ---------- MUSIC (v933): menu music; songs stream through one <audio> element, loops are decoded and loop gapless ---------- */
  let musG = null, musCur = null, musEl = null, musElN = null, musOwn = null, musIV = 0; const musBuf = {}, musLd = {};
  const musUrl = n => { const m = window.__MUS; return m && m[n] && !/%%/.test(m[n]) ? m[n] : null; };
  function musOut() { if (!musG) { musG = ac.createGain(); musG.gain.value = MUSIC.v; musG.connect(ac.destination); } return musG; }
  function musPick() { if (!MUSIC || !on || !ac || !armed || document.hidden) return null; try { if (document.documentElement.classList.contains('seaOpen')) return window.__seaMus || null; if (MENU.on) return 'home'; } catch (e) {} return null; }
  function musRamp(g, to, sec) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(to, t + sec); }
  function musDrop(m, now) { if (!m || m.dead) return; m.dead = true; clearTimeout(m.to); const f = now ? .05 : MUSIC.fade; try { musRamp(m.g, 0, f); } catch (e) {}
    setTimeout(() => { try { if (m.src) { m.src.onended = null; m.src.stop(); } if (m.el && musOwn === m) { m.el.pause(); musOwn = null; } m.g.disconnect(); } catch (e) {} }, f * 1000 + 60); }
  function musPlay(m) { try { const p = m.el.play(); if (p && p.catch) p.catch(() => { m.blocked = true; }); } catch (e) { m.blocked = true; } }
  function musSong(n, T) { const url = musUrl(n); if (!url) return null;
    if (!musEl) { try { musEl = new Audio(); musEl.preload = 'auto'; musEl.setAttribute('playsinline', ''); musElN = ac.createMediaElementSource(musEl); } catch (e) { musEl = null; return null; } }
    if (musOwn) { const o = musOwn; musOwn = null; musDrop(o, true); } /* (one element: a song still fading out stops at once) */
    const g = ac.createGain(); g.gain.value = T.v; g.connect(musOut()); try { musElN.disconnect(); } catch (e) {} musElN.connect(g);
    const m = { n, g, el: musEl }; musOwn = m; if (musEl.getAttribute('src') !== url) musEl.src = url; else try { musEl.currentTime = 0; } catch (e) {}
    musEl.onended = () => { if (m.dead || musOwn !== m) return; m.to = setTimeout(() => { if (m.dead || musOwn !== m) return; try { musEl.currentTime = 0; } catch (e) {} musPlay(m); }, T.gap * 1000); };
    musPlay(m); return m; }
  function musGet(n) { if (musBuf[n]) return Promise.resolve(musBuf[n]); if (musLd[n]) return musLd[n]; const url = musUrl(n); if (!url) return Promise.resolve(null);
    return (musLd[n] = (async () => { try { const a = await (await fetch(url)).arrayBuffer(); let dc = ac; try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (O && MUSIC.rate) dc = new O(2, 1, MUSIC.rate); } catch (e) {}
      const b = await new Promise((ok, no) => { const r = dc.decodeAudioData(a, ok, no); if (r && r.then) r.then(ok, no); }); musBuf[n] = b; return b; } catch (e) { return null; } finally { delete musLd[n]; } })()); }
  function musLoop(n, T) { const g = ac.createGain(); g.gain.value = 0; g.connect(musOut()); const m = { n, g };
    musGet(n).then(b => { if (!b || m.dead || !ac) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const off = b.duration - (T.pre + T.L + 1) > .012 ? 1024 / 48000 : 0; /* (a decoder that keeps the AAC priming: the loop points move with it; the file's 0.5 s / 1 s margins keep the seam right either way) */
      s.loopStart = T.pre + off; s.loopEnd = T.pre + T.L + off; s.connect(g); s.start(ac.currentTime + .02, s.loopStart); m.src = s; musRamp(g, T.v, .8); });
    return m; }
  function musTick() { if (!MUSIC || !ac) return; const want = musPick(), cur = musCur && !musCur.dead ? musCur.n : null;
    if (want === cur) { if (musCur && musCur.blocked) { musCur.blocked = false; musPlay(musCur); } return; } /* (blocked: tried again on the next tap, inside its gesture) */
    if (want && ac.state !== 'running') ac.resume().catch(() => {}); /* (the birds' idle sleep may have put the context to sleep) */
    musDrop(musCur); musCur = null; if (!want || MUSIC.T[want].k === 'song') for (const k in musBuf) if (MUSIC.T[k]) delete musBuf[k]; /* (the tour's loops stay decoded while the tour is open, and go when it closes) */
    const T = want && MUSIC.T[want]; if (!T) return; musCur = T.k === 'song' ? musSong(want, T) : musLoop(want, T);
    if (want === 'tour') for (const k in MUSIC.S) musGet(k); } /* (the stings are small: fetched with the tour's music so they play on time) */
  function musSting(n) { if (!MUSIC || !MUSIC.S[n] || !on || !ac || !armed || document.hidden) return; musGet(n).then(b => { if (!b || !on || document.hidden) return;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = MUSIC.v * MUSIC.S[n]; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + .02);
    if (musG) { musRamp(musG, MUSIC.v * MUSIC.duck, .15); const t = ac.currentTime + b.duration - .6; musG.gain.setValueAtTime(MUSIC.v * MUSIC.duck, Math.max(t, ac.currentTime + .2)); musG.gain.linearRampToValueAtTime(MUSIC.v, Math.max(t, ac.currentTime + .2) + 1.2); }
    s.onended = () => { try { g.disconnect(); } catch (e) {} }; }); }
  /* ---------- live context ---------- */"""
edit('src/js/gm-scenery.js', [
("  /* ---------- live context ---------- */\n  let armed = false;", MUS_CODE + "\n  let armed = false;"),
("        if (SND_BIRDS) birdTO = setTimeout(birdTick, 2500);",
 "        if (MUSIC && !musIV) musIV = setInterval(musTick, 500); /* v933 MUSIC: which track the screen wants (a few comparisons, twice a second) */\n        if (SND_BIRDS) birdTO = setTimeout(birdTick, 2500);"),
("      if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});\n    } catch (e) { ac = null; }",
 "      if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});\n      if (MUSIC) musTick(); /* (inside the tap: the first song starts in its gesture) */\n    } catch (e) { ac = null; }"),
("    set(v) { on = !!v && SOUND; store.set('sound', on); if (on) unlock(); else if (ac) { try { ac.suspend().catch(() => {}); } catch (e) {} } },",
 "    set(v) { on = !!v && SOUND; store.set('sound', on); if (on) unlock(); else if (ac) { try { musDrop(musCur, true); musCur = null; ac.suspend().catch(() => {}); } catch (e) {} } },\n    mus() { try { musTick(); } catch (e) {} }, sting(n) { try { musSting(n); } catch (e) {} }, get musNow() { return musCur && !musCur.dead ? musCur.n + (musCur.blocked ? ':blocked' : '') + (musCur.src || (musCur.el && !musCur.el.paused) ? '' : ':waiting') : null; }, /* v933 MUSIC: a screen changed; a sting; what's playing (for tests) */"),
("    } else if (!live && ac.state === 'running' && performance.now() - last > 6000) ac.suspend().catch(() => {}); /* nothing to play: let the audio hardware sleep */",
 "    } else if (!live && !(MUSIC && musCur && !musCur.dead) && ac.state === 'running' && performance.now() - last > 6000) ac.suspend().catch(() => {}); /* nothing to play: let the audio hardware sleep (v933: not while music plays) */"),
("  document.addEventListener('visibilitychange', () => { if (!ac || !armed) return; try { if (document.hidden) ac.suspend().catch(() => {}); else if (on && playing()) ac.resume().catch(() => {}); } catch (e) {} });",
 "  document.addEventListener('visibilitychange', () => { if (!ac || !armed) return; try { if (document.hidden) { if (MUSIC) { musDrop(musCur, true); musCur = null; } ac.suspend().catch(() => {}); } else if (on && (playing() || (MUSIC && musPick()))) { ac.resume().catch(() => {}); if (MUSIC) musTick(); } } catch (e) {} }); /* (v933: the music stops when the app is hidden and starts again when it's back) */"),
])

# ---- Season: which track each screen wants, and the stings ----
edit('src/js/season.js', [
("function showScr(h) { mount(); clearTimeout(talkTO);",
 "let musNext = 'tour', musSt = null; /* v933 MUSIC: the track the next screen wants, and a sting for it */\nfunction seaMus() { try { window.__seaMus = musNext; if (typeof SND !== 'undefined' && SND.mus) { SND.mus(); if (musSt) SND.sting(musSt); } } catch (e) {} musSt = null; musNext = 'tour'; }\nconst musTalk = () => { try { return ev(S.f ? S.f.ev : S.ev).major ? 'peach' : 'bed'; } catch (e) { return 'bed'; } }; /* (Neil 13 Dec: Spring Major under The Peach's booth and interview) */\nfunction showScr(h) { mount(); clearTimeout(talkTO); seaMus();"),
("  nav = null; showScr(teeing(day));", "  nav = null; musNext = null; showScr(teeing(day));"),
("function scrBooth(day) {", "function scrBooth(day) { musNext = musTalk();"),
("function scrPeach() {", "function scrPeach() { musNext = 'peach';"),
("function scrBoard(fin) {", "function scrBoard(fin) { if (fin) musSt = 'board';"),
("function scrInterview(qi) {", "function scrInterview(qi) { musNext = musTalk();"),
("function scrPayday() {", "function scrPayday() { musSt = 'payday';"),
("  seasonClose(); const h = S.hist[0], P = h.podium, mine = h.title,", "  seasonClose(); const h = S.hist[0], P = h.podium, mine = h.title; musSt = mine ? 'moneyleader' : 'seasonover'; const"),
("function close() { if (!root) return; clearTimeout(talkTO); root.hidden = true; root.innerHTML = ''; document.documentElement.classList.remove('seaOpen'); }",
 "function close() { if (!root) return; clearTimeout(talkTO); root.hidden = true; root.innerHTML = ''; document.documentElement.classList.remove('seaOpen'); try { if (typeof SND !== 'undefined' && SND.mus) SND.mus(); } catch (e) {} }"),
])

# ---- notes ----
edit('CLAUDE.md', [
("And (Neil 13 Dec, v932) a quiet broadcast blip when Season's TPTV ticker slides in (SND_TPTV, sound_v1_tptv.py).",
 "And (Neil 13 Dec, v932) a quiet broadcast blip when Season's TPTV ticker slides in (SND_TPTV, sound_v1_tptv.py). Music (Neil 13 Dec, v933, `MUSIC` in gm-shot, player in gm-scenery's SND, patch v933_music.py): menu screens only, never on the course: Tournament Swing on home + MP lobby (from its start, fades at 2:09, again), Season's tour loop, Soft Groove under the booth/interview (Spring Major for The Peach), stings for payday / final board / finale. Follows the sound switch. Tracks are Neil's Suno songs, cut and levelled to -16 LUFS in `src/music/` (build hashes them into `music/`)."),
])

f = R / 'src' / 'index.html'; s = f.read_text()
B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 933: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v933'"); f.write_text(s)
print('v933: music; BUILD v933')
