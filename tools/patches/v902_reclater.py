# v902 (Neil 12 Dec 14:31, "Yes do it"): REC_LATER - a course record set offline still reaches the board.
#  - The phone keeps a spare round token (localStorage tp_rec_sp), fetched quietly whenever it's online. A round's first tee uses the spare
#    (or the token of rounds still waiting to go up), so a round started offline is still timed against a real server token.
#  - A finished top-3 round is signed and queued on the phone (tp_rec_q), and the queue goes up when the game is online:
#    at once when it can, else on the next launch, when the phone comes back online, or when the game comes back to the foreground.
#  - One token covers up to 10 rounds sent in one go: the server checks each round took real time (5 s a hole, 15 s a hole overall),
#    that the rounds don't overlap, and that the last one ended before the score was sent (all measured from the token's issue time).
#  - Tokens are kept on disk next to records.json (rec_tokens.json), so a deploy no longer drops the tokens of rounds in progress.
#    Spare tokens last 7 days; the old course-bound tokens (older cached clients) keep their 12 h.
#  - The record card says "You're offline. It'll go on the board when you're back online." while there's no connection.
#  - A score that went up later shows a short note in the toast pill: "Your 34 is on the Peach National board (2nd)" (the best one, if several).
# false = as v901 (REC_LATER in gm-home; the server keeps both ways).
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; R = ROOT / 'src'

def sub(path, pairs):
    f = path; s = f.read_text()
    for old, new, n in pairs:
        assert s.count(old) == n, (path.name, old[:80], s.count(old))
        s = s.replace(old, new)
    f.write_text(s)

