#!/usr/bin/env python3
"""BUBBLE_STILL: the golfer's speech bubble (#say) has its final box from its first frame and keeps it while the line types.
Neil 25 Dec 14:20, after v2.85's BUBBLE_FIT: "Sometimes you see the speech bubbles resize as the typing/talking happens.
Could they always just be the right size?"

BUBBLE_STILL (ON; ?nobubblestill = as v2.85 for this tab; needs BUBBLE_FIT). What could change the box after it appeared, and
what closes each:
  1. One line under the two-span typing (every iPhone browser): the box hugged the text by itself, and the text is a few px
     wider for a moment each time the typing passes through a ligature (ll, ff, fi, fl). Now every line's box is pinned: one
     line gets a width too (its text + the room its ligatures need), no wrapping, and a one-word centred bubble (.short)
     holds its words by an indent instead of centring, so they don't shift either.
  2. A line set while a swing is on was shown unfitted and fitted later. Now it is fitted without touching the page from the
     widths of words already measured (BUBFIT.est: only when every word is known and nothing is within 1 px of a limit),
     else it waits (st.wait) and is said, already fitted, when the swing's window is over (0.3 s after the strike); a waiting
     pre-shot line is dropped if the shot went.
  3. The green's narrow rule arriving or leaving with a line up re-fitted it (and the CSS itself re-wrapped it). Now a pinned
     box takes no size from the page's state (class bstill: content-box, no max-width; its width is inline), so a line that
     is up keeps its box until it ends; if the putting view then puts the hole under it, SAY_DODGE takes it down as before.
  4. A font arriving late, a resize or a turn, the tutorial narrowing the bubble: still one re-fit, one step.
  5. The .short test is made again after such a re-fit; the look-ahead copy (tutorial) and the side column's copy
     (multiplayer) get the same treatment through apply() / are not affected (two fixed lines).
?prof's speech bubble line adds: lines fitted from known words, lines held for a swing, and bubbles whose box changed while
typing (looked at every frame only with ?prof: should be 0).
tools/bubble_still.js (run by hand): the box of at least 150 lines at 360/393/430/800, every frame from the reveal to the end
of the typing, highlight typing and two-span typing; fails on any change."""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# ---- tools/bubble_check.js (each edit skipped when already there): its hidden copy drops the last line's pin, and its own "before" layout keeps the box's room under its own key
_p = os.path.join(R, 'tools/bubble_check.js'); _s = open(_p, encoding='utf-8').read(); _n = 0
for _old, _new in [("M.classList.remove('short', 'bwide'); M.style.cssText", "M.classList.remove('short', 'bwide', 'bstill'); M.style.cssText"),
                   ("L.forEach((x, i) => { if (x.ctx !== ctx) return; BUBFIT.two = false; const b = BUBFIT.lay(", "L.forEach((x, i) => { if (x.ctx !== ctx) return; BUBFIT.two = false; BUBFIT.ck = 'before|' + ctx + '|'; /* (its own key for the box's room: lay() keeps that per place, and work() names the place itself) */ const b = BUBFIT.lay(")]:
    if _new in _s: continue
    assert _s.count(_old) == 1, ('tools/bubble_check.js', _old[:60]); _s = _s.replace(_old, _new); _n += 1
open(_p, 'w', encoding='utf-8').write(_s); print('tools/bubble_check.js', _n, 'edits')
if 'const BUBBLE_STILL = ' in open(os.path.join(R, 'src/js/gm-flags.js'), encoding='utf-8').read():
    print('v2_86_bubble2: already applied'); sys.exit(0)


