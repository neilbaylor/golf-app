# perf2_ceil (perf2 agent, 12 Dec; Neil approved via the coordinator: "longer render-scale backoff"): SCALE_CEIL.
# SCALE_BACKOFF (v883) doubles the wait after a step up that had to come back down (8, 16, 32, 60 s max), but keeps trying: on Neil's
# tablet model (sim.js 'tab': 1.25x on time in the heavy views, 1.5x late) a probe up every ~50-70 s, each back down within ~4 s.
# Now a scale that has failed tries times on this course (stepped up to, back down within SCALE_BACKOFF.fail) isn't stepped up to again
# for retry ms after its last failure (it can be tried again after that: a phone that was hot or busy early gets another go).
# Sim (the game's own scaler, 5 seeds): tab 600 s: 13 -> 5 scale changes, heavy-view late frames 1.2% -> 0.8%; slow 60 Hz phone 600 s:
# 15 -> 7; 30 Hz cap / lift / fast phone: unchanged. Picked over a longer max wait (60 s -> 4 min: tab 13 -> 11). null = as before.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def rep(path, a, b, n=1):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read(); c = s.count(a)
    assert c == n, f'{path}: expected {n} of {a[:90]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F = 'src/js/gm-loop.js'
rep(F, "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };",
    "const SCALE_CEIL = { tries: 2, retry: 600000 }; /* SCALE_CEIL (perf2 agent; Neil approved 12 Dec: 'longer render-scale backoff'): a render scale that has failed tries times on this course (stepped up to, back down within SCALE_BACKOFF.fail) isn't stepped up to again until retry ms after its last failure. Sim, Neil's tablet model, 600 s: 13 -> 5 scale changes. null = as before (SCALE_BACKOFF's doubling wait only) */\n"
    "const SC = { prev: 0, slow: 0, fast: 0, cool: 0, hist: [], budget: 16.7 };")
rep(F, "if (now - (SC.upAt || -1e9) < SCALE_BACKOFF.fail) { SC.bw = Math.min(SCALE_BACKOFF.max, (SC.bw || SCALE_BACKOFF.w0) * 2);",
    "if (now - (SC.upAt || -1e9) < SCALE_BACKOFF.fail) { if (SCALE_CEIL) { const F = SC.ceil || (SC.ceil = {}), k = CID + ':' + glPR, f = F[k] && now - F[k].t < SCALE_CEIL.retry ? F[k] : (F[k] = { n: 0, t: 0 }); f.n++; f.t = now; } /* SCALE_CEIL: this scale failed here */ SC.bw = Math.min(SCALE_BACKOFF.max, (SC.bw || SCALE_BACKOFF.w0) * 2);")
rep(F, "&& now - (SC.lastDrop || -1e9) > (SCALE_BACKOFF ? SCALE_BACKOFF.after : 30000)) {",
    "&& now - (SC.lastDrop || -1e9) > (SCALE_BACKOFF ? SCALE_BACKOFF.after : 30000) && !(SCALE_CEIL && scCeil(now))) {")
rep(F, "function scCalm() {",
    "function scCeil(now) { const F = SC.ceil; if (!F) return false; let k = ''; try { k = CID + ':' + (glPR + .25); } catch (e) { return false; } const f = F[k]; return !!f && f.n >= SCALE_CEIL.tries && now - f.t < SCALE_CEIL.retry; } /* SCALE_CEIL: the next scale up has failed too often here lately */\n"
    "function scCalm() {")
print('perf2_ceil ok')
