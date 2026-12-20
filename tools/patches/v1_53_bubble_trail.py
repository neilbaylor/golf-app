"""v1.53 bubble typing + finger trail (perf agent; Neil approved both). Each change has its own flag, false = as v1.52.

- BUBBLE_FIXED (gm-flags): a speech bubble's line typed without layout. Before, every letter moved text from the shown span to the unseen
  (opacity 0) span, so each letter was a text change: style recalc + layout of the bubble (and on desktop the hover hit test that follows a
  layout). Now the whole line is the bubble's one text node from the start (laid out once, before typing: the same final size and line breaks
  as before) and the letters not typed yet are a CSS custom highlight (::highlight(bubT) { color: transparent }); each letter only moves the
  highlight's start: a repaint of the text, no style recalc, no layout. Same pop/grow animation, same timing, same mouth (the letter counters
  are untouched). Where the browser has no CSS.highlights (iOS < 17.2) the old two-span way runs, as before.
  Used by: the golfer's in-play bubble (AV.say), the home golfer's bubble (HOMEAV.say), the tour's booth / interview lines (typeLine, typeDone),
  Chip's fly-over line (flyType) and his playoff card (poType), and the tutorial host card, which mirrored the HUD bubble's text through a
  MutationObserver and now gets the same letter count from AV (AV.say's opts.mirror).
- TRAIL_LAZY (gm-swing): the full-screen finger-trail canvas (#trail, app size x PR, ~5 MB at PR 2 on a phone, ~11 MB at PR 3) keeps a
  0 x 0 backing while no trail is drawn: sized when a swing starts (trailReset, at the finger's touch: the backing is made there, before the first frame that draws), freed (width = height = 0) once the trail has faded and its
  last clear is on screen. The drawing code is unchanged (same canvas size while drawing, same strokes).
Run from the repo root: python3 tools/patches/v1_53_bubble_trail.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

FL, SC, HM, SE, TU, SW, H = 'src/js/gm-flags.js', 'src/js/gm-scenery.js', 'src/js/gm-home.js', 'src/js/season.js', 'src/js/tut.js', 'src/js/gm-swing.js', 'src/index.html'

# ---------- the switch and the helper (gm-flags, after setTxt) ----------
a = "function setTxt(el, v) { const t = String(v), c = el.firstChild; if (TEXT_DATA && t && c && c.nodeType === 3 && !c.nextSibling) { if (c.data !== t) c.data = t; } else el.textContent = t; } /* TEXT_DATA */"
edit(FL, a, a + "\n"
     "const BUBBLE_FIXED = true; /* v1.53 (Neil 19 Dec): a speech bubble's line is laid out once, whole, before it types; the letters not typed yet are hidden by a CSS highlight (::highlight(bubT), color: transparent) whose start moves a letter at a time: no text change, so no style recalc or layout per letter (the old way moved text between two spans). Without CSS.highlights (iOS < 17.2): the two spans, as before. false = as v1.52 */\n"
     "const BUBT = { h: null, /* BUBBLE_FIXED: set(el, text) puts the whole line in el (one text node) with all of it unseen and answers true (false: not available, do it the old way); show(el, n): the first n letters seen (all of them: the highlight lets go of el); off(el) */\n"
     "  ok() { if (this.h === null) { this.h = false; try { if (BUBBLE_FIXED && typeof Highlight === 'function' && typeof CSS !== 'undefined' && CSS.highlights) { this.h = new Highlight(); CSS.highlights.set('bubT', this.h); } } catch (e) { this.h = false; } } return !!this.h; },\n"
     "  set(el, t) { if (!el || !this.ok()) return false; this.off(el); const gone = []; this.h.forEach(r => { if (!r.endContainer.isConnected) gone.push(r); }); gone.forEach(r => this.h.delete(r)); /* (lines whose screen went away) */\n"
     "    t = String(t); el.textContent = t; const n = el.firstChild; if (n && t.length) { const r = new Range(); r.setStart(n, 0); r.setEnd(n, t.length); this.h.add(r); el._bt = r; } return true; },\n"
     "  show(el, k) { const r = el && el._bt; if (!r) return; const n = r.endContainer; if (n.nodeType !== 3 || k >= r.endOffset) { this.off(el); return; } if (r.startOffset !== k) r.setStart(n, Math.max(0, k)); },\n"
     "  off(el) { const r = el && el._bt; if (r) { this.h.delete(r); el._bt = null; } } };")

# ---------- the style (index.html) ----------
a = "#say.short{min-width:78px;box-sizing:border-box;text-align:center}"
edit(H, a, a + "\n::highlight(bubT){color:transparent} /* BUBBLE_FIXED (v1.53): the letters of a bubble's line not typed yet */")

# ---------- the in-play golfer (gm-scenery's AV) ----------
edit(SC, "bubble.hidden = false; sayA.textContent = ''; sayB.textContent = text; st.drawn = 0;",
     "bubble.hidden = false; st.bt = BUBT.set(bubble, text); /* BUBBLE_FIXED: the whole line, unseen */ if (!st.bt) { if (bubble.firstChild !== sayA || bubble.lastChild !== sayB) { bubble.textContent = ''; bubble.append(sayA, sayB); } sayA.textContent = ''; sayB.textContent = text; } st.mirror = st.bt && opts.mirror || null; /* BUBBLE_FIXED: another element typing along (the tutorial host card) */ if (st.mirror) BUBT.show(st.mirror, 0); st.drawn = 0;")
edit(SC, "if (st.shown !== st.drawn) { st.drawn = st.shown; setTxt(sayA, st.text.slice(0, st.shown)); setTxt(sayB, st.text.slice(st.shown)); /* TEXT_DATA */ }",
     "if (st.shown !== st.drawn) { st.drawn = st.shown; if (st.bt) { BUBT.show(bubble, st.shown); if (st.mirror) BUBT.show(st.mirror, st.shown); } /* BUBBLE_FIXED: no text change */ else { setTxt(sayA, st.text.slice(0, st.shown)); setTxt(sayB, st.text.slice(st.shown)); /* TEXT_DATA */ } }")

# ---------- the home golfer (gm-home's HOMEAV) ----------
edit(HM, "b.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; b.lastChild.textContent = text; /* sized to the whole line from the start; the words type into it */",
     "const bt = BUBT.set(b, text); /* BUBBLE_FIXED: the whole line, unseen */ if (!bt) { b.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; b.lastChild.textContent = text; } /* sized to the whole line from the start; the words type into it */")
edit(HM, "talk = { text, n: 0, w: 0, acc: 0, hold: 0, vis: 'closed', vt: 0 }; }",
     "talk = { text, n: 0, w: 0, acc: 0, hold: 0, vis: 'closed', vt: 0, bt }; }")
edit(HM, "if (talk.n !== talk.w) { talk.w = talk.n; if (hb.childNodes.length === 2) {",
     "if (talk.n !== talk.w) { talk.w = talk.n; if (talk.bt) BUBT.show(hb, talk.n); /* BUBBLE_FIXED */ else if (hb.childNodes.length === 2) {")
edit(HM, "place(hb, hb.childNodes.length === 2); /* text rewritten",
     "place(hb, talk.bt || hb.childNodes.length === 2); /* (BUBBLE_FIXED: the line's box is the whole line's too) */ /* text rewritten")

# ---------- the tour (season.js): booth / interview, Chip's fly-over and playoff card ----------
BT = "typeof BUBT !== 'undefined' && BUBT.set(p, t)"
edit(SE, "if (!SEA_TYPE) { p.textContent = t; return; } p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; b.textContent = t; talk(true); const t0 = performance.now(), clk = typeClock(t); let n = 0, pz0 = false;",
     "if (!SEA_TYPE) { p.textContent = t; return; } const bt = " + BT + "; /* v1.53 BUBBLE_FIXED */ if (!bt) p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; if (!bt) b.textContent = t; talk(true); const t0 = performance.now(), clk = typeClock(t); let n = 0, pz0 = false;")
edit(SE, "if (pz !== pz0) { pz0 = pz; talk(!pz); } } if (k !== n) { n = k; a.textContent = t.slice(0, n); b.textContent = t.slice(n); } if (n < t.length) poRAF",
     "if (pz !== pz0) { pz0 = pz; talk(!pz); } } if (k !== n) { n = k; if (bt) BUBT.show(p, n); else { a.textContent = t.slice(0, n); b.textContent = t.slice(n); } } if (n < t.length) poRAF")
edit(SE, "/* (v0.50 INT_TYPE: done, when it's all there) */ p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; b.textContent = t; const t0 = performance.now(), typeClk = typeClock(t); let n = 0; root._typing = { p, t, done };",
     "/* (v0.50 INT_TYPE: done, when it's all there) */ const bt = " + BT + "; /* v1.53 BUBBLE_FIXED */ if (!bt) p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; if (!bt) b.textContent = t; const t0 = performance.now(), typeClk = typeClock(t); let n = 0; root._typing = { p, t, done, bt };")
edit(SE, "/* v1.04 TYPE_PAUSE */ if (k !== n) { n = k; a.textContent = t.slice(0, n); b.textContent = t.slice(n); } if (n < t.length) typeRAF",
     "/* v1.04 TYPE_PAUSE */ if (k !== n) { n = k; if (bt) BUBT.show(p, n); else { a.textContent = t.slice(0, n); b.textContent = t.slice(n); } } if (n < t.length) typeRAF")
edit(SE, "root._typing = null; T.p.textContent = T.t; if (root._mouth)",
     "root._typing = null; if (T.bt && T.p._bt) BUBT.show(T.p, T.t.length); /* v1.53 BUBBLE_FIXED: the line is already all there, unseen */ else T.p.textContent = T.t; if (root._mouth)")
edit(SE, "if (!SEA_TYPE) { p.textContent = t; return; } p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; b.textContent = t; talk(true); const t0 = performance.now(), typeClk = typeClock(t); let n = 0;",
     "if (!SEA_TYPE) { p.textContent = t; return; } const bt = " + BT + "; /* v1.53 BUBBLE_FIXED */ if (!bt) p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; if (!bt) b.textContent = t; talk(true); const t0 = performance.now(), typeClk = typeClock(t); let n = 0;")
edit(SE, "/* v1.06 */ /* v1.04 TYPE_PAUSE */ if (k !== n) { n = k; a.textContent = t.slice(0, n); b.textContent = t.slice(n); } if (n < t.length) flyRAF",
     "/* v1.06 */ /* v1.04 TYPE_PAUSE */ if (k !== n) { n = k; if (bt) BUBT.show(p, n); else { a.textContent = t.slice(0, n); b.textContent = t.slice(n); } } if (n < t.length) flyRAF")

# ---------- the tutorial host card (tut.js: its source is a JSON string, so \" and \n are escaped here) ----------
edit(TU, r"""pEl.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; pEl.lastChild.textContent = TXT; let typed = false;\n    const mo2 = new MutationObserver(() => { if (!typed) return;""",
     r"""const bt = typeof BUBT !== 'undefined' && BUBT.set(pEl, TXT); /* v1.53 BUBBLE_FIXED: the card's line types along with AV's own (opts.mirror), no text copied over */ if (!bt) { pEl.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; pEl.lastChild.textContent = TXT; } let typed = false;\n    const mo2 = new MutationObserver(() => { if (!typed || bt) return;""")
edit(TU, "AV.say(TXT, { tut: true, force: true, mood: 'happy', moodFor: 1.5, cps: TUT_HOST_CPS || 0 }); } catch (e) {} }, 650), t2 = setTimeout(() => { pEl.firstChild.textContent = TXT; pEl.lastChild.textContent = ''; }, 6500);",
     "AV.say(TXT, { tut: true, force: true, mood: 'happy', moodFor: 1.5, cps: TUT_HOST_CPS || 0, mirror: bt ? pEl : null }); } catch (e) {} }, 650), t2 = setTimeout(() => { if (bt) { const r = pEl._bt; if (r && r.endContainer.nodeType === 3) r.setStart(r.endContainer, r.endOffset); return; } /* (BUBBLE_FIXED: all of it seen; a line still typing on the HUD bubble carries on over it, as the copied text did) */ pEl.firstChild.textContent = TXT; pEl.lastChild.textContent = ''; }, 6500);")

# ---------- the finger trail (gm-swing) ----------
a = "function sizeTrail() { const r = RECT.app; trail.width = r.width * PR; trail.height = r.height * PR; trail._k = null; /* resizing wipes the canvas: draw it again */ }"
edit(SW, a, "const TRAIL_LAZY = false; /* v1.53 (Neil 19 Dec): the full-screen finger-trail canvas holds a 0 x 0 backing while no trail is drawn (it was app size x PR all the time, ~5 MB at PR 2): sized as a swing starts, freed once the trail has faded and its last clear is shown. The same canvas size while it draws, the same strokes. false = as v1.52 */\n"
     "function sizeTrail() { const r = RECT.app; if (TRAIL_LAZY && !trail._on) { if (trail.width || trail.height) trail.width = trail.height = 0; trail._k = null; return; } /* TRAIL_LAZY: not drawing: no backing (sized when a swing starts) */ trail.width = r.width * PR; trail.height = r.height * PR; trail._k = null; /* resizing wipes the canvas: draw it again */ }")
edit(SW, "function trailReset() { trailPts = [];",
     "function trailReset() { if (TRAIL_LAZY && !trail._on) { trail._on = true; sizeTrail(); tctx.clearRect(0, 0, 1, 1); } /* TRAIL_LAZY: the backing for this swing, made here as the finger goes down (the clear makes it now, not in the first frame that draws the trail) */ trailPts = [];")
edit(SW, "if (!trailDirty && !live) return;\n  const was = trailAlpha > 0 && trailPts.length > 1;",
     "if (TRAIL_LAZY && live && !trail._on) { trail._on = true; sizeTrail(); } /* TRAIL_LAZY (a safety: a trail to draw has its backing) */\n"
     "  if (!trailDirty && !live) { if (TRAIL_LAZY && trail._on && trailFading) { trail._on = false; sizeTrail(); } /* TRAIL_LAZY: faded and cleared: the backing goes */ return; }\n"
     "  const was = trailAlpha > 0 && trailPts.length > 1;")

# ---------- the build label ----------
s = (R / H).read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.53'", s, count=1)
if s2 != s: (R / H).write_text(s2)
print('v1.53 bubble typing + finger trail: ok')
