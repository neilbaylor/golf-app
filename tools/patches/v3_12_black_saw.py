#!/usr/bin/env python3
"""v3.12 (?prof&black only): Neil's flicker on Coniferous 11 is not a black picture from the game (0 of 1399 draws, v3.10) and not the
render-scale step (?prflip, v3.11: no regular flicker). So ?black now watches the other ways a frame can show wrong, cheaply:
 - a SAW IT button (top left): tap it right after a flicker; the report then lists, frame by frame, the 1.3 s before the tap
   (camera, view, glide, what was sent to the chip, builds), through the camera-jump log's ring;
 - draws or clears of the canvas itself made outside a frame, and play frames that touched the canvas without a whole draw after;
 - big page elements (80% of the window or more) whose class / hidden / style changed, with times.
The per-frame read-back of v3.10 slowed his phone (the scale stepped down), so it now needs ?black=px. Nothing changes without
the link. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b, mark=None):
    if (mark or b) in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
p = rd('js/gm-prof.js')
p = sub(p, "r0(s, c); P.s.rd += performance.now() - t; if (BLK) blkLook(s, c); /* (?prof&black) */ };",
           "r0(s, c); P.s.rd += performance.now() - t; if (BLK) { blkDraw(s, c); if (BLK.rp) blkLook(s, c); } /* (?prof&black; the read-back: ?black=px) */ };")
p = sub(p, "const BLK = /[?&]black\\b/.test(location.search) ? { n: 0, run: 0, L: [], px: new Uint8Array(4), err: '' } : null;",
           "const BLK = /[?&]black\\b/.test(location.search) ? { n: 0, run: 0, L: [], px: new Uint8Array(4), err: '', rp: /[?&]black=px\\b/.test(location.search), inF: false, full: false, tch: null, fb: null, W: [], wn: 0, D: [], dn: 0, saw: [], fr: 0 } : null;")
a = "function pjLine(e) {"
b = r"""/* v3.12 (?prof&black): see tools/patches/v3_12_black_saw.py */
function blkWhere() { try { try { Error.stackTraceLimit = 30; } catch (e) {} return (new Error()).stack.split('\n').slice(3, 24).map(x => x.trim().replace(/^at /, '').replace(/\(?https?:[^ )]*\/([^/:.]+)\.[^/:]*:(\d+):(\d+)\)?/, '$1:$2')).join(" < ").slice(0, 700); } catch (e) { return ""; } }
function blkDraw(s, c) { const B = BLK; try { if (s === scene && c === camera && !B.sc) B.full = true; } catch (e) {} }
function blkNote(k) { const B = BLK; B.wn++; if (B.W.length < 30) { let v = '?'; try { v = MENU.on ? 'home' : G.view; } catch (e) {} B.W.push(`@${(performance.now() / 1000).toFixed(2)}s ${k} · ${v} · ${blkWhere()}`); } }
function blkSetup(chip) { const B = BLK; try { const gl = renderer.getContext();
    const bf = gl.bindFramebuffer.bind(gl); gl.bindFramebuffer = (t, f) => { if (t !== 0x8CA8 /* READ_FRAMEBUFFER */) B.fb = f; return bf(t, f); };
    const en = gl.enable.bind(gl), di = gl.disable.bind(gl); gl.enable = x => { if (x === 0x0C11) B.sc = true; return en(x); }; gl.disable = x => { if (x === 0x0C11) B.sc = false; return di(x); };
    for (const nm of ['clear', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { if (!gl[nm]) continue; const f0 = gl[nm].bind(gl); gl[nm] = function () { if (!B.fb) { if (!B.inF) { if (!B.outT || performance.now() - B.outT > 30) blkNote('the canvas drawn on outside a frame (' + nm + (B.sc ? ', in a 1-px window' : '') + ')'); B.outT = performance.now(); } else if (!B.tch) B.tch = nm + (B.sc ? ' in a 1-px window' : ''); } return f0.apply(null, arguments); }; }
    const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { B.inF = true; B.full = false; B.tch = null; B.fr++; try { return cb(t); } finally { B.inF = false; let play = false; try { play = !MENU.on && !BOOT.on; } catch (e) {} if (play && B.tch && !B.full) blkNote('a play frame touched the canvas (' + B.tch + ') with no whole draw after'); } });
    if (window.MutationObserver) new MutationObserver(ms => { const now = performance.now(), W = innerWidth * .8, H = innerHeight * .8; for (const m of ms) { const el = m.target; try { if (el.nodeType !== 1 || el === document.body || el === document.documentElement || el.id === 'profPanel' || el.offsetWidth < W || el.offsetHeight < H) continue; } catch (e) { continue; } B.dn++; const nm = (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && el.className.baseVal === undefined ? '.' + String(el.className).split(' ')[0] : '')), l = B.D[B.D.length - 1]; if (l && l.nm === nm && l.a === m.attributeName && now - l.t1 < 400) { l.t1 = now; l.n++; continue; } B.D.push({ t: now, t1: now, n: 1, nm, a: m.attributeName, v: m.attributeName === 'style' ? String(el.style.cssText).slice(0, 60) : m.attributeName === 'hidden' ? String(el.hidden) : String(el.className).slice(0, 60) }); if (B.D.length > 150) B.D.shift(); } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    const b = document.createElement('div'); b.id = 'profSaw'; b.textContent = 'SAW IT'; b.style.cssText = 'position:fixed;z-index:2147483000;top:calc(env(safe-area-inset-top,0px) + 2px);left:6px;font:700 12px/1.3 ui-monospace,Menlo,monospace;background:rgba(170,20,20,.8);color:#fff;padding:6px 10px;border-radius:8px;pointer-events:auto;touch-action:none'; document.body.appendChild(b);
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); const now = performance.now(), C = window.__PROF && window.__PROF.camj; let v = '?', hole = '?', st = 0; try { v = MENU.on ? 'home' : G.view; hole = CID + ' ' + HOLE_N; st = G.stroke; } catch (e) {} B.saw.push({ t: now, v, hole }); b.textContent = 'SAW IT ' + B.saw.length; try { if (C && C.len > 2) { let r = null; for (let j = 0; j < C.len; j++) { r = C.ring[(C.k - 1 - j + C.N * 2) % C.N]; if (now - r.t >= 500) break; } if (r) C.pend.push({ id: r.id, why: 'SAW IT tapped (the marked frame is 0.5 s before the tap)', hole, stroke: st, t0: now }); } } catch (e) { B.err = String(e && e.message || e).slice(0, 120); } }, true);
  } catch (e) { B.err = String(e && e.message || e).slice(0, 120); } }
