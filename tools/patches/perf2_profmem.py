# perf2_profmem (perf2 agent, 12 Dec): ?prof's own cost. Neil's v876 tablet log has 'get memory' 177 times on top of the profiler's samples
# (2% of the game's script, ~90 us a frame on that tablet): gm-prof read performance.memory at the start of every frame, inside the frame's
# measured js time, only to tag frames after a heap drop ("gc? -NMB"). PROF_MEM_LITE: it is read on every frame that follows a long gap
# (over gap ms: the ones the slowest-frames list can show) and on every every-th frame (the baseline); a drop is measured from the last
# reading, as before. ?prof only: nothing changes without it. null = as before (every frame).
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def rep(path, a, b, n=1):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read(); c = s.count(a)
    assert c == n, f'{path}: expected {n} of {a[:90]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b))
rep('src/js/gm-loop.js', "const PROF_PLUS = {",
    "const PROF_MEM_LITE = { every: 8, gap: 20 }; /* PROF_MEM_LITE (perf2 agent; ?prof only): the heap size (for the 'gc?' tag) is read on frames after a gap over gap ms and on every every-th frame, not on every frame (Neil's v876 tablet log: 'get memory' 2% of the game's script, inside the js column). null = every frame, as before */\n"
    "const PROF_PLUS = {")
rep('src/js/gm-prof.js', "const PM = PROF_PLUS && PROF_PLUS.gc && performance.memory, h0 = PM ? PM.usedJSHeapSize : 0;",
    "const PM = PROF_PLUS && PROF_PLUS.gc && (!PROF_MEM_LITE || !P.last || now - P.last > PROF_MEM_LITE.gap || (P.mk = ((P.mk || 0) + 1) % PROF_MEM_LITE.every) === 0) && performance.memory, h0 = PM ? PM.usedJSHeapSize : 0; /* (PROF_MEM_LITE: not every frame) */")
rep('src/js/gm-prof.js', "const h1 = PM ? PM.usedJSHeapSize : 0, gcd = PM ? Math.max(h0 - h1, (P.hEnd || 0) - h0) / 1048576 : 0; P.hEnd = h1;",
    "const h1 = PM ? PM.usedJSHeapSize : 0, gcd = PM ? Math.max(h0 - h1, (P.hEnd || 0) - h0) / 1048576 : 0; if (PM || !PROF_MEM_LITE) P.hEnd = h1; /* (PROF_MEM_LITE: the last reading stays the baseline) */")
print('perf2_profmem ok')
