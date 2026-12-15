# v0.53 SND_SEA_QUIET (Neil 15 Dec, the #tptv-win test link: "It was birds and wind. But doesn't happen every time"):
# the course's ambience (birds, nature / wind, gusts, the squirrel, the geese's honk) only ever asked "is a hole on?"
# (playing(): !MENU.on && !BOOT.on && !INTRO.on). A round started under the tour's screens (e.g. Play tapped as the
# intro goes, its crest transition running go() 600 ms later, after the test link had already opened the final board
# over it) passed that, so birds and gusts played over the board and Fern's interview. And nothing already scheduled
# was ever cut when a tour screen or the home screen came up.
# Now: playing() is also false while a tour screen is up (html.seaOpen or #season shown); the honk asks it too; and all
# of the ambience goes through its own gain (amb, under the bus) that fades to 0 the moment a tour screen or the menu
# is up (a class watch on <html> plus a 400 ms check), so whatever was already scheduled stops too.
# The strike, landing / roll / cup sounds, the tick and the music are untouched. SND_SEA_QUIET = false: as v0.52.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]

def sub(s, old, new, name):
    if new in s: return s  # done already
    assert s.count(old) == 1, (name, s.count(old)); return s.replace(old, new)

sh = R / 'src/js/gm-shot.js'; s = sh.read_text()
A = "const SND_SQUIRREL = 'b';"
FLAG = "const SND_SEA_QUIET = true; /* v0.53 (Neil 15 Dec, the interview test link: \"It was birds and wind. But doesn't happen every time\"): the course's ambience (birds, nature / wind, gusts, squirrel, geese) never plays while a tour screen (html.seaOpen, #season shown) or the menu is up, and what's already scheduled fades out (its own gain, amb). Strike, landing and music untouched. false = as v0.52 */\n"
if 'const SND_SEA_QUIET' not in s:
    assert s.count(A) == 1; s = s.replace(A, FLAG + A)
sh.write_text(s)

sc = R / 'src/js/gm-scenery.js'; s = sc.read_text()
s = sub(s, "let ac = null, bus = null, on = SOUND", "let ac = null, bus = null, amb = null, ambW = -1, on = SOUND", 'vars')
s = sub(s, "bus = ac.createGain(); bus.gain.value = .9; bus.connect(ac.destination); noise(ac);",
        "bus = ac.createGain(); bus.gain.value = .9; bus.connect(ac.destination); if (SND_SEA_QUIET) { amb = ac.createGain(); amb.gain.value = 0; ambW = 0; amb.connect(bus); } /* SND_SEA_QUIET: the ambience's own gain */ noise(ac);", 'sndMk')
s = sub(s, "const c0 = ac, b0 = bus, idle = f =>", "const c0 = ac, b0 = amb || bus, idle = f =>", 'plFill')  # BIRD_POOL chains feed the ambience gain
s = sub(s, "if (SND_BIRDS) birdTO = setTimeout(birdTick, 2500);",
        "if (SND_BIRDS) birdTO = setTimeout(birdTick, 2500); if (SND_SEA_QUIET && amb) { ambGate(); setInterval(ambGate, 400); try { new MutationObserver(ambGate).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) {} } /* SND_SEA_QUIET: html.seaOpen at once; the menu, BOOT and #season within 400 ms */", 'unlock')
s = sub(s, "const playing = () => { try { return !MENU.on && !BOOT.on && !INTRO.on; } catch (e) { return false; } };",
        "const seaUp = () => { if (!SND_SEA_QUIET) return false; if (document.documentElement.classList.contains('seaOpen')) return true; const e = document.getElementById('season'); return !!e && !e.hidden; }; /* SND_SEA_QUIET: a tour screen is up */\n"
        "  const playing = () => { try { return !MENU.on && !BOOT.on && !INTRO.on && !seaUp(); } catch (e) { return false; } };\n"
        "  function ambGate() { if (!amb || !ac) return; let w = 0; try { w = on && playing() ? 1 : 0; } catch (e) {} if (w === ambW) return; ambW = w; try { const t = ac.currentTime, A = amb.gain; A.cancelScheduledValues(t); A.setValueAtTime(A.value, t); A.setTargetAtTime(w, t, w ? .03 : .08); } catch (e) {} } /* SND_SEA_QUIET: open on a hole, shut (whatever's still sounding fades in ~0.3 s) under a tour screen or the menu */", 'playing')
s = sub(s, "birdTO = 0; if (!ac || !SND_BIRDS) return;", "birdTO = 0; if (!ac || !SND_BIRDS) return; ambGate();", 'birdTick')
s = sub(s, "const t = ac.currentTime + .05, d = bird(ac, bus, t, b.k, b.pan, b.v);", "const t = ac.currentTime + .05, d = bird(ac, amb || bus, t, b.k, b.pan, b.v);", 'bird')
s = sub(s, "bird(ac, bus, t + d + rr(.6, 1.5), b.k,", "bird(ac, amb || bus, t + d + rr(.6, 1.5), b.k,", 'bird2')
s = sub(s, "if (k) { lastN = k[0]; nature(ac, bus, ac.currentTime + .05, k[0],", "if (k) { lastN = k[0]; ambGate(); nature(ac, amb || bus, ac.currentTime + .05, k[0],", 'natTick')
s = sub(s, "if (on && ac && ac.state === 'running' && !document.hidden) nature(ac, bus, ac.currentTime + .05, 'wind', pan, { dur, mph });",
        "if (on && ac && ac.state === 'running' && !document.hidden && (!SND_SEA_QUIET || playing())) nature(ac, amb || bus, ac.currentTime + .05, 'wind', pan, { dur, mph });", 'gustIdle')
s = sub(s, "/* WIND_SOFT.idle: out of the frame */ else nature(ac, bus, ac.currentTime + .05, 'wind', pan, { dur, mph });",
        "/* WIND_SOFT.idle: out of the frame */ else nature(ac, amb || bus, ac.currentTime + .05, 'wind', pan, { dur, mph });", 'gust')
s = sub(s, "squirrel(ac, bus, ac.currentTime + .05, SND_SQUIRREL,", "ambGate(); squirrel(ac, amb || bus, ac.currentTime + .05, SND_SQUIRREL,", 'squirrel')
s = sub(s, "gustT = performance.now(); N.gust++;", "gustT = performance.now(); N.gust++; ambGate();", 'gustGate')
s = sub(s, "if (!SND_NATURE || !ac || !on || document.hidden) return; const w = where(pos); go((c, o, t) => { N.honk = (N.honk || 0) + 1; honkAt(c, o, t,",
        "if (!SND_NATURE || !ac || !on || document.hidden || (SND_SEA_QUIET && !playing())) return; const w = where(pos); go((c, o, t) => { N.honk = (N.honk || 0) + 1; ambGate(); honkAt(c, amb || o, t,", 'honk')
sc.write_text(s)

p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.53'", h))
print('v0_53_sea_quiet: ok')
