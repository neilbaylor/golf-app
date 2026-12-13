"""v944 (Neil 13 Dec 12:14, bug: "If you play the course you're playing in career mode but just in regular mode you see the
leaderboard and chip on the flyover"): a season day left unfinished (the round quit before it really started, e.g. during the
Teeing off cover) kept its live round, so a normal round on the same course counted as the season's. Now: a round only counts as
a season round when Season itself teed it off (html.seaRound, set by Season's own Play), Play pressed on the home screen by the
player ends any leftover season day, and the season's fly-over card and Chip are taken off the fly-over in any other round.
Run from the repo root: python3 tools/patches/v944_season_live_guard.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, pairs):
    f = R / p; s = f.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (p, a[:100], s.count(a)); s = s.replace(a, b)
    f.write_text(s)
P = 'src/js/season.js'
edit(P, [
("const liveOk = () => !!(S && S.live && S.f && !S.live.done && CID === ev(S.live.ev).cid && !inRoom());",
 "const liveOk = () => !!(S && S.live && S.f && !S.live.done && CID === ev(S.live.ev).cid && !inRoom() && document.documentElement.classList.contains('seaRound')); /* (v944: only a round Season teed off itself) */"),
("  setTimeout(() => { try { $('#playBtn').click(); } catch (er) { console.error(er); } }, 60);",
 "  setTimeout(() => { try { seaPlay = true; $('#playBtn').click(); } catch (er) { console.error(er); } finally { seaPlay = false; } }, 60); /* (v944: seaPlay = this Play is Season's own) */"),
("if (liveOk()) flyCard(fu); })", "if (liveOk()) flyCard(fu); else fu.querySelectorAll('.seaFly, .seaChip').forEach(x => x.remove()); }) /* (v944: never the season's card in another round) */"),
("function play(day) {", "let seaPlay = false; /* v944 */\nfunction play(day) {"),
])
s = (R / P).read_text()
a = "  const fu = $('#flyUI'); if (fu) new MutationObserver("
if 'seaPlay || !S || !S.live) return;' not in s:
    assert s.count(a) == 1
    s = s.replace(a, "  const pbS = $('#playBtn'); if (pbS) pbS.addEventListener('click', () => { if (seaPlay || !S || !S.live) return; /* v944: the player's own Play on the home screen: a leftover season day ends (it starts again from hole 1, as a quit does) */ endLive(false); }, true);\n" + a, 1)
    (R / P).write_text(s)
f = R / 'src' / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1)
if int(B) < 944: s = s.replace(f"BUILD = 'v{B}'", "BUILD = 'v944'"); f.write_text(s)
print('v944: season live-round guard; BUILD v944')