def edit(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read()
    for old, new in pairs:
        assert s.count(old) == 1, (rel, s.count(old), old[:70])
        s = s.replace(old, new)
    open(p, 'w', encoding='utf-8').write(s); print(rel, len(pairs), 'edits')


A = "const BUBBLE_FIXED = true;"
edit('src/js/gm-flags.js', [(A, r"""const BUBBLE_STILL = !!BUBBLE_FIT && !/[?&]nobubblestill\b/.test(location.search); /* v2.86 (Neil 25 Dec 14:20: 'Sometimes you see the speech bubbles resize as the typing/talking happens. Could they always just be the right size?'): the HUD bubble has its final box from its first frame and keeps it while the line types: every line's box is pinned (one line too: under the two-span typing its text is a few px wider each time a ligature is split), a pinned box takes no size from the page's state (#say.bstill), a line set during a swing is fitted from known words' widths or waits till the swing is over, and a line that is up is re-fitted only for a font, a resize or the tutorial. ?nobubblestill / false = as v2.85 */
""" + A)])

EST = r"""  words(px) { if (this.We !== this.ep) { this.wd = new Map(); this.We = this.ep; } let C = this.wd.get(px); if (!C) this.wd.set(px, C = { m: new Map(), sp: 0 }); if (C.m.size > 4000) C.m.clear(); return C; }, /* BUBBLE_STILL: each word's width as the hidden copy laid it out (per type size and font state), and a space's */
  est(el, t, P, read, keep) { const two = !BUBT.ok(), px = this.base, C = this.We === this.ep ? this.wd.get(px) : null, G = !two ? [] : this.L && this.Le === this.ep ? this.L.get(px) : null; if (!C || !C.sp || !G) return null; /* BUBBLE_STILL: a line's fit with no layout at all (a swing is on), from words measured before: the same answer lay() gives or null (a word not seen, or anything within 1 px of a limit: the line waits instead). Only the plain cases: one line, or two at the bubble's own type size */
    const I = this.cx.get(this.ep + '|' + this.iw + (P ? 'p' : 'f') + el.style.maxWidth + '|'), ws = t.match(/\S+/g); if (!I || !ws) return null; const W = [], Gp = [], N = ws.length, sp = C.sp, room = I.max - (two ? .3 : 0); let tot = sp * (N - 1), gAll = 0;
    for (const w of ws) { const v = C.m.get(w); if (v == null) return null; let d = 0; for (const g of G) if (g[1] > d && w.indexOf(g[0]) >= 0) d = g[1]; W.push(v); Gp.push(d); tot += v; if (d > gAll) gAll = d; }
    const o = { t, w: '', fs: '', wide: false, n: 1 }, pin = w => { o.cw = Math.ceil(w + .02) + (BUBBLE_FIT.pad || 0); o.w = (o.cw + (I.bb ? I.edge : 0)) + 'px'; };
    if (tot + gAll <= room - 1) { pin(tot + gAll); o.tw = tot; if (two && o.cw + I.edge < 78) o.ti = Math.max(0, Math.min((78 - I.edge - tot) / 2, 78 - I.edge - tot - gAll - .5)); return o; }
    if (tot <= room + 1 || /\S[-\/\u2014\u2026]\S/.test(t)) return null; /* (about one line's worth, or a word that can break inside: not sure) */
    let n = 1, cur = 0; for (let i = 0; i < N; i++) { const a = cur ? cur + sp + W[i] : W[i]; if (!cur || a <= room - 1) cur = a; else if (a <= room + 1) return null; else { n++; cur = W[i]; } } if (n !== 2) return null;
    let a = 0, ga = 0, b = tot, best = 0; const gb = new Array(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) gb[i] = Math.max(gb[i + 1], Gp[i]); for (let i = 0; i < N - 1; i++) { a += W[i] + (i ? sp : 0); b -= W[i] + sp; if (Gp[i] > ga) ga = Gp[i]; const mx = Math.max(a + ga, b + gb[i + 1]); if (mx <= room - 1 && (!best || mx < best)) best = mx; }
    if (!best) return null; o.n = 2; pin(best); return o; },
"""

edit('src/js/gm-scenery.js', [
    # the fitter's new state
    ("last: '' },", "last: '', arith: 0, held: 0, moved: 0 }, cx: new Map(), wd: new Map(), We: -1, id: 0, bi: -1, bw: 0, bh: 0, bm: false,"),
    ("kick(all) { if (all) { this.ep++; this.c.clear(); this.rm.clear(); }", "kick(all) { if (all) { this.ep++; this.c.clear(); this.rm.clear(); this.cx.clear(); }"),
    ("M.classList.remove('short', 'bwide'); s.visibility = 'hidden';", "M.classList.remove('short', 'bwide', 'bstill'); s.whiteSpace = s.textIndent = s.textAlign = ''; /* (BUBBLE_STILL: not the last line's pins) */ s.visibility = 'hidden';"),
    # a swing is on: from known words, else the line waits
    ("if (this.busy()) { S.sw++; this.late = true; return null; }", "if (this.busy()) { if (BUBBLE_STILL) { r = this.est(el, t, P, read, keep); if (r) { S.arith++; return r; } } /* BUBBLE_STILL: fitted from known words' widths, no layout */ S.sw++; this.late = true; return null; }"),
    # lay(): the box's most room known in every typing mode; the words' widths kept; one line pinned too
    ("    if (two) { const key = this.ck + (o.wide ? 'w' : ''); max = this.rm.get(key);", "    if (two || BUBBLE_STILL) { const key = this.ck + (o.wide ? 'w' : ''); max = this.rm.get(key);"),
    ("max = inner(); this.rm.set(key, max); } }", "max = inner(); this.rm.set(key, max); } if (BUBBLE_STILL) this.cx.set(key, { max, edge, bb }); }"),
    ("set = w => { s.width = (Math.ceil(w + .02) + (BUBBLE_FIT.pad || 0) + box) + 'px'; return rows().length <= o.n; }", "set = w => { o.cw = Math.ceil(w + .02) + (BUBBLE_FIT.pad || 0); s.width = (o.cw + box) + 'px'; return rows().length <= o.n; }"),
    ("X.push({ l: q.left, r: q.right, ln, g }); }", "X.push({ l: q.left, r: q.right, ln, g, s: m[0] }); }\n    if (BUBBLE_STILL && whole && X.length) { const C = this.words(fs || this.base); let sp = 0, ns = 0; for (let i = 0; i < X.length; i++) { C.m.set(X[i].s, (X[i].r - X[i].l) / k); if (i && X[i].ln === X[i - 1].ln) { sp += (X[i].l - X[i - 1].r) / k; ns++; } } if (ns) C.sp = sp / ns; } /* BUBBLE_STILL: the words' widths, for est() */"),
    ("if (one && (!two || !tight || !whole || X.length < 2)) return o;", "const pin1 = () => { if (!BUBBLE_STILL) return; o.tw = (A[0].r - A[0].l) / k; if (set(Math.min(nat, room))) { o.w = s.width; if (two && o.cw + edge < 78) o.ti = Math.max(0, Math.min((78 - edge - o.tw) / 2, 78 - edge - o.tw - gAll - .5)); } else s.width = ''; }; /* BUBBLE_STILL: one line's box is pinned too (its text + its ligatures' room); ti: a .short bubble's words held by an indent, not centred, so a split ligature can't shift them */ if (one && (!two || !tight || !whole || X.length < 2)) { pin1(); return o; }"),
    ("if (one) { if (!b2) return o; o.n = 2; }", "if (one) { if (!b2) { pin1(); return o; } o.n = 2; }"),
    # apply(): a pinned box takes nothing from the page's state
    ("  apply(el, r) { const s = el.style, w = r ? r.w : '', f = r ? r.fs : '', wd = !!(r && r.wide); if (s.width !== w) s.width = w; if (s.fontSize !== f) s.fontSize = f; if (el.classList.contains('bwide') !== wd) el.classList.toggle('bwide', wd); },",
     EST + "  apply(el, r) { const s = el.style, pin = BUBBLE_STILL && !!(r && r.w && r.cw), w = !r ? '' : pin ? r.cw + 'px' : r.w, f = r ? r.fs : '', wd = !!(r && r.wide); if (s.width !== w) s.width = w; if (s.fontSize !== f) s.fontSize = f; if (el.classList.contains('bwide') !== wd) el.classList.toggle('bwide', wd);\n    if (BUBBLE_STILL) { const ti = pin && r.ti != null ? r.ti + 'px' : '', nw = pin && r.n === 1 ? 'nowrap' : ''; if (el.classList.contains('bstill') !== pin) el.classList.toggle('bstill', pin); if (s.textIndent !== ti) { s.textIndent = ti; s.textAlign = ti ? 'left' : ''; } if (s.whiteSpace !== nw) s.whiteSpace = nw; } }, /* BUBBLE_STILL: bstill = the box is this width whatever the page's state (content-box, no max-width: index.html); one line never wraps */"),
    # watch(): a line that is up keeps its box when the green's rule comes or goes
    ("  watch(el, st) { if (this.off || (!this.dirty && !this.late && app.classList.contains('putting') === this.p)) return; if (this.busy()) return; this.S.ref++; this.apply(el, this.pick(el, st.text, { pre: st.pre, keep: true })); },",
     "  watch(el, st) { if (!this.off && (this.dirty || this.late || (!BUBBLE_STILL && app.classList.contains('putting') !== this.p)) && !this.busy()) { this.S.ref++; this.apply(el, this.pick(el, st.text, { pre: st.pre, keep: true })); if (BUBBLE_STILL && BUB_FIT) { el.classList.remove('short'); el.classList.toggle('short', el.offsetWidth < 78); } } /* (BUBBLE_STILL: not for the green's rule coming or going: the line keeps its box; after a re-fit the one-word test again) */\n    if (BUBBLE_STILL && PROF && st.shown < st.text.length) { const w = el.offsetWidth, h = el.offsetHeight; if (this.bi !== this.id) { this.bi = this.id; this.bm = false; } else if ((w !== this.bw || h !== this.bh) && !this.bm) { this.bm = true; this.S.moved++; } this.bw = w; this.bh = h; } }, /* (?prof only: the box read every frame of the typing; a change is counted once a line) */"),
    ("· over 2 lines: ${S.over}", "· ${BUBBLE_STILL ? `still (BUBBLE_STILL): fitted from known words ${S.arith}, held till a swing was over ${S.held}, box changed while typing ${S.moved} · ` : ''}over 2 lines: ${S.over}"),
    # say(): a line that can't be fitted now waits; update(): it is said when the swing's window is over
    ("if (bf) text = bf.t;", "if (BUBBLE_STILL && !bf && !BUBFIT.off && BUBFIT.late) { BUBFIT.late = false; BUBFIT.S.held++; st.wait = [text, opts]; if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } /* BUBBLE_STILL: a swing is on and the words aren't all known: said, fitted, when it is over (update) */ st.wait = null; BUBFIT.id++; if (bf) text = bf.t;"),
    ("if (st.park) parked(); /* GREEN_READ */", "if (st.park) parked(); /* GREEN_READ */ if (st.wait && !BUBFIT.busy()) { const w = st.wait; st.wait = null; if (!(w[1] && w[1].pre && (G.view === 'flight' || SW.phase === 'release'))) say(w[0], w[1]); } /* BUBBLE_STILL: the line that waited for a swing (a pre-shot line whose shot has gone is dropped) */"),
    ("function hush() { st.park = null;", "function hush() { st.park = null; st.wait = null;"),
    ("let h = !!st.park; st.park = null;", "let h = !!st.park; st.park = null; if (st.wait && st.wait[1] && st.wait[1].pre) { h = true; st.wait = null; } /* BUBBLE_STILL */"),
])

A = "#app.putting #say.bwide{box-sizing:content-box;max-width:min(230px,calc(100% - 140px))}"
edit('src/index.html', [(A, A + "html #app#app #say#say.bstill:not(.short){box-sizing:content-box;max-width:none} /* BUBBLE_STILL (v2.86): a fitted bubble's box is its inline width whatever the page's state (the green's rule, the UI scale's rules); the tutorial's own inline max-width still narrows it */")])
