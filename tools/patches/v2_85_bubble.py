#!/usr/bin/env python3
"""The golfer's speech bubble in the round's HUD (#say): as wide as its words, and never more than two lines.
Neil 25 Dec: "We should make sure no message is longer than 2 lines and it would be cool if the bubble is always the correct
width (no extra right padding) even if the line wraps" ... "This is for the player hud".

Two switches, separate on purpose (gm-flags.js):

BUBBLE_FIT (ON; ?nobubblefit = the bubble as v2.81 for this tab). Layout only, no wording of Neil's is changed:
  1. A line that wraps: the bubble is as wide as its longest line (the narrowest box that keeps the same number of lines, so
     two lines come out about even), not the full max width. One line: untouched (it already hugs).
  2. Two lines at most. On the green the bubble is narrow (it stays left of your line, off the hole: LINES2), so when a line
     needs three or more there: the type a step smaller (18 px down to BUBBLE_FIT.min, 16); then for the putt's read one of
     the shorter wordings of the same read (BUBBLE_COPY, below), for any other line (a reaction, the tutorial) the bubble's
     normal width (class bwide), as off the green.
  Measured once when the line is set (BUBFIT.pick, in a hidden copy of the bubble: the real one is never read), kept by
  words + screen width + where it is (a line met before costs no layout at all); never while a swing is on (the pull, the
  flick, the strike: put off till a third of a second after it); fitted again when the screen turns or resizes, when a
  font arrives, when the green's narrow rule comes or goes with a line up, and when the tutorial narrows the bubble. The
  tail, the place, the pop-in and the max widths are as they were.
  iPhones (every browser there is WebKit: the two-span typing, BUB_WK_OLD) shape a line in two pieces while it types, so a
  ligature the typing is passing through (Patrick Hand: ll, ff, fi, fl) is two plain letters for a moment and its line up
  to 3.5 px wider: there each line also keeps that much room, or it would spill to a third line for a frame (seen in
  WebKitGTK 2.52: 24-32 of 288 lines without the room, none with it).
BUBBLE_COPY (ON; ?nobubblecopy = no new wording for this tab). NEIL DECIDES THESE WORDS. One block in gm-caddie.js between
  the BUBBLE_COPY begin / end marks: SAY2S, shorter ways to say each part of a putt's read. They are used only when the
  read picked can't fit two lines on this screen even a step smaller (so tablets and most reads on big phones keep the
  wording of v2.81). Dropping the block's table (or the flag) leaves the layout change whole.
tools/bubble_check.js (run by hand after a build): every line the bubble can show, at 360 to 800 px; fails when one is over
two lines at 360.
?prof: one line (speech bubble: ...)."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def edit(rel, pairs):
    p = os.path.join(R, rel); s = open(p, encoding='utf-8').read(); n = 0
    for old, new, mark in pairs:
        if mark in s: continue
        assert s.count(old) == 1, (rel, s.count(old), old[:70])
        s = s.replace(old, new); n += 1
    open(p, 'w', encoding='utf-8').write(s); print(rel, n, 'edits')


# ---- gm-flags.js: the two switches (their own statements, before BUBBLE_FIXED)
A = "const BUBBLE_FIXED = true;"
FLAGS = r"""const BUBBLE_FIT = /[?&]nobubblefit\b/.test(location.search) ? null : { min: 16, pad: 1 }; /* v2.82 (Neil 25 Dec: 'no message longer than 2 lines ... the bubble always the correct width (no extra right padding) even if the line wraps'): the HUD bubble (#say) is as wide as its longest wrapped line and holds two lines at most: on the green, where it is narrow, a line that needs more gets its type a step smaller (down to min px), then the read a shorter wording (BUBBLE_COPY) and any other line the bubble's normal width. BUBFIT (gm-scenery) does it, once per line, never during a swing. min: the smallest type size (18 = never smaller); pad: px of slack kept on the longest line. ?nobubblefit / null = as v2.81 */
const BUBBLE_COPY = !/[?&]nobubblecopy\b/.test(location.search); /* v2.82: the shorter wordings of a putt's read (SAY2S, gm-caddie: Neil decides them), used only when the read picked can't fit two lines on this screen. Needs BUBBLE_FIT. ?nobubblecopy / false = no new wording */
"""
edit('src/js/gm-flags.js', [(A, FLAGS + A, 'const BUBBLE_FIT = ')])

# ---- gm-scenery.js: the fitter, and its three calls in the golfer's say() / update()
A = "const SAY_LEAN = true;"
BUBFIT = r"""const BUBFIT = { c: new Map(), ep: 0, p: false, iw: 0, dirty: false, late: false, off: false, on: false, L: null, Le: -1, Lx: null, two: false, fin: false, base: 18, rm: new Map(), ck: '', S: { fit: 0, hit: 0, meas: 0, lay: 0, ms: 0, max: 0, sw: 0, shr: 0, alt: 0, wide: 0, over: 0, ref: 0, last: '' }, /* BUBBLE_FIT (v2.82): the HUD bubble's width, type size and (a putt's read) wording for a line. pick(el, text, opts) -> { t: the words to show, w: the box's width ('' = its own), fs: the type size ('' = its own), wide, n: lines } or null (a swing is on: fitted later); apply(el, r) writes it; watch() fits a shown line again when its room changed; kick() asks for that. Everything is measured in a hidden shallow copy of the bubble (same id and classes, so the same rules), never in the bubble itself, so its pop-in and what SAY_DODGE reads are as before */
  init() { if (this.on) return; this.on = true; this.iw = innerWidth; const k = () => { this.iw = innerWidth; this.kick(true); }; /* (iw: the window's width, read here and not when a line is set: reading it makes the browser lay the page out) */ addEventListener('resize', k, { passive: true }); addEventListener('orientationchange', () => { k(); setTimeout(k, 300); }, { passive: true }); /* (the UI scale follows a turn 200 ms later) */ try { if (document.fonts) { document.fonts.addEventListener('loadingdone', k); document.fonts.ready.then(k); } } catch (e) {} }, /* (a font that arrives late changes every width: start over) */
  kick(all) { if (all) { this.ep++; this.c.clear(); this.rm.clear(); } this.dirty = true; },
  busy() { try { const p = SW.phase; return p !== 'idle' && !(p === 'release' && SW.rel > .3); } catch (e) { return false; } }, /* a swing is on (the pull, the flick, the strike and the third of a second after it): nothing is measured */
  pick(el, t, o) { const S = this.S, P = app.classList.contains('putting'), read = P && !!(o && o.pre), keep = !!(o && o.keep), k = t + '\u0001' + this.iw + (P ? read ? 'r' : 'p' : 'f') + (keep ? 'k' : '') + '|' + el.style.maxWidth + '|' + this.ep; this.p = P; this.dirty = this.late = false; S.fit++;
    let r = this.c.get(k); if (r) { S.hit++; return r; } if (this.busy()) { S.sw++; this.late = true; return null; }
    const t0 = performance.now(); try { r = this.work(el, t, P, read, keep); } catch (e) { r = { t, w: '', fs: '', wide: false, n: 0 }; } const d = performance.now() - t0; S.meas++; S.ms += d; if (d > S.max) S.max = d;
    if (r.fs) S.shr++; if (r.t !== t) S.alt++; if (r.wide) S.wide++; if (r.n > 2) { S.over++; S.last = r.t; } if (this.c.size > 400) this.c.clear(); this.c.set(k, r); return r; },
  lig(M, R, px) { if (this.Lx) return this.Lx.map(g => [g[0], g[1] * px / this.base]); if (this.Le !== this.ep) { this.L = new Map(); this.Le = this.ep; } let L = this.L.get(px); if (L) return L; L = []; const w = () => { R.selectNodeContents(M); return R.getBoundingClientRect().width; }; /* the two-span typing (no CSS highlights: WebKit) shapes a line in two pieces, so a ligature the typing is passing through is two plain letters for a moment and its line that much wider (Patrick Hand at 18 px: ll 1.8 px, ff 3.5): each pair's px at this type size, found once per size and font state (M: the hidden copy, at that size) */
    for (const p of ['ff', 'fi', 'fl', 'll', 'tt', 'ft', 'th', 'ti', 'st', 'ct']) { M.textContent = p; const a = w(); M.textContent = ''; for (const ch of p) { const e = document.createElement('span'); e.textContent = ch; M.appendChild(e); } const d = w() - a; if (d > .05) L.push([p, d]); } this.L.set(px, L); return L; },
  work(el, t, P, read, keep) { const M = el.cloneNode(false), s = M.style, R = document.createRange(), F = BUBBLE_FIT; M.hidden = false; M.removeAttribute('aria-live'); M.classList.remove('short', 'bwide'); s.visibility = 'hidden'; s.animation = 'none'; s.scale = 'none'; s.width = ''; s.fontSize = ''; el.parentNode.insertBefore(M, el.nextSibling); /* (after the bubble: '#say' still finds the real one) */
    let r; try { const base = this.base = Math.round(parseFloat(getComputedStyle(M).fontSize)) || 18, min = Math.min(base, F.min || base); this.two = !BUBT.ok(); this.ck = this.ep + '|' + this.iw + (P ? 'p' : 'f') + el.style.maxWidth + '|'; if (this.rm.size > 40) this.rm.clear(); const go = (x, wide) => { let a = this.lay(M, R, x, 0, wide); for (let f = base - 1; a.n > 2 && f >= min; f--) { if (a.q && !a.q(f / base)) continue; const b = this.lay(M, R, x, f, wide); if (b.n <= 2) a = b; } return a; }; /* go: at its own size, else a step smaller at a time (a size the words' widths say can't fit isn't laid out) */
      r = go(t, false);
      if (r.n > 2 && read && !keep && BUBBLE_COPY) { const A = bubAlts(t); for (let i = 0; i < A.length && r.n > 2; i++) { const b = this.lay(M, R, A[i], 0, false); r = b.n <= 2 || i < A.length - 1 ? (b.n <= 2 ? b : r) : go(A[i], false); } } /* the putt's read: the first shorter wording that fits (the last one a step smaller if it must) */
      else if (r.n > 2 && P && !read) { const b = go(t, true); if (b.n <= 2) r = b; } /* any other line on the green: the bubble's normal width */
      if (r.n > 2 && !r.w) { this.fin = true; try { r = this.lay(M, R, r.t, parseInt(r.fs) || 0, r.wide); } finally { this.fin = false; } } /* nothing fits two lines: at least the hug */
    } finally { M.remove(); } delete r.q; return r; },
  lay(M, R, t, fs, wide) { const s = M.style, o = { t, w: '', fs: fs ? fs + 'px' : '', wide: !!wide, n: 1 }; this.S.lay++; s.width = ''; s.fontSize = o.fs; if (!!M._w !== o.wide) { M._w = o.wide; M.classList.toggle('bwide', o.wide); } /* one wording at one size: its lines (n), and for two or more the box's width (w) */
    const two = this.two; let G = two ? this.lig(M, R, fs || this.base) : null, max = null; if (G && !G.length) G = null; const cs = getComputedStyle(M), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), bb = cs.boxSizing === 'border-box', edge = pad + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth), box = bb ? edge : 0, inner = () => { const w = parseFloat(cs.width) || 0; return bb ? w - edge : w; }; /* inner: the room for words in the box as it is now (layout px, not rounded) */
    if (two) { const key = this.ck + (o.wide ? 'w' : ''); max = this.rm.get(key); if (max == null) { M.textContent = 'W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W'; max = inner(); this.rm.set(key, max); } } /* (two-span typing: the most room the box can give, to know a single line that is about to spill) */
    M.textContent = t; const nd = M.firstChild; if (!nd) return o; const cw = inner(), k = (cw > 0 && M.getBoundingClientRect().width / (cw + edge)) || 1, room = (max != null ? max : cw) - (two ? .3 : 0); /* k: screen px per layout px (1: the copy is not scaled); room: for words when the box is at its max (a wrapped line's box is). Two-span typing: a hair less, its two pieces round their widths apart */
    const rows = () => { R.selectNodeContents(M); const Q = R.getClientRects(), A = []; for (let i = 0; i < Q.length; i++) { const q = Q[i], a = A[A.length - 1]; if (!q.width) continue; if (a && q.top < a.t + q.height * .5) { if (q.left < a.l) a.l = q.left; if (q.right > a.r) a.r = q.right; } else A.push({ t: q.top, l: q.left, r: q.right, h: q.height, g: 0 }); } return A; }, A = rows(); if (!A.length) return o; /* the lines as they wrap by themselves */
    const gap = w => { let d = 0; for (const g of G) if (g[1] > d && w.indexOf(g[0]) >= 0) d = g[1]; return d; }, set = w => { s.width = (Math.ceil(w + .02) + (BUBBLE_FIT.pad || 0) + box) + 'px'; return rows().length <= o.n; }, re = /\S+/g, X = [], h0 = A[0].h || 1; let m, ln = 0, whole = true, gAll = 0;
    while ((m = re.exec(t))) { R.setStart(nd, m.index); R.setEnd(nd, m.index + m[0].length); const q = R.getBoundingClientRect(), g = G ? gap(m[0]) : 0; if (q.height > h0 * 1.5) whole = false; /* (a word broken at its hyphen) */ while (ln < A.length - 1 && q.top > A[ln].t + h0 * .5) ln++; if (g > A[ln].g) A[ln].g = g; if (g > gAll) gAll = g; X.push({ l: q.left, r: q.right, ln, g }); }
    o.n = A.length; let nat = 0, tight = false; for (const a of A) { const w = (a.r - a.l) / k + (whole ? a.g : gAll); if (w > room + .01) tight = true; if (w > nat) nat = w; } /* nat: the longest line (+ the room its ligatures need in the two-span typing); tight: it hasn't got that room */
    const one = o.n === 1; if (one && (!two || !tight || !whole || X.length < 2)) return o; /* one line: the box already hugs it (unless it is about to spill to a second while it types: then it is set as two) */
    let sp = 0, ns = 0; for (let i = 1; i < X.length; i++) if (X[i].ln === X[i - 1].ln) { sp += (X[i].l - X[i - 1].r) / k; ns++; } if (ns) sp /= ns;
    const W = X.map(x => (x.r - x.l) / k), N = W.length, gb = new Array(N + 1).fill(0), tot = W.reduce((p, c) => p + c, 0) + sp * (N - 1); for (let i = N - 1; i >= 0; i--) gb[i] = Math.max(gb[i + 1], X[i].g);
    const split = sc => { let a = 0, ga = 0, b = tot, best = 0; for (let i = 0; i < N - 1; i++) { a += W[i] + (i ? sp : 0); b -= W[i] + sp; if (X[i].g > ga) ga = X[i].g; const mx = Math.max(a + ga, b + gb[i + 1]) * sc; if (mx <= room + .01 && (!best || mx < best)) best = mx; } return best; }; /* two lines at sc times this size: the split that leaves the longer one shortest (words' widths + the spaces between + their ligatures' room); 0: none fits */
    const ok = whole && ns > 0, b2 = ok && o.n <= 2 ? split(1) : 0; if (one) { if (!b2) return o; o.n = 2; }
    if (o.n > 2) { if (ok) o.q = split; /* (lets work() skip the sizes that can't fit either) */ if (!this.fin) return o; }
    const best = o.n === 2 && b2 ? b2 : nat; if (set(Math.min(best, room)) || (best < nat && set(Math.min(nat, room)))) o.w = s.width; else s.width = ''; if (o.n === 2 && tight && !b2) o.n = 3; return o; }, /* (checked in the copy: the same lines at that width, else the plain hug, else as it was. Two lines with no room for a split ligature count as three: the typing would spill) */
  apply(el, r) { const s = el.style, w = r ? r.w : '', f = r ? r.fs : '', wd = !!(r && r.wide); if (s.width !== w) s.width = w; if (s.fontSize !== f) s.fontSize = f; if (el.classList.contains('bwide') !== wd) el.classList.toggle('bwide', wd); },
  watch(el, st) { if (this.off || (!this.dirty && !this.late && app.classList.contains('putting') === this.p)) return; if (this.busy()) return; this.S.ref++; this.apply(el, this.pick(el, st.text, { pre: st.pre, keep: true })); }, /* a line is up and its room changed (or it was set during a swing): the same words, fitted again */
  like(c, t) { if (BUBBLE_FIT) this.apply(c, this.pick(c, t, { keep: true })); }, /* another copy of the bubble (the tutorial's look-ahead) gets the fit the bubble would */
  why() { const S = this.S; return `speech bubble (BUBBLE_FIT${BUBBLE_COPY ? ' + BUBBLE_COPY' : ''}): ${S.fit} lines fitted: ${S.hit} from memory, ${S.meas} measured (${S.lay} layouts of a hidden copy, ${S.ms.toFixed(1)} ms in all, slowest ${S.max.toFixed(1)} ms), ${S.sw} put off for a swing, ${S.ref} fitted again · type a step smaller ${S.shr}, shorter wording ${S.alt}, normal width on the green ${S.wide} · over 2 lines: ${S.over}${S.over ? ' (last: "' + S.last + '")' : ''}`; } };
