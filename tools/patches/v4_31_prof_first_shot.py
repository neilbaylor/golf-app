#!/usr/bin/env python3
r"""ts_01: ?prof gets a "first shots" section (PROF_FIRST). Only with ?prof; nothing else changes.

WHY (Neil 1 Jan 23:56: "is tutorial identical to normal game play and loading etc? I still have a mini stutter before first shot
sometimes"): the report's "slowest frames" keeps the ten longest gaps of the whole session, so a 25-35 ms frame at the first
swing (a "mini stutter" at 120 Hz) never makes the list, and nothing in the report says where the touch, the start of the
downswing and the strike were. Nothing here has a graphics chip, so what the phone does in those frames can only be read there.

WHAT: for each hole's first swing (and the page's first three swings; 12 kept at most) the report now lists every late frame
(over 1.5 display frames) from 1 s before the finger went down to 1 s after the strike, timed from the strike, with that frame's
script ms, the browser's own ms after it, and the tags "slowest frames" uses (build steps, gl tex / buf / shader, gc?, outside),
plus: when the finger went down, when the downswing began, when the tutorial's spotlight came off (the count of dimmed pieces
going to 0), and how long before the touch the last background build step ran. One line when no frame was late.

HOW TO READ IT (see ts_work/STATUS.md for the causes it tells apart):
  - a late frame tagged "spotlight off" or within ~30 ms after it  -> the tutorial's overlay coming off in the downswing;
  - "build:..." on it or "last background build N ms before the touch" with N small -> a background hole build's work landing;
  - "gc? -NMB" -> a garbage collection; "outside N ms (...)" -> a timer (its first words are shown);
  - "gl shader a/b" or "shader+N" -> something compiled for the first time (the warm-ups missed it);
  - none of these, browser ms small -> the chip or the browser's own drawing (not the page's script).

COST: one call a frame with ?prof only (a cached live list's length, a few compares); a ring of 260 small arrays.
PROOF: ts_work/STATUS.md (the section shows in Chromium for the tutorial and a normal round; the build is otherwise the same).
UNDO: delete the four inserted pieces (all marked PROF_FIRST) in src/js/gm-prof.js. Idempotent."""
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js/gm-prof.js'); s = open(p, encoding='utf-8').read()
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
if 'PROF_FIRST' not in s:
    A = "  const LATE = { t: {}, p: null, err: '' };"
    FS = r"""  const FS = { ring: [], shots: [], cur: null, ph: 'idle', fl: false, dim: 0, dc: null, bld: 0, seen: {}, err: '' }; /* PROF_FIRST (tools/patches/ts_01_prof_first_shot.py): each hole's first swing, frame by frame: ring = the last frames [t, gap, js, browser ms, tags]; cur = the swing being recorded */
  function fsTick(now, dt, js, pm, tg) { const F = FS; let ph = 'idle', fl = false, dim = 0; try { ph = SW.phase; fl = G.view === 'flight'; if (TUT_ON) dim = (F.dc || (F.dc = document.getElementsByClassName('tutDim'))).length; } catch (e) {} const ev = [];
    if (/(^|,)build:/.test(tg) || /building/.test(tg)) F.bld = now; const C0 = F.cur;
    if (ph === 'back' && F.ph === 'idle' && !C0) { let h = '?', st = 0, step = ''; try { h = CID + ' ' + HOLE.n; st = G.stroke; if (TUT_ON && window.__TUTOR) step = __TUTOR.step || ''; } catch (e) {} F.cur = { h, st, step, mode: (() => { try { return G.mode; } catch (e) { return ''; } })(), t0: now, tDn: 0, tS: 0, tOff: 0, bld: F.bld ? now - F.bld : -1, fr: F.ring.filter(r => r[0] >= now - 1000), dim0: F.dim }; ev.push('finger down'); }
    const C = F.cur; if (C) { if (ph === 'down' && F.ph === 'back') { C.tDn = now; ev.push('downswing'); } if (F.dim > 0 && dim === 0 && !C.tOff) { C.tOff = now; ev.push('spotlight off'); } if (fl && !F.fl && !C.tS) { C.tS = now; ev.push('strike'); }
      if (!C.tS && ph === 'idle' && F.ph !== 'idle' && !fl) F.cur = null; /* a swing let go */ }
    const row = [now, dt, js, pm || 0, ev.length ? ev.join(', ') + (tg ? ', ' + tg : '') : tg]; F.ring.push(row); if (F.ring.length > 260) F.ring.splice(0, 60); if (F.cur) F.cur.fr.push(row);
    if (F.cur && F.cur.tS && now - F.cur.tS > 1000) { const D = F.cur; F.cur = null; const first = !F.seen[D.h]; F.seen[D.h] = 1; if ((first || F.shots.length < 3) && F.shots.length < 12) F.shots.push(D); }
    F.ph = ph; F.fl = fl; F.dim = dim; }
  function fsLines(L) { const F = FS; L.push(''); L.push('first shots (PROF_FIRST: each hole\'s first swing, from 1 s before the finger went down to 1 s after the strike; times are ms from the strike; late = over 1.5 display frames)' + (F.err ? ' error: ' + F.err : '')); if (!F.shots.length) { L.push('  none yet'); return; }
    for (const D of F.shots) { const g = D.fr.map(r => r[1]).filter(x => x > 0 && x < 1000).sort((a, b) => a - b), med = g.length ? g[g.length >> 1] : 16.7, late = D.fr.filter(r => r[1] > med * 1.5 && r[1] < 1000), rel = t => Math.round(t - D.tS);
      L.push(`  ${D.h} shot ${D.st} ${D.mode}${D.step ? ' (tutorial step ' + D.step + ', ' + D.dim0 + ' pieces dimmed)' : ''} · finger down ${rel(D.t0)} · downswing ${D.tDn ? rel(D.tDn) : '-'}${D.tOff ? ' · spotlight off ' + rel(D.tOff) : ''} · ${D.fr.length} frames, median ${f1(med)} ms · late ${late.length}` + (late.length ? ', worst ' + Math.round(Math.max(...late.map(r => r[1]))) + ' ms' : '') + ` · last background build ${D.bld < 0 ? 'none yet' : Math.round(D.bld) + ' ms before the touch'}`);
      late.sort((a, b) => b[1] - a[1]).slice(0, 10).sort((a, b) => a[0] - b[0]).forEach(r => { const i = D.fr.indexOf(r), pv = i > 0 ? D.fr[i - 1] : null; L.push(`    ${pad(rel(r[0]), 6)}  gap ${pad(Math.round(r[1]), 3)}  js ${pad(f1(pv ? pv[2] : 0), 5)}  browser ${pad(f1(pv ? pv[3] : 0), 5)}  ${(pv && pv[4] ? pv[4] : '-') + ' | ' + (r[4] || '-')}`.slice(0, 330)); }); } }
"""
    assert s.count(A) == 1; s = s.replace(A, FS + A)
    s = one(s, "    prevT = tg; P.pjs = js; P.last = now;", "    try { fsTick(now, P.last ? now - P.last : 0, js, pm, tg); } catch (e) { FS.err = String(e && e.message || e).slice(0, 90); } /* PROF_FIRST */\n    prevT = tg; P.pjs = js; P.last = now;")
    s = one(s, "    L.push('', SHOT_WARM ? 'hidden rehearsal shot (SHOT_WARM): '", "    try { fsLines(L); } catch (e) { L.push('first shots: ' + e); } /* PROF_FIRST */\n    L.push('', SHOT_WARM ? 'hidden rehearsal shot (SHOT_WARM): '")
    s = one(s, "LATE.t = {}; LATE.p = null;", "LATE.t = {}; LATE.p = null; FS.shots = []; FS.seen = {}; FS.cur = null; /* PROF_FIRST */")
    open(p, 'w', encoding='utf-8').write(s)
print('ts_01 ok')
