#!/usr/bin/env python3
"""v3.03: three test links deleted (Neil 26 Dec "Yes delete", after his slow tablet's v3.00 reports: no gain):
?kickfirst (KICK_FIRST, blKick), ?busyfloor (BUSY_FLOOR), ?catchup (NEXT_CATCH, catchB and its counters).
All three were off without their link, so nothing changes for anyone. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if a not in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
def dropline(s, start):
    L = s.split('\n'); K = [x for x in L if not x.startswith(start)]
    assert len(L) - len(K) <= 1, start
    return '\n'.join(K)

l = rd('js/gm-loop.js')
l = dropline(l, "const BUSY_FLOOR = "); l = dropline(l, "const NEXT_CATCH = "); l = dropline(l, "  function catchB(now) {")
l = sub(l, "on: 0, om: 0, cf: 0, cm: 0, dn: -1, pc: -1, ab: [[0, 0], [0, 0], [0, 0]], cx: 0 };", "on: 0, om: 0, dn: -1 };")
l = sub(l, "; frames and ms other jobs had while it was unfinished; NEXT_CATCH's frames and added ms */", "; frames and ms other jobs had while it was unfinished */")
l = sub(l, "on: OR.on, om: OR.om, cf: OR.cf, cm: OR.cm, ab: OR.ab.map(a => a.slice()), first: !OR.t0,", "on: OR.on, om: OR.om, first: !OR.t0,")
l = sub(l, "OR.on = OR.om = OR.cf = OR.cm = 0; return o; }", "OR.on = OR.om = 0; return o; }")
l = sub(l, " if (NEXT_CATCH) { if (OR.pc >= 0) { const a = OR.ab[OR.pc]; a[0]++; if (FB.st.late > ol0) a[1]++; if (a[0] > 600) { a[0] /= 2; a[1] /= 2; } } OR.pc = !want && cur && busyOK(now) && !calm(now) ? 0 : -1; } /* NEXT_CATCH: was the frame before late, by what it did (a moving frame that built nothing / built / built with the floor) */", "")
l = sub(l, "((AHEAD_DELAY.w && !(NEXT_CATCH && NEXT_CATCH.settle)) /* NEXT_CATCH settle */ || AHEAD_ALL)", "(AHEAD_DELAY.w || AHEAD_ALL)")
l = sub(l, " if (BUSY_FLOOR && bz && !HD.gpu && FB.scale >= 1 && FB.hold <= 0 && G.view === 'flight') budget = Math.max(budget, BUSY_FLOOR.ms); /* BUSY_FLOOR (?busyfloor) */ else if (WAIT_SLICE && budget === BUDGET.home)", " if (WAIT_SLICE && budget === BUDGET.home)")
l = sub(l, " let cb0 = 0; if (NEXT_CATCH && bz && !HD.gpu && HD === ordNext()) { const f = catchB(now); if (f > budget) { cb0 = budget > .5 ? budget : .01; budget = f; } } /* NEXT_CATCH (?catchup) */", "")
l = sub(l, " if (cb0) { OR.cf++; OR.cm += Math.max(0, d - cb0); } if (NEXT_CATCH && OR.pc === 0 && bz) OR.pc = cb0 ? 2 : 1; /* PROF_ORDER */", " /* PROF_ORDER */")
l = sub(l, "BMARK('builds done'); if (KICK_FIRST) blKick(); /* KICK_FIRST (?kickfirst, off) */", "BMARK('builds done');")
l = sub(l, " if (KICK_FIRST && BLN.kf && BLN.kf.L) try { acDone(BLN.kf.L); } catch (e) {} /* KICK_FIRST: its fence let go */", "")
l = sub(l, "const ol0 = FB.st.late; if (fbOn)", "if (fbOn)")
ol0 = l.count("ol0")
wr('js/gm-loop.js', l)

f = rd('js/gm-flags.js'); f = dropline(f, "const KICK_FIRST = "); f = dropline(f, "function blKick() {"); wr('js/gm-flags.js', f)

p = rd('js/gm-prof.js')
p = sub(p, " + (NEXT_CATCH ? `; catch-up raised ${o.cf} fr by ${Math.round(o.cm)} ms` : '')", "")
p = sub(p, " · catch-up (NEXT_CATCH, ?catchup) ${NEXT_CATCH ? 'on, ' + NEXT_CATCH.ms + ' ms: raised ' + sum(w => w.ord.cf) + ' frames by ' + Math.round(sum(w => w.ord.cm)) + ' ms' : 'off'}${NEXT_CATCH && S.length && S[S.length - 1].ord ? ' · late after a moving frame that built nothing / built / built with the floor: ' + S[S.length - 1].ord.ab.map(a => a[0] >= 1 ? (100 * a[1] / a[0]).toFixed(1) + '% of ' + Math.round(a[0]) : '-').join(' / ') : ''}${BUSY_FLOOR ? ' · ?busyfloor ' + BUSY_FLOOR.ms + ' ms' : ''}", "")
p = sub(p, " + (BLN.kf ? ' · ?kickfirst on: ' + BLN.kf.n + ' programs sent early in ' + r(BLN.kf.ms) + ' ms' : ' · ?kickfirst off')", "")
wr('js/gm-prof.js', p)

c = rd('js/gm-course.js')
c = sub(c, "!/^(prof|maps|nomaps|busyfloor|cardkeep|nocardkeep|swipe|catchup|nine|kickfirst|lean|", "!/^(prof|maps|nomaps|cardkeep|nocardkeep|swipe|nine|lean|")
wr('js/gm-course.js', c)

h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.03: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.03'", h, count=1))
print('ok; ol0 uses left in gm-loop:', ol0)
