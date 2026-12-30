#!/usr/bin/env python3
r"""v3.93 LAY_LEAN (Neil 29 Dec 22:39 "Do 1 and 2 and see if you can see why 3 happened"; his slow-tablet v3.91 ?prof: a 74 ms frame
in flight, 61 of it layout our script asked for; 53-59 ms frames as fly-overs start, 13-21 of it the same). The page is measured
fewer times in the frames where the ball lands and where a hole starts; what is drawn is the same. ?nolaylean = as v3.92.
 - the caddie's words: the widths of the golfer's lines are learned a few at a time on the tee (BUBFIT.learn), so a line said in flight
   is fitted by BUBBLE_STILL's sums (est) and not in a hidden copy; its box's width is known, its place is only read when putting,
   and a bubble or a stamp that wasn't showing starts its pop-in without a forced restyle
 - playHole hides the finished hole's card before REC.tee, which measured it to place it
 - under a fly-over the yardage label's and the lie row's fits wait for the start of the next frame, when nothing else is waiting
 - Coniferous's straw marram (FESCUE_FX.strawG): a pause inside each bed (one step a bed: up to 24 ms at 6x)
 - ?prof: how many of a slow frame's profiler samples were in our script. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(p, a, b, done, n=1):
    s = rd(p)
    if done in s: return
    assert s.count(a) == n, (p, s.count(a), a[:90]); assert done in b, done; wr(p, s.replace(a, b))
F, SC, SH, SW, LP, CD = ('js/gm-' + x + '.js' for x in ('flags', 'scenery', 'shot', 'swing', 'loop', 'caddie'))
sub(F, "const restyle = el =>", "const LAY_LEAN = !/[?&]nolaylean\\b/.test(location.search); /* v3.93: see tools/patches/v3_93_lay_lean.py */\nconst restyle = el =>", "const LAY_LEAN =")
# the stamp
sub(SH, "s.classList.remove('go'); restyle(s); s.classList.add('go'); clearTimeout(stampTO); stampTO = setTimeout(() => s.classList.remove('go'), 1600); }",
    "const on = s.classList.contains('go') || performance.now() - (s._off || 0) < 50; s.classList.remove('go'); if (on || !LAY_LEAN) restyle(s); /* (LAY_LEAN: not up: nothing to restart) */ s.classList.add('go'); clearTimeout(stampTO); stampTO = setTimeout(() => { s.classList.remove('go'); s._off = performance.now(); }, 1600); }", "s._off = performance.now(); }, 1600)")
sub(SH, "clearTimeout(stampTO); $('#stamp').classList.remove('go');", "clearTimeout(stampTO); $('#stamp').classList.remove('go'); $('#stamp')._off = performance.now();", "$('#stamp')._off = performance.now();")
# the bubble
sub(SC, "    bubble.style.animation = 'none'; restyle(bubble); bubble.style.animation = '';", "    if (!hid) { bubble.style.animation = 'none'; restyle(bubble); bubble.style.animation = ''; } /* (LAY_LEAN: it was hidden in the last picture: its pop-in starts by itself) */", "if (!hid) { bubble.style.animation")
sub(SC, "    st.hold = !!opts.hold; /* TUT_PLAY: a tutorial line stays up until the step is done */ const bf =", "    const hid = LAY_LEAN && bubble.hidden && st.hidF; /* LAY_LEAN */ st.hold = !!opts.hold; /* TUT_PLAY: a tutorial line stays up until the step is done */ const bf =", "const hid = LAY_LEAN &&")
sub(SC, "bubble.classList.remove('short'); bubble.classList.toggle('short', bubble.offsetWidth < 78); } /* BUB_FIT:", "const bw = LAY_LEAN && BUBBLE_STILL && bf && bf.w && bf.cw && bf.eg != null ? Math.round(bf.cw + bf.eg) : -1; bubble.classList.remove('short'); bubble.classList.toggle('short', (bw >= 0 ? bw : bubble.offsetWidth) < 78); } /* (LAY_LEAN: a pinned box's width is known) */ /* BUB_FIT:", "const bw = LAY_LEAN &&")
s = rd(SC); a = "    if (SAY_DODGE) { st.rect = null; const c = RECT.canvas; if (c) { const r = bubble.getBoundingClientRect(), m = 16; st.rect = { l: r.left - c.left - m, r: r.right - c.left + m, t: r.top - c.top - m, b: r.bottom - c.top + m }; } if (holeUnder())"
if 'function sayRect()' not in s:
    assert s.count(a) == 1; s = s.replace(a, "    if (SAY_DODGE) { st.rect = null; if (!LAY_LEAN) sayRect(); if (holeUnder())")
    a = "    if (!st.rect || G.mode !== 'putt' || typeof PIN !== 'object' || !PIN) return false;"; assert s.count(a) == 1
    s = s.replace(a, "    if (G.mode !== 'putt' || typeof PIN !== 'object' || !PIN) return false; if (!st.rect && LAY_LEAN) sayRect(); if (!st.rect) return false; /* (LAY_LEAN: its place read once a line, and only when putting) */")
    a = "  function holeUnder() { /* SAY_DODGE:"; assert s.count(a) == 1
    s = s.replace(a, "  function sayRect() { const c = RECT.canvas; if (!c) return; const r = bubble.getBoundingClientRect(), m = 16; st.rect = { l: r.left - c.left - m, r: r.right - c.left + m, t: r.top - c.top - m, b: r.bottom - c.top + m }; }\n" + a)
    # its fit
    a = "    let r = this.c.get(k); if (r) { S.hit++; return r; } if (this.busy())"; assert s.count(a) == 1
    s = s.replace(a, "    let r = this.c.get(k); if (r) { S.hit++; return r; } if (LAY_LEAN && BUBBLE_STILL && G.view === 'flight' && !this.busy()) { r = this.est(el, t, P, read, keep); if (r) { S.arith++; return r; } } /* LAY_LEAN: in flight too, from the words learned on the tee */ if (this.busy())")
    a = "box = bb ? edge : 0, inner ="; assert s.count(a) == 1; s = s.replace(a, "box = bb ? edge : 0; o.eg = edge; const inner =")
    a = "const o = { t, w: '', fs: '', wide: false, n: 1 }, pin = w =>"; assert s.count(a) == 1; s = s.replace(a, "const o = { t, w: '', fs: '', wide: false, n: 1, eg: I.edge }, pin = w =>")
    a = "  est(el, t, P, read, keep) {"; assert s.count(a) == 1
    s = s.replace(a, """  learn(el, who) { /* LAY_LEAN: the widths of every word in this golfer's lines, 25 a call, in one hidden copy laid out once (as lay() measures them); called on the tee while nothing moves */
    if (this.lw !== who + '|' + this.ep) { this.lw = who + '|' + this.ep; const W = new Set(), all = v => { if (typeof v === 'string') { for (const w of v.match(/\\S+/g) || []) if (w.indexOf('{') < 0) W.add(w); } else if (v && typeof v === 'object') for (const x of Object.values(v)) all(x); }; all(VOICE.neil); all(VOICE[who]); try { all(HAZ_K.lines); } catch (e) {} this.lq = [...W]; }
    if (!this.lq || !this.lq.length) return; const first = !this.cx.has(this.ep + '|' + this.iw + (app.classList.contains('putting') ? 'p' : 'f') + el.style.maxWidth + '|') || !this.words(this.base).sp, L = first ? [] : this.lq.splice(0, 25), M = el.cloneNode(false), s = M.style, R = document.createRange(); M.hidden = false; M.removeAttribute('aria-live'); M.classList.remove('short', 'bwide', 'bstill'); s.whiteSpace = s.textIndent = s.textAlign = ''; s.visibility = 'hidden'; s.animation = 'none'; s.scale = 'none'; s.width = ''; s.fontSize = ''; el.parentNode.insertBefore(M, el.nextSibling);
    try { const base = this.base = Math.round(parseFloat(getComputedStyle(M).fontSize)) || 18; this.two = !BUBT.ok(); this.ck = this.ep + '|' + this.iw + (app.classList.contains('putting') ? 'p' : 'f') + el.style.maxWidth + '|'; const C = this.words(base); if (first) { this.lay(M, R, 'on the green', 0, false); if (!C.sp || !this.cx.has(this.ck)) this.lq = []; return; } /* (the first call: the box's own measures only) */
      M.textContent = L.join(' '); const nd = M.firstChild, k = M.getBoundingClientRect().width / (M.offsetWidth || 1) || 1; let i = 0, h0 = 0; for (const w of L) { R.setStart(nd, i); R.setEnd(nd, i + w.length); i += w.length + 1; const q = R.getBoundingClientRect(); if (!h0 || q.height < h0) h0 = q.height; if (q.width && q.height < h0 * 1.5) C.m.set(w, q.width / k); } } catch (e) { this.lq = []; console.error(e); } finally { M.remove(); } },
