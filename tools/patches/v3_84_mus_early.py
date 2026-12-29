#!/usr/bin/env python3
r"""v3.84: the menu song is downloaded from the moment the intro shows (Neil 29 Dec 15:08: a tap on the intro's Skip didn't start
the music, then "it worked that time. Maybe because it's streaming?"; 15:18 "just the download"). MUSIC_PRE asked for it 10 s or
more after start-up, so a skip before that on a device without it streamed 1.6 MB from the tap. MUS_EARLY: runIntro asks for it
(low priority, only with the sound on) and keeps it in memory; the song plays from there. A tap before it's all here stops this
download and streams as before (two at once for one address can wait on each other). Fetched with no service worker in charge
(a first visit), MUSIC_PRE still asks again later, from the browser's own cache, so it's kept for offline. ?nomusearly = off.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:80]); return s.replace(a, b)
s = rd('js/gm-shot.js'); A = "const MUSIC_PRE = "
if 'const MUS_EARLY' not in s:
    assert s.count(A) == 1; s = s.replace(A, "const MUS_EARLY = !/[?&]nomusearly\\b/.test(location.search); /* v3.84 (Neil 29 Dec 15:18; tools/patches/v3_84_mus_early.py): the menu song downloaded from the intro's start, so a skip plays it at once. ?nomusearly = as v3.83 */\n" + A)
wr('js/gm-shot.js', s)
s = rd('js/gm-scenery.js')
A = "  function musAhead() { /* MUS_NEED"
s = sub(s, A, """  let musE = null; /* MUS_EARLY: { c: its AbortController, u: its address in memory once it's all here } */
  function musEarly() { if (!MUS_EARLY || !MUSIC || !on || musE || musGot.has('home')) return; const url = musUrl('home'); if (!url || typeof AbortController !== 'function') return;
    const E = musE = { c: new AbortController(), u: '' }, sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller); if (sw) musGot.add('home');
    fetch(url, { priority: 'low', signal: E.c.signal }).then(r => r.ok ? r.blob() : null).then(b => { if (b && b.size && !E.off) E.u = URL.createObjectURL(b.type === 'audio/mp4' ? b : new Blob([b], { type: 'audio/mp4' })); else musGot.delete('home'); E.c = null; }).catch(() => { E.c = null; musGot.delete('home'); }); }
  function musFrom(n, url) { /* the song's address: in memory if the early download is done; if it's still coming, stop it and stream */ if (n !== 'home' || !musE || (musEl && musEl.getAttribute('src') === url)) return url; if (musE.u) return musE.u; if (musE.c) { musE.off = true; try { musE.c.abort(); } catch (e) {} } return url; }
""" + A)
s = sub(s, "function musSong(n, T, fin) { const url = musUrl(n); if (!url) return null;", "function musSong(n, T, fin) { let url = musUrl(n); if (!url) return null; url = musFrom(n, url); /* MUS_EARLY */")
s = sub(s, "  return {\n    unlock,\n", "  return {\n    unlock, early() { try { musEarly(); } catch (e) {} }, /* MUS_EARLY */\n")
wr('js/gm-scenery.js', s)
s = rd('js/gm-home.js')
s = sub(s, "async function runIntro() {\n", "async function runIntro() {\n  try { SND.early(); } catch (e) {} /* MUS_EARLY */\n")
wr('js/gm-home.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.84: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.84'", h, count=1))