# ---------------- server ----------------
sub(ROOT / 'server.js', [
("   Rate limits per address: 60 rounds and 30 scores an hour. ROLLBACK: REC_ON = false -> no /api/rec routes */",
 "   Rate limits per address: 60 rounds and 30 scores an hour. ROLLBACK: REC_ON = false -> no /api/rec routes\n"
 "   REC_LATER (v902, Neil 12 Dec): a spare token ({ spare: 1 }, no course) lives 7 days and is kept on disk (rec_tokens.json beside records.json, so a deploy\n"
 "   keeps every token); one spare covers up to 10 rounds sent together ({ id, r: [{ c, f, g, n, a, h, sig }] }, a = the round's start in ms since the token):\n"
 "   each round at least 5 s a hole and 15 s a hole overall, no round starting before the last one ended, the last ending before now; dated by when it was played. */", 1),
("const recToday = () => {", "const recDay = ms => { try { return new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/Toronto' }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } };\nconst recToday = () => {", 1),
("const REC_TOK = new Map(), REC_RATE = new Map();",
 "const REC_TOK = new Map(), REC_RATE = new Map();\n"
 "const REC_TTL = 7 * 864e5, REC_MAXR = 10, REC_TOK_FILE = path.join(REC_DIR, 'rec_tokens.json'), recLife = t => (t.c ? 12 * 3600e3 : REC_TTL); /* REC_LATER (v902) */\n"
 "let recTokT = null; const recTokSave = () => { if (recTokT) return; recTokT = setTimeout(() => { recTokT = null; try { fs.mkdirSync(REC_DIR, { recursive: true }); const tmp = REC_TOK_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify([...REC_TOK])); fs.renameSync(tmp, REC_TOK_FILE); } catch (e) { console.error('[rec] token save failed:', e.message); } }, 1000); };\n"
 "try { const now = Date.now(); for (const [k, t] of JSON.parse(fs.readFileSync(REC_TOK_FILE, 'utf8'))) if (t && typeof t.k === 'string' && now - t.t0 < recLife(t)) REC_TOK.set(k, t); console.log('[rec] tokens kept:', REC_TOK.size); } catch (e) {}", 1),
("for (const [k, t] of REC_TOK) if (now - t.t0 > 12 * 3600e3) REC_TOK.delete(k);", "let tk = 0; for (const [k, t] of REC_TOK) if (now - t.t0 > recLife(t)) { REC_TOK.delete(k); tk++; } if (tk) recTokSave();", 1),
("req.on('data', d => { n += d.length; if (n > 4096) req.destroy(); else ch.push(d); });\n  req.on('end', () => { if (n > 4096) return;",
 "req.on('data', d => { n += d.length; if (n > 32768) req.destroy(); else ch.push(d); }); /* (v902: room for 10 queued rounds) */\n  req.on('end', () => { if (n > 32768) return;", 1),
("    if (url === '/api/rec/start') { const c = q.c, f = q.f; if (typeof c !== 'string' || typeof f !== 'string' || !REC_PAR[c] || !REC_PAR[c][f]) return recJson(res, 400, { err: 'course' });",
 "    if (url === '/api/rec/start') { const sp = q.spare === 1, c = q.c, f = q.f; if (!sp && (typeof c !== 'string' || typeof f !== 'string' || !REC_PAR[c] || !REC_PAR[c][f])) return recJson(res, 400, { err: 'course' }); /* REC_LATER: a spare has no course */", 1),
("REC_TOK.set(id, { c, f, k, t0: Date.now() }); return recJson(res, 200, { id, k }); }",
 "REC_TOK.set(id, sp ? { k, t0: Date.now() } : { c, f, k, t0: Date.now() }); while (REC_TOK.size > 50000) REC_TOK.delete(REC_TOK.keys().next().value); recTokSave(); return recJson(res, 200, { id, k }); }", 1),
("    const t = typeof q.id === 'string' && REC_TOK.get(q.id); if (!t) return no('token'); REC_TOK.delete(q.id); /* one try a round */",
 "    const t = typeof q.id === 'string' && REC_TOK.get(q.id); if (!t) return no('token'); REC_TOK.delete(q.id); recTokSave(); /* one try a round (REC_LATER: one send a token) */\n"
 "    if (Array.isArray(q.r)) { /* REC_LATER: the rounds queued on a phone under one token, in the order played */\n"
 "      if (t.c || !q.r.length || q.r.length > REC_MAXR) return no('shape'); if (Date.now() - t.t0 > REC_TTL) return no('old token');\n"
 "      let end = 0, ch = false; const ranks = [];\n"
 "      for (const x of q.r) { const v = recRound(t, q.id, x, end); if (v.err) { console.log('[rec] refused:', v.err); ranks.push(null); continue; } end = v.end;\n"
 "        const L = REC_B[v.c][v.f], pos = L.filter(e => e.s <= v.tot).length; if (pos >= 3) { ranks.push(null); continue; }\n"
 "        L.splice(pos, 0, { n: v.nm, g: v.g, s: v.tot, d: v.d }); if (L.length > 3) L.length = 3; ch = true; ranks.push(pos + 1); console.log('[rec]', v.c, v.f, v.tot, v.nm, v.g, '-> #' + (pos + 1), v.late ? '(sent later)' : ''); }\n"
 "      if (ch) recSave(); return recJson(res, 200, { ok: true, ranks, b: REC_B }); }", 1),
("function recApi(req, res, url) {",
 "function recRound(t, id, x, end) { /* REC_LATER: one queued round's checks (as a single round's, from its own start a) */\n"
 "  if (!x || typeof x !== 'object') return { err: 'shape' }; const { c, f, h, a } = x; if (typeof c !== 'string' || typeof f !== 'string' || !REC_PAR[c] || !REC_PAR[c][f]) return { err: 'course' };\n"
 "  const need = f === '18' ? 18 : 9; if (!Array.isArray(h) || h.length !== need || !Number.isInteger(a) || a < 0) return { err: 'shape' }; if (!REC_FAST && a < end) return { err: 'overlap' };\n"
 "  const ns = new Set(); let prev = a, tot = 0;\n"
 "  for (const y of h) { if (!Array.isArray(y) || y.length !== 3) return { err: 'hole' }; const [hn, st, dt] = y;\n"
 "    if (!Number.isInteger(hn) || hn < 1 || hn > 18 || ns.has(hn) || !Number.isInteger(st) || st < 1 || st > 15 || !Number.isInteger(dt)) return { err: 'hole' };\n"
 "    if (!REC_FAST && dt - prev < 5000) return { err: 'fast hole' }; ns.add(hn); prev = dt; tot += st; }\n"
 "  const now = Date.now(); if (!REC_FAST && (prev > now - t.t0 + 3000 || prev - a < need * 15000)) return { err: 'timing' };\n"
 "  if (tot < REC_PAR[c][f] - (need === 18 ? 18 : 10)) return { err: 'implausible' };\n"
 "  const g = typeof x.g === 'string' ? x.g : ''; if (!/^[a-z]{2,12}$/.test(g)) return { err: 'golfer' };\n"
 "  const raw = typeof x.n === 'string' ? x.n : '', nm = recName(raw); if (!nm) return { err: 'name' };\n"
 "  const want = crypto.createHmac('sha256', Buffer.from(t.k, 'hex')).update([id, c, f, g, raw, a, h.map(y => y.join('.')).join(',')].join('|')).digest('hex');\n"
 "  if (typeof x.sig !== 'string' || x.sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(x.sig), Buffer.from(want))) return { err: 'signature' };\n"
 "  return { c, f, g, nm, tot, end: prev, d: recDay(Math.min(now, t.t0 + prev)), late: now - (t.t0 + prev) > 120e3 }; }\n"
 "function recApi(req, res, url) {", 1),
])

