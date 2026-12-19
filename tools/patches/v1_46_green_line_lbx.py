# v1.46 (Neil 19 Dec):
# GREEN_ONE_LINE: "My player said 'Green! I'm good at this' followed immediately by 'Putting! My favourite'. Just the first one is fine in that
#   case. Too many speech bubbles on the green sometimes." A shot that ends on the green already gets its green/stiff line on the card; the next
#   putt's pre-shot line (preGreen) is skipped then. false = as v1.45.
# LBX_FAST: "Hitting the X to close the scoreboard modals in tour hub is sometimes slow to close the modal. It should just close." The X closes on
#   pointerup, at once (no fade, not blocked by the 300 ms after-slide tap guard), and a press that starts on a close button is never taken as a card
#   drag (a finger that moved 8 px used to turn the tap into a drag that sprang back and ate the click). false = as v1.45.
import re
def edit(p, a, b):
    s = open(p).read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:60])
    open(p, 'w').write(s.replace(a, b))
F = 'src/js/gm-flags.js'
s = open(F).read()
if 'GREEN_ONE_LINE' not in s:
    s += "\nconst GREEN_ONE_LINE = true; /* v1.46 (Neil 19 Dec): a shot that ends on the green says its line once; the next putt's pre-shot line is skipped. false = as v1.45 */\nconst LBX_FAST = true; /* v1.46 (Neil 19 Dec): the tour hub board's X just closes it; a press on a close button is never a card drag. false = as v1.45 */\n"
    open(F, 'w').write(s)
G = 'src/js/gm-shot.js'
edit(G, "else if (L === 'green') AV.say(line(pinD < 4 ? 'stiff' : 'green'), { mood: 'happy', force: true });",
        "else if (L === 'green') { AV.say(line(pinD < 4 ? 'stiff' : 'green'), { mood: 'happy', force: true }); G.greenSaid = G.stroke; } /* (GREEN_ONE_LINE: remembered) */")
edit(G, "if (a === 'next') { G.stroke++; newWind(); setTimeout(() => sayPre(() => AV.say(preShotLine(), { pre: true })), 900); }",
        "if (a === 'next') { G.stroke++; newWind(); const g1 = GREEN_ONE_LINE && G.greenSaid === G.stroke - 1 && G.lie === 'green'; G.greenSaid = null; if (!g1) setTimeout(() => sayPre(() => AV.say(preShotLine(), { pre: true })), 900); } /* GREEN_ONE_LINE: the card's green line is enough */")
S = 'src/js/season.js'
edit(S, "root.appendChild(m); m.addEventListener('click', ev => { if (ev.target === m) lbClose(); });",
        "root.appendChild(m); m.addEventListener('click', ev => { if (ev.target === m) lbClose(); }); if (LBX_FAST) { const x = m.querySelector('.sea-lbx'); if (x) x.addEventListener('pointerup', ev => { ev.stopPropagation(); lbClose(true); }); } /* LBX_FAST: the X just closes it */")
H = 'src/js/gm-home.js'
edit(H, "host.addEventListener('pointerdown', e => { card = cardOf(e); if (!card || !card.contains(e.target) || e.button > 0 || (e.target.closest && e.target.closest('input,textarea'))) return;",
        "host.addEventListener('pointerdown', e => { card = cardOf(e); if (!card || !card.contains(e.target) || e.button > 0 || (e.target.closest && e.target.closest('input,textarea'))) return; if (typeof LBX_FAST !== 'undefined' && LBX_FAST && e.target.closest && e.target.closest('.sea-lbx,.rbX,#mpCodeX,[aria-label=\"Close\"]')) return; /* LBX_FAST: a close button's press is a tap, never a drag */")
H2 = 'src/index.html'
s = open(H2).read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.46'", s, count=1)
if s2 != s: open(H2, 'w').write(s2)
