"""v1.50 perf (perf agent, Neil 19 Dec: "the card after holing out still has a slower path (30-70 ms on the slowed machine). Can we fix?").
HOLED_SPLIT (gm-shot, gm-swing's hudPar, gm-home's REC): the end-of-hole card (a holed putt, chip or approach, the pin cam's holed take,
a gimme) no longer reads layout in finishShot, so the frame it appears in lays it out once, in the frame's own pass.
- What cost (4x CPU here: 15-43 ms of forced style + layout inside finishShot): PAR_AT_CARD's hudPar fit (the pink score and the
  "YARDS · CLUB" line: offsetWidth / getBoundingClientRect / scrollWidth, a few rounds) ran after cardPreEnd had taken the prebuilt
  card out of its off-screen layout but before it was shown, so the read threw the card's prebuilt layout away (the hidden card);
  then resFit (the sub line's fit) and REC.mid (HOLE_MID: the card placed in the middle of the room: the card's height, the HUD's
  bottom) laid the whole card out again; a gimme's card wasn't prebuilt at all (CARD_SHOT stopped at it), and its caddie line
  (AV.say) laid out its bubble in the same task.
- Now: (1) CARD_PREBUILD's hidden card (the frames between the ball stopping and finishShot: 650 ms, plus the pin cam's hold) gets
  two more steps: the hole's score word, the sub line (course · hole · par) and its fit (resFit), HOLE_MID's place for it
  (REC.midCalc: mid()'s own reads), the hidden shot boxes and swing sketch; then the pink score's fit for the coming score
  (hudParPre: the new score put in, hudPar's reads and steps, everything put back before the frame is drawn); finishShot finds them
  the same (strings, nodes, size, classes, HUD) and writes the results (REC.midSet, hudParUse) with no read; anything different and
  it writes / fits / places as before; (2) a gimme's hole card (the putt and the conceded one) is prebuilt like a holed ball's;
  (3) the gimme / pick-up caddie line (picked at the same point) is said as its own task just after the card's first frame;
  (4) the hole_end analytics ping goes from a 0 ms timer.
  The card, its word, place, drop animation, stamps ("IN THE HOLE!", the multiplayer score word) and sounds are as before, at the
  same moment. Multiplayer, the tutorial and pick-ups take the same path when their strings match, and v1.49's otherwise.
WATER_SPLIT (gm-shot): a water / OB card's tail (restorePrev: the ball back to where it was struck and the HUD's yardage, lie row
and shape fitted again, 15-20 ms of forced style + layout at 4x CPU) runs as its own task just after the card's first frame, as
CARD_SPLIT's plain card does (the camera holds there anyway: WATER_HOLD; the HUD stays as the flight left it for that frame; a tap on
Replay +1 / Take a drop +1 runs it first). Not in the tutorial, multiplayer or after a pin-cam hand-off.
false = as v1.49 (each flag on its own).
Run from the repo root: python3 tools/patches/v1_50_holed_card.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

# ---------- REC.midCalc / REC.midSet (gm-home): mid()'s reads and its writes, apart ----------
M = 'src/js/gm-home.js'
a = "    R.style.setProperty('top', Math.round(top - A.top) + 'px'); R.style.setProperty('bottom', 'auto'); }\n"
edit(M, a, a + """  function midCalc() { /* HOLED_SPLIT (v1.50): mid()'s reads and sums for the end-of-hole card, as if shown (it may still be hidden in its off-screen layout: the same size), no writes; null where mid() would clear the place */ const R = $('#result'); if (!R || !((REC_MID && R.classList.contains('recOn')) || (HOLE_MID && R.classList.contains('final') && !R.classList.contains('round') && !app.classList.contains('mp')))) return null;
    const A = $('#app').getBoundingClientRect(); let hb = A.top; for (const s of ['#top', '#tr']) { const e = $(s); if (e && e.offsetParent) { const r = e.getBoundingClientRect(); if (r.height) hb = Math.max(hb, r.bottom); } }
    const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden'; document.body.appendChild(pr); const cs = getComputedStyle(pr), sb = parseFloat(cs.paddingBottom) || 0, stp = parseFloat(cs.paddingTop) || 0; pr.remove();
    const u = UIS.s || 1, h = R.offsetHeight * u, bot = A.bottom - Math.max(0, sb - 12) - 10, room = bot - hb; let top = hb + Math.max(8, (room - h) / 2), k = 1;
    if (h > room - 8) { const t0 = A.top + stp + 8, r2 = bot - t0; top = t0 + Math.max(0, (r2 - h) / 2); if (h > r2) { k = Math.max(.72, r2 / h); top = t0; } }
    return { top: Math.round(top - A.top) + 'px', sc: k < 1 ? String(+(k * u).toFixed(3)) : null, to: u === 1 ? '0 0' : '' }; } /* (the same numbers mid() works out) */
  function midSet(v) { const R = $('#result'); if (!R || !v) return; R.style.removeProperty('scale'); if (v.sc != null) { R.style.setProperty('scale', v.sc); R.style.setProperty('transform-origin', v.to); } else R.style.removeProperty('transform-origin'); R.style.setProperty('top', v.top); R.style.setProperty('bottom', 'auto'); } /* HOLED_SPLIT: mid()'s writes, from midCalc's numbers */
