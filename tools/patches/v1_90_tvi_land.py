#!/usr/bin/env python3
"""TVI_LAND (Neil 21 Dec 18:54 "transition from that screen to chip and fern could be more interesting"; 19:53 picked B, "logo lands on the desk"): the TPTV intro
hands over to the booth in one move: the dark screen splits open along the band's slant, the band thins away, the big TPTV logo flies down and becomes the sign on
the desk, and Chip then Fern rise from behind it; the event strip and the speech bubble follow. Was a plain wipe up. Transforms and opacity only (the compositor's).
A tap still brings it on early; reduced motion has no intro, as before. TVI_LAND = null: the wipe, as v1.89. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); p = os.path.join(R, 'src', 'js', 'season.js')
s = open(p, encoding='utf-8').read()
def edit(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
edit("const SEA_TVI = { ms: 1600 }; let tvTO = 0;", """const TVI_LAND = { ms: 680, split: 520, up: 430 }; /* TVI_LAND (Neil 21 Dec, option B): the TPTV intro's logo lands on the desk as its sign while the screen splits open and Chip and Fern rise behind it (ms: the logo's flight; split: the halves; up: each of them). null = the wipe up, as v1.89 */
function tviLand(sc, tv) { /* TVI_LAND: plays it; false if anything it needs isn't there (then the wipe) */
  const logo = tv.querySelector('.tvl'), band = tv.querySelector('.tvb'), row = tv.querySelector('.tvs'), plq = sc.querySelector('.sea-plq'), l = sc.querySelector('.sea-anc.l'), r = sc.querySelector('.sea-anc.r'), chy = sc.querySelector('.sea-chy'), talk = sc.querySelector('.sea-talk'); if (!logo || !band || !row || !plq || !l || !r || !logo.animate) return false;
  const k = tfK(), W = tv.clientWidth, H = tv.clientHeight, a = logo.getBoundingClientRect(), b = plq.getBoundingClientRect(); if (!W || !H || !b.width) return false; /* (screen px over k: #season's own px on a tablet) */
  const mx = (b.left + b.width / 2 - a.left - a.width / 2) / k, my = (b.top + b.height / 2 - a.top - a.height / 2) / k, z = plq.offsetWidth / logo.offsetWidth, d = W * 1.24 / 2 * Math.tan(4 * Math.PI / 180), X = TVI_LAND.ms, ez = 'cubic-bezier(.65,0,.25,1)';
  const half = up => { const q = document.createElement('div'), m = g => `calc(50% ${g < 0 ? '-' : '+'} ${Math.abs(g).toFixed(1)}px)`; q.style.cssText = `position:absolute;inset:-6% -12%;background:#1d2a1a;will-change:transform;clip-path:polygon(${up ? `0 0,100% 0,100% ${m(-d)},0 ${m(d)}` : `0 ${m(d - 1)},100% ${m(-d - 1)},100% 100%,0 100%`})`; tv.insertBefore(q, tv.firstChild); q.animate([{ transform: 'none' }, { transform: `translate(${up ? 5 : -5}%,${up ? -62 : 62}%)` }], { duration: TVI_LAND.split, delay: 90, easing: ez, fill: 'both' }); };
  half(true); half(false); tv.style.cssText += ';background:none;pointer-events:none;transition:none';
  row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
  band.animate([{ transform: 'rotate(-4deg) scaleY(1)' }, { transform: 'rotate(-4deg) scaleY(0)' }], { duration: 300, delay: 60, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  logo.animate([{ transform: 'rotate(-3deg)' }, { transform: 'translate(0,-14px) rotate(-5deg) scale(1.08)', offset: .22, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: `translate(${mx}px,${my}px) rotate(-3deg) scale(${z * 1.14})`, offset: .82, easing: 'ease-out' }, { transform: `translate(${mx}px,${my}px) rotate(-3deg) scale(${z})` }], { duration: X, fill: 'forwards' });
  logo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, delay: X - 60, fill: 'forwards' }); plq.animate([{ opacity: 0 }, { opacity: 0 }], { duration: X - 70 }); /* (the sign itself is under the logo as it settles) */
  [l, r].forEach((e, i) => e.animate([{ transform: `translateY(104%) rotate(${i ? 2 : -2}deg)` }, { transform: `translateY(-3%) rotate(${i ? 2 : -2}deg)`, offset: .66 }, { transform: `rotate(${i ? 2 : -2}deg)` }], { duration: TVI_LAND.up, delay: 280 + i * 110, easing: 'cubic-bezier(.25,.8,.4,1)', fill: 'backwards' }));
  if (chy) chy.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 520, easing: 'cubic-bezier(.2,.9,.3,1.1)', fill: 'backwards' });
  if (talk) talk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 580, fill: 'backwards' }); return true; }
const SEA_TVI = { ms: 1600 }; let tvTO = 0;""")
edit("if (tv && tv.isConnected && !tv.classList.contains('out')) { tv.classList.add('out'); setTimeout(() => tv.remove(), 420); go(); }",
     "if (tv && tv.isConnected && !tv.classList.contains('out') && !tv._land) { let ln = false; if (TVI_LAND) try { ln = tviLand(tv.closest('.sea-booth'), tv); } catch (e) { console.error(e); } if (ln) { tv._land = true; setTimeout(() => tv.remove(), TVI_LAND.ms + 60); } else { tv.classList.add('out'); setTimeout(() => tv.remove(), 420); } go(); } /* (TVI_LAND) */")
open(p, 'w', encoding='utf-8').write(s)
q = os.path.join(R, 'src', 'index.html'); t = open(q, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.90'", t, count=1)
if u != t: open(q, 'w', encoding='utf-8').write(u)
print('TVI_LAND applied')
