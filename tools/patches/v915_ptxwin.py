# v915 (Neil 12 Dec 17:21, "on desktop ... its awkward going from homescreen to full screen, especially our transition from home to gameplay doesnt look
# right (it only covers a sliver of the screen), maybe lets start by just fixing the transition on desktop"): PTX_WIN - on a desktop window (the home
# screen in its portrait box, html.dbox) the crest transition's layer is the whole window, not the box: the crest flies from its button to the middle of
# the window, the iris closes over everything (the dark sides too), the round goes full-window under it, and the iris opens on the full fly-over.
# Phones and tablets are unchanged (no box: the layer was already the whole screen). false = as v914.
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-home.js'; s = f.read_text()
old = "o.className = ''; o.textContent = ''; o.hidden = false; return o; };"
assert s.count(old) == 1
s = s.replace(old, "o.className = ''; o.textContent = ''; o.hidden = false; if (PTX_WIN) { const w = document.documentElement.classList.contains('dbox'), host = w ? document.body : el.parentNode; if (o.parentNode !== host) host.appendChild(o); if (w) o.classList.add('win'); } /* PTX_WIN (v915): a desktop's whole window */ return o; };")
old = "const PTX_PAD = true;"; assert s.count(old) == 1
s = s.replace(old, "const PTX_WIN = true; /* v915 (Neil 12 Dec 17:21, desktop: the transition 'only covers a sliver of the screen'): with the home screen in its desktop box, the crest transition covers the whole window. false = inside the box, as v914 */\n" + old)
f.write_text(s)
f = R / 'index.html'; s = f.read_text()
old = "#ptx[hidden]{display:none}"; assert s.count(old) == 1
s = s.replace(old, old + "\n#ptx.win{position:fixed;inset:0;z-index:2147483000} /* PTX_WIN (v915): over the whole desktop window */")
B = __import__('re').search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s)
print('v' + str(int(B) + 1))
