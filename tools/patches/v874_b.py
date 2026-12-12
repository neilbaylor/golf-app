# v874 (2): the record line shows on a first visit even when the records arrive before the home screen is up; a record round card drops the
# last shot's swing sketch (the gap and "Straight" above the buttons) so the card fits.
def rep(s, a, b):
    assert s.count(a) == 1, a[:80]; return s.replace(a, b)
P = 'src/js/gm-home.js'; s = open(P, encoding='utf-8').read()
s = rep(s, "function relist() { try { if (hl && hl.parentNode) home(hl.parentNode, hl._c); else if (MENU.on) NINEUI.drawHome(); } catch (e) {} }",
        "let relN = 0; function relist() { try { if (hl && hl.parentNode) home(hl.parentNode, hl._c); else if (MENU.on) NINEUI.drawHome(); else if (++relN < 80) setTimeout(relist, 500); } catch (e) {} }")
open(P, 'w', encoding='utf-8').write(s)
P = 'src/index.html'; s = open(P, encoding='utf-8').read()
s = rep(s, "#result.round.recOn .rst{display:none}", "#result.round.recOn .rst,#result.round.recOn #resBody{display:none}")
open(P, 'w', encoding='utf-8').write(s); print('v874 b ok')
