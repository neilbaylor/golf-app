# v0.94 (Neil 15 Dec: "That didn't fix the blurry top"): v0.89's EDGE_SURF strip (nanobot #5942's workaround) taken out
# again: its <style> block, the #edgeSurf element and the ?edge=0 switch. The page is as v0.88 at the top.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'; s = H.read_text()
s2 = re.sub(r'<style>#edgeSurf\{.*?</style>\n', '', s, count=1, flags=re.S)
s2 = re.sub(r'\n<div id="edgeSurf" aria-hidden="true"></div><script>.*?</script>', '', s2, count=1, flags=re.S)
assert 'edgeSurf' not in s2, 'edgeSurf left'
s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.94'", s2)
assert s2.count('<style>') == s2.count('</style>')
H.write_text(s2); print('v0_94_edge_surface_off: ok')
