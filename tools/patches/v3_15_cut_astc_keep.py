#!/usr/bin/env python3
"""v3.15 (no change for players): ASTC_KEEP cut out: the reads of compressed map copies the old on-device compressor (gone in
v3.14) used to keep. Nothing could reach it (ASTC_KEEP was false). Gone: akFor / akList / akLab / akRec / akGet / akLateIn /
akSame / akGone, the head's early read (window.__hkA), the worker's 'same painting' answer and 'gone' message, the HS.ud.akey /
akq / akMini notes and mapLate's `ak` kind. Kept (the ready-made maps): akExt, akPic, akUp, AKP.ext. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def cut(s, a, b='', n=1):
    if a not in s: return s
    assert s.count(a) == n, (a[:70], s.count(a))
    return s.replace(a, b)
def cut_lines(s, first, last_next):
    L = s.split('\n'); i = [k for k, l in enumerate(L) if l.startswith(first)]
    if not i: return s
    assert len(i) == 1, first; j = [k for k, l in enumerate(L) if l.startswith(last_next) and k > i[0]]; assert j, last_next
    return '\n'.join(L[:i[0]] + L[j[0]:])
s = rd('js/gm-scenery.js')
s = cut_lines(s, "const ASTC_KEEP = false;", "const AKP = ")
s = cut(s, "const AKP = { ext: undefined, used: 0, same: 0, saved: 0, bad: 0 };", "const AKP = { ext: undefined }; /* (akExt's note) */")
s = cut_lines(s, "const akFor = () => {", "const akPic = r =>")
s = cut_lines(s, "function* akGet() {", "const MR_LOOK = true;")
s = cut_lines(s, "function akSame(r, W, H) {", "function astcSave(gl) {")
s = cut(s, "im.__direct = null; if (r.ready) MRD.used++; else AKP.used++; if (window.__hkA && !r.ready) delete window.__hkA.m[r.c]; return true; }", "im.__direct = null; MRD.used++; return true; }")
s = cut(s, "  catch (e) { if (r.ready) { MRD.bad++; MRD.off = true; console.warn('MAP_READY: ' + (e && e.message)); try { if (ct) gl.deleteTexture(ct); } catch (x) {} return false; } AKP.bad++; console.warn('ASTC_KEEP: ' + (e && e.message)); try { if (ct) gl.deleteTexture(ct); } catch (x) {} try { const L = akList(); delete L[r.c]; localStorage.setItem('tp_astc_k', JSON.stringify(L)); const q = indexedDB.open('tp-astc', 1); q.onsuccess = () => { try { q.result.transaction(['a'], 'readwrite').objectStore('a').delete(r.c); } catch (x) {} q.result.close(); }; } catch (x) {} return false; } } /* (the copy goes: made again some other visit) */",
           "  catch (e) { MRD.bad++; MRD.off = true; console.warn('MAP_READY: ' + (e && e.message)); try { if (ct) gl.deleteTexture(ct); } catch (x) {} return false; } }")
wr('js/gm-scenery.js', s)
c = rd('js/gm-course.js')
c = cut(c, "    if (key && d.have === key) { j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, same: 1, key }); return; } /* ASTC_KEEP: the page has this very painting's compressed copy */\n")
m = re.search(r"\n    if \(d\.t === 'gone'\) \{ mcWhen\(\(\) => \{.*?\}\); return; \} /\* ASTC_KEEP \*/", c)
if m: assert m.group(0).count('\n') == 1, 'gone handler spans lines'; c = c.replace(m.group(0), '')
c = cut(c, " j.same = !!d.same; /* ASTC_KEEP */")
m = re.search(r"      const ak = !po && akFor\(\), akr = ak && !akLab\(\) \? akRec\(W, H\) : null; /\* ASTC_KEEP: .*? \*/ ", c)
if m: assert '\n' not in m.group(0) and m.group(0).count('/*') == 1; c = c.replace(m.group(0), '      ')
c = cut(c, "{ t: 'end', id: j.id, have: akr ? akr.k : null, mini:", "{ t: 'end', id: j.id, mini:")
c = cut(c, "      if (j.same && akr) { done = true; ST.done++; akSame(akr, W, H); return akPic(akr); } if (ak && j.key && HS && HS.ud) { HS.ud.akey = j.key; HS.ud.akq = mapcQSig(W, H); } /* ASTC_KEEP */\n")
c = cut(c, "return !!(A && !A.ak && (A.own ?", "return !!(A && (A.own ?")
c = cut(c, "if (!OWN_WORKER || !BOOT_HOLD || A.ak || !MAPW.ok()) return false;", "if (!OWN_WORKER || !BOOT_HOLD || !MAPW.ok()) return false;")
c = cut(c, "if (!A.P.t1 && !A.own && !A.ak) {", "if (!A.P.t1 && !A.own) {")
c = cut(c, "} else if (!A.own && !A.ak && A.P.t1 &&", "} else if (!A.own && A.P.t1 &&")
c = cut(c, " if (A.ak) return akLateIn(A); /* ASTC_KEEP */")
c = cut(c, "&& HOLE_N === NINE.first(CID) && !akFor() && !(HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own)", "&& HOLE_N === NINE.first(CID) && !(HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own)")
c = cut(c, "  if (ASTC_KEEP) { const k = yield* akGet(); if (k && k.late) { HS.ud.mapLate = k.late; return { width: k.late.W, height: k.late.H }; } if (k) return k; } /* ASTC_KEEP */\n")
wr('js/gm-course.js', c)
t = rd('js/gm-shot.js'); t = cut(t, " if (HS && HS.ud && HS.ud.akey && !MD.astc) HS.ud.akMini = { px: new Uint8Array(MD.mini.buf), w: MD.mini.w, h: MD.mini.h }; /* ASTC_KEEP */"); wr('js/gm-shot.js', t)
f = rd('js/gm-flags.js'); f = cut(f, " if (window.__hkA) window.__hkA.m = {};"); wr('js/gm-flags.js', f)
h = rd('index.html'); L = h.split('\n'); k = [i for i, l in enumerate(L) if l.startswith("(function () { /* ASTC_KEEP: the kept compressed maps")]
if k:
    j = k[0]
    while not L[j].rstrip().endswith('})();'): j += 1; assert j - k[0] < 8
    h = '\n'.join(L[:k[0]] + L[j + 1:])
m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.15: h = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.15'", h, count=1)
wr('index.html', h)
for fn in ('js/gm-loop.js', 'js/gm-course.js', 'js/gm-flags.js', 'js/gm-scenery.js', 'js/gm-prof.js', 'js/gm-shot.js', 'js/gm-home.js', 'js/game.js', 'index.html'):
    t = rd(fn)
    for nm in ('ASTC_KEEP', 'akFor', 'akList', 'akLab', 'akRec', 'akGet', 'akLateIn', 'akSame', 'akGone', '__hkA', 'akey', 'akq', 'akMini', 'tp_astc_k', r'A\.ak', r'\bakr?', r'AKP\.(used|same|saved|bad)', r'j\.same', r'd\.have'):
        n = len(re.findall(nm if '\\' in nm else r'\b' + nm + r'\b', t))
        if n: print('left', fn, nm, n)
print('ok')
