# v1.42: AV_PAINT (Neil 18 Dec, iPhone: "Sean has the same issue that Neil had, where his mouth is sometimes empty with no teeth. Let's fix him
# and also make sure other characters don't have that issue (I thought we already did).")
# Every copy of a golfer's art carried its own paint servers (<defs>: the iris, the teeth / mouth / grin gradients, Mae's lips, Neil's visor):
# the HUD badge (bare ids, rebuilt by every AV.setChar and moved into the sway wrapper), the home board (up to 41 laps of every golfer, rebuilt with
# the board, off-screen tiles under content-visibility:hidden), the picker, the tour's live faces, the MP lobby, the tutorial's clone of the badge
# (bare ids again: a second avMo / avGr / avTe in the page while the welcome card is up). v1.41 gave every mouth fill a backup colour, which only
# paints when url(#id) doesn't resolve; a mouth whose url() resolves to a gradient Safari then paints as nothing shows the skin (the stops of a
# gradient whose stops have no style yet are transparent in WebKit), and the backup colour can't help.
# Now the gradients live once, in one always-rendered svg (#avPaint, the first thing in <body>: never display:none, never moved, rebuilt or
# animated), one copy per distinct gradient (ids tpP<n><name>, not starting "av" so the copies' id prefixing leaves them alone). Each golfer's art and
# mouth table point at those; no art copy defines a paint server any more, so no duplicate gradient id can exist and no copy's lifecycle (swap,
# move, hide, content-visibility, removal) can touch a mouth's paint. Neil's boot art goes through the same step as every golfer (his visor's
# gradient too). The tour's photo faces (an svg image, its own document) get the gradients they use inlined (AV.paintDefs).
# Pixel-identical where the gradients painted. The v1.41 backup colours stay. AV_PAINT = false: as v1.41.
# AV_MOUTH_FIXED (the same day, Neil wants it actually fixed): on the phone only the mouth went empty, never the eyes (url(#avIris)) or Neil's visor,
# whose fills are set once and never change while their shapes (cx / cy / ry) animate. The mouth was the one element whose fill reference changed at
# runtime (url(#avTe) -> url(#avMo) -> none -> url(#avGr) ...), which is where WebKit has to drop and re-resolve a paint server. Now each art's mouth is
# a <g id="avMouth"> of stacked paths, one per fill its golfer's mouth table uses (the teeth, the dark mouth, the grin, Mae's lips, a plain line,
# Sherbo's lip colour), each with that fill set once (backup colour included) and the mouth's own stroke; a state sets only `d`: the path whose fill
# it needs gets the state's shape, the others an empty d (nothing drawn; no display:none). AV.mouthSet / AV.mouthCopy, used by every caller: AV.update
# (the badge), HOMEAV (the home board, its retile), the picker / intro faces, the tour's live faces; the tutorial's card mirrors the badge node by node
# (the same paths). Pixel-identical (one path drawn, the same d, fill and stroke). AV_MOUTH_FIXED = false: as AV_PAINT alone.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, s.count(a), a[:80])
    open(p, 'w').write(s.replace(a, b))
F = 'src/js/gm-flags.js'
S = 'src/js/gm-scenery.js'
E = 'src/js/season.js'
H = 'src/index.html'

edit(F, "const AV_REPAINT = true;\n",
     "const AV_REPAINT = true;\n"
     "const AV_PAINT = true; /* v1.42 (Neil 18 Dec, iPhone: Sean's open mouth sometimes empty, no teeth, as Neil's was): the golfers' gradients (mouth, teeth, grin, lips, iris, visor) live once in one always-rendered svg (#avPaint, first in <body>) instead of in every copy of the art: no copy defines a paint server, so no duplicate gradient id and no swap, move, hide or removal of a copy can leave a mouth pointing at a gradient Safari won't paint. Pixel-identical. false = as v1.41 */\n"
     "const AV_MOUTH_FIXED = true; /* v1.42 (Neil 18 Dec, 'actually fixed'): a golfer's mouth is stacked paths, one per fill its states use, each fill set once and never changed (as the eyes' and the visor's, which never went empty on his phone); a mouth state sets only d (the path with the fill it needs gets the shape, the others an empty d). No fill reference changes at runtime, so Safari never has to re-resolve a paint server. Pixel-identical. false = as AV_PAINT alone */\n")

