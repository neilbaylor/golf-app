#!/usr/bin/env python3
"""CLIP_FREE (Neil 23 Dec 'Do 1,2,5': cheaper map painting, same picture): most of the map worker's dear strokes are dear only because they're drawn through a complicated outline (a sand area, a waste bed, a green): the
browser merges every stroke with the outline row by row. The worker now draws such a group free (inside the outline's box), then puts back what was there outside the outline: the same pixels inside and out; only the
one-pixel soft edge of the outline is blended once instead of once a stroke (a few levels, not visible at 6x zoom). Only groups that cover many rows for their size (CLIP_FREE.rows a megapixel) go this way; the plan is
made from the recording alone, so it's the same on every device. The painter's own mark in the kept maps' keys changes, so devices paint each map once more."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = os.path.join(R, 'src/js/gm-course.js'); s = open(C, encoding='utf-8').read()
def ed(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
ed("function mapwWorker() { /* MAP_WORKER: the worker's side:", """const CLIP_FREE = { rows: 5000, min: 1500, mp: 2.5 }; /* CLIP_FREE (Neil 23 Dec 'Do 1,2,5'): in the map worker, a group of strokes clipped to an outline is drawn free inside the outline's box, then what was outside the outline is put back, where that's cheaper: the group's strokes cover more than rows map rows a megapixel of the box (and min in all; boxes up to mp megapixels). Same pixels, but the outline's one-pixel soft edge is blended once, not once a stroke. null = every stroke through the clip, as v2.49 */
function clipPlan(n, W, H, S, CF, C) { /* CLIP_FREE: the groups worth it in a recording n (whole, or C: a stretch of one, what the stretches before left: opq, tr): { p: the outline's path, c: its clip, e: the restore that ends it, bx by bw bh: its box }; opq: the map is painted opaque from the start */
  const OL = new Int8Array(64), OPL = { 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 11: 1, 13: 1, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1, 58: 8, 60: 1 }; for (const k in OPL) OL[k] = OPL[k];
  const G = [], st = [], N = n.length; let i = 0, tr = C ? C.tr : 0, p = -1, y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9, lw = 1, act = null, solid = false, base = !C, by0 = 0, opq = C ? C.opq : true;
  const add = (x, y, r) => { if (x - r < x0) x0 = x - r; if (x + r > x1) x1 = x + r; if (y - r < y0) y0 = y - r; if (y + r > y1) y1 = y + r; };
  while (i < N) { const o = n[i], l = 1 + (o === 20 ? 1 + n[i + 1] : OL[o]);
    if (base && ((o >= 10 && o <= 15) || (o >= 17 && o <= 19) || o === 38 || o === 39)) base = false; /* (the plain fills that come first cover the map) */
    switch (o) {
      case 0: st.push([tr, lw, null]); break;
      case 1: { const s = st.pop(); if (s) { tr = s[0]; lw = s[1]; if (s[2]) { act = null; if (s[2].ok) { s[2].e = i; G.push(s[2]); } } } break; }
      case 2: p = i; y0 = x0 = 1e9; y1 = x1 = -1e9; break;
      case 4: case 5: add(n[i + 1], n[i + 2], 0); break; case 6: add(n[i + 1], n[i + 2], 0); add(n[i + 3], n[i + 4], 0); break; case 21: add(n[i + 1], n[i + 2], 0); add(n[i + 3], n[i + 4], 0); add(n[i + 5], n[i + 6], 0); break;
      case 7: add(n[i + 1], n[i + 2], n[i + 3]); break; case 8: add(n[i + 1], n[i + 2], Math.max(n[i + 3], n[i + 4])); break; case 9: add(n[i + 1], n[i + 2], 0); add(n[i + 1] + n[i + 3], n[i + 2] + n[i + 4], 0); break;
      case 17: case 18: case 19: tr = 1; break; case 30: solid = /^#[0-9a-f]{6}$/i.test(S[n[i + 1]]); break; case 31: solid = false; break; case 34: lw = n[i + 1]; break;
      case 39: if (/^(copy|xor|destination|source-(in|out))/.test(S[n[i + 1]])) opq = false; break;
      case 14: case 15: { if (act) { act.ok = 0; break; } const s = st[st.length - 1]; if (!s) break; if (o === 15 || tr || p < 0 || x1 < x0) { s[2] = act = { ok: 0 }; break; } /* (a clip inside a clip, by a Path2D or under a transform: as it was) */
        const bx = Math.max(0, Math.floor(x0) - 2), by = Math.max(0, Math.floor(y0) - 2), bw = Math.min(W, Math.ceil(x1) + 2) - bx, bh = Math.min(H, Math.ceil(y1) + 2) - by; s[2] = act = { ok: bw > 0 && bh > 0 ? 1 : 0, p, c: i, e: 0, bx, by, bw, bh, r: 0 }; break; }
      case 16: if (base) { if (solid && n[i + 1] <= 0 && n[i + 1] + n[i + 3] >= W && n[i + 2] <= by0) by0 = Math.max(by0, n[i + 2] + n[i + 4]); else base = false; } /* falls through */
      case 10: case 12: if (act && act.ok) { let a = y0, b = y1, u = x0, v = x1; if (o === 16) { a = n[i + 2]; b = a + n[i + 4]; u = n[i + 1]; v = u + n[i + 3]; } else if (o === 12) { a -= lw / 2; b += lw / 2; u -= lw / 2; v += lw / 2; }
          if (v > act.bx && u < act.bx + act.bw) { const h = Math.min(b, act.by + act.bh) - Math.max(a, act.by); if (h > 0) act.r += h; } } break;
      case 11: case 13: if (act && act.ok) act.r += act.bh; break; }
    i += l; }
  const P = G.filter(s => { const mp = s.bw * s.bh / 1e6; return s.r > CF.min && s.r > CF.rows * (mp + .02) && mp <= CF.mp; }).sort((a, b) => a.c - b.c); P.opq = opq && (!!C || by0 >= H); P.tr = tr; return P; }
