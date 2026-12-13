"""v965 (Neil 13 Dec): the booth's flag is the game's own: the very canvas the game painted for that course's
hole 1 (HOLESYS.flagOf: the built hole's flag face), smaller on a shorter pin so it suits the green.
Without a built hole 1 for that course: the drawn stand-in (v964's), at the same smaller size."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'; LP = R / 'src/js/gm-loop.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(LP, "get cur() { return cur; }, get jobs()", "get cur() { return cur; }, flagOf(cid, i) { const j = jobs.get(keyOf(cid, i)), f = j && j.ready && j.v && j.v.HS && j.v.HS.ud && j.v.HS.ud.flag; return f && f.ft && f.ft.image || null; }, /* v965: a built hole's own flag face (Season's booth shows it) */ get jobs()")
s = P.read_text()
a = "function flagArt(e) { /* v964 (Neil 13 Dec): the game's own pin flag, hole 1:"
assert a in s
if 'const FLAG_IMG = new Map()' not in s:
    s = s.replace(a, "const FLAG_IMG = new Map(); /* v965: course -> its hole-1 flag face as a picture (the game's own canvas, copied once) */\n"
      "function flagImg(cid) { if (FLAG_IMG.has(cid)) return FLAG_IMG.get(cid); let u = null; try { let c = typeof HOLESYS !== 'undefined' && HOLESYS.flagOf ? HOLESYS.flagOf(cid, 1) : null; if (!c && typeof flag !== 'undefined' && CID === cid && HOLE && HOLE.n === 1 && flag.fl && flag.fl.material.map) c = flag.fl.material.map.image; if (c && c.width) u = c.toDataURL('image/png'); } catch (er) { u = null; } if (u) FLAG_IMG.set(cid, u); return u; }\n" + a)
    P.write_text(s)
# the pin shorter, the flag about 60% the size; the game's own face when there is one
edit(P, "return `<path d=\"M200 264 V192\" stroke=\"#1d2a1a\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M200 263 V193\" stroke=\"${pc}\" stroke-width=\"1.8\"/>${id === 'pinevalley' ? '<path d=\"M200 232 V255\" stroke=\"#6a1626\" stroke-width=\"1.8\"/>' : ''}`\n    + `<g transform=\"translate(201 193)\">",
 "const im = flagImg(id); /* v965: the game's own flag face (512 x 320), else the drawn one below; both about 60% of v964's, on a 46 px pin */\n"
 "  return `<path d=\"M200 264 V216\" stroke=\"#1d2a1a\" stroke-width=\"3.4\" stroke-linecap=\"round\"/><path d=\"M200 263 V217\" stroke=\"${pc}\" stroke-width=\"1.5\"/>${id === 'pinevalley' ? '<path d=\"M200 243 V258\" stroke=\"#6a1626\" stroke-width=\"1.5\"/>' : ''}`\n"
 "    + (im ? `<image href=\"${im}\" x=\"199.4\" y=\"216.4\" width=\"32\" height=\"20\" preserveAspectRatio=\"none\"/>` : `<g transform=\"translate(200.6 217) scale(.62)\">")
edit(P, "fill=\"${nc}\" paint-order=\"stroke\">1</text></g></g>`; }", "fill=\"${nc}\" paint-order=\"stroke\">1</text></g></g>`); }")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v965'", h))
