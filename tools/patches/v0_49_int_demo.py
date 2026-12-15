# v0.49 INT_DEMO (Neil 15 Dec 11:50: "can you make a clickable link for me to test the interview, its too hard to play
# through a full tournament just to test"): teeparty.fun/#tptv-win (or -peach, -top5, -mid, -tough) turns the tour on,
# waits for the home screen, and opens a THROWAWAY career on that event's final board (Interview > from there). Nothing
# is saved while it runs (save() is a no-op), and the real career comes back when the interview is done or the tour closes.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'; IX = R / 'src/index.html'
edit(SJ, "function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }",
     "let DEMO_S = null; /* INT_DEMO: { real } while a test interview runs (nothing saved) */\n"
     "function save() { if (DEMO_S) return; try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }")
edit(SJ, "function close() { if (!root) return;",
     "function close() { if (DEMO_S) demoEnd(); if (!root) return;")
edit(SJ, "function after() {",
     "function after() { if (DEMO_S) { demoEnd(); return close(); } /* INT_DEMO: the test ends after the interview */")
edit(SJ, "try { if (sessionStorage.getItem('tp_season_open')) {",
     "const INT_DEMO = true; /* v0.49 (Neil 15 Dec: \"can you make a clickable link for me to test the interview\"): #tptv-win / -peach / -top5 / -mid / -tough; false = the links do nothing */\n"
     "function demoEnd() { const d = DEMO_S; DEMO_S = null; S = d.real; }\n"
     "function intDemo(k) { const C = { win: [1, -2], peach: [4, -1], top5: [2, 3], mid: [0, 6], tough: [3, 14] }[k] || [1, -2], real = S; if (DEMO_S) demoEnd();\n"
     "  S = fresh(); S.name = real && real.name || cname('neil'); S.who = real && real.who || 'neil'; if (real && real.rep) S.rep = { ...real.rep }; DEMO_S = { real };\n"
     "  S.ev = C[0]; newField(); const F = S.f, t = F.win + C[1], d1 = Math.round(t / 2); F.me = [d1, t - d1]; F.po = true; S.stage = 'final'; resume(); }\n"
     "try { const dk = INT_DEMO && sessionStorage.getItem('tp_int_demo'); if (dk) { sessionStorage.removeItem('tp_int_demo'); sessionStorage.removeItem('tp_season_open'); const t0 = Date.now(), iv = setInterval(() => { const b = $('#boot'); if (Date.now() - t0 > 90000) return clearInterval(iv); if (BOOT.on && MENU.on && b && !b.hidden && b.classList.contains('home') && !document.getElementById('intro')) { clearInterval(iv); intDemo(dk); } }, 300); } } catch (e) {} /* INT_DEMO: the test link */\n"
     "try { if (sessionStorage.getItem('tp_season_open')) {")
edit(IX, "try { if (location.hash === '#season-n31l' || location.hash === '#season-off') {",
     "try { var tdm = /^#tptv-(win|peach|top5|mid|tough)$/.exec(location.hash); if (tdm) { localStorage.setItem('tp_season_on', '1'); sessionStorage.setItem('tp_int_demo', tdm[1]); history.replaceState(null, '', location.pathname + location.search); } } catch (e) {} /* INT_DEMO (v0.49): #tptv-win etc. opens a test interview (season.js) */ "
     "try { if (location.hash === '#season-n31l' || location.hash === '#season-off') {")
edit(IX, "addEventListener('hashchange', function () { var h = location.hash; if (h !== '#season-n31l' && h !== '#season-off') return;",
     "addEventListener('hashchange', function () { var h = location.hash, tdm = /^#tptv-(win|peach|top5|mid|tough)$/.exec(h); if (tdm) { try { localStorage.setItem('tp_season_on', '1'); sessionStorage.setItem('tp_int_demo', tdm[1]); } catch (e) {} history.replaceState(null, '', location.pathname + location.search); location.reload(); return; } if (h !== '#season-n31l' && h !== '#season-off') return;")
h = IX.read_text(); IX.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.49'", h))
print('v0_49_int_demo: ok')
