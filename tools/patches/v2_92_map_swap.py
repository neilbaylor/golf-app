#!/usr/bin/env python3
"""v2.92 MR_SWAP (Neil 25 Dec 19:02, "Yes to 1"; ?maps only). His phone's second ?maps visit painted the hole the page opened on (its kept map took 1.4 s to read) and held the 41 MB painting for the whole visit;
on a first visit every opening hole that lost its race stayed painted too. On the home screen, with nothing left to build and nothing touched, a held hole whose ground is still a painting and whose map is on the
device now gets the map in its place, a piece a frame (512 KB at most), then the painting is freed. The first three maps on a device are looked at before they are used (mrPut), as everywhere; the painting stays until then.
?nomapswap = as v2.91. Also: ?prof's 'kept from earlier visits' line no longer says the maps are off when they're on."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
G = """const MR_SWAP = !!MAP_READY && !/[?&]nomapswap\\b/.test(location.search); /* MR_SWAP (v2.92, Neil 25 Dec, ?maps only): a held hole that was painted (its map came too late) gets its map later, on a quiet home screen: mrSwapG, from HOLESYS's tick. ?nomapswap = as v2.91 */
const MSW = { it: null, v: null, p: null, n: 0 };
function mrSwapFor(v) { /* MR_SWAP: is this hole's ground a painting that's all on the chip, with its map on this device? */
  try { const t = v && v.courseTex, n = v && v.HOLE && v.HOLE.n; if (!t || !n || !v.MAP || t.__mrNo || t.__glr || !mrHas(v.CID, n) || !mrOwn(v.CID, n)) return false; const p = renderer.properties.get(t), im = t.image; if (!im || !(im.__direct === null || (!im.data && (im.width === 0 || im.height === 0)))) return false; return !!(p.__webglTexture && p.__webglTexture !== t.__astcTex && p.__version === t.version); } catch (e) { return false; } }
function* mrSwapG(v, dead) { /* the map read, sent a piece a step beside the painting, then put in its place (as akUp's last step) */
  const t = v.courseTex, cid = v.CID, n = v.HOLE.n, k = cid + '-' + n, gl = renderer.getContext(), Pr = renderer.properties.get(t), old = Pr.__webglTexture; let ct = null, ok = false;
  try { t.__mrNo = true; /* (one try) */ const P = mrGet(cid, n); while (!P.t1) yield; const r = P.v; MRD.P.delete(k); if (!r || r.w !== Math.floor(v.MAP.W) || r.h !== Math.floor(v.MAP.H)) return; const w = r.w, h = r.h, Bk = r.B || 4, F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR; yield;
    while (gl.getError()); ct = yield* mrPut(gl, r, F, w, h, Bk); yield; if (dead() || Pr.__webglTexture !== old || Pr.__version !== t.version) return;
    const S0 = astcSave(gl); try { const an = renderer.extensions.get('EXT_texture_filter_anisotropic'), K = [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old); const V = K.map(q => gl.getTexParameter(gl.TEXTURE_2D, q)), va = an ? gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT) : 0; gl.bindTexture(gl.TEXTURE_2D, ct); K.forEach((q, i) => gl.texParameteri(gl.TEXTURE_2D, q, V[i])); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, va); } finally { astcBack(gl, S0); }
    const er = gl.getError(); if (er) throw new Error('GL ' + er); Pr.__webglTexture = ct; t.__astcTex = ct; Pr.__maxMipLevel = Math.log2(Math.max(w, h)); gl.deleteTexture(old); ok = true; MRD.used++; MSW.n++; MRD.log.push(k + ' put in later');
  } catch (e) { MRD.log.push(k + ' not put in later: ' + (e && e.message)); } finally { if (ct && !ok) try { gl.deleteTexture(ct); } catch (e) {} } }
"""
A = "const ASTC_KEEP = !!MAP_ASTC; /* ASTC_KEEP (Neil 22 Dec 09:47)"
edit('src/js/gm-scenery.js', A, G + A)
edit('src/js/gm-loop.js', "  function warmOne(HD) { if (!HD.v", """  function mrSwapTick(now) { /* MR_SWAP: true: a step was done */
    if (MRD.off || document.hidden || !MENU.on || INTRO.on || down || now - lastPtr <= 600 || now <= (INTRO.calm || 0) || now - homeSwapAt < 1500) return false;
    if (!MSW.it) { let v = null, J = null; if (cur && mrSwapFor(v = holeVars())) J = cur; else { v = null; for (const j of jobs.values()) if (j.ready && !j.err && j !== cur && j.v && mrSwapFor(j.v)) { J = j; v = j.v; break; } } if (!J) return false; MSW.v = v; MSW.p = renderer.properties; MSW.it = mrSwapG(v, () => !!J.dead); }
    if (MSW.p !== renderer.properties) { /* (the graphics were lost and came back meanwhile: this swap is dropped, tried again) */ const v = MSW.v; MSW.v = MSW.it = null; if (v && v.courseTex) v.courseTex.__mrNo = false; return false; }
    try { if (MSW.it.next().done) MSW.it = MSW.v = null; } catch (e) { console.error(e); MSW.it = MSW.v = null; } return true; }
  function warmOne(HD) { if (!HD.v""")
edit('src/js/gm-loop.js', "    if (MAP_ASTC) { if (W || HD) ASTCM.q[2]++;", "    if (MR_SWAP && !W && !HD && mrSwapTick(now)) return; /* MR_SWAP */\n    if (MAP_ASTC) { if (W || HD) ASTCM.q[2]++;")
edit('src/js/gm-scenery.js', "  if (MRH.gl !== gl) { MRH.gl = gl; const sh", "  if (MRH.gl !== renderer.properties) { MRH.gl = renderer.properties; /* (v2.92: new after a graphics loss too: the context is the same object, but its programs are gone, and good maps read as wrong) */ const sh")
p = os.path.join(R, 'src/js/gm-prof.js'); s = open(p, encoding='utf-8').read(); a = 'NOT the ready-made maps, which are off'
if a in s: assert s.count(a) == 1; i = s.index(a); L = s[s.rfind('return `', 0, i):i]; assert L.startswith('return `'); s = s.replace(a, "NOT the ready-made maps${MAP_READY ? '' : ', which are off'}"); open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", t)
if float(m[1]) < 2.92: open(p, 'w', encoding='utf-8').write(t.replace(m[0], "BUILD = 'v2.92'"))
print('MR_SWAP applied')