function mapwWorker() { /* MAP_WORKER: the worker's side:""")
ed("  function endJob(j, d, key, hit, pk) {", """  const CFS = []; /* CLIP_FREE: the scratch canvases */
  function runG(j, Q, C) { /* CLIP_FREE: whole batches played with the planned groups drawn free */
    const P = typeof CLIP_FREE !== 'undefined' && CLIP_FREE && Q.length ? (() => { let T = 0; for (const q of Q) T += q.length; const n = new Float64Array(T); let k = 0; for (const q of Q) { n.set(q, k); k += q.length; } const G = clipPlan(n, j.cv.width, j.cv.height, j.S, CLIP_FREE, C); G.n = n; j.CF = { opq: G.opq, tr: G.tr }; return G; })() : null;
    if (!P || !P.length) { for (const q of Q) runF(j, q); return; }
    const n = P.n, g = j.g, cv = j.cv, B = []; { let k = 0; for (const q of Q) B.push(k += q.length); } let at = 0, b = 0; const go = to => { while (at < to) { while (B[b] <= at) b++; const e = Math.min(to, B[b]); runF(j, n.subarray(at, e)); at = e; } }; /* (rasterized a batch at a time, as before) */
    const box = (k, s, f) => { let x = CFS[k]; if (!x) x = CFS[k] = new OffscreenCanvas(s.bw, s.bh).getContext('2d', { willReadFrequently: true }); else if (x.canvas.width < s.bw || x.canvas.height < s.bh) { const w = Math.max(x.canvas.width, s.bw), h = Math.max(x.canvas.height, s.bh); x.canvas.width = w; x.canvas.height = h; }
      x.save(); x.beginPath(); x.rect(0, 0, s.bw, s.bh); x.clip(); x.globalCompositeOperation = 'copy'; x.drawImage(cv, s.bx, s.by, s.bw, s.bh, 0, 0, s.bw, s.bh); if (f) { x.translate(-s.bx, -s.by); x.fillStyle = '#000'; x.globalCompositeOperation = f; x.fill(s.P); } x.restore(); return x.canvas; };
    for (const s of P) { go(s.c); const { bx, by, bw, bh } = s, O = new Path2D(), Rc = new Path2D(); s.P = O; Rc.rect(bx, by, bw, bh); cfAdd(O, n, s.p, s.c); /* (the outline again, as its own path: the canvas's current path is left alone) */
      const S = box(0, s, P.opq ? 'destination-out' : ''); g.clip(Rc); at = s.c + 1; go(s.e); g.restore(); at = s.e + 1;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (P.opq) g.drawImage(S, 0, 0, bw, bh, bx, by, bw, bh); /* what was there, outside the outline */
      else { const D = box(1, s, 'destination-in'); g.clip(Rc); g.globalCompositeOperation = 'copy'; g.drawImage(S, 0, 0, bw, bh, bx, by, bw, bh); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(O); g.globalCompositeOperation = 'lighter'; g.drawImage(D, 0, 0, bw, bh, bx, by, bw, bh); } /* (a see-through picture: the two parts added) */
      g.restore(); mwProg(j, false); }
    go(n.length); mwFlush(j); }
  function cfOps(j, n, last) { /* CLIP_FREE: a map painted as it comes (a hole of the round): each stretch up to the last group that's still open, the rest kept for the next batch */
    if (j.T) { const m = new Float64Array(j.T.length + n.length); m.set(j.T, 0); m.set(n, j.T.length); n = m; j.T = null; } let cut = n.length;
    if (!last) { let d = 0, a = 0, p = -1; for (let i = 0; i < n.length;) { const k = n[i]; if (k === 0) { if (!d++) a = p >= 0 ? p : i; } else if (k === 1) { if (d) d--; p = -1; } else if (!d) { if (k === 2) p = i; else if ((k >= 10 && k <= 13) || k === 16) p = -1; } i += 1 + cfLen(n, i); } if (d) cut = a; if (n.length - cut > 1.5e6) cut = n.length; }
    if (cut < n.length) j.T = n.slice(cut); if (cut) runG(j, [n.subarray(0, cut)], j.CF); else mwProg(j, true); }
  const CFL = { 4: 2, 5: 2, 6: 4, 7: 6, 8: 8, 9: 4, 11: 1, 13: 1, 15: 1, 16: 4, 17: 2, 18: 1, 19: 6, 21: 6, 50: 7, 51: 5, 52: 3, 53: 3, 54: 1, 55: 3, 56: 3, 57: 1, 58: 8, 60: 1 }, cfLen = (n, i) => { const k = n[i]; return k === 20 ? 1 + n[i + 1] : k >= 30 && k <= 41 ? 1 : CFL[k] || 0; }; /* (how many numbers an op takes) */
  function cfAdd(O, n, a, b) { /* the current path's steps in n[a..b), into the Path2D O */
    for (let i = a; i < b;) { const k = n[i], q = i + 1; if (k === 3) O.closePath(); else if (k === 4) O.moveTo(n[q], n[q + 1]); else if (k === 5) O.lineTo(n[q], n[q + 1]); else if (k === 6) O.quadraticCurveTo(n[q], n[q + 1], n[q + 2], n[q + 3]); else if (k === 7) O.arc(n[q], n[q + 1], n[q + 2], n[q + 3], n[q + 4], !!n[q + 5]);
      else if (k === 8) O.ellipse(n[q], n[q + 1], n[q + 2], n[q + 3], n[q + 4], n[q + 5], n[q + 6], !!n[q + 7]); else if (k === 9) O.rect(n[q], n[q + 1], n[q + 2], n[q + 3]); else if (k === 21) O.bezierCurveTo(n[q], n[q + 1], n[q + 2], n[q + 3], n[q + 4], n[q + 5]); i = q + cfLen(n, i); } }
  function endJob(j, d, key, hit, pk) {""")
ed("const runPre = () => { for (let q = 0; q < r.mq; q++) runF(j, j.Q[q]); runF(j, j.Q[r.mq].subarray(0, r.mi)); }", "const runPre = () => { const L = j.Q.slice(0, r.mq); if (r.mi) L.push(j.Q[r.mq].subarray(0, r.mi)); runG(j, L); } /* (CLIP_FREE) */")
ed("        for (const n of j.Q) runF(j, n); j.Q = null; j.ck = false; if (big)", "        runG(j, j.Q); j.Q = null; j.ck = false; if (big)")
ed("j.cv.width = j.cv.height = 1; J.delete(d.id); postMessage({ id: d.id, buf: im.data.buffer, mini, hit, key: key || null", "j.cv.width = j.cv.height = 1; J.delete(d.id); for (const x of CFS) x.canvas.width = x.canvas.height = 1; postMessage({ id: d.id, buf: im.data.buffer, mini, hit, key: key || null")
ed("h.s(String(run)); h.s(String(mapcKeyOf));", "h.s(String(run)); if (typeof CLIP_FREE !== 'undefined' && CLIP_FREE) { h.s(String(runG)); h.s(String(clipPlan)); h.s(JSON.stringify(CLIP_FREE)); } h.s(String(mapcKeyOf));")
m = re.search(r"`const MAPC_CFG = \$\{", s); assert m
if '`const CLIP_FREE = ' not in s: s = s.replace(m[0], "`const CLIP_FREE = ${JSON.stringify(CLIP_FREE)};\\n${CLIP_FREE ? clipPlan : ''}\\n` + " + m[0], 1)
open(C, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.50: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.50'"))
s = open(C, encoding='utf-8').read()
ed("if (j.ck) { j.Q.push(d.n); mwProg(j, true); return; } runF(j, d.n); return; }", "if (j.ck) { j.Q.push(d.n); mwProg(j, true); return; } if (typeof CLIP_FREE !== 'undefined' && CLIP_FREE) cfOps(j, d.n, false); else runF(j, d.n); return; } /* (CLIP_FREE) */")
ed("if (d.t === 'end') { if (j.ck) { endCached(j, d); return; } endJob(j, d, null); return; }", "if (d.t === 'end') { if (j.ck) { endCached(j, d); return; } if (j.T) cfOps(j, new Float64Array(0), true); endJob(j, d, null); return; }")
open(C, 'w', encoding='utf-8').write(s)
print('CLIP_FREE applied')
