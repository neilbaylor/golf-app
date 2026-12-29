#!/usr/bin/env python3
r"""v3.83: the course records are asked for in the page's head and drawn as soon as they're in (Neil 29 Dec 14:46: "It took a
moment for course records to show up. Do we not get them in warming up?"). A return visit draws the phone's kept copy at once; a
first visit has none, and /api/rec was asked only 0.3 s after all the game's code had run. Its answer was then drawn only once
the menu was up (relist: a look every 500 ms), though the course card, with the line's stand-in, was long there. Now:
REC_EARLY: window.__recP, asked in the head; load() takes it (a failed one is asked again, as before). REC_SLOT's stand-in
remembers its card, and relist fills it the moment the records come. ?norecearly = off. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
h = rd('index.html'); A = "  ;(function () { /* HK_EARLY "
h = sub(h, A, "  ;(function () { /* REC_EARLY (v3.83; tools/patches/v3_83_rec_early.py; ?norecearly = off): the course records, asked for now, not after the game's code has run (gm-home: REC's load takes it) */ try { if (/[?&]norecearly\\b/.test(location.search)) return; window.__recP = fetch('/api/rec', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); } catch (x) {} })();\n" + A)
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.83: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.83'", h, count=1)
wr('index.html', h)
s = rd('js/gm-home.js')
s = sub(s, "function load() { if (!REC_ON) return; fetch('/api/rec', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {",
 "const recAsk = () => fetch('/api/rec', { cache: 'no-store' }).then(r => r.ok ? r.json() : null); let slotCi = null, slotC = ''; /* REC_EARLY (v3.83): the stand-in's card, filled as soon as the records are in */\n  function load() { if (!REC_ON) return; const P = window.__recP; window.__recP = null; (P ? P.then(j => j && j.b ? j : recAsk()) : recAsk()).then(j => {")
s = sub(s, "function relist() { try { if (hl && hl.parentNode) home(hl.parentNode, hl._c); else if",
 "function relist() { try { if (hl && hl.parentNode) home(hl.parentNode, hl._c); else if (P0 && slotCi && slotCi.isConnected) home(slotCi, slotC); else if")
s = sub(s, "let relN = 0; function relist()", "const P0 = !/[?&]norecearly\\b/.test(location.search); let relN = 0; function relist()")
s = sub(s, "if (REC_SLOT && !B && on(c)) { recSlot(ci, c); return; }", "if (REC_SLOT && !B && on(c)) { recSlot(ci, c); slotCi = ci; slotC = c; return; }")
s = sub(s, "  if (REC_ON) setTimeout(load, 300);", "  if (REC_ON) setTimeout(load, window.__recP ? 0 : 300);")
wr('js/gm-home.js', s)
