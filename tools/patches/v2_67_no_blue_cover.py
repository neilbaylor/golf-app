#!/usr/bin/env python3
"""NO_BLUE_COVER (Neil 24 Dec 20:08: 'wtf no there is no normal blue hole cover. Delete that cover from the game entirely. We show the small popover with the loading bar when a hole is loading. We should
show that one here too'): (1) the blue hole card (#holeLdr, HOLELOAD.show, html.holeNext) is gone: its element, its styles, both boot uses (a reload onto a hole, a course picked through a reload: the
Tee Party splash covers those, as RESUME_SPLASH already did for a refresh); HOLELOAD.hide() only clears the tutorial's class. (2) the tour's Continue (TOUR_RESUME) shows the hole pill with its loading
bar over the hub while the saved hole builds: #holePill is moved into the tour's layer for the build (the tour sits above the game's own layers) and put back as the hole starts."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def run(f, fn):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read(); t = fn(s)
    if t != s: open(p, 'w', encoding='utf-8').write(t)
def E(s, a, b, n=1):
    if b and b in s and a not in s: return s
    if a not in s: return s
    assert s.count(a) == n, (s.count(a), a[:80]); return s.replace(a, b)
def idx(s):
    s = E(s, """  else if (!window.__mpRejoin && ((!RESUME_SPLASH && /^#(augusta-)?hole-\\d+$/.test(location.hash)) || /"go":true/.test(tr) || sessionStorage.getItem('tp_home'))) document.documentElement.classList.add('holeNext'); } catch (e) {}""", """  } catch (e) {} /* NO_BLUE_COVER (v2.67, Neil: 'Delete that cover from the game entirely'): no html.holeNext: the splash covers these boots */""")
    s = re.sub(r"\n#holeLdr[^\n]*", "", s); s = re.sub(r"\nhtml\.holeNext #holeLdr[^\n]*", "", s); s = re.sub(r"\n@keyframes hlBounce[^\n]*", "", s)
    s = E(s, "html.uiS #app #quitUI .qcard,html.uiS #app #holeLdr .hl{scale:var(--ui)}", "html.uiS #app #quitUI .qcard{scale:var(--ui)}")
    s = E(s, "#intro .c .icl img.thin,#flyUI .flogo.thin,#holeLdr .hlc.thin{", "#intro .c .icl img.thin,#flyUI .flogo.thin{")
    s = re.sub(r"\n  <div id=\"holeLdr\"[^\n]*", "", s)
    m = re.search(r"BUILD = 'v([0-9.]+)'", s)
    if float(m[1]) < 2.67: s = s.replace(m[0], "BUILD = 'v2.67'")
    return s
def holes(s):
    i = s.find("  show(h) { const el = document.getElementById('holeLdr');")
    if i >= 0: j = s.index("\n", i); s = s[:i] + "  /* NO_BLUE_COVER (v2.67): show() and the blue card are gone; a hole that is loading shows the pill (PILL) */" + s[j:]
    s = E(s, "hide() { document.documentElement.classList.remove('tutNext'); const el = document.getElementById('holeLdr'); el.classList.remove('on'); document.documentElement.classList.remove('holeNext'); setTimeout(() => { el.hidden = true; }, 450); },", "hide() { document.documentElement.classList.remove('tutNext'); },")
    s = E(s, "__SP.$8b1521c4 = () => { if (ROUND.auto && !(RESUME_SPLASH && !document.documentElement.classList.contains('holeNext'))) HOLELOAD.show(HOLE); else if (ROUND.auto) {}", "__SP.$8b1521c4 = () => { if (ROUND.auto) {}")
    i = s.find(" else if (TO_HOME && !window.__mpRejoin) HOLELOAD.show({ title: COURSE_NAME")
    if i >= 0: j = s.index("; else document.documentElement.classList.remove('holeNext');", i); s = s[:i] + " /* NO_BLUE_COVER: a course picked through a reload: the splash */" + s[j + len("; else document.documentElement.classList.remove('holeNext')"):]
    return s
def sea(s):
    s = E(s, "let ldr = false; /* (v2.66: no Teeing off cover: the hub stays till the hole card is up) */", "let pillAt = null; const pillBack = () => { if (!pillAt) return; const [P, par, nx] = pillAt; pillAt = null; try { par.insertBefore(P, nx && nx.parentNode === par ? nx : null); } catch (er) { console.error(er); } }; /* (v2.67: the hub stays, under the hole pill, till the hole starts) */")
    s = E(s, "begin = () => { try { if (ldr) HOLELOAD.hide(); BOOT.on = false;", "begin = () => { try { pillBack(); BOOT.on = false;")
    s = E(s, "try { const h = CID === cid && HOLES[v.i - 1]; if (h) { HOLELOAD.show(h); ldr = true; seaMus(); close(); } else showScr(teeing(day)); } catch (er) { console.error(er); } /* v2.66 (Neil: 'lets just show the normal hole loader'): the big hole card, the tour's screens closed under it */ HOLESYS.go(cid, v.i, v.holes.slice(), begin, { pill: !ldr }); }",
          "try { const P = document.getElementById('holePill'); if (P && root && P.parentNode !== root) { pillAt = [P, P.parentNode, P.nextSibling]; root.appendChild(P); } } catch (er) { console.error(er); } /* v2.67 (Neil: 'We show the small popover with the loading bar when a hole is loading. We should show that one here too'): the pill, lifted into the tour's layer for this build */ HOLESYS.go(cid, v.i, v.holes.slice(), begin, { pill: true }); }")
    s = E(s, "else { try { if (ldr) HOLELOAD.hide(); } catch (er) {} endLive(false);", "else { pillBack(); try { PILL.hide(); } catch (er) {} endLive(false);")
    return s
run('src/index.html', idx); run('src/js/gm-holes.js', holes); run('src/js/season.js', sea); print('NO_BLUE_COVER applied')
