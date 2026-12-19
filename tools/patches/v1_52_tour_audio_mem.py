"""v1.52 tour audio memory (memory agent; Neil 19 Dec "Do 1,2" on the v1.51 report). Each change has its own flag, false = as v1.51.

What v1.51 did (measured): the home song and Spring Major (The Peach's booth / interview) stream through the one <audio> element, nothing decoded.
Only the booth / interview bed (Sports Talk Bed, a 34 s loop) and the four stings are decoded, at 32 kHz stereo float: the bed (9.1 MB) when a
booth or the interview opens, freed when the next screen wants a song or none (so already gone during a round); the stings (6.1 MB) when the tour's
first booth opens, kept while the tour is open. The bed started once its decode was done: 120-270 ms after the tap in desktop Chromium, longer on a
phone, then its 0.8 s fade.

- MUS_SKIP_OFF (1): a sting the tour has switched off is neither fetched (MUSIC_PRE) nor decoded (musGet answers null): payday while PAYDAY_STING is
  false (season.js lists it in window.__musOff; with PAYDAY_STING true again it isn't listed and loads as before). Saves 1.4 MB while the tour is open.
- MUS_BED_WARM (2): a tour screen whose button leads to a booth or the interview (the hub's Tee Off, the final board's Next, the playoff's booth)
  decodes the bed ahead (when that booth will use it: not The Peach's, which streams), so the bed starts as the booth opens, with the same 0.8 s fade
  and the same loop points. It's freed as before when the booth / interview closes, and the ahead copy is let go if the screen goes anywhere else
  (or the tour closes). A decode still running when the booth opens is waited for, then faded in (as v1.51 always did).
Run from the repo root: python3 tools/patches/v1_52_tour_audio_mem.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

SH, SC, SE, H = 'src/js/gm-shot.js', 'src/js/gm-scenery.js', 'src/js/season.js', 'src/index.html'

# ---------- the switches (gm-shot, after MUS_FIX) ----------
a = "const MUS_FIX = true;"
edit(SH, a, "const MUS_SKIP_OFF = true; /* v1.52 (Neil 19 Dec, 'Do 1'): a sting the tour has switched off (window.__musOff, from season.js: payday while PAYDAY_STING is false) is neither fetched nor decoded; switched on again, it loads as before. false = as v1.51 */\n"
     "const MUS_BED_WARM = true; /* v1.52 (Neil 19 Dec, 'Do 2'): the booth / interview bed (a loop) is decoded ahead on a tour screen whose button leads to a booth or the interview, so it starts as the booth opens (same fade, same loop); freed when the booth closes, as before, and the ahead copy when the screen goes elsewhere. false = as v1.51 (decoded when the booth opens) */\n" + a)

# ---------- the player (gm-scenery's SND) ----------
a = "let musG = null, musCur = null, musEl = null, musElN = null, musOwn = null, musIV = 0; const musBuf = {}, musLd = {}, musPos = {};"
edit(SC, a, a + " let musWarmK = null; /* MUS_BED_WARM: the loop decoded ahead for the booth the tour screen leads to */ const musTour = () => { try { const r = document.getElementById('season'); return document.documentElement.classList.contains('seaOpen') || !!(r && !r.hidden); } catch (e) { return false; } }; /* (the tour on screen, its slide-in too: seaOpen waits for the slide) */")
edit(SC, "function musGet(n) { if (musBuf[n]) return Promise.resolve(musBuf[n]);",
     "function musGet(n) { if (MUS_SKIP_OFF && window.__musOff && window.__musOff[n]) return Promise.resolve(null); /* MUS_SKIP_OFF */ if (musBuf[n]) return Promise.resolve(musBuf[n]);")
edit(SC, "function musKeep(n) { if (MUSIC.S[n]) return musSea();",
     "function musWarm(n) { /* MUS_BED_WARM: decode loop n ahead (null: let the ahead copy go, unless it's playing) */ if (!MUS_BED_WARM || !MUSIC) return; if (n && !(MUSIC.T[n] && MUSIC.T[n].k === 'loop' && on && ac && armed && !document.hidden && musTour())) n = null; if (n === musWarmK) return;\n"
     "    const was = musWarmK; musWarmK = n; if (was && musBuf[was] && !(musCur && !musCur.dead && musCur.n === was)) delete musBuf[was]; if (n) musGet(n); }\n"
     "  function musKeep(n) { if (MUS_BED_WARM && n === musWarmK && musTour()) return true; /* MUS_BED_WARM: kept for its booth */ if (MUSIC.S[n]) return musSea();")
edit(SC, "function musTick() { if (!MUSIC || !ac) return; const want = musPick(), cur = musCur && !musCur.dead ? musCur.n : null;",
     "function musTick() { if (!MUSIC || !ac) return; const want = musPick(), cur = musCur && !musCur.dead ? musCur.n : null; if (MUS_BED_WARM && musWarmK && (want === musWarmK || !musTour())) musWarmK = null; /* MUS_BED_WARM: its booth has opened (it plays now, freed when it closes), or the tour has closed */")
edit(SC, "for (const k in musBuf) if (MUSIC.T[k] || (MUS_FIX && !musSea())) delete musBuf[k];",
     "for (const k in musBuf) if ((MUSIC.T[k] || (MUS_FIX && !musSea())) && !(MUS_BED_WARM && k === musWarmK && musTour())) delete musBuf[k];")
edit(SC, "const L = ['home'].concat(sea ? ['bed', 'peach', 'payday', 'board', 'moneyleader', 'seasonover'] : []);",
     "const L = ['home'].concat(sea ? ['bed', 'peach', 'payday', 'board', 'moneyleader', 'seasonover'] : []).filter(k => !(MUS_SKIP_OFF && window.__musOff && window.__musOff[k])); /* (MUS_SKIP_OFF) */")
edit(SC, "mus() { try { musTick(); } catch (e) {} }, sting(n) { try { musSting(n); } catch (e) {} },",
     "mus() { try { musTick(); } catch (e) {} }, sting(n) { try { musSting(n); } catch (e) {} }, warm(n) { try { musWarm(n); } catch (e) {} }, /* (MUS_BED_WARM) */")

# ---------- the tour (season.js) ----------
a = "const PAYDAY_STING = false;"
s = (R / SE).read_text(); i = s.index(a); j = s.index('\n', i)
line = s[i:j]
edit(SE, line, line + "\nif (typeof MUS_SKIP_OFF !== 'undefined' && MUS_SKIP_OFF && !PAYDAY_STING) window.__musOff = { payday: 1 }; /* v1.52 MUS_SKIP_OFF: the payday sting neither fetched nor decoded while it's off */")
edit(SE, "const musTalk = () =>", "const musTalkAt = h => { try { const fe = /data-go=\"(interview|pobooth)\"/.test(h) && S.f; return ev(fe ? S.f.ev : S.ev).major ? 'peach' : 'bed'; } catch (e) { return 'bed'; } }; /* v1.52 MUS_BED_WARM: the track the booth / interview this screen's button leads to will play (the hub's Tee Off: this week's event; the interview, the playoff: the field's) */\nconst musTalk = () =>")
edit(SE, "seaMus(); if (root._navEnd) root._navEnd();",
     "seaMus(); if (typeof MUS_BED_WARM !== 'undefined' && MUS_BED_WARM) try { if (typeof SND !== 'undefined' && SND.warm) SND.warm(typeof h === 'string' && /data-go=\"(booth|pobooth|interview)\"/.test(h) ? musTalkAt(h) : null); } catch (er) {} /* v1.52 MUS_BED_WARM (a screen after a screen, the tour already up; from a closed tour: below, once it's shown) */ if (root._navEnd) root._navEnd();")
edit(SE, "root.innerHTML = h; root.hidden = false; root.scrollTop = 0;",
     "root.innerHTML = h; root.hidden = false; root.scrollTop = 0; if (typeof MUS_BED_WARM !== 'undefined' && MUS_BED_WARM) try { if (typeof SND !== 'undefined' && SND.warm) SND.warm(typeof h === 'string' && /data-go=\"(booth|pobooth|interview)\"/.test(h) ? musTalkAt(h) : null); } catch (er) {} /* v1.52 MUS_BED_WARM: the bed decoded ahead when this screen leads to a booth */")

# ---------- the build label ----------
s = (R / H).read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.52'", s, count=1)
if s2 != s: (R / H).write_text(s2)
print('v1.52 tour audio memory: ok')
