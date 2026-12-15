# v0.48 BV_ALIGN (Neil 15 Dec 11:28: "strike control is a little right of ball view, lets have them all line up"):
# #ballView sits at a fixed left (10px, 66 wide: centre 43) but the strike ball and its STRIKE cap are centred in the
# bottom bar's left grid column, whose width follows the screen (centre 45-54 px). When the Ball view button comes up,
# it is shifted (CSS translate, outside its transform/scale) so its centre lines up with the strike ball's.
# false = as v0.47.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SH = R / 'src/js/gm-shot.js'
edit(SH, "OV.bv.classList.toggle('on', on); if (HAS_CLASS)",
     "OV.bv.classList.toggle('on', on); if (on && BV_ALIGN) bvAlign(OV.bv); if (HAS_CLASS)")
s = SH.read_text()
fn = ("const BV_ALIGN = true; /* v0.48 (Neil 15 Dec: \"strike control is a little right of ball view, lets have them all line up\"): the Ball view button is shifted to share the strike ball's centre line; false = as v0.47 */\n"
      "function bvAlign(b) { const s = document.getElementById('strike'); if (!s || !b) return; const sr = s.getBoundingClientRect(); if (!sr.width) return; const br = b.getBoundingClientRect(); if (!br.width) return;\n"
      "  const dx = Math.round((sr.left + sr.width / 2) - (br.left + br.width / 2) + (b._bvdx || 0)); if (dx !== (b._bvdx || 0)) { b._bvdx = dx; b.style.translate = dx ? dx + 'px 0' : ''; } } /* (its transform only moves it up and down, so the centres compare as drawn; 'translate' sits outside its scale) */\n")
if 'function bvAlign(' not in s:
    a = "function callLie(S, L, at) {"
    i = s.index("const PC_NO_GREEN = true;")
    s = s[:i] + fn + s[i:]; SH.write_text(s)
p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.48'", h))
print('v0_48_bv_align: ok')