"""
edit('src/js/gm-scenery.js', [
    (A, BUBFIT + A, 'const BUBFIT = '),
    ("sayB.style.opacity = '0'; bubble.append(sayA, sayB);", "sayB.style.opacity = '0'; bubble.append(sayA, sayB); if (BUBBLE_FIT) BUBFIT.init(); /* BUBBLE_FIT */", 'BUBFIT.init();'),
    ("st.cps = opts.cps || 0; st.text = text;", "const bf = BUBBLE_FIT && !(BUBFIT.off = !!opts.tut) ? BUBFIT.pick(bubble, text, opts) : null; if (bf) text = bf.t; /* BUBBLE_FIT: this line's width, type size and (a putt's read) wording, from memory or measured in a hidden copy (not the tutorial host card's line: this bubble is under the card) */ st.cps = opts.cps || 0; st.text = text;", 'BUBFIT.pick(bubble, text, opts)'),
    ("st.drawn = 0; if (BUB_FIT) {", "st.drawn = 0; if (BUBBLE_FIT) BUBFIT.apply(bubble, bf); /* BUBBLE_FIT */ if (BUB_FIT) {", 'BUBFIT.apply(bubble, bf);'),
    ("if (st.park) parked(); /* GREEN_READ */", "if (st.park) parked(); /* GREEN_READ */ if (BUBBLE_FIT && st.text && !bubble.hidden) BUBFIT.watch(bubble, st); /* BUBBLE_FIT: two flags and a class looked at; a fit only when the line's room changed */", 'BUBFIT.watch(bubble, st);'),
])

# ---- gm-caddie.js: BUBBLE_COPY, the one block of new wording (Neil decides it)
A = "function puttRead() {"
COPY = r"""/* ==== BUBBLE_COPY begin (v2.82): NEW WORDING, Neil decides it. Shorter ways to say each part of a putt's read: [the grown-ups, the kids], longest first; {L}: left or right. Used only when the read that was picked can't fit two lines in the green's narrow bubble on this screen, even a step smaller (BUBFIT.work): the longest pairing of these and the picked words that fits. The last of each fits one line of a 360 px phone's bubble (as do the gentle hills' own words), so a break + a hill is always two lines. Emptying SAY2S (or BUBBLE_COPY = false) = no new wording; the layout (BUBBLE_FIT) doesn't need it ==== */
const SAY2S = {
  s: [['Moves {L} a bit.'], ['A little bit {L}!']],
  m: [['That\'s moving {L}.', 'Good break {L}.'], ['It curves {L}!']],
  b: [['Swings hard {L}.', 'Big break {L}.'], ['Big curve {L}!']],
  two: [['Both ways, then {L}.', 'Both ways, {L}.'], ['Both ways! Then {L}!', 'Both ways, {L}!']],
  up: [['Uphill, hit it firm.'], ['Uphill! Harder!']], down: [['Quick downhill.'], ['Downhill! Soft!']],
  down1: [[], ['A bit downhill!']] };