# the shared paint servers + the step that points an art (and its mouth table) at them; defined before ART so Neil's visor swap can use it
edit(S, "  // characters: each has its own art (two SVGs: background + head layer) and its own mouth/brow shapes; the animation code is shared\n  const ART = {",
     "  /* AV_PAINT: one svg for every golfer's gradients, the first thing in <body> (never display:none, never moved or rebuilt); one copy per distinct gradient */\n"
     "  const PAINT = AV_PAINT ? (() => { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), d = document.createElementNS(NS, 'defs'); s.id = 'avPaint'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none'; s.appendChild(d); document.body.insertBefore(s, document.body.firstChild); return { d, by: new Map(), n: 0 }; })() : null;\n"
     "  const PS_RE = /<(linearGradient|radialGradient)\\b[^>]*\\bid=\"(av[A-Za-z0-9]*)\"[^>]*>[\\s\\S]*?<\\/\\1>/g;\n"
     "  function paintOut(html) { const ren = {}; /* AV_PAINT: an art's gradients move to #avPaint (the same markup, parsed as the art is); its url()s point there */\n"
     "    const out = html.replace(/<defs>([\\s\\S]*?)<\\/defs>/g, (all, inner) => { const rest = inner.replace(PS_RE, (g, tag, id) => { const key = g.replace(` id=\"${id}\"`, ''); let nid = PAINT.by.get(key);\n"
     "      if (!nid) { nid = 'tpP' + (++PAINT.n) + id.slice(2); PAINT.by.set(key, nid); const t = document.createElement('div'); t.innerHTML = '<svg>' + g.replace(` id=\"${id}\"`, ` id=\"${nid}\"`) + '</svg>'; PAINT.d.appendChild(t.firstChild.firstChild); }\n"
     "      ren[id] = nid; return ''; }); return rest.trim() ? `<defs>${rest}</defs>` : ''; });\n"
     "    return { html: out.replace(/url\\(#(av[A-Za-z0-9]*)\\)/g, (m, id) => ren[id] ? `url(#${ren[id]})` : m), ren }; }\n"
     "  function paint(who) { const a = ART[who]; if (!PAINT || !a || a.painted) return; const Ga = paintOut(a.html), M = a.home === a.html ? Ga : paintOut(a.home);\n"
     "    for (const k in Ga.ren) if (k in M.ren && M.ren[k] !== Ga.ren[k]) return; /* (two arts of one golfer that disagree on a gradient keep their own, as v1.41: the one mouth table can't point at both) */\n"
     "    const ren = { ...M.ren, ...Ga.ren }, T = {}; for (const k in a.MOUTH) { const m = a.MOUTH[k]; T[k] = [m[0], m[1].replace(/url\\(#(av[A-Za-z0-9]*)\\)/g, (x, id) => ren[id] ? `url(#${ren[id]})` : x)]; }\n"
     "    a.html = Ga.html; a.home = M.html; a.MOUTH = T; a.painted = true; }\n"
     "  function fixMouth(html, T) { /* AV_MOUTH_FIXED: the art's one mouth path -> a group of paths, one per fill the table uses (the art's own first), each fill fixed; only the one with the art's own fill has a shape */\n"
     "    return html.replace(/<path id=\"avMouth\"([^>]*?)\\s*(?:\\/>|><\\/path>)/, (all, at) => { const d0 = (at.match(/ d=\"([^\"]*)\"/) || [])[1], f0 = (at.match(/ fill=\"([^\"]*)\"/) || [])[1]; if (d0 == null || f0 == null || !T) return all;\n"
     "      const rest = at.replace(/ d=\"[^\"]*\"/, '').replace(/ fill=\"[^\"]*\"/, ''), fs = [f0]; for (const k in T) if (fs.indexOf(T[k][1]) < 0) fs.push(T[k][1]);\n"
     "      return '<g id=\"avMouth\">' + fs.map(f => `<path data-ms=\" ${Object.keys(T).filter(k => T[k][1] === f).join(' ')} \" d=\"${f === f0 ? d0 : ''}\" fill=\"${f}\"${rest}/>`).join('') + '</g>'; }); }\n"
     "  function prep(who) { const a = ART[who]; if (!a || a.prepped) return; a.prepped = true; if (AV_PAINT) paint(who); /* AV_PAINT, AV_MOUTH_FIXED: every art (Neil's boot art too) goes through here once */\n"
     "    if (AV_MOUTH_FIXED) { const h = a.html, hm = a.home; a.html = fixMouth(h, a.MOUTH); a.home = hm === h ? a.html : fixMouth(hm, a.MOUTH); } }\n"
     "  function mouthSet(g, T, key) { const m = T && T[key]; if (!g || !m || g.tagName.toLowerCase() !== 'g') return false; const k = ' ' + key + ' '; /* AV_MOUTH_FIXED: a state = the shape on the path with its fill, an empty d on the rest */\n"
     "    for (const p of g.children) { const v = (p.getAttribute('data-ms') || '').indexOf(k) >= 0 ? m[0] : ''; if (p.getAttribute('d') !== v) p.setAttribute('d', v); } return true; }\n"
     "  function mouthCopy(a, b) { if (!a || !b || a.tagName.toLowerCase() !== 'g' || b.tagName.toLowerCase() !== 'g' || a.children.length !== b.children.length) return false; [...a.children].forEach((c, j) => { const v = c.getAttribute('d'), t = b.children[j]; if (t.getAttribute('d') !== v) t.setAttribute('d', v); }); return true; }\n"
     "  // characters: each has its own art (two SVGs: background + head layer) and its own mouth/brow shapes; the animation code is shared\n  const ART = {")

