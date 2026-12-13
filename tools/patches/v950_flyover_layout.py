"""v950 (Neil 13 Dec 12:40-13:07, option B from the fly-over sheet):
- Every fly-over (normal and Season): the hole card drops so its bottom lines up with Skip's (it was 54 px higher), a little
  narrower where needed so it always fits beside Skip (min(250px, 100% - 136px); the par-4-wide card 270); its map credits hang
  just under it instead of pushing it up. The course record card still rides just above it.
- Season: the leaderboard card sits where the course record card goes (just above the hole card), and Chip is inside it: his face
  and line are its footer (no separate bubble; his line wraps to as many lines as it needs).
Run from the repo root: python3 tools/patches/v950_flyover_layout.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def sub(p, a, b):
    f = R / p; s = f.read_text()
    if b in s and a not in s: return
    assert s.count(a) == 1, (p, a[:90], s.count(a)); f.write_text(s.replace(a, b))
H = 'src/index.html'
sub(H, "#flyUI .fbug{position:absolute;left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(78px + env(safe-area-inset-bottom,0px));width:min(250px,calc(100% - 28px));",
       "#flyUI .fbug{position:absolute;left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(24px + env(safe-area-inset-bottom,0px));width:min(250px,calc(100% - 136px));")
sub(H, "#flyUI .fbug.p4w{width:min(270px,calc(100% - 28px))}", "#flyUI .fbug.p4w{width:min(270px,calc(100% - 136px))}#flyUI .fbug .fosm{position:absolute;left:4px;top:calc(100% + 4px);margin:0;white-space:nowrap}#flyUI .fbug .fogl{position:absolute;left:4px;top:calc(100% + 15px);margin:0;white-space:nowrap} /* v950: the hole card's bottom level with Skip's; its credits hang under it */")
sub(H, "html.uiS #app #flyUI .fbug{left:calc(14px * var(--ui));bottom:calc(78px * var(--ui) + env(safe-area-inset-bottom,0px));",
       "html.uiS #app #flyUI .fbug{left:calc(14px * var(--ui));bottom:calc(24px * var(--ui) + env(safe-area-inset-bottom,0px));")
P = 'src/js/season.js'
s = (R / P).read_text()
a0 = "  mountCss(); const R = liveRows(), me = R.find(r => r.me), back = me.tot - R[0].tot, e = ev(S.live.ev); let c = fu.querySelector('.seaFly'), b = fu.querySelector('.seaChip');\n  if (!c) { c = document.createElement('div'); c.className = 'seaFly'; fu.appendChild(c); }\n  if (!b) { b = document.createElement('div'); b.className = 'seaChip'; fu.appendChild(b); }"
b0 = "  mountCss(); const R = liveRows(), me = R.find(r => r.me), back = me.tot - R[0].tot, e = ev(S.live.ev), fb = fu.querySelector('.fbug') || fu; let c = fu.querySelector('.seaFly'); fu.querySelectorAll('.seaChip').forEach(x => x.remove()); /* v950: Chip lives in the card's footer now */\n  if (!c) { c = document.createElement('div'); c.className = 'seaFly'; } if (c.parentNode !== fb) fb.appendChild(c); /* (v950: in the hole card, where the course record card goes) */"
if b0 not in s:
    assert s.count(a0) == 1; s = s.replace(a0, b0)
# the footer: Chip's face and line instead of the old strip
i = s.index("function flyCard(fu) {"); j = s.index("function ticker(before)", i); body = s[i:j]
if 'sf-chip' not in body:
    k = body.index("<div class=\"sf-c\">"); k2 = body.index("</div>`;", k) + len("</div>`;")
    old_footer = body[k:k2]
    new_footer = "<div class=\"sf-chip\"><div class=\"sf-cf\">${rig('chip', 38, 'always', { head: true })}</div><div class=\"sf-ct\"><div class=\"sea-dsp sf-cn\">Chip · TPTV</div><div class=\"sf-cl\">${esc(chipSays(R))}</div></div></div>`; /* (v950: Chip in the card) */"
    body2 = body.replace(old_footer, new_footer)
    # drop the separate bubble and its placement
    bi = body2.index("  b.innerHTML = `"); bj = body2.index("\n", bi) + 1; body2 = body2[:bi] + body2[bj:]
    pi = body2.index("  const place = () =>"); pj = body2.index("\n", pi) + 1; body2 = body2[:pi] + body2[pj:]
    body2 = body2.replace("const s = b.querySelector('svg.tpr');", "const s = c.querySelector('.sf-cf svg.tpr');")
    s = s[:i] + body2 + s[j:]
a = "#flyUI .seaFly .sf-c{"
css = "#flyUI .fbug .seaFly{position:absolute;left:0;right:auto;top:auto;bottom:calc(100% + 12px);transform:rotate(-1deg);width:min(250px,calc(100vw - 28px))}#flyUI .seaFly .sf-chip{display:flex;align-items:center;gap:8px;padding:6px 10px 7px;background:#1d2a1a;color:#fffaf0}#flyUI .seaFly .sf-cf{flex:none;width:40px;height:40px;border-radius:50%;background:#bfe6ff;border:2.5px solid #ffd23f;overflow:hidden;box-sizing:border-box;display:flex;align-items:center;justify-content:center}#flyUI .seaFly .sf-ct{min-width:0}#flyUI .seaFly .sf-cn{font-size:10px;color:#ffd23f;letter-spacing:.03em}#flyUI .seaFly .sf-cl{font-size:14px;line-height:1.15} /* v950: the leaderboard card above the hole card, Chip in its footer */"
if '.sf-chip{' not in s:
    assert s.count(a) == 1; s = s.replace(a, css + a, 1)
(R / P).write_text(s)
f = R / H; h = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", h).group(1)
if int(B) < 950: h = h.replace(f"BUILD = 'v{B}'", "BUILD = 'v950'"); f.write_text(h)
print('v950: fly-over layout (hole card level with Skip; Season card above it with Chip inside); BUILD v950')