""" + a)
    wr(SC, s)
sub(SC, "    if (st.park) parked(); /* GREEN_READ */ if (st.wait", "    if (LAY_LEAN && BUBBLE_FIT && BUBBLE_STILL && BUBFIT.on && G.view === 'swing' && SW.phase === 'idle' && !G.camTween && !MENU.on && !FLY.on && !INTRO.on && !CJ.g) BUBFIT.learn(bubble, G.who); /* LAY_LEAN */ if (st.park) parked(); /* GREEN_READ */ if (st.wait", "BUBFIT.learn(bubble, G.who)")
s = rd(SC); a = "  function update(dt, t) {\n    // talking\n"
if 'st.hidF = bubble.hidden' not in s: assert s.count(a) == 1; wr(SC, s.replace(a, "  function update(dt, t) { st.hidF = bubble.hidden; /* LAY_LEAN: as in the picture on screen */\n    // talking\n"))
# hole start
sub(LP, "function playHole() { tpaHole();", "function playHole() { if (LAY_LEAN) $('#result').hidden = true; /* LAY_LEAN: gone before REC.tee, which measured it to place it */ tpaHole();", "if (LAY_LEAN) $('#result').hidden = true;")
sub(LP, "edgePanStep(dt); if (DL_LATER) setDistLbl(null); if (LS_LATER) fitLieSlope();", "edgePanStep(dt); if (LAY_LEAN && FLY.on && (DL_LATER || LS_LATER)) FITQ.on = true; /* LAY_LEAN: at the next frame's start */ else { if (DL_LATER) setDistLbl(null); if (LS_LATER) fitLieSlope(); }", "FITQ.on = true; /* LAY_LEAN: at")
sub(LP, "  if (_parFitQ) { _parFitQ = false;", "  if (FITQ.on) { FITQ.on = false; try { if (DL_LATER) setDistLbl(null); if (LS_LATER) fitLieSlope(); if (FITQ.row) { FITQ.row = false; fitLieRow(true); } } catch (e) { console.error(e); } } /* LAY_LEAN: a fly-over's labels fitted while the layout is clean */\n  if (_parFitQ) { _parFitQ = false;", "if (FITQ.row) { FITQ.row = false;")
sub(SW, "function fitLieRow() { const el = $('#lieSlope'), A = LS_ALTS || [];", "const FITQ = { on: false, row: false, fly() { try { return FLY.on; } catch (e) { return false; } } }; /* LAY_LEAN: fits put off to the next frame's start (under a fly-over); (fly: this runs before there is a FLY, too) */\nfunction fitLieRow(now) { if (LAY_LEAN && !now && FITQ.fly()) { FITQ.on = FITQ.row = true; return; } FITQ.row = false; const el = $('#lieSlope'), A = LS_ALTS || [];", "const FITQ =")
# the straw marram's beds
s = rd('js/gm-course.js')
if 'STRAW_SLICE' not in s:
    a = "for (let i = 0, n = Math.round(A / K.cl); i < n; i++) { const cu ="; assert s.count(a) == 1; s = s.replace(a, "for (let i = 0, n = Math.round(A / K.cl); i < n; i++) { if (BUILD_TSLICE && (i & 7) === 7 && bsDue()) yield; /* STRAW_SLICE (v3.93): a big bed was one step */ const cu =")
    a = "for (let i = 0, n = Math.round(A / K.single); i < n; i++) { const u ="; assert s.count(a) == 1; s = s.replace(a, "for (let i = 0, n = Math.round(A / K.single); i < n; i++) { if (BUILD_TSLICE && (i & 7) === 7 && bsDue()) yield; const u =")
    wr('js/gm-course.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.93: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.93'", h, count=1))
# ?prof
s = rd('js/gm-prof.js'); a = "return [...C].sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => k + ' ' + v).join(', '); }; /* PROF_JSP */"
if 'samples in our script' not in s:
    assert s.count(a) == 1; wr('js/gm-prof.js', s.replace(a, "let al = 0, me = 0; for (const [t, nm] of SJ) if (t >= a && t <= b) { al++; if (nm) me++; } const tx = [...C].sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => k + ' ' + v).join(', '); return al ? tx + (tx ? ' · ' : '') + `${me} of ${al} samples in our script` : tx; }; /* PROF_JSP (v3.93: and how many: few = the browser or the tablet held it up) */"))
