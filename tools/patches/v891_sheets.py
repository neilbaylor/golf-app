# v891 (Neil 12 Dec 09:22-09:26):
#  - "Yes bars off for pin cam. Maybe we'll bring them back but want to see": PC_BARS false = the pin cam's cinema bars stay off (true = as v890)
#  - "Instead of big draw or big fade let's switch to hook and slice ... everywhere": shapeName's strong curve reads Hook / Slice (HOOK_SLICE)
#  - "Make sure the strike modal is centered": the Strike card is centred like the club card (was anchored left, over the ball button)
#  - "Allow users to throw it like other modals to close. Throwing to close the shot selector modal too": the Strike and Pick a club cards
#    can be thrown away (fling, v874) = closed; not from the big ball (dragging its dot)
#  - "move the with aim curve part up a bit so it's closer to the overall shot shape": #strikeTotal 3px -> -3px under the shape name
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-shot.js'; s = f.read_text()
old = "P.on = true; shown = true; bars.classList.add('on');"
assert s.count(old) == 1
s = s.replace(old, "P.on = true; shown = true; if (PC_BARS) bars.classList.add('on');")
old = "const PIN_CAM = {"
assert s.count(old) == 1
s = s.replace(old, "const PC_BARS = false; /* PC_BARS (v891, Neil 12 Dec: \"bars off for pin cam. Maybe we'll bring them back but want to see\"): the pin cam's cinema bars. true = as v890 */\n" + old)
f.write_text(s)
f = R / 'js/gm-caddie.js'; s = f.read_text()
old = "  const cw = isDraw ? (strong ? 'Big Draw' : 'Draw') : isFade ? (strong ? 'Big Fade' : 'Fade') : '';"
assert s.count(old) == 1
s = s.replace(old, "  const cw = isDraw ? (strong ? (HOOK_SLICE ? 'Hook' : 'Big Draw') : 'Draw') : isFade ? (strong ? (HOOK_SLICE ? 'Slice' : 'Big Fade') : 'Fade') : ''; /* HOOK_SLICE (v891, Neil 12 Dec: \"Instead of big draw or big fade let's switch to hook and slice\"); false = Big Draw / Big Fade */")
old = "function shapeName(c = totalCurve(), h = G.height) {"
s = s.replace(old, "const HOOK_SLICE = true;\n" + old)
f.write_text(s)
f = R / 'js/gm-home.js'; s = f.read_text()
old = "  if (TOSS_QUIT) try {"
assert s.count(old) == 1
s = s.replace(old, "  if (TOSS_SHEETS) for (const id of ['clubSheet', 'strikeSheet']) try { const sh = document.getElementById(id); if (sh) fling(sh, e => (sh.hidden || (e.target.closest && e.target.closest('#bigBall')) ? null : sh), () => { closeSheets(); }); } catch (e) {} /* TOSS_SHEETS (v891): the Pick a club and Strike cards thrown away = closed (not from the big ball: that drags its dot) */\n" + old)
old = "TOSS_QUIT = true;"
assert s.count(old) == 1
s = s.replace(old, "TOSS_QUIT = true, TOSS_SHEETS = true;")
f.write_text(s)
f = R / 'index.html'; s = f.read_text()
for old, new in [
  ("#strikeSheet{left:12px;right:auto;width:min(310px,calc(100% - 24px))}", "#strikeSheet{left:0;right:0;margin:0 auto;width:min(310px,calc(100% - 24px))} /* (v891: centred) */\n#clubSheet,#strikeSheet{touch-action:none} /* TOSS_SHEETS */"),
  (",html.tfill.dfull.uiS #app #strikeSheet{margin-left:var(--bandL)}", "{margin-left:var(--bandL)}"),
  ("html.uiS #app #strikeSheet{left:calc(12px * var(--ui));right:auto;margin:0;width:min(310px,calc(100% / var(--ui) - 24px));transform-origin:0 100%}", "html.uiS #app #strikeSheet{left:0;right:0;margin:0 auto;width:min(310px,calc(100% / var(--ui) - 24px));transform-origin:50% 100%}"),
  ("#strikeTotal{text-align:center;font-size:15px;min-height:20px;margin:3px 0 8px;opacity:.8}", "#strikeTotal{text-align:center;font-size:15px;min-height:20px;margin:-3px 0 10px;opacity:.8}"),
  ("BUILD = 'v890'", "BUILD = 'v891'")]:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
f.write_text(s)
print('v891 sheets')
