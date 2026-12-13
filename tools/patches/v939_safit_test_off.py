"""v939 (Neil 13 Dec 10:15, "Deploy a new version with no need to click again"): v938's test switch is gone (turning the home-screen
app's height stretch off didn't change iOS 27.2.1's frosted top band, so the stretch stays as it was since v408), and its saved
"off" is cleared on load, so a phone that tapped it is back to normal without tapping again.
Run from the repo root: python3 tools/patches/v939_safit_test_off.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s and a not in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
edit('src/index.html', [
("  let fitOff = false; try { fitOff = localStorage.getItem('tp_safit_off') === '1'; } catch (e) {} if (fitOff) H.classList.add('saFitOff'); /* v938 SA_FIT test switch (iOS 27.2.1's frosted top band): the version label tapped 3 times turns the stretch off / on and reloads */\n  { let n = 0, nt = 0; addEventListener('pointerup', e => { if (!e.target || e.target.id !== 'ver') return; const now = Date.now(); n = now - nt < 1500 ? n + 1 : 1; nt = now; if (n < 3) return; n = 0; try { if (fitOff) localStorage.removeItem('tp_safit_off'); else localStorage.setItem('tp_safit_off', '1'); } catch (er) {} location.reload(); }); }\n  const st = document.createElement('style'); if (fitOff) st.media = 'not all'; /* (off: the rule is there but applies nowhere) */",
 "  try { localStorage.removeItem('tp_safit_off'); } catch (e) {} /* v939: v938's test switch is gone; a phone that turned the stretch off is back to normal */\n  const st = document.createElement('style');"),
("  const fit = () => { if (fitOff) return; const portrait = innerHeight >= innerWidth,", "  const fit = () => { const portrait = innerHeight >= innerWidth,"),
("#app.atHome #ver{display:block}html.saFitOff #ver::after{content:' · fit off'} /* v938: the SA_FIT test switch is on */", "#app.atHome #ver{display:block}"),
])
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 939: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v939'"); f.write_text(s)
print('v939: SA_FIT test switch removed, its flag cleared; BUILD v939')
