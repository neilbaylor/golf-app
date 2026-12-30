#!/usr/bin/env python3
r"""v3.92: INST_SPARSE (v913; ?sparse v3.90) is deleted. Neil's runs, 29 Dec 22:08-22:18, Coniferous 1-6, v3.91: late frames in play on
the slow tablet (Adreno 619) 10.5% with it, 9.4% without; iPhone 4.6% / 4.7%. Fewer bytes in more calls is no gain. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
s = rd('js/gm-course.js')
if 'const INST_SPARSE' in s:
    def cut(rx, n=1):
        global s; s, k = re.subn(rx, '', s, flags=re.M); assert k == n, (k, rx[:60])
    cut(r"^const INST_SPARSE = .*\n"); cut(r"^const ISP = new WeakMap\(\);.*\n"); cut(r"^function ispMk\(a, st\) .*\n")
    i = s.index("  if (INST_SPARSE) try { const gl = renderer.getContext();"); j = s.index("console.error('INST_SPARSE', e); }\n", i) + len("console.error('INST_SPARSE', e); }\n"); assert 0 < j - i < 2600, j - i; s = s[:i] + s[j:]
    cut(r"^  const mk = INST_SPARSE && .*\n")
    def rep(a, b):
        global s; assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
    rep("Z.dt[s] = 0; if (mk) { mk[s] = 1; if (mkc) mkc[s] = 1; if (mga) { mga[s] = 1; mgf[s] = 1; } } const i = Z.at[s]", "Z.dt[s] = 0; const i = Z.at[s]")
    rep("fh = FSR._hi, fmk = INST_SPARSE && fh >= fl ? ispMk(fim, 16) : null, fmkc = fmk && fic ? ispMk(fic, 3) : null; /* INST_SPARSE */ for", "fh = FSR._hi; for")
    rep("ZF.dt[s] = 0; if (fmk) { fmk[s] = 1; if (fmkc) fmkc[s] = 1; } const i", "ZF.dt[s] = 0; const i")
    for w in ('INST_SPARSE', 'ispMk', 'ISP.', 'fmk', 'mga', 'mkc'): assert w not in s, (w, s[max(0, s.index(w) - 80):s.index(w) + 60])
    wr('js/gm-course.js', s)
s = rd('js/gm-prof.js'); a = "(INST_SPARSE ? '; ?sparse on' : '') + "
if a in s: assert s.count(a) == 1; wr('js/gm-prof.js', s.replace(a, ''))
for f in sorted(os.listdir(os.path.join(R, 'js'))):
    if f.startswith('gm-') or f == 'game.js': t = rd('js/' + f); m = re.search(r"(?<!/\* )INST_SPARSE", re.sub(r"/\*.*?\*/", "", t, flags=re.S)); assert not m, f
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.92: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.92'", h, count=1))
