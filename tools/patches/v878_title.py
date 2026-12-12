# v878 (Neil 11 Dec 23:28-23:30, his phone's title log): the splash title jumped up 9 px at 0.93 s, the frame the game's start-up (vsplit) redrew the
# course card WITH its Course Record line: the first draw of the card (before the records code exists) had no line, so the card grew by the line and
# pushed the title up. Fonts were all loaded from the first frame (FLP): not the cause.
# Fix at the source (REC_SLOT): the card keeps the record line's room from its very first draw (an invisible stand-in line), and the real line takes
# its place. The v877 guess (SPLASH_CO_MEMO, remembering the row's height) is taken out.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
def sub(p, old, new, n=1):
    f = R / p; s = f.read_text(); c = s.count(old)
    assert c == n, (p, old[:80], c); f.write_text(s.replace(old, new))
# out: SPLASH_CO_MEMO (v877)
f = R / 'index.html'; s = f.read_text(); i = s.index('\n    var SPLASH_CO_MEMO = true;'); j = s.index('/* SPLASH_CO_MEMO */', i) + len('/* SPLASH_CO_MEMO */'); f.write_text(s[:i] + s[j:])
assert 'SPLASH_CO_MEMO' not in (R / 'index.html').read_text()
# REC_SLOT
sub('js/gm-home.js', "ci._pick = pick; try { if (REC_ON && box.id === 'courses') REC.home(ci, id); } catch (e) {} /* COURSE_RECORDS: the record line (home only) */",
    "ci._pick = pick; if (REC_ON && box.id === 'courses') { let rd = false; try { REC.home(ci, id); rd = true; } catch (e) {} if (!rd && REC_SLOT) recSlot(ci, id); } /* COURSE_RECORDS: the record line (home only) */ /* REC_SLOT: drawn before the records code is up (the splash's first card): its room kept */")
sub('js/gm-home.js', "const REC_ON = true,", "const REC_SLOT = true; /* REC_SLOT (v878, Neil 11 Dec: the splash title's 9 px jump at start-up, from his phone's title log): the course card keeps the Course Record line's room from its first draw (an invisible stand-in line until the real one is drawn), so the line arriving never changes the card's height. false = as v877 */\n"
    "function recSlot(ci, c) { if (!REC_SLOT || !['hunt', 'augusta', 'osler', 'riviera', 'pinevalley'].includes(c) || ci.querySelector('.recL')) return; ci.classList.add('recOn'); ci.insertAdjacentHTML('beforeend', '<span class=\"recL recPh\" aria-hidden=\"true\"><span class=\"mpFace\"></span><span class=\"rl\"><em>Course Record</em><span><b>70</b><i>-1</i><span class=\"who\">Name · Dec 1</span></span></span></span>'); }\n"
    "const REC_ON = true,")
# in REC.home: before the records have arrived (first launch) the room stays; the real line replaces the stand-in
sub('js/gm-home.js', "    if (!L.length) { if (hl) hl.hidden = true; ci.classList.remove('recOn'); return; }",
    "    if (!L.length) { if (hl) hl.hidden = true; if (REC_SLOT && !B && on(c)) { recSlot(ci, c); return; } for (const p of ci.querySelectorAll('.recPh')) p.remove(); ci.classList.remove('recOn'); return; } /* REC_SLOT: no records yet (the first launch, before /api/rec): keep the room */\n"
    "    for (const p of ci.querySelectorAll('.recPh')) p.remove();")
sub('index.html', "html #boot .courses.cs2 .cinfo .recL{flex:1 0 100%;", "html #boot .courses.cs2 .cinfo .recL.recPh{visibility:hidden;pointer-events:none}html #boot .courses.cs2 .cinfo .recL{flex:1 0 100%;")
print('v878 title in')
# The root cause, from Neil's log and the tests: the splash's stand-in for the course row (SPLASH_STILL, one 161 px box sized by hand, before v873) is
# replaced at start-up by the real row. The row is a flex item that grows into the free space, so ANY difference between the stand-in's content
# height and the real row's moves the title; the real row also depends on the screen width (the crests are sized in vw) and, since v873, carries
# the Course Record line. CO_SKEL: the stand-in is now the real row's own markup (five crest buttons, the card with its name, holes line, F9/B9/18
# chips and a stand-in record line), invisible, so the same CSS sizes it exactly like the real one on every screen. false = the fixed box, as v877
sub('index.html', "if (cr && !cr.firstChild && typeof CSEL2 !== 'undefined' && CSEL2) { cr.classList.add('cs2'); cr.innerHTML = '<span aria-hidden=\"true\" style=\"display:block;visibility:hidden;width:1px;height:' + (document.documentElement.classList.contains('cselCard') ? 161 : 144) + 'px\"></span>'; }",
    "if (cr && !cr.firstChild && typeof CSEL2 !== 'undefined' && CSEL2) { cr.classList.add('cs2'); var CO_SKEL = true, ids = ['hunt', 'augusta', 'osler', 'riviera', 'pinevalley'], cur = 'augusta'; try { var sc = JSON.parse(localStorage.getItem('sg_course') || 'null'); if (ids.indexOf(sc) >= 0) cur = sc; } catch (e) {}\n"
    "      if (CO_SKEL && H.classList.contains('cselCard')) { var hv = ' aria-hidden=\"true\" style=\"visibility:hidden\"', ch = cur === 'hunt' ? '' : '<span class=\"chips cur\"><i>F9</i><i>B9</i><i class=\"on\">18</i></span>'; cr.innerHTML = ids.map(function (c) { return '<span class=\"course cbg' + (c === cur ? ' sel' : '') + '\"' + hv + '></span>'; }).join('') + '<div class=\"cinfo recOn\"' + hv + '><div class=\"txs\"><div class=\"tx cur\"><b><span class=\"nm\">Palisade CC</span></b><span class=\"subs\"><small class=\"cur\">18 holes · Par 71</small></span></div></div><div class=\"chs\">' + ch + '</div><span class=\"recL\"><span class=\"mpFace\"></span><span class=\"rl\"><em>Course Record</em><span><b>70</b><i>-1</i><span class=\"who\">Name · Dec 1</span><span class=\"go\">View all</span></span></span></span></div>'; } /* CO_SKEL (v878) */\n"
    "      else cr.innerHTML = '<span aria-hidden=\"true\" style=\"display:block;visibility:hidden;width:1px;height:' + (document.documentElement.classList.contains('cselCard') ? 161 : 144) + 'px\"></span>'; }")
