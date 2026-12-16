# v0.89 EDGE_SURF, second try (v0.87 broke the page: its <style> block had no closing </style>, so the browser read
# the game's own stylesheet as part of it; reverted). Neil 15 Dec: the blurred strip at the top in the home-screen app
# on iOS 27; nanobot #5772 / fix #5942: iOS WebKit blurs page content under the status bar unless it finds a
# viewport-fixed, full-width element along the top edge with a solid background over 10px tall, and then samples that
# element's colour. An empty 11px fixed strip with its background clipped to (empty) text: paints nothing over the
# game, takes no taps. Home-screen app and Safari tabs; sky blue, tour green while a tour screen is open. ?edge=0 = off.
# This time it is its own complete <style> ... </style> block, and the check below asserts the tags balance.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
IX = R / 'src/index.html'; s = IX.read_text()
BLOCK = ("<style>#edgeSurf{display:none}@supports (-webkit-touch-callout: none) and (background-clip: text){html:not(.noEdge) #edgeSurf{display:block;position:fixed;left:0;right:0;top:0;height:11px;z-index:2147483646;pointer-events:none;background-color:#4f8cce;-webkit-background-clip:text;background-clip:text}html.seaOpen:not(.noEdge) #edgeSurf{background-color:#246f3e}} /* v0.89 EDGE_SURF: WebKit's top-edge sampler finds this fixed strip (11px, over its 10px thin-border cutoff) and colours the status-bar area from it instead of blurring the page; the background is clipped to the (empty) text, so nothing paints over the game */</style>\n")
if '#edgeSurf{display:none}' not in s:
    assert s.count('\n<style>') == 1; s = s.replace('\n<style>', '\n' + BLOCK + '<style>', 1)
EL = '\n<div id="edgeSurf" aria-hidden="true"></div><script>try { if (/[?&]edge=0/.test(location.search)) document.documentElement.classList.add(\'noEdge\'); } catch (e) {} /* v0.89 EDGE_SURF: ?edge=0 = without it, for a side-by-side */</script>'
if 'id="edgeSurf"' not in s:
    s = s.rstrip('\n') + EL + '\n'
assert s.count('<style>') == s.count('</style>'), ('style tags unbalanced', s.count('<style>'), s.count('</style>'))
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.89'", s); IX.write_text(s)
print('v0_89_edge_surface: ok')
