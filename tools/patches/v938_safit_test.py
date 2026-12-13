"""v938 (Neil 13 Dec 10:10, "Do we have any kind of like height hacks in there that might be causing this?"): a test switch for the
home-screen app's height stretch (since v408: html/body forced to the screen height or 100lvh, taller than the window iOS gives a
home-screen app with the translucent status bar). iOS 27.2.1 draws a frosted band over the top of home-screen web apps, and a page
taller than its window may be what makes iOS treat it as scrolled content under the status bar. Tapping the version label (bottom
left of the home screen) 3 times turns the stretch off (or back on) and reloads; while it's off the label says "fit off".
Nothing changes for anyone who doesn't tap it. Run from the repo root: python3 tools/patches/v938_safit_test.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
edit('src/index.html', [
("(function () { const SA = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches; window.__SA = SA; if (!SA) return; const H = document.documentElement;\n  const st = document.createElement('style');",
 "(function () { const SA = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches; window.__SA = SA; if (!SA) return; const H = document.documentElement;\n  let fitOff = false; try { fitOff = localStorage.getItem('tp_safit_off') === '1'; } catch (e) {} if (fitOff) H.classList.add('saFitOff'); /* v938 SA_FIT test switch (iOS 27.2.1's frosted top band): the version label tapped 3 times turns the stretch off / on and reloads */\n  { let n = 0, nt = 0; addEventListener('pointerup', e => { if (!e.target || e.target.id !== 'ver') return; const now = Date.now(); n = now - nt < 1500 ? n + 1 : 1; nt = now; if (n < 3) return; n = 0; try { if (fitOff) localStorage.removeItem('tp_safit_off'); else localStorage.setItem('tp_safit_off', '1'); } catch (er) {} location.reload(); }); }\n  const st = document.createElement('style'); if (fitOff) st.media = 'not all'; /* (off: the rule is there but applies nowhere) */"),
("  const fit = () => { const portrait = innerHeight >= innerWidth,", "  const fit = () => { if (fitOff) return; const portrait = innerHeight >= innerWidth,"),
("#app.atHome #ver{display:block}", "#app.atHome #ver{display:block}html.saFitOff #ver::after{content:' · fit off'} /* v938: the SA_FIT test switch is on */"),
])
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 938: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v938'"); f.write_text(s)
print('v938: SA_FIT test switch; BUILD v938')