const BUBA = { m: null };
function bubAlts(t) { /* the shorter wordings of the read t (a break, a hill, or the two joined as puttLine joins them), longest first; [] = none */
  if (!BUBBLE_COPY || !LINES2) return []; let M = BUBA.m;
  if (!M) { M = BUBA.m = new Map(); const cap = x => x.replace(/(^|[.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase()), put = (full, A) => { const B = A.filter((x, i) => x !== full && A.indexOf(x) === i); if (B.length && !M.has(full)) M.set(full, B); };
    for (const kid of [0, 1]) { const V = (k, L) => SAY2[k][kid].map(x => cap(x.replace(/\{L\}/g, L))), Sh = (k, L) => ((SAY2S[k] || [])[kid] || []).map(x => cap(x.replace(/\{L\}/g, L)));
      const tier = (a, A, b, B, hillFirst) => { const o = []; for (const x of [a, ...A]) for (const y of [b, ...B]) o.push(hillFirst ? y + ' ' + x : x + ' ' + y); return o.sort((p, q) => q.length - p.length); }; /* every pairing of a part's own words or a shorter way with the other part's, the longest first */
      for (const L of ['left', 'right']) for (const k of ['two', 'b', 'm', 's']) { const A = Sh(k, L); for (const a of V(k, L)) { put(a, A);
        for (const h of ['up1', 'down1']) { const B = Sh(h, ''); for (const b of V(h, '')) put(a + ' ' + b, tier(a, A, b, B, false)); } /* a gentle hill: after the break */
        for (const h of ['up', 'down']) { const B = Sh(h, ''); for (const b of V(h, '')) put(b + ' ' + a, tier(a, A, b, B, true)); } } } /* a steep one: first */
      for (const h of ['up', 'down', 'up1', 'down1']) { const B = Sh(h, ''); for (const b of V(h, '')) put(b, B); } } }
  return M.get(t) || []; }
/* ==== BUBBLE_COPY end ==== */
"""
edit('src/js/gm-caddie.js', [(A, COPY + A, 'BUBBLE_COPY begin')])

# ---- gm-mp.js: the side column's 'two lines tall' copy of the bubble is not one that was fitted
A = "c.removeAttribute('aria-live'); c.innerHTML = 'Ag<br>Ag';"
edit('src/js/gm-mp.js', [(A, "c.removeAttribute('aria-live'); c.style.width = c.style.fontSize = ''; c.classList.remove('bwide'); /* BUBBLE_FIT: the bubble's own size, not the last line's fit */ c.innerHTML = 'Ag<br>Ag';", "c.style.width = c.style.fontSize = '';")])

# ---- gm-prof.js: ?prof line
A = "try { if (READ_KEEP) L.push(rdkWhy()); } catch (e) {} /* READ_KEEP */"
edit('src/js/gm-prof.js', [(A, A + " try { if (BUBBLE_FIT) L.push(BUBFIT.why()); } catch (e) {} /* BUBBLE_FIT */", 'BUBFIT.why()')])

# ---- tut.js (the tutorial's code is a string: no double quotes or backslashes added): its look-ahead copy of the bubble is fitted as the bubble will be, and the bubble is fitted again when the tutorial narrows it
edit('src/js/tut.js', [
    ("c.style.top = ''; c.style.maxWidth = ''; }", "c.style.top = ''; c.style.maxWidth = ''; } c.style.width = ''; c.style.fontSize = ''; c.classList.remove('bwide'); /* BUBBLE_FIT: not the last line's fit */", "c.style.width = ''; c.style.fontSize = ''; c.classList.remove('bwide'); /* BUBBLE_FIT: not"),
    ("c.textContent = t; S.parentNode.appendChild(c);", "c.textContent = t; S.parentNode.appendChild(c); try { BUBFIT.like(c, t); } catch (e) {} /* BUBBLE_FIT: this line's own fit */", 'BUBFIT.like(c, t);'),
    ("S.style.maxWidth = n.w ? n.w + 'px' : ''; }", "S.style.maxWidth = n.w ? n.w + 'px' : ''; try { if (BUBBLE_FIT) BUBFIT.kick(); } catch (e) {} /* BUBBLE_FIT: its room changed */ }", 'BUBFIT.kick(); } catch (e) {} /* BUBBLE_FIT: its room changed'),
])

# ---- src/index.html: a line that isn't the read may take the bubble's normal width on the green (set by BUBFIT.apply)
A = "#app.putting #say{box-sizing:border-box;max-width:calc(50% - 34px)}"
B = "html.uiS #app.putting #say{box-sizing:border-box;max-width:calc(50% / var(--ui) - 34px)}"
edit('src/index.html', [
    (A, A + "#app.putting #say.bwide{box-sizing:content-box;max-width:min(230px,calc(100% - 140px))} /* BUBBLE_FIT (v2.82): a line that isn't the putt's read and can't fit two lines in the narrow bubble: the width it has off the green */", '#app.putting #say.bwide{'),
    (B, B + "html.uiS #app.putting #say.bwide{box-sizing:content-box;max-width:min(230px,calc(100% / var(--ui) - 140px))}", 'html.uiS #app.putting #say.bwide{'),
])
