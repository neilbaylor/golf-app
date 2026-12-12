# v905 (Neil 12 Dec 14:58, "Let's do B for skip button"): TUT_SKIP_B - a "Skip tutorial ›" pill sits just under Neil's bubble on every tutorial step
# (paper pill, the Home button's look, tilted -1.5deg), above the spotlight's dimming so it stays bright and tappable. It opens the usual
# "Skip the tutorial?" card (Skip it / Keep going). It follows the bubble wherever it goes and is hidden when the bubble is. false = none, as v904.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'

def sub(path, pairs):
    s = path.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path.name, old[:90], s.count(old))
        s = s.replace(old, new)
    path.write_text(s)

sub(R / 'js/gm-flags.js', [
("const TUT_END2 = true;", "const TUT_SKIP_B = true; /* v905 (Neil 12 Dec 14:58, option B): a Skip tutorial pill just under Neil's bubble on every step, bright over the spotlight; it asks first (Skip it / Keep going). false = none, as v904 */\nconst TUT_END2 = true;"),
])
sub(R / 'js/tut.js', [
("#tutO .card.endT{touch-action:none}' : ''}",
 "#tutO .card.endT{touch-action:none}' : ''}${TUT_SKIP_B ? ' #tutO .skB{position:absolute;z-index:2;pointer-events:auto;font:13px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;padding:6px 12px 4px;border:2.5px solid var(--ink);border-radius:999px;background:var(--paper);box-shadow:2px 3px 0 var(--ink);color:var(--ink);transform:rotate(-1.5deg);transform-origin:0 0;cursor:pointer;white-space:nowrap} #tutO .skB:active{transform:rotate(-1.5deg) translate(1px,2px);box-shadow:1px 1px 0 var(--ink)} html.uiS #tutO .skB{transform:scale(var(--ui)) rotate(-1.5deg)} html.uiS #tutO .skB:active{transform:scale(var(--ui)) rotate(-1.5deg) translate(1px,2px)}' : ''}"),
("done.add(id); if (o.say) bub(o.say);",
 "done.add(id); if (TUT_SKIP_B) { const k = document.createElement('button'); k.type = 'button'; k.className = 'skB'; k.textContent = 'Skip tutorial ›'; k.hidden = true; k.onclick = e => { e.stopPropagation(); askSkip(); }; ui.appendChild(k); st.skB = k; } /* TUT_SKIP_B (v905): placed under the bubble in draw() */ if (o.say) bub(o.say);"),
("const sr = $('#say').hidden ? null : $('#say').getBoundingClientRect();",
 "const sr = $('#say').hidden ? null : $('#say').getBoundingClientRect(); if (st.skB) { const k = st.skB; k.hidden = !sr || !!document.querySelector('#tutO .cardW'); if (!k.hidden) { const x = Math.round(sr.left + 2) + 'px', y = Math.round(sr.bottom + 12) + 'px'; if (k.style.left !== x) k.style.left = x; if (k.style.top !== y) k.style.top = y; } } /* TUT_SKIP_B: just under the bubble (not while a card is up) */"),
("|| t.closest('#tutO .cardW') || t.closest('#quitUI'))) return true;",
 "|| t.closest('#tutO .cardW') || t.closest('#tutO .skB') || t.closest('#quitUI'))) return true; /* (TUT_SKIP_B: the pill) */"),
])
s = (R / 'index.html').read_text(); assert "BUILD = 'v904'" in s; (R / 'index.html').write_text(s.replace("BUILD = 'v904'", "BUILD = 'v905'"))
print('v905')
