"""v931 (Neil 13 Dec 08:26, "Yes ship ticker"): the TPTV ticker sits below the golfer's speech bubble (#say) while one is up,
and slides back to its usual spot when the bubble goes (checked 4 times a second, only while the ticker is up).
Run from the repo root: python3 tools/patches/v931_ticker_say.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src' / 'js' / 'season.js'; s = f.read_text()
def rep(a, b):
    global s
    if b in s and a not in s: return
    assert s.count(a) == 1, a[:80]; s = s.replace(a, b)
rep("""const r = $('#player')?.getBoundingClientRect(), tr = $('#tr')?.getBoundingClientRect(); t.style.top = (Math.max(r ? r.bottom + 24 : 100, tr && tr.height ? tr.bottom : 0) + 10) + 'px'; document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, 4500); }""",
"""const r = $('#player')?.getBoundingClientRect(), tr = $('#tr')?.getBoundingClientRect(), base = Math.max(r ? r.bottom + 24 : 100, tr && tr.height ? tr.bottom : 0) + 10; let at = -1;
  const place = () => { const s = document.getElementById('say'); let y = base; if (s && !s.hidden && s.offsetHeight) y = Math.max(y, s.getBoundingClientRect().bottom + 10); y = Math.round(y); if (y !== at) { at = y; t.style.top = y + 'px'; } }; /* (Neil 13 Dec: below the golfer's speech bubble while one is up) */
  place(); document.body.appendChild(t); const iv = setInterval(place, 250); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => { clearInterval(iv); t.remove(); }, 400); }, 4500); }""")
rep("transition:opacity .3s,transform .3s;pointer-events:none;font-family:var(--font-hand,'Patrick Hand',system-ui)}", "transition:opacity .3s,transform .3s,top .25s;pointer-events:none;font-family:var(--font-hand,'Patrick Hand',system-ui)}")
f.write_text(s)
f = R / 'src' / 'index.html'; s = f.read_text()
B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 931: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v931'"); f.write_text(s)
print('v931: ticker below the speech bubble; BUILD v931')
