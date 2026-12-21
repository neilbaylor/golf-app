#!/usr/bin/env python3
"""v1.79 CD_BLD9 (Clover Links, hidden: #countydown links only). Neil 21 Dec 14:23: 'Refine the buildings behind 9.'
The backdrop card's clubhouse, red-brick hotel, town and the trees round them (CD_VIEW, holes 5 on; hole 9 plays straight at them)
redrawn from his hole 9 photos: the hotel's spire where the data puts it (M.hotel is the OSM spire node; v1.64 drew the spire 0.3 of
the hotel's width right of it), the main block left of it: red brick, three rows of windows, pale slate pavilion roofs dark on their
far side, brick gables with stone copings, dormers, tall chimneys, the square tower with a stone belfry, pinnacles and a slate spire;
its lower floors behind a belt of dark cypress; taller pines between it and the clubhouse. The clubhouse long and white: a terracotta
hipped roof (its right-hand hips in shade, the low sun behind the player), white dormers, chunky white chimneys with red pots,
big ground-floor windows, a gable end and stone plinth at its left, a lower wing to the right. Town houses with pitched roofs, a few
climbing the slope, a few beyond the clubhouse. Hazed by distance (the hotel more than the clubhouse) and the shore mist (CD_LOOK2).
No names, signs or logos. Painting only: the same card, one draw call; its texture is CD_BLD9_K x denser across the buildings'
bearings (the arc's UVs warped there, the rest of the card at its old density: the canvas grows from 2048 to about 2400 px wide on
those holes only), so the detail holds at the screen's ~27 px per degree.
CD_BLD9: 'A' (faithful detail, recommended), 'B' (simpler, softer, hazier), 'C' (more trees and mist); null = as v1.72. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
IDX, SC = P('src', 'index.html'), P('src', 'js', 'gm-scenery.js')
FN = r'''function cdBldPaint(x, M, px, hp, gl, ppd, Rn, S) { /* CD_BLD9 (Neil 21 Dec 'Refine the buildings behind 9'): the clubhouse, the red-brick hotel and the trees round them on Course 6's backdrop card (holes 5 on), drawn from his hole 9 photos: the hotel red brick with pale slate pavilion roofs, brick gables and tall chimneys, its square tower and slate spire at its clubhouse end (M.hotel is the spire), the rest of it to the left behind a belt of dark cypress and pine; the clubhouse long and white, a terracotta hipped roof with white dormers and chunky white chimneys, a lower wing to the right; hazed by distance and the shore mist of CD_LOOK2. S: the option's style. Virtual card pixels (the card's warp gives them more texels) */
  const HZ = [208, 215, 226], hz = (c, f) => { const n = parseInt(c.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return 'rgb(' + Math.round(r + (HZ[0] - r) * f) + ',' + Math.round(g + (HZ[1] - g) * f) + ',' + Math.round(b + (HZ[2] - b) * f) + ')'; };
  const path = P => { x.beginPath(); P.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.closePath(); }, poly = (P, c) => { path(P); x.fillStyle = c; x.fill(); }, rect = (X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(X, Y, w, h); };
  const ink = (P, f) => { if (!S.ink) return; path(P); x.strokeStyle = 'rgba(40,34,42,' + (S.ink * (1 - f)).toFixed(3) + ')'; x.lineWidth = .7; x.stroke(); };
  const tree = (X, top, w, f, dark, tr) => { /* a cypress / pine clump: a dark rounded mass with a lumpy crown (tr: bare trunks under its lower part), the low sun on its upper left */ const h = gl - top, n = Math.max(2, Math.round(w / 4)), r = w / (n + 1) * 1.15, bot = tr ? gl - h * .26 : gl + 1, C = []; for (let k = 0; k < n; k++) C.push([X - w / 2 + (k + .5) / n * w, top + r * (.8 + Rn() * .5) + h * .1 * Math.abs((k + .5) / n - .5) * 2]);
    if (tr) { x.fillStyle = hz('#3c4a34', f); x.fillRect(X - w / 2 - 1, bot - 2, w + 2, gl - bot + 3); x.fillStyle = hz('#6e6152', f); for (let k = 0; k < n; k++) x.fillRect(C[k][0] - .3 + (Rn() - .5) * 2, bot - 1, .65, gl - bot + 2); }
    x.fillStyle = hz(dark ? '#1f3026' : '#24372a', f); x.beginPath(); x.moveTo(X - w / 2, bot); for (const [cx, cy] of C) x.lineTo(cx, cy); x.lineTo(X + w / 2, bot); x.closePath(); x.fill(); for (const [cx, cy] of C) { x.beginPath(); x.ellipse(cx, cy, r, r * .85, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + (Rn() - .5) * r, cy + r * (1 + Rn()), r * .9, r * .8, 0, 0, 7); x.fill(); }
    x.fillStyle = hz(dark ? '#34493a' : '#3f5a3c', f); for (const [cx, cy] of C) { x.beginPath(); x.ellipse(cx - r * .3, cy - r * .25, r * .55, r * .38, -.5, 0, 7); x.fill(); } };
  const ground = gl + 2; let fr = [], md = [], fT = 0;
  /* the hotel (its spire at M.hotel; the main block runs left of it, a lower east wing right of it, mostly hidden) */
  { const X = px(M.hotel), w = M.hotelSz[0] * ppd, h = hp(M.hotelSz[1]), sp = hp(M.hotelSz[2]), f = S.hzH, L = X - .64 * w, Rr = X + .05 * w, ev = gl - .6 * h, rf = gl - .76 * h, tw = Math.max(3.2, .085 * w), tt = gl - Math.min(1.2 * h, sp * .58);
    const B = hz('#a9533a', f), Bd = hz('#80402f', f), SL = hz('#9ba0aa', f), SD = hz('#686d79', f), ST = hz('#e4dccb', f), GL = hz('#3a3c46', f);
    /* the east wing, lower, beyond the tower (from the tee about as wide as the block left of it, its slate roofs over the trees) */ rect(X, gl - .5 * h, .44 * w, .5 * h + 2, Bd); poly([[X - 1, gl - .5 * h], [X + .03 * w, gl - .7 * h], [X + .4 * w, gl - .7 * h], [X + .44 * w + 1, gl - .5 * h]], SL); poly([[X + .3 * w, gl - .7 * h], [X + .4 * w, gl - .7 * h], [X + .44 * w + 1, gl - .5 * h], [X + .36 * w, gl - .5 * h]], SD); for (const c of [.14, .3]) { const gx = X + c * w; poly([[gx - .045 * w, gl - .5 * h], [gx - .012 * w, gl - .86 * h], [gx + .006 * w, gl - .86 * h], [gx + .02 * w, gl - .5 * h]], SL); poly([[gx + .02 * w, gl - .5 * h], [gx + .006 * w, gl - .86 * h], [gx + .012 * w, gl - .86 * h], [gx + .045 * w, gl - .5 * h]], SD); }
    /* the main block's wall, its stone bands and three rows of windows */ rect(L, ev, Rr - L, ground - ev, B); rect(L, ev - .6, Rr - L, 1.1, ST); rect(L, gl - .3 * h, Rr - L, .7, hz('#d8cdb8', f));
    const nw = Math.max(7, Math.round((Rr - L) / (S.win ? 3.4 : 5.2))); for (let r = 0; r < 3; r++) for (let k = 0; k < nw; k++) { const wx = L + (k + .5) * (Rr - L) / nw, wy = gl - h * (.52 - r * .17), ww = S.win ? 1.25 : 1.1, wh = h * .1; if (S.win) rect(wx - ww / 2 - .35, wy - .35, ww + .7, wh + .7, hz('#e8dfcc', f + .1)); rect(wx - ww / 2, wy, ww, wh, GL); }
    /* the slate roof, its pavilions (steep, pale in the sun, dark on their far side), brick gables between them, dormers, tall chimneys */
    poly([[L - .8, ev], [L + .03 * w, rf], [Rr - .03 * w, rf], [Rr + .8, ev]], SL); ink([[L - .8, ev], [L + .03 * w, rf], [Rr - .03 * w, rf], [Rr + .8, ev]], f);
    const pv = [.06, .25, .47, .68], gb = [.155, .36, .575];
    for (const c of gb) { const gx = L + c * (Rr - L), gw = .045 * w; poly([[gx - gw, ev + .5], [gx, gl - .9 * h], [gx + gw, ev + .5]], B); x.strokeStyle = ST; x.lineWidth = .8; x.beginPath(); x.moveTo(gx - gw - .3, ev + .3); x.lineTo(gx, gl - .9 * h - .5); x.lineTo(gx + gw + .3, ev + .3); x.stroke(); rect(gx - .7, gl - .74 * h, 1.4, .1 * h, GL); }
    for (const c of pv) { const gx = L + c * (Rr - L), gw = .05 * w, tp = gl - 1.04 * h, rw = gw * .22; poly([[gx - gw, ev], [gx - rw, tp], [gx + rw * .3, tp], [gx + gw * .25, ev]], SL); poly([[gx + gw * .25, ev], [gx + rw * .3, tp], [gx + rw, tp], [gx + gw, ev]], SD); ink([[gx - gw, ev], [gx - rw, tp], [gx + rw, tp], [gx + gw, ev]], f); rect(gx - rw, tp - .5, rw * 2, .7, hz('#4e525c', f)); rect(gx - .25, tp - 2.2, .5, 2.2, SD); if (S.win) { rect(gx - 1.2, gl - .8 * h, 2.4, .1 * h, hz('#e2dccf', f)); rect(gx - .6, gl - .78 * h, 1.2, .07 * h, GL); } }
    if (S.win) for (let k = 0; k < 5; k++) { const dx = L + (.13 + k * .17) * (Rr - L); rect(dx - 1.1, gl - .72 * h, 2.2, .09 * h, hz('#ddd6c8', f)); rect(dx - .5, gl - .7 * h, 1, .06 * h, GL); }
    for (const c of [.16, .37, .58, .8]) { const cx = L + c * (Rr - L); rect(cx - .75, gl - 1.06 * h, 1.5, .3 * h, Bd); rect(cx - .95, gl - 1.08 * h, 1.9, .9, hz('#5a4a44', f)); }
    /* the tower: brick, a pale stone belfry, corner pinnacles, and its slate spire with a lucarne */ rect(X - tw / 2, tt, tw, ground - tt, B); rect(X + tw * .18, tt, tw * .32, ground - tt, Bd); rect(X - tw / 2 - .3, tt - .2, tw + .6, 1.4, ST); if (S.win) { rect(X - tw * .28, tt + 2.2, tw * .2, .09 * h, GL); rect(X + tw * .02, tt + 2.2, tw * .2, .09 * h, GL); rect(X - tw * .2, gl - .5 * h, tw * .4, .1 * h, GL); }
    for (const s of [-1, 1]) poly([[X + s * tw / 2 - .7, tt], [X + s * tw / 2, tt - .1 * h - 1.5], [X + s * tw / 2 + .7, tt]], SD);
    const sx = tw * .5; poly([[X - sx, tt], [X - .4, gl - sp], [X, gl - sp - .4], [X, tt]], SL); poly([[X, tt], [X, gl - sp - .4], [X + .4, gl - sp], [X + sx, tt]], SD); ink([[X - sx, tt], [X, gl - sp - .4], [X + sx, tt]], f); if (S.win) poly([[X - sx * .45, tt - .1], [X - sx * .12, tt - (tt - gl + sp) * .2], [X + sx * .2, tt - .1]], hz('#d8d2c6', f)); rect(X - .2, gl - sp - 2.5, .4, 2.3, SD);
    ink([[L, ground], [L, ev], [Rr, ev], [Rr, ground]], f); ink([[X - tw / 2, ground], [X - tw / 2, tt], [X + tw / 2, tt], [X + tw / 2, ground]], f); }
  /* the clubhouse: long, white, a terracotta hipped roof (lit front, darker hips, the right one in shade), white dormers, chunky white chimneys with red pots; a lower wing to the right */
  const cX = px(M.club), cw = M.clubSz[0] * ppd, ch = hp(M.clubSz[1]), cL = cX - cw / 2, cR = cX + cw / 2, fC = S.hzC;
  /* the trees: a hazy belt behind the clubhouse, cypress clumps in front of the hotel (its lower floors hidden), taller pines between the two, a few beyond */
  { const hX = px(M.hotel), hw = M.hotelSz[0] * ppd, hh = hp(M.hotelSz[1]), T = S.trees, f = S.hzH * .8;
    for (let X = cL - .1 * cw; X < cR + .25 * cw; X += 5 + Rn() * 5) tree(X, gl - ch * (.66 + Rn() * .3) * T, 8 + Rn() * 5, Math.min(.45, S.hzH * 1.6 + .08), true, false);
    const front = []; for (let X = hX - .7 * hw; X < hX + .48 * hw; X += 5 + Rn() * 4) front.push([X, gl - hh * (.22 + Rn() * .16 + (X > hX - .1 * hw ? .12 : 0)) * T, (8 + Rn() * 5) * (1 + (T - 1) * .7)]);
    const mid = []; for (let X = hX + .48 * hw; X < cL + .06 * cw; X += 6 + Rn() * 4) { const k = Rn(); if (k < .12) { X += 4; continue; } mid.push([X, gl - hh * (.58 + Rn() * .5 + (k > .8 ? .15 : 0)) * T, (9 + Rn() * 7) * (1 + (T - 1) * .7)]); }
    fr = front; md = mid; fT = f; }
  { const H2 = .82 * ch, e1 = gl - .46 * ch, e2 = gl - .4 * ch, r1 = gl - ch, r2 = gl - H2, sp = cL + .66 * cw, hip = .13 * cw;
    const Wt = hz('#f1ede3', fC), Ws = hz('#c9c7c2', fC), Rl = hz('#bb4e3b', fC), Rh = hz('#a3443a', fC), Rs = hz('#82332d', fC), GL = hz('#475062', fC);
    /* the wing */ rect(sp, e2, cR - sp, ground - e2, Wt); rect(cR - .035 * cw, e2, .035 * cw, ground - e2, Ws); poly([[sp, e2], [sp + .05 * cw, r2], [cR - hip * .8, r2], [cR + .8, e2]], Rl); poly([[cR - hip * .8, r2], [cR + .8, e2], [cR - hip * .2, e2]], Rs);
    /* the main block */ rect(cL, e1, sp + .02 * cw - cL, ground - e1, Wt); poly([[cL - 1, e1], [cL + hip, r1], [sp - hip * .3, r1], [sp + hip * .6, e1]], Rl); poly([[cL - 1, e1], [cL + hip, r1], [cL + hip * .7, e1]], Rh); poly([[sp - hip * .3, r1], [sp + hip * .6, e1], [sp + hip * .05, e1]], Rs); rect(cL + hip, r1 - .4, sp - hip * 1.3 - cL, .8, hz('#7a2e28', fC));
    ink([[cL - 1, e1], [cL + hip, r1], [sp - hip * .3, r1], [sp + hip * .2, (r1 + e1) / 2], [sp + .05 * cw, r2], [cR - hip * .8, r2], [cR + .8, e2]], fC);
    /* a gable end at its left with a stone plinth */ poly([[cL + .02 * cw, e1 + .5], [cL + .075 * cw, gl - .74 * ch], [cL + .13 * cw, e1 + .5]], Wt); rect(cL, gl - .12 * ch, .14 * cw, .12 * ch + 2, hz('#8d8780', fC));
    /* windows: big ground-floor panes with white bars, the gable's upper window */ const nw = Math.max(5, Math.round(cw / 10)); for (let k = 0; k < nw; k++) { const wx = cL + .17 * cw + (k + .5) * (cR - .05 * cw - cL - .17 * cw) / nw, ww = S.win ? 4.2 : 3.4, wy = gl - .36 * ch, wh = .24 * ch; rect(wx - ww / 2, wy, ww, wh, GL); if (S.win) { rect(wx - .25, wy, .5, wh, Wt); rect(wx - ww / 2, wy + wh * .35, ww, .4, Wt); } }
    rect(cL + .06 * cw, gl - .38 * ch, 1.6, .14 * ch, GL);
    /* dormers and chimneys */ for (const c of S.win ? [.2, .32, .44, .56, .74, .86] : [.25, .45, .8]) { const dx = cL + c * cw, dw = .022 * cw + 1, top = (c > .66 ? r2 : r1) + .25 * ch, base = (c > .66 ? e2 : e1) - .04 * ch; rect(dx - dw, top, dw * 2, base - top, Wt); poly([[dx - dw - .4, top], [dx, top - .07 * ch], [dx + dw + .4, top]], Rh); if (S.win) rect(dx - dw * .5, top + (base - top) * .3, dw, (base - top) * .45, GL); }
    for (const c of [.21, .4, .58]) { const cx = cL + c * cw, w2 = .02 * cw + .8, top = r1 - .22 * ch; rect(cx - w2, top, w2 * 2, r1 - top + 1.5, Wt); rect(cx + w2 * .3, top, w2 * .7, r1 - top + 1.5, Ws); rect(cx - w2 * .5, top - .05 * ch, w2, .05 * ch, hz('#9a4b38', fC)); }
    if (S.pole) rect(cL - .2 * cw, gl - 1.35 * ch, .45, 1.35 * ch, hz('#eeeae2', S.hzH)); }
  /* the trees in front, then a hedge and the mist along the foot */
  for (const [X, top, w] of fr) tree(X, top, w, fT, false, false); for (const [X, top, w] of md) tree(X, top, w, fT, false, !!S.trunks);
  for (let X = cL - .05 * cw; X < cR + .2 * cw; X += 3 + Rn() * 2) { x.fillStyle = hz(Rn() < .5 ? '#3f5a35' : '#4c6a3c', fC); x.beginPath(); x.ellipse(X, gl + .5, 2.4 + Rn() * 1.5, 1.4 + Rn() * .8, 0, 0, 7); x.fill(); }
  { const top = gl - (S.mistH || 8), g = x.createLinearGradient(0, top, 0, gl + 3), L = px(M.hotel) - .9 * M.hotelSz[0] * ppd, R = cR + .3 * cw; g.addColorStop(0, 'rgba(236,239,244,0)'); g.addColorStop(.7, 'rgba(236,239,244,' + (S.mist * .8).toFixed(3) + ')'); g.addColorStop(1, 'rgba(232,236,240,' + S.mist.toFixed(3) + ')'); x.fillStyle = g; x.fillRect(L, top, R - L, gl + 3 - top);
    if (S.bands) { x.fillStyle = 'rgba(242,244,248,.3)'; for (let k = 0; k < 9; k++) { x.beginPath(); x.ellipse(L + Rn() * (R - L), gl - 3 - Rn() * (S.mistH || 8) * 1.3, 10 + Rn() * 24, 1.4 + Rn() * 1.6, 0, 0, 7); x.fill(); } } } }'''  # the painter (gm-scenery.js, before cdMourne)
FLAG = "const CD_BLD9 = 'A'; /* v1.79 (Neil 21 Dec 'Refine the buildings behind 9'): with CD_VIEW, the backdrop card's clubhouse, red-brick hotel (its spire where the data puts it), town and trees drawn from his hole 9 photos (cdBldPaint), the card's texture CD_BLD9_K x denser across them (UV warp, one draw as before). 'A' faithful detail, 'B' simpler and softer, 'C' more trees and mist (CD_BLD9S); null = as v1.72 */\nconst CD_BLD9_K = 1.8; /* the texels per degree across the buildings, x the rest of the card's (the screen shows ~27 px per degree; the card has 16.4) */\n"
edit(IDX, "const CD_BACK = true;", FLAG + "const CD_BACK = true;")
STY = ("const CD_BLD9S = { A: { ink: .5, hzH: .14, hzC: .05, win: 1, trees: 1, trunks: 1, pole: 1, mist: .32, mistH: 7, town: 1 }, "
       "B: { ink: 0, hzH: .3, hzC: .15, win: 0, trees: 1, trunks: 0, pole: 0, mist: .45, mistH: 9, town: 1 }, "
       "C: { ink: .45, hzH: .2, hzC: .08, win: 1, trees: 1.4, trunks: 1, pole: 1, mist: .55, mistH: 12, bands: 1, town: 1 } }; /* CD_BLD9's options: ink (outline strength), the hotel's / clubhouse's haze, windows and dormers, tree height, mist */\n")
s = open(SC, encoding='utf-8').read()
if 'function cdBldPaint(' not in s:
    a = "function cdMourne() {"; assert s.count(a) == 1
    s = s.replace(a, STY + FN + "\n" + a); open(SC, 'w', encoding='utf-8').write(s)
# the zone warp: which mesh columns get the denser texels, the canvas width, and the uv per column
edit(SC, "  const CV = CD_VIEW && M.clubSz && M.hotelSz, MK = (DEM ? 'cdMtnT' : 'cdMtn') + (CV ? ':' + [M.club, M.hotel, M.town].join() : ''), W = 2048, H = 320,",
     "  const CV = CD_VIEW && M.clubSz && M.hotelSz, MK = (DEM ? 'cdMtnT' : 'cdMtn') + (CV ? ':' + [M.club, M.hotel, M.town].join() + (CD_BLD9 ? ':b' + CD_BLD9 : '') : ''), W = 2048, H = 320,")
edit(SC, "  const pc = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let sd = 977; const Rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; x.lineJoin = x.lineCap = 'round';",
     "  const ZW = CV && CD_BLD9 ? (() => { const n0 = 48, st = (a1 - a0) / n0, hw = M.hotelSz[0], cw = M.clubSz[0], lo = Math.min(M.hotel - .95 * hw, M.club - .65 * cw) - 1, hi = Math.max(M.hotel + .45 * hw, M.club + .8 * cw) + 1, i0 = Math.max(1, Math.floor((lo - a0) / st)), i1 = Math.min(n0 - 1, Math.ceil((hi - a0) / st)), K = CD_BLD9_K, T = n0 + (i1 - i0) * (K - 1), CW = Math.round(W * T / n0), cx = j => Math.round(CW * (j <= i0 ? j : j <= i1 ? i0 + (j - i0) * K : j + (i1 - i0) * (K - 1)) / T), seg = (j0, j1) => { const c0 = cx(j0), c1 = cx(j1), v0 = W * j0 / n0, v1 = W * j1 / n0; return { c0, c1, v0, s: (c1 - c0) / (v1 - v0) }; };\n"
     "    return { CW, u: j => cx(j) / CW, segs: [seg(0, i0), seg(i0, i1), seg(i1, n0)] }; })() : null; /* CD_BLD9: the mesh's columns i0..i1 (the buildings' bearings) get CD_BLD9_K x the texels per degree; the canvas grows so the rest keeps its 2048-wide density. Painting stays in the 2048-wide virtual frame, once per stretch, clipped and scaled */\n"
     "  const pc = () => { const c = document.createElement('canvas'); c.width = ZW ? ZW.CW : W; c.height = H; const x = c.getContext('2d'); let sd = 977; const Rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; x.lineJoin = x.lineCap = 'round'; const paint = () => { /* (CD_BLD9: the picture, in the virtual frame) */")
edit(SC, "    return c; };\n  const tex = MS ? MS.t : new THREE.CanvasTexture(pc());",
     "    }; if (ZW) for (const z of ZW.segs) { sd = 977; x.save(); x.beginPath(); x.rect(z.c0, 0, z.c1 - z.c0, H); x.clip(); x.setTransform(z.s, 0, 0, 1, z.c0 - z.v0 * z.s, 0); paint(); x.restore(); } else paint(); /* (CD_BLD9: each stretch painted from the same seed, so they meet) */\n    return c; };\n  const tex = MS ? MS.t : new THREE.CanvasTexture(pc());")
edit(SC, "uv.push(i / N, 0, i / N, 1);", "const uu = ZW ? ZW.u(i) : i / N; uv.push(uu, 0, uu, 1); /* (CD_BLD9: the warp; N is ZW's 48 columns) */")
# the town: pitched roofs, a few houses up the slope, a few beyond the clubhouse
TOWN_OLD = "const [t0, t1] = M.town || [a0, a0]; for (let X = px(t0); X < px(t1); X += 5 + Rn() * 6) {"
TOWN_NEW = ("const [t0, t1] = M.town || [a0, a0]; if (CV && CD_BLD9) { const hs = (A, B, gap) => { for (let X = px(A); X < px(B); X += gap[0] + Rn() * gap[1]) { const w = 3.4 + Rn() * 4.4, h = 2.4 + Rn() * 2.8, up = Rn() < .35 ? 1.5 + Rn() * 5 : 0, b = gl - up, red = Rn() < .12; "
            "x.fillStyle = red ? '#b48c80' : ['#e9e4d8', '#dfd9cc', '#f0ebe0', '#d8d2c6'][Math.floor(Rn() * 4)]; x.fillRect(X, b - h, w, h + 2 + up); x.fillStyle = 'rgba(150,154,164,.5)'; x.fillRect(X + w * .7, b - h, w * .3, h + 2 + up); "
            "x.fillStyle = ['#7c818a', '#878b93', '#71767f'][Math.floor(Rn() * 3)]; x.beginPath(); if (Rn() < .6) { x.moveTo(X - .4, b - h + .2); x.lineTo(X + w / 2, b - h - 2.2); x.lineTo(X + w + .4, b - h + .2); } else { x.moveTo(X - .4, b - h + .2); x.lineTo(X + w * .22, b - h - 1.8); x.lineTo(X + w * .78, b - h - 1.8); x.lineTo(X + w + .4, b - h + .2); } x.closePath(); x.fill(); "
            "if (Rn() < .3) { x.fillStyle = '#5f7550'; x.beginPath(); x.arc(X + Rn() * 6, gl - 2.5, 2 + Rn() * 2, 0, 7); x.fill(); } } }; hs(t0, t1, [3.6, 4.5]); const cr = M.club + M.clubSz[0] / 2; hs(cr + .8, cr + 6, [6, 9]); } else "
            "for (let X = px(t0); X < px(t1); X += 5 + Rn() * 6) {")
edit(SC, TOWN_OLD, TOWN_NEW)
edit(SC, "    if (CV) { const ppd = W / (a1 - a0), hp = e => ty(e) * (H - 16); /* CD_VIEW:",
     "    if (CV && CD_BLD9) { const ppd = W / (a1 - a0), hp = e => ty(e) * (H - 16); cdBldPaint(x, M, px, hp, gl, ppd, Rn, CD_BLD9S[CD_BLD9] || CD_BLD9S.A); } else /* (CD_BLD9: the buildings from Neil's hole 9 photos; else as v1.64) */\n    if (CV) { const ppd = W / (a1 - a0), hp = e => ty(e) * (H - 16); /* CD_VIEW:")
# BUILD: set at ship time, e.g. BUILD_TO=v1.79 python3 tools/patches/v1_79_cd_buildings9.py (unset: the label is left alone)
if os.environ.setdefault('BUILD_TO', 'v1.79'):
    s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = '" + os.environ['BUILD_TO'] + "'", s, count=1)
    if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.79 CD_BLD9 applied')
