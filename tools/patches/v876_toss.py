# v876 (Neil 11 Dec 21:41-21:42): the end-of-hole card can be tossed away too: the same as Next hole (or Finish round / Play again: its go button).
# fling() now keeps the card's own transform under the drag (the hole card is centred with translateX(-50%)), can skip a drag that starts in a
# shot list that scrolls, and lets done() keep the card hidden until the next screen takes over.
P = 'src/js/gm-home.js'; s = open(P, encoding='utf-8').read()
i = s.index('  function fling(host'); j = s.index('  function open(c, f)', i)
NEW = r"""  function fling(host, cardOf, done) { /* v874 (Neil 11 Dec): a modal card can be thrown away to close it; a short drag springs back. host: where the drag starts (once per modal); cardOf(e): its card now (or null: not this drag); done(): returns 'keep' to leave the card hidden (it resets the card itself) */
    let p = null, card = null, base = '';
    host.addEventListener('pointerdown', e => { card = cardOf(e); if (!card || !card.contains(e.target) || e.button > 0 || (e.target.closest && e.target.closest('input,textarea'))) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0, dx: 0, dy: 0, on: false }; });
    addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.on) { if (Math.hypot(dx, dy) < 8) return; p.on = true; try { card.setPointerCapture(p.id); } catch (er) {} const t = getComputedStyle(card).transform; base = t && t !== 'none' ? ' ' + t : ''; card.style.transition = 'none'; }
      const now = performance.now(), dt = Math.max(8, now - p.lt); p.vx = .6 * p.vx + .4 * (e.clientX - p.lx) / dt; p.vy = .6 * p.vy + .4 * (e.clientY - p.ly) / dt; p.lx = e.clientX; p.ly = e.clientY; p.lt = now; p.dx = dx; p.dy = dy;
      card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx * .05}deg)${base}`; }, { passive: true });
    const reset = () => { card.style.transition = card.style.transform = card.style.opacity = ''; };
    const up = e => { if (!p || e.pointerId !== p.id) return; const q = p; p = null; if (!q.on) return; const c = card;
      const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; c.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => c.removeEventListener('click', eat, { capture: true }), 0); /* (v875: only the drag's own click) */
      const sp = Math.hypot(q.vx, q.vy), far = Math.hypot(q.dx, q.dy);
      if (sp > .55 || far > 150) { const ux = sp > .55 ? q.vx / sp : q.dx / far, uy = sp > .55 ? q.vy / sp : q.dy / far, D = Math.max(innerWidth, innerHeight) * 1.1, tx = q.dx + ux * D, ty = q.dy + uy * D;
        c.style.transition = 'transform .3s cubic-bezier(.3,.5,.5,1),opacity .3s'; c.style.transform = `translate(${tx}px,${ty}px) rotate(${tx * .04}deg)${base}`; c.style.opacity = '0';
        setTimeout(() => { if (done() !== 'keep') reset(); }, 300); }
      else { c.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1)'; c.style.transform = ''; setTimeout(() => { c.style.transition = ''; }, 380); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); }
  function tossHole() { /* v876: the end-of-hole card thrown away = its go button (Next hole, Finish round, Play again) */
    const r = $('#result'), g = r.querySelector('#resBtns .btn.go:not([hidden])'); if (!g) return; const a = g.dataset.a; g.click();
    if (r.classList.contains('round') || r.hidden) { r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; return; } /* (Finish round: the round card drops in where it was) */
    const t0 = performance.now(), wait = () => { if (r.hidden || !r.classList.contains('final') || performance.now() - t0 > 20000) { r.style.transition = r.style.transform = r.style.opacity = ''; return; } setTimeout(wait, 120); }; wait(); return 'keep'; } /* (Next hole: stays hidden while the next hole loads) */
"""
s = s[:i] + NEW + s[j:]
a = "try { const mc2 = $('#mpCode .mpCodeCard'); if (mc2) fling(mc2, () => mc2, () => {"
assert s.count(a) == 1
s = s.replace(a, "try { const rs = $('#result'); fling(rs, e => { if (!rs.classList.contains('final') || rs.classList.contains('round') || rs.hidden || mp() || !rs.querySelector('#resBtns .btn.go:not([hidden])')) return null; const sc = e.target.closest && e.target.closest('.sc'); if (sc && sc.scrollHeight > sc.clientHeight + 2) return null; return rs; }, tossHole); } catch (e) {} /* v876 (Neil 11 Dec): toss the end-of-hole card = Next hole (not in a room; a shot list that scrolls still scrolls) */\n  " + a)
open(P, 'w', encoding='utf-8').write(s)
P = 'src/index.html'; s = open(P, encoding='utf-8').read()
a = ".mpCodeCard{touch-action:none}"; assert s.count(a) == 1
s = s.replace(a, a + "\n#result.final:not(.round){touch-action:none}#result.final .sc{touch-action:pan-y}")
assert s.count("BUILD = 'v875'") == 1; s = s.replace("BUILD = 'v875'", "BUILD = 'v876'")
open(P, 'w', encoding='utf-8').write(s); print('v876 toss ok')
