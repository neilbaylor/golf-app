"""audio_fix1 (MUS_FIX): music player robustness, no change to what plays or how it sounds.
 1. A song picked again while it is still fading out (home -> Season's hub -> back home inside the 1.4 s fade, a quick screen change) carried on from
    its START at full level (a jump back to 0:00); now it carries on where it is, from the level it has faded to, back up over fadeBack. A song that
    loses the one <audio> element to another song keeps where it was (it was lost, so it restarted at its start next time).
 2. The app hidden: the song's element is paused (and where it was kept) and a loop stopped at once, not on a 110 ms timer: iOS holds a hidden
    page's timers, so the element went on playing into the asleep context (and its place was lost). Same for sound turned off.
 3. Decoded music (32 kHz float) is only kept while it can be used: the stings (~5.8 MB) go when Season closes (they stayed for good), and a loop
    whose decode finishes after its screen has gone (~15 MB for the tour) isn't kept (it stayed until the next track change, e.g. all round).
 4. SND.musMem: the decoded music's MB (for tests).
 5. unlock(): the music's tick in its own try (a music error there set ac = null, so the next tap made a second AudioContext and left the first open).
MUS_FIX = False: as before.
Run from the repo root: python3 tools/patches/audio_fix1_music.py"""
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]

def edit(path, pairs):
    f = R / path; s = f.read_text(); ch = False
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (path, a[:80], s.count(a)); s = s.replace(a, b); ch = True
    if ch: f.write_text(s)

edit('src/js/gm-shot.js', [(
    "const MUSIC_PRE = { wait: 10000 };",
    "const MUS_FIX = true; /* audio_fix1: a song picked again while it fades out carries on where it is (it jumped back to its start); hidden / sound off: the music stops at once (a hidden page's timers wait on iOS); decoded music kept only while it can play. false = as v941 */\nconst MUSIC_PRE = { wait: 10000 };")])

S = 'src/js/gm-scenery.js'
edit(S, [
    # 1. same song back while fading out: carry on; a song losing the element keeps its place
    ("    if (musOwn) { const o = musOwn; musOwn = null; musDrop(o, true); } /* (one element: a song still fading out stops at once) */",
     "    let g0 = null; if (musOwn) { const o = musOwn; musOwn = null; if (MUS_FIX) try { if (!musEl.paused && musEl.currentTime > 0) { musPos[o.n] = musEl.currentTime; if (o.n === n) g0 = Math.min(T.v, o.g.gain.value); } } catch (e) {} musDrop(o, true); } /* (one element: a song still fading out stops at once; MUS_FIX: it keeps its place, and the same song picked again carries on from where it is, at the level it had faded to) */"),
    ("    if (fin || back) { g.gain.value = 0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5); } /* (v937: fin = back from a round) */",
     "    if (g0 != null) { g.gain.value = g0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5); } else if (fin || back) { g.gain.value = 0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5); } /* (v937: fin = back from a round) */"),
    ("    if (musEl.getAttribute('src') !== url) { musEl.src = url; if (back) musEl.addEventListener('loadedmetadata', seek, { once: true }); } else seek();",
     "    if (musEl.getAttribute('src') !== url) { musEl.src = url; if (back) musEl.addEventListener('loadedmetadata', seek, { once: true }); } else if (g0 == null) seek();"),
    # 2. stop now (hidden / sound off)
    ("  function musPlay(m) {",
     "  function musHalt() { /* MUS_FIX: the song's element paused (its place kept) and the loop stopped now, not on musDrop's timer (iOS holds a hidden page's timers) */\n    if (!MUS_FIX) return; try { const o = musOwn; if (o && musEl) { if (!musEl.paused) musPos[o.n] = musEl.currentTime; musEl.pause(); musOwn = null; } const m = musCur; if (m && m.src) { m.src.onended = null; m.src.stop(); m.src = null; } } catch (e) {} }\n  function musPlay(m) {"),
    ("if (document.hidden) { if (MUSIC) { musDrop(musCur, true); musCur = null; } ac.suspend().catch(() => {}); }",
     "if (document.hidden) { if (MUSIC) { musHalt(); musDrop(musCur, true); musCur = null; } ac.suspend().catch(() => {}); }"),
    ("else if (ac) { try { musDrop(musCur, true); musCur = null; ac.suspend().catch(() => {}); } catch (e) {} } },",
     "else if (ac) { try { musHalt(); musDrop(musCur, true); musCur = null; ac.suspend().catch(() => {}); } catch (e) {} } },"),
    # 3. decoded music kept only while it can play
    ("musCur = null; if (!want || MUSIC.T[want].k === 'song') for (const k in musBuf) if (MUSIC.T[k]) delete musBuf[k];",
     "musCur = null; if (!want || MUSIC.T[want].k === 'song') for (const k in musBuf) if (MUSIC.T[k] || (MUS_FIX && !musSea())) delete musBuf[k]; /* (MUS_FIX: the stings too, once Season has closed) */"),
    ("musBuf[n] = b; return b; } catch (e) { return null; } finally { delete musLd[n]; } })()); }",
     "if (!MUS_FIX || musKeep(n)) musBuf[n] = b; return b; } catch (e) { return null; } finally { delete musLd[n]; } })()); }\n  const musSea = () => { try { return document.documentElement.classList.contains('seaOpen'); } catch (e) { return false; } };\n  function musKeep(n) { if (MUSIC.S[n]) return musSea(); const w = musPick(); return !!(w && MUSIC.T[w] && MUSIC.T[w].k === 'loop'); } /* MUS_FIX: a decode that lands after its screen has gone isn't kept (the tour's ~15 MB stayed all round) */"),
    # 5. a music error inside the tap can't cost the sound its context (unlock's catch sets ac = null and a new context is made next tap, the old one left open)
    ("      if (MUSIC) musTick(); /* (inside the tap: the first song starts in its gesture) */",
     "      if (MUSIC) try { musTick(); } catch (e) {} /* (inside the tap: the first song starts in its gesture; audio_fix1: its own try, so a music error never costs the sound its context) */"),
    # 4. test hook
    ("    mus() { try { musTick(); } catch (e) {} },",
     "    get musMem() { let b = 0; for (const k in musBuf) b += musBuf[k].length * musBuf[k].numberOfChannels * 4; return +(b / 1048576).toFixed(1); }, /* MUS_FIX: decoded music, MB (tests) */\n    mus() { try { musTick(); } catch (e) {} },"),
])
print('audio_fix1: MUS_FIX (song continuity, stop at once when hidden / sound off, decoded music released)')
