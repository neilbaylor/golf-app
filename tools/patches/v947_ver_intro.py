"""v947 (Neil 13 Dec 12:41: "stop showing the fps meter and the version on the homescreen ... show the version during the intro
and that's it"): the version label (#ver) shows only while the opening intro plays (html.introOn, set when it starts and taken off
whenever INTRO.on goes false); never on the home screen. The fps meter was already hidden on the home screen (#app.atHome).
Run from the repo root: python3 tools/patches/v947_ver_intro.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def sub(p, a, b, n=1):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == n, (p, a[:80], s.count(a)); f.write_text(s.replace(a, b))
sub('src/index.html', "#app.atHome #ver{display:block}", "html.introOn #app #ver{display:block} /* v947: the version only while the intro plays */")
sub('src/index.html', "#app.atHome #ver{pointer-events:auto;cursor:pointer}", "html.introOn #app #ver{pointer-events:auto;cursor:pointer}")
sub('src/js/gm-home.js', "  el.hidden = false; INTRO.on = true; ", "  el.hidden = false; INTRO.on = true; document.documentElement.classList.add('introOn'); /* v947 */ ")
sub('src/js/gm-home.js', "stop = true; INTRO.on = false; if (INTRO_TITLE_PARK) titleWake();", "stop = true; INTRO.on = false; document.documentElement.classList.remove('introOn'); if (INTRO_TITLE_PARK) titleWake();")
sub('src/js/gm-loop.js', "setTimeout(shaderWarm, 0); INTRO.on = false; const ie = $('#intro');", "setTimeout(shaderWarm, 0); INTRO.on = false; document.documentElement.classList.remove('introOn'); const ie = $('#intro');")
sub('src/js/gm-loop.js', "} catch (e) { INTRO.on = false; if (INTRO_TITLE_PARK) titleWake();", "} catch (e) { INTRO.on = false; document.documentElement.classList.remove('introOn'); if (INTRO_TITLE_PARK) titleWake();")
sub('src/js/gm-loop.js', "if (ROUND.auto) { INTRO.on = false;", "if (ROUND.auto) { INTRO.on = false; document.documentElement.classList.remove('introOn');")
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 947: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v947'"); f.write_text(s)
print('v947: version only during the intro; BUILD v947')
