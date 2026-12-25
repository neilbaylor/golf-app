#!/usr/bin/env python3
"""CARD_BOOT (only with ?cardkeep, which stays OFF by default; ?cardkeep&nocardboot = ?cardkeep as v2.78; ?cardkeep&cardnolate = no late hand-in):
the page's own (opening) hole uses Clover Links' kept backdrop cards too.
v2.74's CARD_KEEP reuses the kept farmland / mountain cards only in background builds: the opening hole is built straight through (boot0), the store's answer
cannot arrive during that build, so a page that opens on Clover Links (10 on the Back 9: both cards) painted them under the loading screen every time.
Now:
 1. src/index.html: a small script at the very top of the page (right after the script that picks the course a plain open starts on) asks the store
    ('tp-card') for the opening hole's two cards when the link has ?cardkeep and the page will open on Clover Links (#countydown, #countydown-hole-N, a
    reload mid-round's tp_at, or a plain open whose pick is Clover; the hole: the link's, else 10 where the Back 9 is saved, else 1). window.__cardPF holds the
    answer. Nothing waits for it. A wrong guess of the hole = no kept card used (painted as ever).
 2. gm-scenery cardKeepG: the opening hole's card (ck false) goes to cardBoot(): answer back and its fingerprint (cardKeepSig: the painters' source, browser,
    size, the painter's numbers; worked out at the build as ever) the same -> the kept pixels in a canvas of the same kind (ordinary memory); none kept / another
    fingerprint / store failed / no early read -> painted as ever, then read back and kept (so a page that always opens on Clover keeps them too);
    answer NOT back yet -> the card's texture is made on a 1-pixel stand-in and the hole's build goes on (no painting, no waiting); cardLateIn() puts the real
    picture in (kept pixels, or painted as ever when the answer says there is none) from the loading screen's own build pump (bootPump0) as soon as the answer
    is back, and at the latest in bootDone() ('all builds done', which the cover waits for anyway: painted then if the answer still is not back). A page whose
    loading has no build pump (a reload mid-round) hands it in at the end of boot(), before the first draw: painted, exactly today's work.
    So the first frame the player sees always has the right card, and loading never waits on the store.
 3. ?prof: the 'backdrop cards kept' line gets 'the opening hole's cards (CARD_BOOT, Clover Links N)': read started at, and for each card reused / painted (why) /
    not back in time (answer N ms late) and when it was put in, with the time the cover lifted.
Without ?cardkeep: the top script returns at its first test, CARD_BOOT is null, every new statement is behind CARD_KEEP: nothing changes."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, a, b, n=1):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (rel, a[:60], s.count(a)); s = s.replace(a, b); open(p, 'w', encoding='utf-8').write(s)


# 1. the early read (index.html, top of the page)
A = "})();</script>\n<title>Tee Party</title>"
HT = r"""})();</script>
<script>(function () { /* CARD_BOOT (v2.80, only with ?cardkeep): the opening hole's kept backdrop cards (Clover Links) asked for now, so the answer is in memory when the boot builds that hole; nothing waits for it (gm-scenery cardBoot / cardLateIn) */
  try { if (!/[?&]cardkeep\b/.test(location.search) || /[?&]nocardboot\b/.test(location.search) || !window.indexedDB) return; var h = location.hash, at = ''; try { at = !h && sessionStorage.getItem('tp_at') || ''; } catch (e) {} var m = /^#countydown(?:-hole-(\d+))?$/.exec(h || at), n = m && m[1] ? +m[1] : 0; if (!m && (h || at || window.__openPick !== 'countydown')) return;
    if (!n) { n = 1; try { if (localStorage.getItem('sg_nine_countydown') === '"b9"') n = 10; } catch (e) {} } /* (NINE.first: the saved nine's first hole) */
    var P = window.__cardPF = { c: 'countydown', n: n, t0: performance.now(), e: { mtn: { st: 0, rec: null, dk: '', t1: 0 }, north: { st: 0, rec: null, dk: '', t1: 0 } } }, bad = function () { ['mtn', 'north'].forEach(function (k) { var e = P.e[k]; if (e.st === 0) { e.st = -1; e.t1 = performance.now(); } }); }, rq = indexedDB.open('tp-card', 1); /* st: 0 asked, 1 here, 2 none kept, -1 failed */
    rq.onupgradeneeded = function () { var db = rq.result; ['p', 'd', 'i'].forEach(function (s) { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s); }); }; rq.onerror = rq.onblocked = bad;
    rq.onsuccess = function () { var db = rq.result; try { var tx = db.transaction(['p', 'd'], 'readonly'); tx.onabort = tx.onerror = bad; tx.oncomplete = function () { db.close(); };
        ['mtn', 'north'].forEach(function (k) { var e = P.e[k], g = tx.objectStore('p').get('countydown|' + n + '|' + k); g.onsuccess = function () { var p = g.result; if (!p || !p.s) { e.st = 2; e.t1 = performance.now(); return; } var d = tx.objectStore('d').get(p.s); d.onsuccess = function () { var r = d.result; e.t1 = performance.now(); if (r && r.b) { e.rec = r; e.dk = p.s; e.st = 1; } else e.st = 2; }; }; }); } catch (x) { bad(); try { db.close(); } catch (y) {} } }; } catch (x) {} })();</script>
