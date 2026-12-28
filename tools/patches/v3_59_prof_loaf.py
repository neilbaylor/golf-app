#!/usr/bin/env python3
r"""v3.59 (?prof only). PROF_LOAF: the tablet's v3.54 report still shows 111 / 78 / 72 ms frames as the titles hand over
to the home screen, with no shader work left in them (v3.52 moved that) and "browser 46-64 ms" as the only tag, and
single 78 ms flight frames tagged "browser 70ms". The report could not say what the browser was doing. Chrome's Long
Animation Frames API can: for every frame over 50 ms it gives the time before the draw step, the frame callbacks, the
style + layout after them, and the scripts that ran (with any layout they forced). The report lists the 14 longest
outside loading. Safari has no such API: the section says so. Nothing outside ?prof changes.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'gm-prof.js'); s = open(p, encoding='utf-8').read(); o = s
A = "  const s0 = setupShot0; setupShot0 = function () {"
SET = ("  P.lf = []; try { if (window.PerformanceObserver && (PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame')) new PerformanceObserver(l => { for (const e of l.getEntries()) { let v = '?'; try { v = cat(); } catch (x) {} "
       "P.lf.push({ t: e.startTime, d: e.duration, v, pre: e.renderStart ? e.renderStart - e.startTime : e.duration, raf: e.renderStart && e.styleAndLayoutStart ? e.styleAndLayoutStart - e.renderStart : 0, sl: e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0, "
       "sc: (e.scripts || []).map(q => ({ d: q.duration, f: q.forcedStyleAndLayoutDuration || 0, w: ((q.invokerType || '') + ' ' + (q.sourceFunctionName || q.invoker || '') + ' ' + String(q.sourceURL || '').split('/').pop().split('?')[0].replace(/\\.[0-9a-f]{6,}\\.js$/, '')).trim() })).sort((a, b) => b.d - a.d).slice(0, 3) }); if (P.lf.length > 400) P.lf.shift(); } }).observe({ type: 'long-animation-frame', buffered: true }); else P.lf = null; } catch (e) { P.lf = null; } /* PROF_LOAF (v3.59, tools/patches/v3_59_prof_loaf.py): Chrome's own account of each frame over 50 ms */\n")
if 'PROF_LOAF' not in s:
    assert s.count(A) == 1; s = s.replace(A, SET + A)
B = "    if (P.swaps.length) { L.push(''); L.push('hole swaps:"
REP = ("    if (P.lf === null) L.push('', 'long frames by the browser (PROF_LOAF): this browser has no long-animation-frame report'); else if (P.lf && P.lf.length) { const lf = P.lf.filter(x => x.v !== 'boot'), top = lf.slice().sort((a, b) => b.d - a.d).slice(0, 14); "
       "L.push('', `long frames by the browser (PROF_LOAF: Chrome reports every frame over 50 ms; ${lf.length} outside loading, ${P.lf.length - lf.length} in it, not listed): ms @s view / ms before the draw step (timers, input, other tasks) / frame callbacks (our frame) / style + layout after them / the longest scripts: ms (layout they forced) what`); "
       "top.forEach(x => L.push(`  ${pad(Math.round(x.d), 5)} @${pad(f1(x.t / 1000), 6)}s ${String(x.v).padEnd(8)} ${pad(Math.round(x.pre), 4)} ${pad(Math.round(x.raf), 4)} ${pad(Math.round(x.sl), 4)}  ${x.sc.map(q => `${Math.round(q.d)}${q.f >= 1 ? ' (layout ' + Math.round(q.f) + ')' : ''} ${q.w.slice(0, 70)}`).join(' · ') || 'no script named'}`)); } /* PROF_LOAF */\n")
if 'long frames by the browser' not in s:
    assert s.count(B) == 1; s = s.replace(B, REP + B)
if s != o: open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.59: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.59'", h, count=1))
print('ok')
