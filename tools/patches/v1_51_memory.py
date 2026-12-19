"""v1.51 memory pass (memory agent, Neil 19 Dec: iPhones drop the WebGL context, and can kill the tab, under memory pressure; v1.48 GL_RESTORE
brings the game back, this makes it happen less often). Nothing changes on screen or in play; each idea has its own flag, false = as v1.50.

- MEM_FREE (idea 1): the big painted textures that used to keep their canvas after the GPU had its copy let it go, like TEX_FREE's map and
  green: the Palisade (riviera) far canopy and ridge card, the Coniferous (pinevalley) canopy ring, the clubhouse faces, each hole's tee sign
  and pin-flag faces, the squirrel-and-bird atlas, the land round the course, the grass detail strokes, the ball, the practice hole's geese.
  Each keeps the function that painted it (the same code, seeds and inputs), and paints it again only when it is needed:
    - a WebGL restore (GL_RESTORE): the page's own and the hole on screen's in glrHooks, before anything is drawn; a prebuilt hole's in its
      glPaint (with that hole's variables);
    - a late needsUpdate (a font or crest that came in after the upload: the tee sign's and the flag's repaint) on a let-go canvas;
    - a copy (texture.clone): the copy gets a canvas of its own;
    - Season reading a hole's flag face (HOLESYS.flagOf, flagImg): a fresh copy, not kept.
  A GPU-process restart wipes 2D canvases anyway (GL_RESTORE's sentinel reloads the page).
- MEM_SHARE (idea 5): textures that every hole painted again with the same pixels are made once and shared (SHARED: never disposed with a
  hole): the land round the course (all courses), the Palisade canopy and ridge card, the Coniferous canopy (one per palette). Each hole
  used to upload its own copy (Palisade: 9.7 MB of GPU memory a hole with mipmaps).
Run from the repo root: python3 tools/patches/v1_51_memory.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

HO, CO, SC, LP, SE, GJ, H = 'src/js/gm-holes.js', 'src/js/gm-course.js', 'src/js/gm-scenery.js', 'src/js/gm-loop.js', 'src/js/season.js', 'src/js/game.js', 'src/index.html'

# ---------- the switches and the helpers (gm-holes, next to TEX_FREE) ----------
a = "const texFree = t => { t.onUpdate = null; const c = t.image; if (c && c.getContext) c.width = c.height = 0; };"
edit(HO, a, a + r""" /* (TEX_FREE) */
const MEM_FREE = true; /* v1.51 MEM_FREE (memory agent, Neil 19 Dec: fewer lost WebGL contexts on iPhones): the big painted textures let their canvas go once the GPU has its copy (as TEX_FREE's map and green); each keeps the function that paints it again (the same code and seeds), run only on a WebGL restore, a late repaint, a copy, or Season reading a flag face. false = as v1.50 */
const MEM_SHARE = true; /* v1.51 MEM_SHARE: the textures every hole painted again with the same pixels (the land round the course, Palisade's canopy and ridge, Coniferous's canopy) made once a page and shared by the holes (SHARED: never disposed with one). false = as v1.50 */
const MEMS = new Map(); /* MEM_SHARE: the shared textures by key */
const MEM_LEAK = true; /* v1.51 MEM_LEAK: GMATS (the ground materials TINT recolours) kept every hole's ground materials for the page's life, and through them each hole's 256 px land canvas and its map / green texture objects (an 18-hole round: 17 canvases, 4.3 MB, and the materials): a material leaves the list when its hole disposes it. false = as v1.50 */
function gmatGone(e) { const m = e.target, i = GMATS.indexOf(m); if (i >= 0) GMATS.splice(i, 1); m.removeEventListener('dispose', gmatGone); } /* MEM_LEAK */
const MEMF = { g: new Set(), n: 0, b: 0, rp: 0, inRp: 0 }; /* MEM_FREE: the page's own let-go textures (a hole's are in its HS.ud.memf); canvases let go and their bytes; repaints; in a repaint (a texture made by one isn't registered) */
function memGone(t) { t.onUpdate = null; const c = t.image; if (c && c.getContext && c.width) { MEMF.n++; MEMF.b += c.width * c.height * 4; c.width = c.height = 0; } } /* (three's onUpdate: after the upload, mipmaps made) */
function memPeek(t) { const c = t && t.image; if (c && c.width) return c; if (!t || !t.__rp) return c || null; MEMF.inRp++; try { return t.__rp(); } catch (e) { console.error(e); return null; } finally { MEMF.inRp--; } } /* a let-go texture's pixels on a canvas (a fresh one, not kept) */
function memBack(t) { const c = t.image; if (!t.__rp || (c && c.width)) return false; const n = memPeek(t); if (!n || !n.width) return false; t.image = n; t.onUpdate = memGone; MEMF.rp++; return true; } /* painted again; let go again after its next upload */
function memFree(t, rp, hole) { if (!MEM_FREE || !t || !rp || MEMF.inRp) return t; t.__rp = rp; t.onUpdate = memGone; if (hole) { if (HS && HS.ud) (HS.ud.memf || (HS.ud.memf = [])).push(t); } else MEMF.g.add(t);
  Object.defineProperty(t, 'needsUpdate', { configurable: true, set(v) { if (v === true) { memBack(t); t.version++; } } }); /* (a repaint asked for once the canvas has gone: painted again first) */
  t.clone = function () { const n = THREE.Texture.prototype.clone.call(this); const c = memPeek(this); if (c) { if (c === this.image) { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); n.image = k; } else n.image = c; } return n; }; /* (a copy owns its canvas) */
  return t; }
