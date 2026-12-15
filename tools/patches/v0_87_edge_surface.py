# v0.87 EDGE_SURF (Neil 15 Dec 18:28-18:48: the blurred strip at the top on his iPhone; nanobot #5772 / their fix #5942):
# iOS WebKit (26+, Liquid Glass) blurs page content under the status bar unless it finds a viewport-fixed, full-width
# element along the top edge with a solid background over 10px tall; then it samples that element's colour instead.
# Their workaround (standalone only) is an empty 11px fixed strip whose background is clipped to (empty) text, so it
# paints nothing over the controls and takes no taps. Ours runs in Safari tabs too (Neil's screenshots are in Safari),
# coloured to the screen: the home/course sky blue, the tour's green while a tour screen is open. ?edge=0 turns it off
# for a comparison. Not an Apple API: a device check decides whether it stays.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
IX = R / 'src/index.html'; s = IX.read_text()
CSS = ("<style>#edgeSurf{display:none}@supports (-webkit-touch-callout: none) and (background-clip: text){html:not(.noEdge) #edgeSurf{display:block;position:fixed;left:0;right:0;top:0;height:11px;z-index:2147483646;pointer-events:none;background-color:#4f8cce;-webkit-background-clip:text;background-clip:text}html.seaOpen:not(.noEdge) #edgeSurf{background-color:#246f3e}} /* v0.87 EDGE_SURF: WebKit's top-edge sampler finds this fixed strip (11px, over its 10px thin-border cutoff) and colours the status-bar area from it instead of blurring the page; the background is clipped to the (empty) text, so nothing paints over the game */\n")
if '#edgeSurf{display:none}' not in s:
    assert s.count('\n<style>') == 1; s = s.replace('\n<style>', '\n' + CSS + '<style>', 1)
EL = '\n<div id="edgeSurf" aria-hidden="true"></div><script>try { if (/[?&]edge=0/.test(location.search)) document.documentElement.classList.add(\'noEdge\'); } catch (e) {} /* v0.87 EDGE_SURF: ?edge=0 = without it, for a side-by-side */</script>'
if 'id="edgeSurf"' not in s:
    s = s.rstrip('\n') + EL + '\n'
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.87'", s); IX.write_text(s)
print('v0_87_edge_surface: ok')