# Neil's visor swap mounts the painted art; without the visor, the same swap here (Neil's boot art = what AV.setChar('neil') puts in)
edit(S, "    if (h !== ART.neil.html) { ART.neil.html = h; const pl = $('#player'); pl.querySelectorAll('svg').forEach(v => v.remove()); pl.insertAdjacentHTML('afterbegin', h);",
     "    if (h !== ART.neil.html) { ART.neil.html = h; if (AV_PAINT || AV_MOUTH_FIXED) { prep('neil'); MOUTH = ART.neil.MOUTH; } /* AV_PAINT, AV_MOUTH_FIXED */ const pl = $('#player'); pl.querySelectorAll('svg').forEach(v => v.remove()); pl.insertAdjacentHTML('afterbegin', ART.neil.html);")
edit(S, "  function artKick(pl) { if (!AV_REPAINT) return;",
     "  if ((AV_PAINT || AV_MOUTH_FIXED) && !ART.neil.prepped) { prep('neil'); MOUTH = ART.neil.MOUTH; const pl = $('#player'); pl.querySelectorAll('svg').forEach(v => v.remove()); pl.insertAdjacentHTML('afterbegin', ART.neil.html); if (AV_REPAINT) setTimeout(() => { try { artKick(pl); } catch (e) {} }, 0);\n"
     "    head = $('#avHead'); body = $('#avBody'); eyeL = $('#avEyeL'); eyeR = $('#avEyeR'); brows = $('#avBrows'); mouth = $('#avMouth'); sweat = $('#avSweat'); headL = head.ownerSVGElement; } /* AV_PAINT, AV_MOUTH_FIXED, no visor: Neil's boot art prepared too */\n"
     "  function artKick(pl) { if (!AV_REPAINT) return;")
edit(S, "BROWS: browsT || ART.neil.BROWS }; }",
     "BROWS: browsT || ART.neil.BROWS }; if (AV_PAINT || AV_MOUTH_FIXED) prep(who); }")
edit(S, "has: who => !!ART[who], tables: who => ART[who] || ART.neil };",
     "has: who => !!ART[who], tables: who => ART[who] || ART.neil,\n"
     "    paintDefs: html => { if (!PAINT) return ''; const ids = new Set(); String(html).replace(/url\\(#(tpP[A-Za-z0-9]+)\\)/g, (m, id) => ids.add(id)); const X = new XMLSerializer(); let s = ''; ids.forEach(id => { const e = PAINT.d.querySelector('#' + id); if (e) s += X.serializeToString(e); }); return s ? `<defs>${s}</defs>` : ''; }, mouthSet, mouthCopy }; /* AV_MOUTH_FIXED: mouthSet(el, table, state), mouthCopy(from, to) for the other copies' callers; AV_PAINT: the gradients an art uses, for an svg that is its own document (the tour's photo faces) */")

