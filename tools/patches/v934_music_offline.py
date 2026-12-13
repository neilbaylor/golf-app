"""v934 (Neil 13 Dec 09:39, "We want it to work offline"): once the game has loaded (no boot, no hole building) and the phone
is idle, the music downloads quietly in the background, one track at a time at low priority, so the service worker keeps it
and every track works offline: Tournament Swing for everyone; the Season tracks too on a phone with the Season link.
Start-up downloads nothing more than before. MUSIC_PRE = false: tracks download when their screen first opens (v933).
Also: the music fades out over 1.4 s going into a round (MUSIC.fade), and coming back the song fades in over 1.5 s where it left off
(MUSIC.fadeIn); the first time, and after it has ended, it starts from its start.
Run from the repo root: python3 tools/patches/v934_music_offline.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:90], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
edit('src/js/gm-shot.js', [("const SND_TPTV = { v: .5 };", "const MUSIC_PRE = { wait: 10000 }; /* v934 (Neil 13 Dec): the music downloaded in the background once the game has loaded and is idle (wait: ms after start-up before it's tried), so it works offline; false = only when its screen first opens */\nconst SND_TPTV = { v: .5 };")])
edit('src/js/gm-scenery.js', [("  /* ---------- live context ---------- */\n  let armed = false;",
"""  if (MUSIC && MUSIC_PRE) (function musPre(n) { setTimeout(() => { let busy = true; try { const bt = document.getElementById('boot'); busy = (BOOT.on && !(bt && bt.classList.contains('home'))) || (typeof HOLESYS !== 'undefined' && HOLESYS.busy); /* (the home screen counts as loaded: BOOT.on stays up under it) */ } catch (e) {} if (busy && n < 60) return musPre(n + 1); /* v934 MUSIC_PRE: after start-up, in an idle moment */
    const go = () => { let sea = false; try { sea = localStorage.getItem('tp_season_on') === '1'; } catch (e) {} const L = ['home'].concat(sea ? ['tour', 'bed', 'peach', 'payday', 'board', 'moneyleader', 'seasonover'] : []); let i = 0;
      const next = () => { if (i >= L.length) return; const u = musUrl(L[i++]); if (!u) return next(); fetch(u, { priority: 'low' }).then(r => r.arrayBuffer()).catch(() => {}).then(() => setTimeout(next, 400)); }; next(); }; /* (one at a time; the service worker keeps each) */
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 5000 }); else go(); }, n ? 3000 : MUSIC_PRE.wait); })(0);
  /* ---------- live context ---------- */
  let armed = false;""")])
edit('src/js/gm-scenery.js', [('    setTimeout(() => { try { if (m.src) { m.src.onended = null; m.src.stop(); } if (m.el && musOwn === m) { m.el.pause(); musOwn = null; } m.g.disconnect(); } catch (e) {} }, f * 1000 + 60); }', '    setTimeout(() => { try { if (m.src) { m.src.onended = null; m.src.stop(); } if (m.el && musOwn === m) { musPos[m.n] = m.el.currentTime; m.el.pause(); musOwn = null; } m.g.disconnect(); } catch (e) {} }, f * 1000 + 60); }'), ("    const m = { n, g, el: musEl }; musOwn = m; if (musEl.getAttribute('src') !== url) musEl.src = url; else try { musEl.currentTime = 0; } catch (e) {}", "    const m = { n, g, el: musEl }; musOwn = m; const at = musPos[n] || 0, back = at > 2; /* v934 (Neil 13 Dec): back from a round, the song fades in where it left off; the first time it starts from its start */\n    if (back) { g.gain.value = 0; musRamp(g, T.v, MUSIC.fadeIn || 1.5); } const seek = () => { try { musEl.currentTime = back && (!musEl.duration || at < musEl.duration - 4) ? at : 0; } catch (e) {} };\n    if (musEl.getAttribute('src') !== url) { musEl.src = url; if (back) musEl.addEventListener('loadedmetadata', seek, { once: true }); } else seek();"), ('    musEl.onended = () => { if (m.dead || musOwn !== m) return; m.to = setTimeout(() => { if (m.dead || musOwn !== m) return; try { musEl.currentTime = 0; } catch (e) {} musPlay(m); }, T.gap * 1000); };', '    musEl.onended = () => { if (m.dead || musOwn !== m) return; musPos[n] = 0; m.to = setTimeout(() => { if (m.dead || musOwn !== m) return; try { musEl.currentTime = 0; } catch (e) {} musPlay(m); }, T.gap * 1000); };'), ('  let musG = null, musCur = null, musEl = null, musElN = null, musOwn = null, musIV = 0; const musBuf = {}, musLd = {};', '  let musG = null, musCur = null, musEl = null, musElN = null, musOwn = null, musIV = 0; const musBuf = {}, musLd = {}, musPos = {};')])
edit('src/js/gm-shot.js', [('const MUSIC = { v: .3, fade: .9, duck: .3, rate: 32000,', 'const MUSIC = { v: .3, fade: 1.4, fadeIn: 1.5, duck: .3, rate: 32000, /* (v934: fade 1.4 s out into a round, a song fades back in over fadeIn s where it left off) */')])
edit('src/js/gm-scenery.js', [("(musCur.src || (musCur.el && !musCur.el.paused) ? '' : ':waiting') : null; }", "(musCur.src || (musCur.el && !musCur.el.paused) ? '' : ':waiting') + (musCur.el ? '@' + Math.round(musCur.el.currentTime) : '') : null; }")]) # (musNow shows a song's position, for tests)
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 934: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v934'"); f.write_text(s)
print('v934: music downloaded in the background for offline; BUILD v934')