""")
a = "return { load, home, open, close, tee, hole, fly, cardHtml, wire, flush, mid, fling, "
edit(M, a, "return { load, home, open, close, tee, hole, fly, cardHtml, wire, flush, mid, midCalc, midSet, /* (v1.50 HOLED_SPLIT) */ fling, ")

# ---------- hudPar's fit, worked out in the hold (gm-swing) ----------
W = 'src/js/gm-swing.js'
a = "function updateWindArrow() {"
edit(W, a, """function hudParT(pp) { let t = MPX && MPX.parText ? MPX.parText() : null; if (t == null) { const P = pp, d = (ROUND.holes || []).reduce((a, h) => a + h.strokes - h.par, 0) + (P && P.n === HOLE_N && P.len === (ROUND.holes || []).length ? P.d : 0); t = d > 0 ? '+' + d : d < 0 ? '\u2212' + -d : 'E'; } return t; } /* HOLED_SPLIT (v1.50): hudPar's score text for a given PAR_AT_CARD pending hole (the same sum) */
function hudParKey(el, lbl) { const tag = el.parentNode.querySelector('.nametag'), A = RECT.app; return [tag ? tag.textContent : '', el._n, el._k, el.hidden, lbl.textContent, lbl.className, app.classList.contains('flying'), A ? A.width + 'x' + A.height : '', UIS.s || 1, document.documentElement.className].join('|'); } /* HOLED_SPLIT: what hudPar's fit depends on (no layout read) */
function hudParPre(t) { const el = document.getElementById('hudPar'), lbl = document.getElementById('distLbl'); if (!el || !HUD_PAR || !lbl || el.hidden) return null; const tag = el.parentNode.querySelector('.nametag'), nm = tag ? tag.textContent : ''; if (nm !== el._n) return null; const k = t + '|' + nm, key = hudParKey(el, lbl); if (el._k === k) return { t, k, key, fit: false };
  const t0 = el.textContent, p0 = lbl.style.paddingLeft, f0 = lbl.style.fontSize; let v = null; try { el.textContent = t; if (el.offsetWidth && lbl.offsetWidth) { lbl.style.paddingLeft = ''; const over = Math.ceil(el.getBoundingClientRect().right + 4 - lbl.getBoundingClientRect().left); if (over > 0) lbl.style.paddingLeft = over + 'px'; lbl.style.fontSize = ''; let fs = 17; while (fs > 12 && lbl.scrollWidth > lbl.parentNode.clientWidth + 1) { fs -= 1; lbl.style.fontSize = fs + 'px'; } v = { t, k, key, fit: true, pad: lbl.style.paddingLeft, fs: lbl.style.fontSize }; } } finally { el.textContent = t0; lbl.style.paddingLeft = p0; lbl.style.fontSize = f0; } return v; } /* HOLED_SPLIT: hudPar's fit for the coming score, in a hold frame: the new score put in, the same reads and steps as hudPar, then all put back before the frame is drawn (nothing shows) */