# the tour's photo faces are svg images (their own document): the gradients they use go inside
edit(E, "svg = `<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\">${parts.join('')}</svg>`;",
     "svg = `<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\">${AV.paintDefs ? AV.paintDefs(svg) : ''}${parts.join('')}</svg>`; /* (AV_PAINT: with the gradients its art uses) */")

# the tutorial's welcome card clones the HUD badge's svgs: its ids get their own prefix (TUT_HOST_LIVE copies the badge's changes node by node, not by id)
T = 'src/js/tut.js'
edit(T, "forEach(v => av.appendChild(v.cloneNode(true)));",
     "forEach(v => av.appendChild(v.cloneNode(true))); if (typeof AV_PAINT !== 'undefined' && AV_PAINT) av.querySelectorAll('[id]').forEach(e => { e.id = 'th' + e.id; }); /* AV_PAINT: the card's copy of the badge with its own ids (its gradients are the shared ones) */")

# AV_MOUTH_FIXED callers: the badge (AV.update), the home board (HOMEAV, its retile), the picker / intro faces, the tour's live faces
edit(S, "    if (mKey !== lastM) { const m = MOUTH[mKey]; setA(mouth, 'd', m[0]); setA(mouth, 'fill', m[1]); lastM = mKey; }",
     "    if (mKey !== lastM) { const m = MOUTH[mKey]; if (!(AV_MOUTH_FIXED && mouthSet(mouth, MOUTH, mKey))) { setA(mouth, 'd', m[0]); setA(mouth, 'fill', m[1]); } lastM = mKey; } /* AV_MOUTH_FIXED: only d changes */")
G = 'src/js/gm-home.js'
edit(G, "    if (o.mo && T && T.MOUTH && T.MOUTH.rest) { const m = T.MOUTH.rest; setA(o.mo, 'd', m[0]);",
     "    if (AV_MOUTH_FIXED) AV.mouthCopy(o.mo, f.mo); /* AV_MOUTH_FIXED: the mouth's paths' shapes move over (its fills never change) */\n    if (o.mo && T && T.MOUTH && T.MOUTH.rest && !(AV_MOUTH_FIXED && AV.mouthSet(o.mo, T.MOUTH, 'rest'))) { const m = T.MOUTH.rest; setA(o.mo, 'd', m[0]);")
edit(G, "    if (mKey !== lastM && f.mo && T.MOUTH[mKey]) { const m = T.MOUTH[mKey]; setA(f.mo, 'd', m[0]);",
     "    if (mKey !== lastM && f.mo && T.MOUTH[mKey] && AV_MOUTH_FIXED && AV.mouthSet(f.mo, T.MOUTH, mKey)) lastM = mKey; /* AV_MOUTH_FIXED */\n    if (mKey !== lastM && f.mo && T.MOUTH[mKey]) { const m = T.MOUTH[mKey]; setA(f.mo, 'd', m[0]);")
edit(G, "    if (mo) { mo.setAttribute('d', m[0]); mo.setAttribute('fill', m[1].replace(/url\\(#av/g, `url(#i${k}av`)); }",
     "    if (mo && !(AV_MOUTH_FIXED && AV.mouthSet(mo, T.MOUTH, key))) { mo.setAttribute('d', m[0]); mo.setAttribute('fill', m[1].replace(/url\\(#av/g, `url(#i${k}av`)); } /* AV_MOUTH_FIXED: only d changes */")
edit(E, "if (!m || !L.mo) return; L.mo.setAttribute('d', m[0]); L.mo.setAttribute('fill', m[1].replace('url(#av', `url(#sf${L.k}av`)); L.m = key; }",
     "if (!m || !L.mo) return; if (!(typeof AV_MOUTH_FIXED !== 'undefined' && AV_MOUTH_FIXED && AV.mouthSet(L.mo, L.T.MOUTH, key))) { L.mo.setAttribute('d', m[0]); L.mo.setAttribute('fill', m[1].replace('url(#av', `url(#sf${L.k}av`)); } L.m = key; } /* AV_MOUTH_FIXED: only d changes */")

s = open(H).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.42'", s, count=1)
if s2 != s: open(H, 'w').write(s2)
