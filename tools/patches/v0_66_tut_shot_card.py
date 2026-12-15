# v0.66 (patch v0_64; Neil 15 Dec): "Let's have the tutorial also show the post shot modal like gameplay does before showing the blue interstitial."
# TUT_SHOT_CARD: when a tutorial shot ends somewhere the tutorial moves the ball on from (the blue "n of 4" dip, TUT_FADE / TUT_DIP_EARLY),
# the shot card shows first, exactly as in a round (same card, same 2.75 s carry-on, a tap anywhere carries on), and the dip follows when it goes.
# Only where a round would show the card: a putt, or a chip / pitch / flop / sand shot that finishes on the green, still goes straight to the dip
# (a round shows no card for those). While the card is up the camera holds where the ball stopped (TUT_CAM_HOLD) and the HUD stays down (TUT_DIP_HUD),
# because the ball is about to move to the tutorial's set spot. false = as v0.65 (no card before the dip).
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]

def sub(f, pairs):
    p = R / f; s = p.read_text(); s0 = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (f, a[:80], s.count(a))
        s = s.replace(a, b)
    if s != s0: p.write_text(s)

# 1. the flag
sub('src/js/gm-flags.js', [(
    "const TUT_DIP_EARLY = true;",
    "const TUT_SHOT_CARD = true; /* v0.66 (Neil 15 Dec, \"let's have the tutorial also show the post shot modal like gameplay does before showing the blue interstitial\"): a tutorial shot the blue dip follows shows its shot card first, as in a round (only where a round shows one: not after a putt, or a chip / pitch / flop / sand shot that finishes on the green); the dip comes when the card goes. false = as v0.65 */\n"
    "const TUT_DIP_EARLY = true;")])

# 2. finishShot: the card instead of the early dip; the dip on Play on
sub('src/js/gm-shot.js', [
    ("let tdip = false; if (TUT_DIP_EARLY && TUT_ON && CID === 'tut' && !holed",
     "let tdip = false; const tcard = TUT_SHOT_CARD && tutShotCard(S, endU, endV, lie, water, ob, holed); /* TUT_SHOT_CARD: the card first, the dip after it */ if (!tcard && TUT_DIP_EARLY && TUT_ON && CID === 'tut' && !holed"),
    ("clearTimeout(G.resTO); if (!holed && !water && !tdip) G.resTO = setTimeout(",
     "clearTimeout(G.resTO); if (!holed && (!water || tcard) && !tdip) G.resTO = setTimeout("),
    ("  G.view = 'result'; if (!(tdip && TUT_DIP_HUD)) app.classList.remove('flying');",
     "  if (tcard) tdip = true; /* TUT_SHOT_CARD: from here on as under the dip: the next shot isn't set up where the ball stopped, the camera holds, the HUD stays down */ G.view = 'result'; if (!(tdip && TUT_DIP_HUD)) app.classList.remove('flying');"),
    ("const a = b.dataset.a; sfx('pop');",
     "const a = b.dataset.a; if (TUT_SHOT_CARD && a === 'next' && tutCardGo()) return; /* TUT_SHOT_CARD: Play on starts the dip (its own Play on, under the cover, moves the round on) */ sfx('pop');"),
    ("const resBtnsHtml = ",
     "function tutShotCard(S, u, v, lie, water, ob, holed) { G.tutCard = null; /* TUT_SHOT_CARD: does this shot show its card before the tutorial's dip? (the dip would come: TUTOR.wouldDip, the same test as TUTOR.early) */\n"
     "  if (!(TUT_DIP_EARLY && TUT_ON && CID === 'tut' && !holed && (!water || (TUT_SCENE && !ob)) && window.__TUTOR && __TUTOR.wouldDip)) return false;\n"
     "  if (S.putt || (lie === 'green' && ['chip', 'pitch', 'flop', 'sand'].includes(G.prev && G.prev.mode))) return false; /* a round shows no card for these either: straight to the dip */\n"
     "  const l = S.lieLand === 'trees' ? lieAt(u, v) : lie; let ok = false; try { ok = !!__TUTOR.wouldDip(u, v, l); } catch (e) { console.error(e); }\n"
     "  if (ok) G.tutCard = { u, v, lie: l, water: !!water, n: G.stroke }; return ok; }\n"
     "function tutCardGo() { const P = G.tutCard; if (!P) return false; G.tutCard = null; if (!(TUT_ON && CID === 'tut')) return false; /* TUT_SHOT_CARD: the card goes; the dip moves the ball to its spot */\n"
     "  clearTimeout(G.resTO); $('#result').hidden = true; app.classList.remove('resulting');\n"
     "  let ok = false; try { ok = G.stroke === P.n && !!(window.__TUTOR && __TUTOR.early(P.u, P.v, P.lie)); } catch (e) { console.error(e); } if (ok) return true;\n"
     "  G.camHold = false; app.classList.remove('flying'); try { if (P.water) restorePrev(); else setupShot(P.u, P.v, P.lie); startCamTween(1.1); } catch (e) { console.error(e); } return false; } /* (no dip after all: on from where it stopped, as in a round) */\n"
     "const resBtnsHtml = "),
])

# 3. the tutorial: early()'s test without the move (wouldDip)
sub('src/js/tut.js', [
    ("function early(u, v, lie) { const n = G.stroke + 1, S = TUT_SPOTS[n];",
     "function early(u, v, lie, dry) { const n = G.stroke + 1, S = TUT_SPOTS[n]; /* (dry: TUT_SHOT_CARD's question only, nothing moves) */"),
    ("if (keep) return false; /* (the same test as the tick's) */",
     "if (keep) return false; /* (the same test as the tick's) */ if (dry) return true;"),
    ("return { tick, stop, early, prePutt, holeOut() {",
     "return { tick, stop, early, wouldDip: (u, v, lie) => early(u, v, lie, true), prePutt, holeOut() {"),
])

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.66'", s, count=1)
assert s2.count("BUILD = 'v0.66'") == 1
if s2 != s: f.write_text(s2)