"""
p = sub(p, a, b + a, "function blkSetup(chip)")
p = sub(p, "  chip.textContent = 'PROF'; document.body.appendChild(chip);", "  chip.textContent = 'PROF'; document.body.appendChild(chip); if (BLK) blkSetup(chip); /* (?prof&black) */")
a = "    try { if (BLK) { L.push('', `black frames (?black:"
b = ("    try { if (BLK) { const B = BLK, at = t => '@' + (t / 1000).toFixed(2) + 's'; L.push('', `flicker watch (?black): SAW IT tapped ${B.saw.length} times${B.saw.length ? ': ' + B.saw.map(x => at(x.t) + ' ' + x.hole + ' ' + x.v).join(' · ') + ' (frame by frame under \"camera jumps\" below)' : ''} · ${B.fr} frames watched · canvas drawn on outside a frame, or touched in a play frame with no whole draw: ${B.wn}${B.err ? ' · the watch failed: ' + B.err : ''}`); for (const x of B.W) L.push('  ' + x);\n"
     "      L.push(`  big page elements changed (class / hidden / style; 80% of the window or more): ${B.dn} changes${B.saw.length ? '; those in the 2 s before each tap:' : '; the last 12:'}`); const DS = B.saw.length ? B.D.filter(d => B.saw.some(s => d.t1 >= s.t - 2000 && d.t <= s.t)) : B.D.slice(-12); for (const d of DS) L.push(`    ${at(d.t)} ${d.nm} ${d.a} -> ${d.v}${d.n > 1 ? ` · ${d.n} changes over ${Math.round(d.t1 - d.t)} ms` : ''}`); if (!DS.length) L.push('    none'); } } catch (e) {}\n")
p = sub(p, a, b + a, "flicker watch (?black)")
p = sub(p, "L.push('', `black frames (?black: 9 points of the picture read back after each main draw; 7 or more black = listed): ${BLK.n} draws", "L.push('', `black frames (?black=px: 9 points of the picture read back after each main draw; 7 or more black = listed; ${BLK.rp ? 'on' : 'off without =px'}): ${BLK.n} draws")
wr('js/gm-prof.js', p)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.12: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.12'", h, count=1))
print('ok')