function hudParUse(v) { const el = document.getElementById('hudPar'), lbl = document.getElementById('distLbl'); if (!v || !el || !HUD_PAR || !lbl) return false; const t = hudParT(PAR_AT_CARD ? G.parPend : null); if (t !== v.t || hudParKey(el, lbl) !== v.key) return false; if (el._t !== t) { el._t = t; el.textContent = t; el.hidden = false; } if (v.fit) { el._k = v.k; lbl.style.paddingLeft = v.pad; lbl.style.fontSize = v.fs; } return true; } /* HOLED_SPLIT: hudPar's text and fit from hudParPre, written with no read (anything different: hudPar as before) */
""" + a)

# ---------- HOLED_SPLIT (gm-shot) ----------
S = 'src/js/gm-shot.js'
a = "function cspSplit(S, holed, water, tdip, tcard, tHole, lie) {"
edit(S, a, """const HOLED_SPLIT = true; /* HOLED_SPLIT (perf agent v1.50, Neil 19 Dec: "the card after holing out still has a slower path (30-70 ms on the slowed machine). Can we fix?"): the end-of-hole card read layout three times inside finishShot (hudPar's fit of the pink score / "YARDS · CLUB" line, resFit's fit of the sub line, HOLE_MID's REC.mid placing it), and the first of those came after cardPreEnd had taken the prebuilt card out of its off-screen layout (hidden), so the card was laid out again from scratch, all in the one task before its first frame. Now: (1) CARD_PREBUILD's hidden card gets one more step (hspPre): the score word, the sub line and its fit (resFit), and HOLE_MID's place for it (REC.midCalc), laid out off-screen as the rest; finishShot finds them the same (strings, nodes, size, classes) and only writes the place (REC.midSet), with no read; anything different and it does them as before; (2) PAR_AT_CARD's hudPar (the pink score, its fit) runs first thing in finishShot, on the clean layout the last frame left, before the card is touched; (3) a gimme's hole card is prebuilt like a holed ball's (CARD_SHOT used to stop at it); (4) the hole_end analytics ping goes from a 0 ms timer; (5) the hidden shot boxes and swing sketch are prebuilt too, and the pink score's fit for the coming score is worked out in the hold (hudParPre: put in, read, put back before the frame is drawn) and written in finishShot with no read (hudParUse); (6) a gimme's / pick-up's caddie line (picked at the same point) is said as its own task just after the card's first frame. The same card, word, sub line, place, drop, stamps and sounds at the same moment. false = as v1.49 */
const HSP = { S: null, sub: null, word: null, at: null, key: '', mid: null, mk: '', nodes: null, par: null };
const hspWord = st => { const SC = { '-3': 'ALBATROSS!', '-2': 'EAGLE!', '-1': 'BIRDIE!', '0': 'PAR', '1': 'BOGEY', '2': 'DOUBLE BOGEY', ...(MAX_TRIPLE ? { '3': 'TRIPLE BOGEY' } : {}) }; return ACE_WORD && st === 1 ? 'HOLE IN ONE!' : (SC[st - HOLE.par] || `+${st - HOLE.par}`); }; /* HOLED_SPLIT: finishShot's word for a hole finished in st (the same; if it ever differs, finishShot writes its own) */
const hspSubT = st => { const SC = { '-3': 'ALBATROSS!', '-2': 'EAGLE!', '-1': 'BIRDIE!' }, ACE = ACE_WORD && st === 1; return `${ACE ? (SC[1 - HOLE.par] || '').replace('!', '').toLowerCase().replace(/^./, c => c.toUpperCase()) + ' · ' : ''}${(CID === 'lab' || CID === 'pinevalley') && AUGD && AUGD.realName ? AUGD.realName : COURSES.find(c => c.id === MENU.course)?.name || ((OSLER_DEV && CID === 'osler') || CID === 'tut' || CID === 'riviera' || CID === 'pinevalley' ? COURSE_NAME : 'Toronto Hunt')} · Hole ${labNo()} · Par ${HOLE.par}`; }; /* HOLED_SPLIT: finishShot's sub line for a hole finished in st */
function hspSay(t, o) { if (!HOLED_SPLIT) { AV.say(t, o); return; } const h = HOLE_N, sh = G.shot; requestAnimationFrame(() => setTimeout(() => { if (HOLE_N === h && G.shot === sh && G.view === 'result') try { AV.say(t, o); } catch (e) { console.error(e); } }, 0)); } /* HOLED_SPLIT: the caddie's gimme / pick-up line (picked now, as before) is said as its own task just after the frame the card first shows in (its bubble's layout was the one read left in finishShot); not if the hole has moved on by then */
function hspNodes() { const c = $('#resCard'), b = $('#resBtns'); return [c.firstElementChild, c.lastElementChild, b.firstElementChild, b.lastElementChild]; }
function hspMk() { const e = $('#resSub'), r = $('#result'); return [cspKey(), $('#resWord').textContent, e.textContent, e.style.fontSize, r.classList.contains('recOn'), app.classList.contains('mp'), RECT.app ? RECT.app.top + ',' + RECT.app.left : ''].join('|'); } /* HOLED_SPLIT: what the card's place depends on (no layout read; the HUD above it stays put through the hold) */
function hspPre(S, st) { HSP.S = null; HSP.mid = null; HSP.par = null; try { const r = $('#result'), w = $('#resWord'), e = $('#resSub'), word = hspWord(st), sub = hspSubT(st); if (w.textContent !== word) w.textContent = word; r.classList.remove('noWord'); cspSubDom(e, sub, true); const lc = $('#resLie'); if (lc) { lc.hidden = true; if (lc.textContent !== '') lc.textContent = ''; } resFit(); HSP.word = word; HSP.sub = sub; HSP.key = cspKey(); HSP.at = [e.firstChild, e.lastChild, e.style.fontSize]; if (HOLE_MID && REC.midCalc) { HSP.mid = REC.midCalc(); HSP.mk = hspMk(); HSP.nodes = hspNodes(); } HSP.S = S; } catch (er) { HSP.S = null; console.error(er); } } /* HOLED_SPLIT: in the hidden card laid out off-screen (CARD_PREBUILD's last step): its word, its sub line fitted, its place */
function hspSub(S, sub) { const e = $('#resSub'), a = HSP.at; return HSP.S === S && HSP.sub === sub && !!a && e.firstChild === a[0] && e.lastChild === a[1] && e.style.fontSize === a[2] && HSP.key === cspKey(); } /* HOLED_SPLIT: the sub line already there and fitted, for this card */
function hspMid(S) { const v = HSP.mid, n = HSP.nodes; HSP.mid = null; if (!v || HSP.S !== S || !n || HSP.mk !== hspMk()) return false; const m = hspNodes(); for (let i = 0; i < 4; i++) if (m[i] !== n[i]) return false; REC.midSet(v); if (window.__hspDbg) try { (window.__hspLog || (window.__hspLog = [])).push([v, REC.midCalc()]); } catch (e) {} return true; } /* HOLED_SPLIT: the place worked out in the hold, written with no read (anything different: REC.mid() as before) */
function cspSplit(S, holed, water, tdip, tcard, tHole, lie) {""")
# the prebuild: a gimme's hole card too, and the last step (word, sub line, place)
a = "function cardPreStep(S) { const P = CARDPRE, r = $('#result'); if (P.S !== S) { P.S = S; P.k = 0; P.card = P.btns = null; P.at = {}; } if (P.k > 3 || !r.hidden) return; /* only into a hidden card */"
edit(S, a, "function cardPreStep(S) { const P = CARDPRE, r = $('#result'); if (P.S !== S) { P.S = S; P.k = 0; P.card = P.btns = null; P.at = {}; P.g = false; P.grid = P.svg = null; } if (P.k > (HOLED_SPLIT ? 5 : 3) || !r.hidden) return; /* only into a hidden card */ /* (HOLED_SPLIT: one more step) */")
a = "pin: toPin, holed: !!S.holed, gimme: false };\n      P.card = holeCard((G.log || []).concat([e])); P.cut = P.card.indexOf('</ol>') + 5;"
edit(S, a, "pin: toPin, holed: !!S.holed, gimme: !!P.g }; const L2 = P.g ? [e, { n: G.stroke + 1, club: 'Putter', putt: true, gimme: true, conceded: true, lie: 'green', pin: 0, holed: true }] : [e]; /* HOLED_SPLIT: a gimme: the putt and the conceded one, as finishShot logs them */\n      if (P.g) G.stroke++; try { P.card = holeCard((G.log || []).concat(L2)); } finally { if (P.g) G.stroke--; } P.cut = P.card.indexOf('</ol>') + 5; /* (a gimme: the card counts the conceded stroke, as finishShot's does) */ if (HOLED_SPLIT) { P.grid = resGridHtml(S, lie, water, toPin, total, true); const sw = G.lastSwing; P.svg = sw && sw.pts.length >= 2 ? swingSvgHtml(sw) : null; } /* HOLED_SPLIT: the (hidden) shot boxes and swing sketch too, as finishShot makes them */")
a = "    if (P.k === 3) { b.innerHTML = P.btns; P.at.btns = [b.firstElementChild, b.lastElementChild]; P.k = 4; } /* the buttons */\n"
edit(S, a, a + """    else if (P.k === 4 && HOLED_SPLIT) { P.k = 5; if (P.grid != null) { const g = $('#resGrid'); g.innerHTML = P.grid; P.at.grid = [g.firstElementChild, g.lastElementChild]; } if (P.svg != null) { const v = $('#resSwingSvg'); v.innerHTML = P.svg; P.at.svg = [v.firstElementChild, v.lastElementChild]; } hspPre(S, P.g ? G.stroke + 1 : G.stroke); } /* HOLED_SPLIT: the next frame: the word, the sub line fitted, the place */
    else if (P.k === 5 && HOLED_SPLIT) { P.k = 6; if (PAR_AT_CARD && HSP.S === S) try { const st = P.g ? G.stroke + 1 : G.stroke; HSP.par = hudParPre(hudParT({ n: HOLE_N, len: (ROUND.holes || []).length, d: st - HOLE.par })); } catch (er) { HSP.par = null; console.error(er); } } /* HOLED_SPLIT: and the frame after: the pink score's fit for the coming score (put back at once) */
""")
a = "function cardShotStep(S) { const P = CARDPRE, r = $('#result'); if (P.S !== S) { P.S = S; P.k = 0; P.card = P.btns = P.grid = P.svg = null; P.at = {}; }"
edit(S, a, "function cardShotStep(S) { const P = CARDPRE, r = $('#result'); if (P.S !== S) { P.S = S; P.k = 0; P.card = P.btns = P.grid = P.svg = null; P.at = {}; P.g = false; } if (P.g) { cardPreStep(S); return; } /* HOLED_SPLIT: a gimme: the hole card */")
a = "if (holed || gimme || pickup) { P.k = 9; return; } /* it ends the hole: finishShot writes that card as before */"
edit(S, a, "if (holed || gimme || pickup) { if (HOLED_SPLIT && gimme && !holed && !pickup) { P.g = true; P.k = 0; cardPreStep(S); return; } /* HOLED_SPLIT: a gimme's hole card, prebuilt as a holed ball's */ P.k = 9; return; } /* it ends the hole: finishShot writes that card as before */")
# finishShot: the gimme / pick-up caddie line after the card's first frame
a = "if (gimme) { G.stroke++; holed = true; AV.say(line('gimme'), { mood: 'happy', force: true }); }"
edit(S, a, "if (gimme) { G.stroke++; holed = true; hspSay(line('gimme'), { mood: 'happy', force: true }); } /* (HOLED_SPLIT: said just after the card's first frame) */")
a = "if (pickup) { G.stroke = HOLE.par + 3; holed = true; AV.say(line('pickup'), { mood: 'sad', force: true }); }"
edit(S, a, "if (pickup) { G.stroke = HOLE.par + 3; holed = true; hspSay(line('pickup'), { mood: 'sad', force: true }); } /* (HOLED_SPLIT: said just after the card's first frame) */")

# finishShot: hudPar first
a = "  const ACE = ACE_WORD && holed && G.stroke === 1; /* ACE_WORD */\n"
edit(S, a, a + "  const hpEarly = !!(HOLED_SPLIT && PAR_AT_CARD && holed); if (hpEarly) { G.parPend = holed && !water ? { n: HOLE_N, len: (ROUND.holes || []).length, d: G.stroke - HOLE.par } : null; const hv = HSP.S === S ? HSP.par : null; HSP.par = null; let ok = false; try { ok = !!hv && hudParUse(hv); } catch (e) {} if (!ok) try { hudPar(PAR_FIT_PRE); } catch (e) {} } /* HOLED_SPLIT: PAR_AT_CARD's score and its fit as worked out in the hold (else hudPar), on the clean layout (as below; between the card's pieces its read threw the prebuilt card's layout away) */\n")
a = "  if (PAR_AT_CARD) { G.parPend = holed && !water ?"
edit(S, a, "  if (PAR_AT_CARD && !hpEarly) { G.parPend = holed && !water ?")
# the word (already there), the sub line (already fitted)
a = "  $('#resWord').textContent = word;"
edit(S, a, "  if (!(HOLED_SPLIT && holed && $('#resWord').textContent === word)) $('#resWord').textContent = word; /* (HOLED_SPLIT: already there) */")
a = "const subPre = !!(CARD_SPLIT && cspSub(S, subT, holed));"
edit(S, a, "const subPre = !!(CARD_SPLIT && cspSub(S, subT, holed)) || !!(HOLED_SPLIT && holed && hspSub(S, subT)); /* (HOLED_SPLIT: the hole's sub line, fitted in the hold) */")
a = "if (!(CARD_SPLIT && subPre)) resFit();"
edit(S, a, "if (!((CARD_SPLIT || HOLED_SPLIT) && subPre)) resFit();")
# the place
a = "if (HOLE_MID) try { REC.mid(); } catch (e) {} }"
edit(S, a, "if (HOLE_MID) try { if (!(HOLED_SPLIT && holed && hspMid(S))) REC.mid(); } catch (e) {} } /* (HOLED_SPLIT: the place worked out in the hold, written with no read) */")
# analytics after
a = "if (holed && TP_AN && CID !== 'tut') try { tpa('hole_end', {"
edit(S, a, "if (holed && TP_AN && CID !== 'tut') try { (HOLED_SPLIT ? (n, p) => setTimeout(() => tpa(n, p), 0) : tpa)('hole_end', { /* (HOLED_SPLIT: sent just after) */")

# ---------- WATER_SPLIT: the water / OB card's tail after its first frame, as CARD_SPLIT's plain card ----------
a = "function cspDefer(S, f) {"
edit(S, a, """const WATER_SPLIT = true; /* WATER_SPLIT (perf agent v1.50, with HOLED_SPLIT: "the same idea for water / OB cards"): a water / OB / penalty-area card read no layout of its own (CARD_SHOT and CARD_SPLIT's prebuilt sub line), but its tail did: restorePrev (the ball back to where it was struck, the HUD's yardage, lie row and shape fitted again: 15-20 ms of forced style + layout at 4x CPU in the card's task). As CARD_SPLIT's plain card, the tail (restorePrev, WATER_HOLD's camera hold) now runs as its own task just after the frame the card first shows in; till then the camera holds where it is (it stays there anyway: WATER_HOLD) and the HUD stays as the flight left it; a tap on the card (Replay +1 / Take a drop +1) runs it first if it hasn't run yet. Not in the tutorial, multiplayer, under the tutorial's dip or after a pin-cam hand-off. The card is the same, at the same moment. false = as v1.49 */
function wspSplit(S, holed, water, tdip, tcard, tHole) { return !!water && !holed && !tdip && !tcard && !tHole && !TUT_ON && !window.__mpIn && !RES_QUIET && !$('#result').hidden && !(PC_HANDOFF && S.pc && S.pc.on && !S.pc.skip); } /* WATER_SPLIT: a water / OB card on show */
""" + a)
a = "const spl = !!(CARD_SPLIT && cspSplit(S, holed, water, tdip, tcard, tHole, lie));"
edit(S, a, "const spl = !!(CARD_SPLIT && (cspSplit(S, holed, water, tdip, tcard, tHole, lie) || (WATER_SPLIT && wspSplit(S, holed, water, tdip, tcard, tHole)))); /* (WATER_SPLIT: a water / OB card's tail too) */")

# ---------- BUILD ----------
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.50'", s, count=1)
if s2 != s: f.write_text(s2)
