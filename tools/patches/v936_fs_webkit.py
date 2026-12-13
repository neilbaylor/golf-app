"""v936 (Neil 13 Dec 10:02: "We already have a full screen button ... But it doesn't appear in iOS"): the home screen's full-screen
button only looked for the standard Fullscreen API (document.fullscreenEnabled / requestFullscreen). Safari on iPhone that has page
full screen offers it under the webkit names (webkitFullscreenEnabled / webkitRequestFullscreen), so the button never showed.
It now takes either; still hidden in the home-screen app and wherever neither exists. (Why now: iOS 27.2.1 draws a frosted band over
the top of home-screen web apps, WebKit bug 301994; a report there says Safari full screen doesn't have it.)
Run from the repo root: python3 tools/patches/v936_fs_webkit.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
edit('src/js/gm-home.js', [
("  const root = document.documentElement, canFs = !standalone && document.fullscreenEnabled && root.requestFullscreen;\n  const sync = () => { const on = !!document.fullscreenElement;",
 "  const root = document.documentElement, D = document, fsStd = !!(D.fullscreenEnabled && root.requestFullscreen), fsWk = !fsStd && !!(D.webkitFullscreenEnabled && root.webkitRequestFullscreen), canFs = !standalone && (fsStd || fsWk); /* v936: Safari on iPhone has it under the webkit names */\n  const fsEl = () => D.fullscreenElement || D.webkitFullscreenElement || null;\n  const sync = () => { const on = !!fsEl();"),
("  if (canFs) { fs.hidden = false; document.addEventListener('fullscreenchange', sync);\n    fs.addEventListener('click', e => { e.stopPropagation(); (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen({ navigationUI: 'hide' })).catch(() => {}); }); }",
 "  if (canFs) { fs.hidden = false; document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);\n    fs.addEventListener('click', e => { e.stopPropagation(); try { const p = fsEl() ? (fsStd ? D.exitFullscreen() : D.webkitExitFullscreen()) : (fsStd ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen()); if (p && p.catch) p.catch(() => {}); } catch (er) {} }); }"),
])
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 936: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v936'"); f.write_text(s)
print('v936: full-screen button with webkit names; BUILD v936')