function memAll(L) { let n = 0; if (L) for (const t of L) try { if (memBack(t)) { t.version++; n++; } } catch (e) { console.error(e); } return n; }
function memRestore() { const n = memAll(MEMF.g) + (HS && HS.ud ? memAll(HS.ud.memf) : 0); if (n) try { glrNote('painted again: ' + n + ' let-go textures'); } catch (e) {} } /* GL_RESTORE: the page's and the hole on screen's, before anything is drawn */""")

# ---------- GL_RESTORE: painted again before anything is drawn ----------
edit(CO, "function glrHooks() { if (GBQ.gl) GBQ.md = GBQ.gl.getExtension('WEBGL_multi_draw');",
     "function glrHooks() { if (MEM_FREE) try { memRestore(); } catch (e) { console.error(e); } /* MEM_FREE */ if (GBQ.gl) GBQ.md = GBQ.gl.getExtension('WEBGL_multi_draw');")
a = "function* glPaint() { /* the hole's map and green painted again as its build paints them (the current hole's globals), into the same texture objects (__glr: a stand-in is showing meanwhile) */"
edit(LP, a, a + " if (MEM_FREE && HS && HS.ud) memAll(HS.ud.memf); /* MEM_FREE: a prebuilt hole's let-go textures, with its variables */")
# Season's flag faces
edit(LP, "flagOf(cid, i) { const j = jobs.get(keyOf(cid, i)), f = j && j.ready && j.v && j.v.HS && j.v.HS.ud && j.v.HS.ud.flag; return f && f.ft && f.ft.image || null; },",
     "flagOf(cid, i) { const j = jobs.get(keyOf(cid, i)), f = j && j.ready && j.v && j.v.HS && j.v.HS.ud && j.v.HS.ud.flag; if (MEM_FREE && f && f.ft && f.ft.__rp && !(f.ft.image && f.ft.image.width)) { try { return within(j, () => memPeek(f.ft)); } catch (e) { return null; } } /* MEM_FREE: painted again for Season (with the hole's variables), not kept */ return f && f.ft && f.ft.image || null; },")
edit(SE, "c = flag.fl.material.map.image;", "c = flag.fl.material.map.image; if (c && !c.width && typeof memPeek === 'function') c = memPeek(flag.fl.material.map); /* (MEM_FREE) */")

# ---------- the land round the course (MEM_SHARE + MEM_FREE) ----------
edit(CO, "  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(9);\n  g.fillStyle = '#5fa23d';",
     "  const t = MEM_SHARE && MEMS.get('outer') ? MEMS.get('outer').t : (() => { const oc = () => { /* MEM_SHARE: the same 256 px land every hole: one shared texture */\n  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(9);\n  g.fillStyle = '#5fa23d';")
edit(CO, "  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; /* ANISO_CAP (Neil 11-22): the land round the course at 4x too */",
     "  return c; }; const t = new THREE.CanvasTexture(oc()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; /* ANISO_CAP (Neil 11-22): the land round the course at 4x too */\n  if (MEM_SHARE) { SHARED.add(t); MEMS.set('outer', { t }); } memFree(t, oc, !MEM_SHARE); return t; })(); /* MEM_SHARE / MEM_FREE */")
edit(CO, "__SP.DETAIL = () => (detailTex());", "__SP.DETAIL = () => (memFree(detailTex(), () => detailTex().image)); /* (MEM_FREE: memFree is a no-op when off) */")

# ---------- Palisade (riviera): the canopy ring and the ridge card (MEM_SHARE + MEM_FREE) ----------
edit(SC, "    const W = 2048, RH = 256, c = document.createElement('canvas'); c.width = W; c.height = RH * 3; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round';\n    const wrap = (fn, X) => { fn(X); if (X < 140) fn(X + W); if (X > W - 140) fn(X - W); };",
     "    const W = 2048, RH = 256, MS = MEM_SHARE && MEMS.get('rivC'), sd0 = sd, pc = () => { sd = sd0; /* MEM_FREE: painted again from the same seed; MEM_SHARE: the same on every hole */ const c = document.createElement('canvas'); c.width = W; c.height = RH * 3; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round';\n    const wrap = (fn, X) => { fn(X); if (X < 140) fn(X + W); if (X > W - 140) fn(X - W); };")
edit(SC, "    const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;\n    const cv = pv * .7, Bd =",
     "    return c; }, tex = MS ? MS.t : new THREE.CanvasTexture(pc()); if (MS) sd = MS.sd; else { tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set('rivC', { t: tex, sd }); } memFree(tex, pc, !MEM_SHARE); } /* (sd: the ridge's stream goes on from where the canopy's left it) */\n    const cv = pv * .7, Bd =")
edit(SC, "    const RG = B.ridge || {}, W = 2048, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.lineJoin = 'round';",
     "    const RG = B.ridge || {}, W = 2048, H = 160, rk = 'rivR' + (RG.houses ?? 9), MS = MEM_SHARE && MEMS.get(rk), sd0 = sd, pc = () => { sd = sd0; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.lineJoin = 'round';")
edit(SC, "    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;\n    const vv = pv + (RG.dv ?? 650),",
     "    return c; }, tex = MS ? MS.t : new THREE.CanvasTexture(pc()); if (!MS) { tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set(rk, { t: tex }); } memFree(tex, pc, !MEM_SHARE); } /* MEM_SHARE / MEM_FREE */\n    const vv = pv + (RG.dv ?? 650),")

# ---------- Coniferous (pinevalley): the canopy ring (MEM_SHARE by palette + MEM_FREE) ----------
edit(SC, "    const Wc = 2048, RH = 256, c = document.createElement('canvas'); c.width = Wc; c.height = RH * 3; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; const R = rng(18);",
     "    const Wc = 2048, RH = 256, pk = MEM_SHARE ? 'pvC' + JSON.stringify(P) : '', MS = MEM_SHARE && MEMS.get(pk), pc = () => { /* MEM_SHARE: one per palette; MEM_FREE: painted again from the same seed */ const c = document.createElement('canvas'); c.width = Wc; c.height = RH * 3; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; const R = rng(18);")
edit(SC, "    const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;\n    const rad = CR.radii",
     "    return c; }, tex = MS ? MS.t : new THREE.CanvasTexture(pc()); if (!MS) { tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set(pk, { t: tex }); } memFree(tex, pc, !MEM_SHARE); }\n    const rad = CR.radii")

# ---------- the clubhouse faces (once a page) ----------
edit(SC, "  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; LAB_CLUB_TEX = { t, RH: RH / S }; return LAB_CLUB_TEX; }",
     "  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; LAB_CLUB_TEX = { t, RH: RH / S }; memFree(t, () => { const k = LAB_CLUB_TEX; LAB_CLUB_TEX = null; try { return labClubTex().t.image; } finally { LAB_CLUB_TEX = k; } }); /* MEM_FREE */ return LAB_CLUB_TEX; }")

# ---------- the tee sign (each hole) ----------
edit(SC, "  paint(); const tex = new THREE.CanvasTexture(cvs); tex.anisotropy = Math.min(4, maxAniso || 1);",
     "  paint(); const tex = new THREE.CanvasTexture(cvs); tex.anisotropy = Math.min(4, maxAniso || 1); memFree(tex, () => { cvs.width = cvs.height = 512; paint(); return cvs; }, true); /* MEM_FREE (the font's late repaint below: painted again by the setter) */")

# ---------- the pin flag faces: the shared pair and each hole's own (FLAG_PRE) ----------
edit(SC, "  const repaint = () => { paintFlag(fc); paintFlag(fcB, true); ft.needsUpdate = true; ftB.needsUpdate = true; };",
     "  const fpc = back => () => { const k = document.createElement('canvas'); k.width = 512; k.height = 320; paintFlag(k, back); return k; }; memFree(ft, fpc(false)); memFree(ftB, fpc(true)); /* MEM_FREE */\n  const repaint = () => { const a = MEM_FREE ? ft.image : fc, b = MEM_FREE ? ftB.image : fcB; if (!MEM_FREE || a.width) paintFlag(a); if (!MEM_FREE || b.width) paintFlag(b, true); ft.needsUpdate = true; ftB.needsUpdate = true; }; /* (MEM_FREE: a let-go face (0 x 0) isn't painted here: the setter paints it again, crest and number in) */")
edit(SC, "    const t = new THREE.CanvasTexture(a); t.anisotropy = 4; const tB = new THREE.CanvasTexture(b); tB.anisotropy = 4; tB.wrapS = THREE.RepeatWrapping; tB.repeat.x = -1; tB.offset.x = 1; return { ft: t, ftB: tB }; }",
     "    const t = new THREE.CanvasTexture(a); t.anisotropy = 4; const tB = new THREE.CanvasTexture(b); tB.anisotropy = 4; tB.wrapS = THREE.RepeatWrapping; tB.repeat.x = -1; tB.offset.x = 1;\n    if (MEM_FREE) { const fp = back => () => { const k = document.createElement('canvas'); k.width = 512; k.height = 320; paintFlag(k, back); return k; }; memFree(t, fp(false), true); memFree(tB, fp(true), true); } /* MEM_FREE: the hole's own pair (painted again with its variables) */ return { ft: t, ftB: tB }; }")

# ---------- the squirrel-and-bird atlas (once a page) ----------
edit(SC, "  fr(0, () => sq(false)); fr(1, () => sq(true));\n", "  const paintA = () => { fr(0, () => sq(false)); fr(1, () => sq(true)); /* (MEM_FREE: the frames, again on a restore) */\n")
a = "fr(2 + k * 9 + 8, () => bird(S, 30, 5)); });\n  window.__critterAtlas = c;"
edit(SC, a, "fr(2 + k * 9 + 8, () => bird(S, 30, 5)); }); }; paintA();\n  window.__critterAtlas = c;")
edit(SC, "  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; /* mipmapped: crisp up close, no shimmer far off */",
     "  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; /* mipmapped: crisp up close, no shimmer far off */ memFree(tex, () => { c.width = FW * COLS; c.height = FW * ROWS; x.lineJoin = x.lineCap = 'round'; paintA(); return c; }); /* MEM_FREE */")

# ---------- the practice hole's geese (once a page, each pose) ----------
edit(SC, "    const t = new THREE.CanvasTexture(c); SHARED.add(t); return t; }\n  const tex = (k, f) => T[k + f] || (T[k + f] = art(k, f));",
     "    const t = new THREE.CanvasTexture(c); SHARED.add(t); memFree(t, () => art(kind, flip).image); /* MEM_FREE */ return t; }\n  const tex = (k, f) => T[k + f] || (T[k + f] = art(k, f));")

# ---------- the ball ----------
edit(GJ, "ballTex = __SP.ballTex();", "ballTex = __SP.ballTex(); memFree(ballTex, () => __SP.ballTex().image); /* (MEM_FREE) */")

# ---------- MEM_LEAK (idea 3): the ground materials' tint list let go of a hole's materials when the hole is disposed ----------
edit(CO, "  GMATS.push(m); if (COURSE_TINT && TINT.cur)", "  GMATS.push(m); if (MEM_LEAK) m.addEventListener('dispose', gmatGone); /* MEM_LEAK */ if (COURSE_TINT && TINT.cur)")

# ---------- the build label ----------
s = (R / H).read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.51'", s, count=1)
if s2 != s: (R / H).write_text(s2)
print('v1.51 memory: ok')
