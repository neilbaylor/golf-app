# v908 (Neil 12 Dec 15:07, "Let's actually just change home to skip during the tutorial and remove the other one. And let users toss that modal too
# to keep going on the tutorial. Make sure it's above the spotlight grey out"):
#  - TUT_SKIP_B off (v905's pill under the bubble is gone).
#  - TUT_SKIP_HOME: in the tutorial the Home button reads SKIP and opens the "Skip the tutorial?" card (Skip it / Keep going) instead of the
#    Quit card; it's never dimmed by the spotlight and is always tappable. Back to HOME when the tutorial ends.
#  - The "Skip the tutorial?" card can be thrown away (= Keep going).
# false = as v907 (Home opens Quit this round?).
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'

def sub(path, pairs):
    s = path.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path.name, old[:90], s.count(old))
        s = s.replace(old, new)
    path.write_text(s)

sub(R / 'js/gm-flags.js', [
("const TUT_SKIP_B = true;", "const TUT_SKIP_HOME = true; /* v908 (Neil 12 Dec 15:07): in the tutorial the Home button reads SKIP and asks \"Skip the tutorial?\" (a card you can also throw away = Keep going); never dimmed by the spotlight. false = Home / Quit this round?, as v907 */\nconst TUT_SKIP_B = false;"),
])
sub(R / 'js/tut.js', [
("const keep = [$('#player'), $('#say'),", "const keep = [$('#player'), $('#say'), ...(TUT_SKIP_HOME ? [$('#homeBtn')] : []),"),
("w => w.addEventListener('click', e => { const a = e.target.closest('button'); if (!a) return; e.stopPropagation(); if (a.dataset.a === 'skip') leave(); else w.remove(); })); void keep; }",
 "w => { w.addEventListener('click', e => { const a = e.target.closest('button'); if (!a) return; e.stopPropagation(); if (a.dataset.a === 'skip') leave(); else w.remove(); }); if (TUT_SKIP_HOME) try { const cd = w.firstChild; cd.classList.add('endT'); REC.fling(cd, () => (cd.isConnected ? cd : null), () => { w.remove(); return 'keep'; }); } catch (e) {} /* TUT_SKIP_HOME: thrown away = Keep going */ }); void keep; }"),
("|| t.closest('#tutO .cardW') || t.closest('#tutO .skB') || t.closest('#quitUI'))) return true;",
 "|| t.closest('#tutO .cardW') || t.closest('#tutO .skB') || (TUT_SKIP_HOME && t.closest('#homeBtn')) || t.closest('#quitUI'))) return true;"),
("function stop() { app.classList.remove('tutEnd');",
 "function stop() { if (TUT_SKIP_HOME) { const h = $('#homeBtn'); if (h && h.dataset.lbl) { h.textContent = h.dataset.lbl; delete h.dataset.lbl; } } /* TUT_SKIP_HOME: Home again */ app.classList.remove('tutEnd');"),
("  if (TUT_AGAIN && window.__tutAgainNow) {",
 "  if (TUT_SKIP_HOME) { const h = $('#homeBtn'); if (h) { if (!h.dataset.lbl) h.dataset.lbl = h.textContent; h.textContent = 'Skip'; } addEventListener('click', e => { if (fin || !e.target.closest || !e.target.closest('#homeBtn') || !$('#homeBtn').dataset.lbl) return; e.stopPropagation(); e.preventDefault(); if (!document.querySelector('#tutO .cardW')) askSkip(); }, true); } /* TUT_SKIP_HOME (v908): Home reads Skip and asks Skip the tutorial? (ahead of Home's own Quit card) */\\n  if (TUT_AGAIN && window.__tutAgainNow) {"),
])
f = R / 'index.html'; s = f.read_text(); assert "BUILD = 'v907'" in s; f.write_text(s.replace("BUILD = 'v907'", "BUILD = 'v908'"))
print('v908')
