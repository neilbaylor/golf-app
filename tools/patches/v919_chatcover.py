# v919 (Neil 12 Dec 17:23-17:46, multiplayer):
#  - MP_CHAT_COVER ("when the player hitting brings their chat up, dont move the chat button, keep it where it was" / "Just cover it. We don't need that
#    button, any click away closes it"): on your turn the open chat simply covers the chat button and HOME where they stand - the button no longer jumps
#    up above the chat (MP_CHAT_TOG's float), and the column (minimap, club, chat, HOME) keeps its exact place under the chat, so nothing shifts when it
#    opens or closes. A tap anywhere off the chat closes it, as before. false = as v918.
#  - MP_CD_BTN option B ("in multiplayer post hole modal, lets put the countdown right in the button" / "B draining button"): the shared Hole done card's
#    button reads "Next hole in 8" and a darker band across it drains away with the time left; the separate "next hole in 8s" line under the table goes.
#  - REC_WHO_DESC (Neil 17:48, 'The bottom of piggy's name is cut off'): the home card's course record name (.who, clipped for its ellipsis) gets 3 px
#    of room under its line for descenders (g, y, p), taken back by a -3 px margin so nothing moves.
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
def sub(path, pairs):
    s = path.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path.name, old[:80], s.count(old))
        s = s.replace(old, new)
    path.write_text(s)
sub(R / 'js/gm-mp.js', [
("let floatRO = null; function chatFloat(on) { if (!MP_CHAT_TOG) return;", "let floatRO = null; function chatFloat(on) { if (!MP_CHAT_TOG || MP_CHAT_COVER) return; /* (MP_CHAT_COVER: the chat covers it in place) */"),
("const MP_CARD_NOHUD = true;", "const MP_CHAT_COVER = true; /* v919 (Neil 12 Dec 17:45, 'Just cover it'): on your turn the open chat covers the chat button and HOME in place; nothing moves. false = the button rides above the chat (MP_CHAT_TOG), as v918 */\nconst MP_CD_BTN = true; /* v919 (Neil 12 Dec 17:46, option B): the shared card's countdown lives in its button, Next hole in 8 over a draining band. false = the line under the table, as v918 */\ntry { if (MP_CHAT_COVER) document.documentElement.classList.add('mpChatCover'); } catch (e) {}\nconst MP_CARD_NOHUD = true;"),
("C.hidden = false; shownAt = performance.now(); auto = R.cardAt != null ? performance.now() + R.cardAt : 0;", "C.hidden = false; shownAt = performance.now(); auto = R.cardAt != null ? performance.now() + R.cardAt : 0; C._tot = R.cardAt || 0; if (MP_CD_BTN && auto) { const g = C.querySelector('.mpcB .btn.go'); if (g) { g.classList.add('cdB'); g.innerHTML = '<span class=\"cdBar\"></span><span class=\"cdL\">Next hole ›</span>'; } } /* MP_CD_BTN */"),
("function tick(now) { if (C.hidden || !auto) return; const s = Math.max(0, Math.ceil((auto - now) / 1000)), t = C.querySelector('.mpcA'); if (t && t._s !== s) { t._s = s; t.textContent = `next hole in ${s}s`; } }",
 "function tick(now) { if (C.hidden || !auto) return; const s = Math.max(0, Math.ceil((auto - now) / 1000)), t = C.querySelector('.mpcA');\n      if (MP_CD_BTN) { const g = C.querySelector('.mpcB .btn.cdB'); if (g) { const L = g.querySelector('.cdL'), bar = g.querySelector('.cdBar'); if (L && L._s !== s) { L._s = s; L.textContent = `Next hole in ${s}`; } if (bar && C._tot) { const w = (Math.max(0, Math.min(1, (auto - now) / C._tot)) * 100).toFixed(1) + '%'; if (bar.style.width !== w) bar.style.width = w; } if (t && t.textContent) t.textContent = ''; return; } } /* MP_CD_BTN: in the button */\n      if (t && t._s !== s) { t._s = s; t.textContent = `next hole in ${s}s`; } }"),
])
f = R / 'index.html'; s = f.read_text()
old = "html.mpChatTog #app.mp.mpMine.mpComp #mpChatBtn.mpFloat{"; assert s.count(old) == 1
s = s.replace(old, "html.mpChatCover #app.mp.mpMine.mpComp #mpChatBtn{display:flex}html.mpChatHome.mpChatCover #app.mp.mpMine.mpComp #homeBtn{transform:rotate(-1.5deg) translateY(17px)}html.mpChatHome.mpChatCover #app.mp.mpMine.mpComp #bottom .side{margin-bottom:-8px} /* MP_CHAT_COVER (v919): the column stays exactly as it was, under the open chat */\n#mpCard .mpcB .btn.cdB{position:relative;overflow:hidden}#mpCard .mpcB .btn.cdB .cdBar{position:absolute;left:0;top:0;bottom:0;width:100%;background:rgba(29,42,26,.16);pointer-events:none}#mpCard .mpcB .btn.cdB .cdL{position:relative} /* MP_CD_BTN (v919) */\n#app.mpCardUp #say{opacity:0!important;pointer-events:none} /* (v919: the caddie's bubble steps aside too) */\n" + old)
old = 'html #boot .courses.cs2 .cinfo .recL .rl .who{font:18px/1 var(--font-hand);overflow:hidden;text-overflow:ellipsis}'; assert s.count(old) == 1
s = s.replace(old, old + '\nhtml #boot .courses.cs2 .cinfo .recL .rl .who,html #boot .courses.cs2 .cinfo .recL .rl>span{padding-bottom:3px;margin-bottom:-3px} /* REC_WHO_DESC (v919): descenders not clipped (the name and its clipping row) */')
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