<title>Tee Party</title>"""
edit('src/index.html', A, HT)

# 2. the switch
A = "const CARD_CPU = true;"
edit('src/js/gm-flags.js', A, r"""const CARD_BOOT = CARD_KEEP && !/[?&]nocardboot\b/.test(location.search) ? { late: !/[?&]cardnolate\b/.test(location.search) } : null; /* CARD_BOOT (v2.80, part of ?cardkeep, so OFF without it; ?cardkeep&nocardboot = ?cardkeep as v2.78): the page's own (opening) hole uses the kept cards too. Its build is straight through and cannot wait for the store, so the first script of index.html asks for that hole's cards at the top of the page (window.__cardPF); back by the time the build reaches a card and the same fingerprint: the kept pixels. Not back yet (late; ?cardnolate = painted at once, as before): the build goes on with a 1-pixel stand-in and the loading screen's build pump puts the picture in when the answer comes (painted as ever if there is none kept), at the latest at 'all builds done', which the cover waits for anyway. Never waits on the store. ?prof: 'the opening hole's cards' */
""" + A)

# 3. gm-scenery: the opening hole's card
S = 'src/js/gm-scenery.js'
edit(S, "const CARDK = { db: null,", "const CARDK = { boot: null, lateL: [], /* CARD_BOOT: ?prof's notes on the opening hole's cards; its cards waiting for the store's answer */ db: null,")
edit(S, "cdBldPaint, cardKeepG].map(", "cdBldPaint, cardKeepG, cardBootCv, cardBootPaint].map(")
edit(S, "  if (!ck || !CARD_CPU || K.bad) { S.off++;", "  if (!ck && CARD_BOOT && CARD_CPU && CARD_CPU_BOOT) return cardBoot(W, H, pcG, kk, key); /* CARD_BOOT: the page's own hole */\n  if (!ck || !CARD_CPU || K.bad) { S.off++;")
edit(S, "if (CARD_KEEP && kk) return new THREE.CanvasTexture(yield* cardKeepG(W, H, pcG, ck, kk)); /* CARD_KEEP */",
     "if (CARD_KEEP && kk) { const kc = yield* cardKeepG(W, H, pcG, ck, kk), kt = new THREE.CanvasTexture(kc); if (kc.__late) { kc.__late.tex = kt; kc.__late = null; } /* CARD_BOOT: a stand-in: its picture comes (cardLateIn) */ return kt; } /* CARD_KEEP */")
A = "function cardKeepWhy() { /* ?prof's line */"
JS = r"""function cardBootCv(r, sig, W, H) { /* CARD_BOOT: a kept card's pixels in the canvas its painter would have made (ordinary memory); null: not this card's (another fingerprint or size) */
  if (!r || !r.b || !(r.s === sig && r.w === W && r.h === H && r.b.byteLength === W * H * 4)) return null; const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d', { willReadFrequently: true }).putImageData(new ImageData(new Uint8ClampedArray(r.b), W, H), 0, 0); return c; }
function cardBootPaint(A) { /* CARD_BOOT: painted as ever, in one go (as the page's own hole always was); then read back and kept for the next visit */
  const K = CARDK, S = K.st, now = () => performance.now(); let t = now(); const it = A.pcG(); let q; do q = it.next(); while (!q.done); const c = q.value, ms = now() - t; S.paint++; S.paintMs += ms; A.R.ms += ms;
  if (!K.full && !K.bad && c && c.width === A.W && c.height === A.H) { t = now(); let buf = null; try { buf = c.getContext('2d').getImageData(0, 0, A.W, A.H).data; } catch (x) { S.bad++; K.why = 'a painted card could not be read (' + (x && x.name) + ')'; } const tk = now() - t; S.takeMs += tk; A.R.take = tk; if (buf && buf.byteLength === A.W * A.H * 4) cardKeepPut(A.key, A.sig, A.kk, A.W, A.H, buf.buffer, ms); }
  return c; }
function cardBoot(W, H, pcG, kk, key) { /* CARD_BOOT: a card of the page's own hole (built straight through): the early read's answer (index.html's first script, window.__cardPF) if it is back; not back: a 1-pixel stand-in, the picture put in by cardLateIn; else painted as ever. Never waits */
  const K = CARDK, S = K.st, now = () => performance.now(), P = window.__cardPF, mine = !!P && P.c === AUGD.course && P.n === AUGD.HOLE.n, pe = mine ? P.e[kk.k] : null, sig = cardKeepSig(kk, W, H);
  const B = K.boot || (K.boot = { n: AUGD.HOLE.n, t0: P ? P.t0 : -1, why: P ? 'the early read asked for hole ' + P.n : 'no early read', L: [] }), R = { k: kk.k, at: now(), back: 0, how: '', ms: 0, take: 0, tin: 0, late: false, pe: null }, A = { pe, sig, W, H, pcG, key, kk, R, tex: null }; B.L.push(R);
  if (pe && pe.st === 1) { const t = now(); let c = null; R.back = pe.t1; try { c = cardBootCv(pe.rec, sig, W, H); } catch (x) { S.bad++; K.why = 'a kept card could not be put back (' + (x && x.name) + ')'; }
    if (c) { R.ms = now() - t; R.how = 'reused'; S.hit++; S.hitMs += R.ms; S.was += pe.rec.ms || 0; cardKeepUsed(pe.dk, pe.rec.b.byteLength); pe.rec = null; return c; } S.old++; pe.rec = null; R.how = 'painted (kept with another fingerprint)'; }
  else if (pe && pe.st === 0) { if (CARD_BOOT.late && BOOT_ASYNC) { const c = document.createElement('canvas'); c.width = c.height = 1; c.__late = A; K.lateL.push(A); R.late = true; return c; } /* (the texture is made on it; cdCardG tells A its texture) */ S.late++; R.pe = pe; R.how = 'painted (not back in time)'; }
  else if (pe && pe.st === 2) { S.miss++; R.back = pe.t1; R.how = 'painted (none kept)'; } else if (pe) { S.bad++; R.back = pe.t1; R.how = 'painted (the store failed)'; } else R.how = 'painted (' + B.why + ')';
  return cardBootPaint(A); }
function cardLateIn(force) { /* CARD_BOOT: the opening hole's cards whose answer was not back at their build: the picture put into the texture once it is (force: now; painted as ever if there is none kept or no answer yet). Under the loading cover: the build pump calls it, and bootDone / boot's end with force */
  const K = CARDK, S = K.st, L = K.lateL, now = () => performance.now(); if (!L.length) return;
  for (let i = 0; i < L.length; i++) { const A = L[i], pe = A.pe, R = A.R; if (pe.st === 0 && !force) continue; L.splice(i--, 1); const t = now(); let c = null; R.back = pe.t1;
    try { if (pe.st === 1) { try { c = cardBootCv(pe.rec, A.sig, A.W, A.H); } catch (x) { S.bad++; K.why = 'a kept card could not be put back (' + (x && x.name) + ')'; } if (c) { R.ms = now() - t; R.how = 'reused'; S.hit++; S.hitMs += R.ms; S.was += pe.rec.ms || 0; cardKeepUsed(pe.dk, pe.rec.b.byteLength); } else { S.old++; R.how = 'painted (kept with another fingerprint)'; } pe.rec = null; }
      else if (pe.st === 0) { S.late++; R.how = 'painted (no answer by the end of the builds)'; } else if (pe.st === 2) { S.miss++; R.how = 'painted (none kept)'; } else { S.bad++; R.how = 'painted (the store failed)'; }
      if (!c) c = cardBootPaint(A); const tex = A.tex; if (tex && c) { tex.image = c; if (tex.__rp) tex.onUpdate = memGone; /* (MEM_FREE: let go after its upload, as ever) */ tex.version++; try { renderer.initTexture(tex); } catch (x) {} } /* (on the chip now, under the cover) */ } catch (x) { console.error(x); } R.tin = now(); }
  if (!L.length) window.__cardPF = null; }
function cardBootEnd() { if (!CARDK.lateL.length) window.__cardPF = null; } /* CARD_BOOT: the early read let go once the opening hole is built (unless a card waits for it) */
function cardBootWhy() { /* ?prof: the opening hole's cards */
  const B = CARDK.boot, r = v => Math.round(v); let lift = 0; try { for (const [k, t] of window.__BM || []) if (k === 'settled, cover lifts') lift = t; } catch (e) {}
  return ` · the opening hole's cards (CARD_BOOT, Clover Links ${B.n}): ${B.t0 >= 0 ? 'read started at ' + r(B.t0) + ' ms' : B.why}; ` + B.L.map(R => { const cost = `${r(R.ms)} ms${R.take ? ' + ' + r(R.take) + ' ms to read it back for keeping' : ''}`;
    if (R.late) return `${R.k}: not back in time (the build reached it at ${r(R.at)} ms, answer ${R.back ? r(R.back - R.at) + ' ms late' : 'never came'}): ${R.tin ? R.how + ', ' + cost + ', put in at ' + r(R.tin) + ' ms' : 'STILL WAITING'}`;
    return `${R.k}: ${R.how}${R.pe ? ' (answer ' + (R.pe.t1 ? r(R.pe.t1 - R.at) + ' ms late' : 'not back yet') + ')' : ''}, ${cost} (the build reached it at ${r(R.at)} ms${R.back ? ', answer back at ' + r(R.back) + ' ms' : ''})`; }).join('; ') + (lift ? `; the cover lifted at ${r(lift)} ms` : ''); }
"""
edit(S, A, JS + A)
edit(S, "dropped for room ${S.cut}${K.bad ?", "dropped for room ${S.cut}${K.boot ? cardBootWhy() : CARD_BOOT ? ' · the opening hole (CARD_BOOT): none of its own cards built' : ''}${K.bad ?")

# 4. gm-loop: the late hand-in, under the loading cover
G = 'src/js/gm-loop.js'
A = "if (MAPC_LATE) mapLateIn(false); /* the first hole's kept map, if its read is done */"
edit(G, A, A + " if (CARD_KEEP) cardLateIn(false); /* CARD_BOOT: the opening hole's kept cards, if their read is done */")
A = "function bootDone() {"
edit(G, A, A + " if (CARD_KEEP) try { cardLateIn(true); } catch (e) { console.error(e); } /* CARD_BOOT: before the cover lifts */")
A = "finally { if (MAPC_LATE && !BA.p) try"
edit(G, A, "finally { if (CARD_KEEP) try { if (!BA.p) cardLateIn(true); cardBootEnd(); } catch (e) { console.error(e); } /* CARD_BOOT: no build pump (a reload mid-round): in now, before the first draw */ if (MAPC_LATE && !BA.p) try")
print('ok')
