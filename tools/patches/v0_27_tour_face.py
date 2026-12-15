"""v0.27 (Neil 14 Dec): SEA_LIVE_FACE. "in the new tour screen and the tour hub, let's use the 'real face' on the player card, not just an
image, like the bobbing one we use on the home screen."
The New Tour pick card's round photo (pickCard) and the hub's You tile photo (E2) are now the golfer's live home face: the home art inline
(AV.homeArt, its ids prefixed sf<k>av so they never clash with the home board's b<i>av / i<k>av / r<k>av / m<k>av ids underneath), with
the home screen's look and behaviour (HOMEAV):
- the head bob: the same faceBob keyframes, 1.15 s, origin 50% 78% (CSS, on the compositor; none with reduced motion);
- the blink: ~0.16 s, the eye's height down to 0.25 / 2.9 and back on |cos| (WAAPI scaleY on the two eyes, eased sine in / sine out),
  every 2-5 s, the first after 1.2 s;
- the glances: 40% back to centre, else x +-0.9 * 2.2, y +-0.5 * 1.8 (the home's units), every 0.9-3.1 s, eased in 0.22 s (a CSS
  translate transition on the eyes, its curve fitted to the home's 14/s ease within 1.4%);
- the idle mouths: rest, rest, closed, grin, small (AV.tables(w).MOUTH); rest held 3-6 s, the others 1.4-3 s; the brows neutral.
No talking. One light timer per face (a setTimeout to the next of the three, about once a second) starts the blink and the glance and sets
the mouth; nothing runs per frame from here. The timer stops when the face leaves the DOM (a new golfer, another screen) or the tour closes.
Changing golfer on the New Tour screen puts that golfer's face in (art and rig tables); typing in the name box updates the card's text
around the same face (it keeps bobbing, no restart).
The face takes the photo's place with the photo's own CSS: every rule for '#season .sea-pc img' / '.sea-me img' / '.sea-hub .sea-me img'
names '.sea-lf' too, so its size, ring, shadow and placement are the photo's on phones and in the desktop letterbox.
SEA_LIVE_FACE = { pick, hub }: each card on its own; null = as v0.26 (the photos).
Measured (Chrome, 4x CPU, the hub, 390x844, 3 runs each, per second; v0.26 -> this): frames 32 -> 31, style recalcs 21 -> 32 (0.66 -> 1.04
a frame: the bob is sampled each frame, as at home), elements per recalc 5.3 -> 5.0, paints 0 -> 13 and layouts 0 -> ~10 (the eyes are
inside the head's SVG: a blink or a glance repaints it while it moves, ~20% of the time), main-thread CPU 211 -> 220 ms. No JS per frame.
Usage: python3 v0_27_tour_face.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
SEA = R / 'src/js/season.js'
PAGE = R / 'src/index.html'
def edit(f, a, b, n=1):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == n, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the flag, the live face's markup, its timer (after face())
A1 = "return (FACE[w] = u || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); } /* (perf QA: a short blob: URL, not 34 KB of text per face in every screen's HTML) */\n"
edit(SEA, A1, A1 +
 "const SEA_LIVE_FACE = { pick: true, hub: true }; /* SEA_LIVE_FACE (v0.27, Neil 14 Dec: \"use the 'real face' on the player card, not just an image, like the bobbing one we use on the home screen\"): the New Tour pick card's photo and the hub's You tile photo are the golfer's live home face (the home art inline, ids sf<k>av): the home's head bob (faceBob, CSS), blink, glances and idle mouths (HOMEAV's timings). The blink (WAAPI) and the glances (a CSS transition) are started from one light timer per face (a setTimeout to the next thing due, about once a second), stopped when the face leaves the DOM or the tour closes: no frame loop. Same box, ring and place as the photo (the photo's CSS rules name .sea-lf too). pick / hub: each card on its own; null = as v0.26 (the photos) */\n"
 "let lfN = 0; const LF = new Set(); /* SEA_LIVE_FACE: the faces whose timers run */\n"
 "const liveFace = w => { const k = ++lfN, ww = AV.has(w) ? w : 'neil'; return `<span class=\"sea-lf\" data-k=\"${k}\" data-w=\"${ww}\" aria-hidden=\"true\">${AV.homeArt(ww).replace(/\\bid=\"av/g, `id=\"sf${k}av`).replace(/url\\(#av/g, `url(#sf${k}av`).replace(/ style=\"[^\"]*\"/g, '')}</span>`; }; /* (as the home board's tiles: the two layers, scene and head, with their own ids) */\n"
 "const faceEl = (w, live) => { if (live) try { return liveFace(w); } catch (e) {} return `<img src=\"${face(w)}\" alt=\"\">`; }; /* SEA_LIVE_FACE: the live face, else the photo as before */\n"
 "const LF_BLINK = [{ transform: 'scaleY(1)', easing: 'cubic-bezier(.12,0,.39,0)' }, { transform: 'scaleY(.086)', easing: 'cubic-bezier(.61,1,.88,1)' }, { transform: 'scaleY(1)' }]; /* SEA_LIVE_FACE: the home's blink (ry 2.9 -> .25 -> 2.9 on |cos| over .16 s) as a scale of each eye about its middle */\n"
 "function lfMouth(L, key) { const m = L.T.MOUTH && L.T.MOUTH[key]; if (!m || !L.mo) return; L.mo.setAttribute('d', m[0]); L.mo.setAttribute('fill', m[1].replace('url(#av', `url(#sf${L.k}av`)); L.m = key; }\n"
 "function lfStop(L) { clearTimeout(L.to); LF.delete(L); if (L.el._lf === L) L.el._lf = null; }\n"
 "function lfTick(L) { clearTimeout(L.to); if (!L.el.isConnected || !root || root.hidden) { lfStop(L); return; } const n = performance.now(); /* SEA_LIVE_FACE: whatever is due (HOMEAV's timings), then sleep till the next */\n"
 "  if (n >= L.nb) { L.e.forEach(e => { try { e.animate(LF_BLINK, 160); } catch (er) {} }); L.nb = n + 2000 + Math.random() * 3000; }\n"
 "  if (n >= L.nl) { const c = Math.random() < .4, x = c ? 0 : (Math.random() * 2 - 1) * .9 * 2.2, y = c ? 0 : (Math.random() * 2 - 1) * .5 * 1.8; L.e.forEach(e => { e.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; }); L.nl = n + 900 + Math.random() * 2200; } /* a glance (its CSS transition eases it) */\n"
 "  if (n >= L.nm) { const P = ['rest', 'rest', 'closed', 'grin', 'small'], m = P[Math.floor(Math.random() * P.length)]; if (m !== L.m) lfMouth(L, m); L.nm = n + (m === 'rest' ? 3000 + Math.random() * 3000 : 1400 + Math.random() * 1600); } /* the idle mouth */\n"
 "  L.to = setTimeout(() => lfTick(L), Math.max(20, Math.min(L.nb, L.nl, L.nm) - n)); }\n"
 "function lfBind(el) { if (el._lf) return; const k = el.dataset.k, q = id => el.querySelector('#sf' + k + id), n = performance.now(); let T = null; try { T = AV.tables(el.dataset.w); } catch (e) {} if (!T) return;\n"
 "  const L = el._lf = { el, k, T, e: [q('avEyeL'), q('avEyeR')].filter(Boolean), mo: q('avMouth'), m: '', to: 0, nb: n + 1200, nl: n + 800, nm: n + 3000 }; LF.add(L);\n"
 "  L.e.forEach(e => e.classList.add('lfe')); lfMouth(L, 'rest'); const br = q('avBrows'); if (br && T.BROWS && T.BROWS.neutral) br.setAttribute('d', T.BROWS.neutral);\n"
 "  L.to = setTimeout(() => lfTick(L), 800); }\n"
 "const lfScan = sc => { if (!SEA_LIVE_FACE) return; LF.forEach(L => { if (!L.el.isConnected) lfStop(L); }); if (sc) sc.querySelectorAll('.sea-lf').forEach(lfBind); }; /* SEA_LIVE_FACE: new faces start, gone ones stop */\n"
 "function pcSet(pc, w, nm) { const old = SEA_LIVE_FACE && pc.querySelector('.sea-lf'), keep = !!old && old.dataset.w === (AV.has(w) ? w : 'neil'); /* SEA_LIVE_FACE: the same golfer keeps their face (it bobs on; only the words around it change), another golfer gets theirs */\n"
 "  if (!keep) { if (old && old._lf) lfStop(old._lf); pc.innerHTML = pickCard(w, nm); lfScan(pc); return; } [...pc.childNodes].forEach(c => { if (c !== old) c.remove(); }); pc.insertAdjacentHTML('beforeend', pickCard(w, nm, true)); }\n")

# 2. the New Tour card: the face, and the name box / golfer pick through pcSet
edit(SEA, "if (pc) pc.innerHTML = pickCard(root._who, t.value); }); /* v0.02: the card follows the name box */",
 "if (pc) pcSet(pc, root._who, t.value); }); /* v0.02: the card follows the name box (v0.27 SEA_LIVE_FACE: pcSet keeps the live face) */")
edit(SEA, "function pickCard(w, nm) {", "function pickCard(w, nm, noFace) {")
edit(SEA, "return `<img src=\"${face(w)}\" alt=\"\"><div class=\"t\"><span class=\"sea-dsp nm\">",
 "return `${noFace ? '' : faceEl(w, SEA_LIVE_FACE && SEA_LIVE_FACE.pick)}<div class=\"t\"><span class=\"sea-dsp nm\">")
edit(SEA, "if (pc) pc.innerHTML = pickCard(w, nmi && nmi.value); /* (v0.02) */", "if (pc) pcSet(pc, w, nmi && nmi.value); /* (v0.02; v0.27: pcSet) */")

# 3. the hub's You tile
edit(SEA, "<img src=\"${face(S.who)}\" alt=\"\"><span class=\"sea-mel\">", "${faceEl(S.who, SEA_LIVE_FACE && SEA_LIVE_FACE.hub)}<span class=\"sea-mel\">")

# 4. faces start when their screen is in, stop when the tour closes
edit(SEA, "fitTtl(nw); fitRoom(nw); if (onPop)", "fitTtl(nw); fitRoom(nw); lfScan(nw); if (onPop)")
edit(SEA, "fitTtl(root); fitRoom(root);\n  if (slide)", "fitTtl(root); fitRoom(root); lfScan(root);\n  if (slide)")
edit(SEA, "root.hidden = true; root.innerHTML = ''; document.documentElement.classList.remove('seaOpen');", "root.hidden = true; root.innerHTML = ''; LF.forEach(lfStop); document.documentElement.classList.remove('seaOpen');")

# 5. CSS: the photo's rules name the face too (same box, ring, shadow, place), and the face's own bits
for sel, n in (('#season .sea-me img', 2), ('#season .sea-hub .sea-me img', 3), ('#season .sea-pc img', 1)):
    edit(SEA, sel + '{', sel + ',' + sel[:-3] + '.sea-lf{', n)
A5 = ".seaTk .msg img{width:26px;height:26px;border-radius:50%;border:2px solid #fffaf0;box-sizing:border-box;flex:none;background:#bfe6ff}\n`;"
edit(SEA, A5, A5[:-2] +
 "#season .sea-lf{position:relative;display:block;overflow:hidden} /* v0.27 SEA_LIVE_FACE: the live face in the photo's place (its box, ring and place from the photo's rules); clipped to the ring */\n"
 "#season .sea-lf svg{position:absolute;inset:0;width:100%;height:100%;display:block}\n"
 "#season .sea-lf svg.avHeadL{transform-origin:50% 78%;animation:faceBob 1.15s ease-in-out infinite} /* the home screen's bob */\n"
 "#season .sea-lf .lfe{transform-box:fill-box;transform-origin:50% 50%;transition:translate .22s cubic-bezier(.25,.85,.75,1)} /* the eyes: blink about their middle, glances eased (the home's 14/s ease) */\n"
 "@media (prefers-reduced-motion:reduce){#season .sea-lf svg.avHeadL{animation:none}}\n`;")

# 6. the build label
s = PAGE.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.27'", s, count=1)
if s2 != s: PAGE.write_text(s2)
print('v0.27 tour face: ok')