# ---------------- client ----------------
H = R / 'js/gm-home.js'
sub(H, [
("const REC_ON = true, REC_MID = true,", "const REC_LATER = true; /* REC_LATER (v902, Neil 12 Dec): a record set offline still reaches the board: the phone keeps a spare round token (tp_rec_sp) for a first tee with no connection, and finished top-3 rounds wait on the phone (tp_rec_q) until it's online (up to 10 rounds on one token, sent together). false = as v901 */\nconst REC_ON = true, REC_MID = true,", 1),
("  const keepB = j => { if (j && j.b) { B = j.b; try { localStorage.setItem('tp_rec_b', JSON.stringify(B)); } catch (e) {} } };",
 "  const keepB = j => { if (j && j.b) { B = j.b; try { localStorage.setItem('tp_rec_b', JSON.stringify(B)); } catch (e) {} } };\n"
 "  /* REC_LATER (v902): ls(k) reads, ls(k, v) writes (null removes); SP: the spare token { id, k, at }; Q: [{ id, k, at, r: [round...] }], oldest first */\n"
 "  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };\n"
 "  const SPK = 'tp_rec_sp', QK = 'tp_rec_q', TTL = 6 * 864e5, JH = { 'Content-Type': 'application/json' }; let spBusy = false, qBusy = false;\n"
 "  const fresh = t => !!(t && t.id && t.k && Date.now() - t.at < TTL);\n"
 "  function spare() { if (!REC_LATER || spBusy || fresh(ls(SPK))) return; spBusy = true; /* one spare token kept on the phone, fetched quietly when online */\n"
 "    fetch('/api/rec/start', { method: 'POST', headers: JH, body: JSON.stringify({ spare: 1 }) }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.id && j.k) ls(SPK, { id: j.id, k: j.k, at: Date.now() }); }).catch(() => {}).then(() => { spBusy = false; }); }\n"
 "  function pick() { const s = ls(SPK); if (fresh(s)) { ls(SPK, null); return s; } const Q = ls(QK) || [], b = Q[Q.length - 1]; return b && fresh(b) && b.r.length < 10 ? { id: b.id, k: b.k, at: b.at } : null; } /* a first tee's token: the spare, else the token of rounds still waiting */\n"
 "  function told(b, ranks) { try { const late = b.r.map((x, i) => ranks && ranks[i] && Date.now() - x.e > 90e3 ? x : null).filter(Boolean), x = late.reduce((p, q) => (ranks[b.r.indexOf(q)] < ranks[b.r.indexOf(p)] ? q : p), late[0]); /* (the best of them) */ const T = document.getElementById('mpToast'); if (!x || !T) return; const nm = (typeof CSEL_NAME !== 'undefined' && CSEL_NAME[x.c]) || (COURSES.find(c => c.id === x.c) || COURSE_DEF[x.c] || {}).name || ''; T.textContent = `Your ${x.tot} is on the ${nm} board (${MED[ranks[b.r.indexOf(x)] - 1]})`; T.hidden = false; T.classList.remove('go'); void T.offsetWidth; T.classList.add('go'); clearTimeout(T._t); T._t = setTimeout(() => { T.hidden = true; }, 3600); } catch (e) {} } /* (the room toast's pill) */ /* a score that went up later: a short note */\n"
 "  function send() { if (!REC_LATER || qBusy) return; const Q = ls(QK) || [], b = Q.find(x => !(st && st.id === x.id)); if (!b) return; qBusy = true; let again = false; /* the oldest batch whose token isn't the round in play's */\n"
 "    fetch('/api/rec/submit', { method: 'POST', headers: JH, body: JSON.stringify({ id: b.id, r: b.r.map(x => ({ c: x.c, f: x.f, g: x.g, n: x.n, a: x.a, h: x.h, sig: x.sig })) }), keepalive: true })\n"
 "      .then(r => r.status === 400 ? {} : r.ok ? r.json() : null).then(j => { if (!j) return; const Q2 = (ls(QK) || []).filter(x => x.id !== b.id); ls(QK, Q2.length ? Q2 : null); if (j.ok) { keepB(j); relist(); told(b, j.ranks); } again = Q2.length > 0; })\n"
 "      .catch(() => {}).then(() => { qBusy = false; if (again) send(); }); } /* (a 400 is final: that batch is dropped; offline, 429 or a server error: it waits) */\n"
 "  function offNote() { const n = document.querySelector('#resCard .recOff'); if (n) n.hidden = navigator.onLine !== false; }\n"
 "  if (REC_LATER) { addEventListener('online', () => { spare(); send(); offNote(); }); addEventListener('offline', offNote); document.addEventListener('visibilitychange', () => { if (!document.hidden) { spare(); send(); } }); }", 1),
("  function load() { if (!REC_ON) return; fetch('/api/rec', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.b) return; keepB(j); relist(); }).catch(() => {}); }",
 "  function load() { if (!REC_ON) return; fetch('/api/rec', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.b) return; keepB(j); relist(); if (REC_LATER) { spare(); send(); } }).catch(() => {}); }", 1),
("    if (HOLE_N === NINE.first(c) && !(ROUND.holes || []).length) { const s0 = st = { c, f, h: [], id: null }; save();\n"
 "      fetch('/api/rec/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ c, f }) }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.id && st === s0) { s0.id = j.id; s0.k = j.k; s0.at = Date.now(); save(); } }).catch(() => {}); return; }",
 "    if (HOLE_N === NINE.first(c) && !(ROUND.holes || []).length) { const s0 = st = { c, f, h: [], id: null };\n"
 "      if (REC_LATER) { const t = pick(); if (t) { s0.id = t.id; s0.k = t.k; s0.at = t.at; s0.a = Math.max(0, Date.now() - t.at); s0.q = 1; save(); spare(); send(); return; } } save(); /* REC_LATER: the spare (no wait, works offline), then a fresh one for next time */\n"
 "      fetch('/api/rec/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(REC_LATER ? { spare: 1 } : { c, f }) }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.id && st === s0) { s0.id = j.id; s0.k = j.k; s0.at = Date.now(); if (REC_LATER) { s0.a = 0; s0.q = 1; } save(); if (REC_LATER) spare(); } }).catch(() => {}); return; }", 1),
("    try { const sig = await hmac(S.k, [S.id, S.c, S.f, k.g, nm, h.map(x => x.join('.')).join(',')].join('|'));",
 "    if (S.q) { /* REC_LATER: signed and queued on the phone, then sent (now if online) */\n"
 "      try { const a = S.a || 0, sig = await hmac(S.k, [S.id, S.c, S.f, k.g, nm, a, h.map(x => x.join('.')).join(',')].join('|')), Q = ls(QK) || []; let b = Q.find(x => x.id === S.id); if (!b) { b = { id: S.id, k: S.k, at: S.at, r: [] }; Q.push(b); }\n"
 "        b.r.push({ c: S.c, f: S.f, g: k.g, n: nm, a, h, sig, tot: k.tot, e: Date.now() }); while (Q.length > 5) Q.shift(); ls(QK, Q); } catch (e) {}\n"
 "      k.busy = false; k.done = true; if (st === S) { st = null; save(); } send(); return; }\n"
 "    try { const sig = await hmac(S.k, [S.id, S.c, S.f, k.g, nm, h.map(x => x.join('.')).join(',')].join('|'));", 1),
("<span class=\"cnt\">${[...nm0].length}/10</span></span></div></div>`; }",
 "<span class=\"cnt\">${[...nm0].length}/10</span></span>${REC_LATER && st.q ? `<p class=\"recOff\"${navigator.onLine === false ? '' : ' hidden'}>You’re offline. It’ll go on the board when you’re back online.</p>` : ''}</div></div>`; }", 1),
])
sub(R / 'index.html', [
("#result.round .recSign .cnt{font-size:15px;opacity:.65;flex:none}",
 "#result.round .recSign .cnt{font-size:15px;opacity:.65;flex:none}\n#result.round .recSign .recOff{margin:2px 0 0;font-size:15px;line-height:1.15;opacity:.75} /* REC_LATER (v902) */", 1),
("BUILD = 'v901'", "BUILD = 'v902'", 1),
])
print('REC_LATER')
