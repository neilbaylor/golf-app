# v904 (Neil 12 Dec 14:42-14:47):
#  - TUT_END2 ("The hit the course and do it again buttons both should be a touch taller. Also you're ready should have a touch more margin under it.
#    Let's also let you toss away that modal which is same as clicking on hit the course"): the tutorial's end card - Hit the Course 6 px taller,
#    Do it again 6 px taller, 6 px more under "You're ready!", and the card can be thrown away (= Hit the Course; a short drag springs back).
#  - HOLE_MID ("The post hole modal is a bit low. Let's have it vertically centered taking in to account the hud"): the end-of-hole card sits in the
#    middle of the room between the HUD (#top, #tr) and the bottom of the screen, as the record round card has since v877 (REC_MID's mid()).
#    false = at its fixed 208 px, as v903.
#  - (Neil 14:52, "On the course record modal the course name should be a touch higher"): the board's course name 3 px up (REC_NAME_UP).
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'

def sub(path, pairs):
    s = path.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path.name, old[:90], s.count(old))
        s = s.replace(old, new)
    path.write_text(s)

sub(R / 'js/gm-flags.js', [
("const TUT_AIM2_FREE = true;", "const TUT_END2 = true; /* v904 (Neil 12 Dec 14:42): the tutorial's end card: taller buttons, more room under You're ready!, and it can be thrown away (= Hit the Course). false = as v903 */\nconst TUT_AIM2_FREE = true;"),
])
sub(R / 'js/tut.js', [
("#tutO .btnT.again{margin-top:9px;font-size:16px;padding:9px 16px 6px}",
 "#tutO .btnT.again{margin-top:9px;font-size:16px;padding:9px 16px 6px}${TUT_END2 ? ' #tutO .rdy{margin-bottom:6px} #tutO .rdy~.btnT{padding-top:14px;padding-bottom:10px} #tutO .rdy~.btnT.again{padding-top:12px;padding-bottom:9px} #tutO .card.endT{touch-action:none}' : ''}"),
("w => w.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); if (TUT_AGAIN && b.dataset.a === 'again') again(); else leave(); } })); ui.firstChild && (ui.firstChild.style.background = 'rgba(24,36,22,.62)'); }",
 "w => { w.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); if (TUT_AGAIN && b.dataset.a === 'again') again(); else leave(); } }); if (TUT_END2 && TRF.end) try { const cd = w.firstChild; cd.classList.add('endT'); REC.fling(cd, () => (cd.isConnected ? cd : null), () => { leave(); return 'keep'; }); } catch (e) {} /* TUT_END2: thrown away = Hit the Course */ }); ui.firstChild && (ui.firstChild.style.background = 'rgba(24,36,22,.62)'); }"),
])
sub(R / 'js/gm-home.js', [
("const REC_LATER = true;", "const HOLE_MID = true; /* v904 (Neil 12 Dec 14:47, \"The post hole modal is a bit low. Let's have it vertically centered taking in to account the hud\"): the end-of-hole card is centred in the room under the HUD (REC_MID's mid()). false = at its fixed 208 px, as v903 */\nconst REC_LATER = true;"),
("if (!REC_MID || !R.classList.contains('recOn') || R.hidden) {", "if (R.hidden || !((REC_MID && R.classList.contains('recOn')) || (HOLE_MID && R.classList.contains('final') && !R.classList.contains('round')))) { /* (HOLE_MID: the end-of-hole card too) */"),
("return { load, home, open, close, tee, hole, fly, cardHtml, wire, flush,", "return { load, home, open, close, tee, hole, fly, cardHtml, wire, flush, mid, fling, /* (v904: mid for HOLE_MID, fling for the tutorial's end card) */"),
])
sub(R / 'js/gm-shot.js', [
("  if (!tdip && !tHole) { $('#result').hidden = false; app.classList.add('resulting'); sfx('pop'); }",
 "  if (!tdip && !tHole) { $('#result').hidden = false; app.classList.add('resulting'); sfx('pop'); if (HOLE_MID) try { REC.mid(); } catch (e) {} } /* HOLE_MID (v904): placed as it shows (a shot card: back to its own place) */"),
])
sub(R / 'index.html', [("#recBoard .rbT small{font-size:17px;line-height:1.1;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}", "#recBoard .rbT small{font-size:17px;line-height:1.1;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-3px} /* REC_NAME_UP (v904, Neil 12 Dec: 'a touch higher') */")])
s = (R / 'index.html').read_text(); assert "BUILD = 'v903'" in s; (R / 'index.html').write_text(s.replace("BUILD = 'v903'", "BUILD = 'v904'"))
print('v904')
