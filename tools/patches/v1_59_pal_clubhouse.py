"""v1.59 Palisade's clubhouse drawn black (Neil 20 Dec 14:34, iPhone, live v1.58: hole 9 from the tee, the clubhouse behind the green a flat
black shape, palms beside it).

Cause: v1.51 MEM_FREE. The clubhouse atlas (labClubTex, LAB_CLUB_TEX: 1024 x 1024, painted once a page) is one texture shared by every
Palisade hole that has the clubhouse (1, 2, 3, 6, 9, 11, 14, 18), but it was never put in SHARED, so each hole's dispose (HOLESYS dispose /
disposeG) called its texture.dispose() and three deleted its GL copy when that hole was dropped. Up to v1.50 that was harmless: three sent
it again from its canvas, which was still there. MEM_FREE (page-level, MEMF.g) lets that canvas go (0 x 0) after its first upload, so the
next hole to use it after a disposal sent an empty canvas ('texImage2D: no canvas', then glGenerateMipmap fails): an incomplete texture,
which samples black, times the faces' vertex shade = flat black. A page that opens straight on hole 9 (first upload) looked right; any
round that had played 1 or 2 (or 6) first showed it black on 3, 9, 11, 14, 18. GL_RESTORE's memRestore didn't help: nothing is lost.

Fix (CLUB_SHARE): the atlas is SHARED, like MEM_SHARE's canopy / ridge / outer land (made once a page, never disposed with a hole); its
pixels, its texture object and MEM_FREE's let-go and repaint (memRestore, GL_RESTORE) are unchanged. So that its first upload still goes
up in TEX_STRIP bands with the first hole that has it (SHARED textures are skipped by upload()), upload() also takes a SHARED texture
marked __upOnce while it isn't on the GPU yet (a no-op once it is). Nothing drawn changes but the clubhouse, back to its painted faces.
false = as v1.58.
Run from the repo root: python3 tools/patches/v1_59x_pal_clubhouse.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

SC, LO, H = 'src/js/gm-scenery.js', 'src/js/gm-loop.js', 'src/index.html'

# ---------- the switch, and the atlas made SHARED ----------
a = "let LAB_CLUB_TEX = null; /* LAB_CLUB:"
edit(SC, a, "const CLUB_SHARE = true; /* v1.59 CLUB_SHARE (Neil 20 Dec: Palisade 9's clubhouse a black shape): the clubhouse atlas is one texture for every Palisade hole but wasn't SHARED, so a dropped hole's dispose deleted its GL copy and, once MEM_FREE had let its canvas go, the next hole sent an empty canvas (black). Now SHARED (never disposed with a hole), its first upload still banded with the first hole that has it (__upOnce in upload()). false = as v1.58 */\n" + a)
a = "LAB_CLUB_TEX = { t, RH: RH / S }; memFree("
edit(SC, a, "LAB_CLUB_TEX = { t, RH: RH / S }; if (CLUB_SHARE) { SHARED.add(t); t.__upOnce = true; } /* CLUB_SHARE */ memFree(")

# ---------- upload(): a SHARED texture marked __upOnce goes up with the hole while it isn't on the GPU ----------
a = "const T = new Set(), add = t => { if (t && t.isTexture && !SHARED.has(t)) T.add(t); };"
edit(LO, a, "const T = new Set(), add = t => { if (t && t.isTexture && (!SHARED.has(t) || (t.__upOnce && renderer.properties.get(t).__version !== t.version))) T.add(t); }; /* (CLUB_SHARE: __upOnce, a SHARED texture's first upload with the first hole that has it) */")

# ---------- BUILD ----------
f = R / H; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.59'", s, count=1); assert s2 != s or "BUILD = 'v1.59'" in s; f.write_text(s2)
print('ok')
