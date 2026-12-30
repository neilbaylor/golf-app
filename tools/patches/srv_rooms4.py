#!/usr/bin/env python3
r"""server.js + gm-mp.js, v3.94 (Neil 29 Dec 23:20 "Yes ... be very careful when fixing"): the multiplayer bugs from the 29 Dec bug hunt. Each reproduced on v3.93 first.
1. LOBBY_LATE: a golfer who dropped in the lobby was still taken out of the round by the lobby's 20 s timer after TEE OFF; on their turn the round froze.
   TEE OFF ends those timers, and one that fires anyway only acts in the lobby. They are in the round as any dropped golfer is.
2. PU_BACK: gone as a hole began, back on the shared card: still marked 'picked up', so par + 3 on every hole after. A hole starting clears the mark for anyone who is here.
3. DONE_KEEP: the finished round's card keeps everyone who played it (gone 20 s: their scores went from every card, their own too; a Quit too: "1 players").
   Their rows go when the room goes back to the lobby (a drop under 20 s old keeps its wait), or for a newcomer who needs the seat.
4. OUT_TELL: removed while offline: the phone coming back was given the removed row and watched a round it couldn't play. It is told, and goes home. Coming back with the code still gives a late joiner's seat.
5. A restart (deploy) with a removed golfer whose seat had been taken: five rows, and the round was refused. Four active golfers is the limit, not four rows.
6. The phone: a room message still waiting as you leave is dropped (the old round's card came up over the next one).
7. PRE_MINE: tap Play on after your shot with a friend up next, and the caddie read the friend's putt on your phone. The line is only said when the shot is yours.
8. Short phones (an iPhone SE with Safari's bars up: 375x553): the lobby's four golfer cards were squeezed to 31 px and spilled. The chat keeps two lines' room there instead of four, and the shortest screens put the face beside the name.
Also: a course named like a JavaScript built-in is no course; '1 player'. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(H, 'server.js'); s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
if 'DONE_KEEP' not in s:
    rep("  const rooms = new Map(), socks = new Set();", "  Object.setPrototypeOf(COURSES, null); Object.setPrototypeOf(COURSE_N, null); /* only real courses are found in them */\n  const rooms = new Map(), socks = new Set();")
    # 5
    rep("!s.players.length || s.players.length > T.MAX) return null;", "!s.players.length || s.players.length > T.MAX * 3 || s.players.filter(q => q && !q.out).length > T.MAX) return null; /* (removed golfers' rows come on top) */")
    # 4
    rep("|| (MP_RESTORE && typeof m.you === 'string' && R.players.some(q => q.sid === null && q.id === m.you)) ||", "|| (MP_RESTORE && typeof m.you === 'string' && R.players.some(q => q.sid === null && !q.out && q.id === m.you)) ||")
    rep("|| (MP_RESTORE && typeof m.you === 'string' && R0.players.find(q => q.sid === null && q.id === m.you)) ||", "|| (MP_RESTORE && typeof m.you === 'string' && R0.players.find(q => q.sid === null && !q.out && q.id === m.you)) ||")
    rep("    const want = /^[a-z]{2,16}$/.test(m.who || '') ? m.who : 'neil'; let p0 =", "    if (T.KICK && m.snap && typeof m.you === 'string' && R0 && R0.players.some(q => q.out && q.id === m.you)) return send(c, { t: 'removed', msg: 'You were removed from the room' }); /* OUT_TELL: removed while offline, and reconnecting by itself (it sends its copy of the room; typing the code doesn't) */\n    const want = /^[a-z]{2,16}$/.test(m.who || '') ? m.who : 'neil'; let p0 =")
    # 3
    rep("    if (T.EMPTY_END && R0 && (R0.phase === 'play' || R0.phase === 'hole') &&", "    if (R0 && R0.phase === 'done' && !m.snap && !m.rejoin && R0.players.every(q => !q.c && (q.out || longGone(q)))) { for (const k in R0.timers) clearT(R0, k); rooms.delete(code); R0 = null; } /* DONE_KEEP: the code typed again after everyone has left a finished round: a fresh lobby, as before */\n    if (T.EMPTY_END && R0 && (R0.phase === 'play' || R0.phase === 'hole') &&")
    rep("    if (R0 && !p0 && R0.players.filter(q => !q.out).length >= T.MAX) return send(", "    if (R0 && !p0 && R0.phase === 'done' && R0.players.filter(q => !q.out).length >= T.MAX) { const g = R0.players.find(q => !q.out && longGone(q)); if (g) R0.players = R0.players.filter(q => q !== g); } /* DONE_KEEP: a newcomer needs the seat */\n    if (R0 && !p0 && R0.players.filter(q => !q.out).length >= T.MAX) return send(")
    rep("    if (R.phase === 'lobby' || R.phase === 'done') R.players = R.players.filter(q => q !== p); else {", "    if (R.phase === 'lobby') R.players = R.players.filter(q => q !== p); else {")
    rep("if (R.phase === 'lobby' || R.phase === 'done') setT(R, 'drop:' + p.id, T.LOBBY_DROP, () => { if (!p.c) { R.players = R.players.filter(q => q !== p); after(R); } }); after(R); }",
        "if (R.phase === 'lobby') dropLater(R, p); after(R); }\n"
        "  const longGone = p => !p.c && (!!p.left || now() - (p.discAt || 0) >= T.LOBBY_DROP); /* quit, or gone past the lobby's wait */\n"
        "  function dropLater(R, p) { setT(R, 'drop:' + p.id, (p.discAt || 0) + T.LOBBY_DROP - now(), () => { if (!p.c && R.phase === 'lobby') { R.players = R.players.filter(q => q !== p); after(R); } }); } /* LOBBY_LATE: only while the room is still in its lobby */\n"
        "  function toLobby(R) { R.phase = 'lobby'; R.players = R.players.filter(p => !p.out && !longGone(p)); for (const p of R.players) if (!p.c) dropLater(R, p); } /* DONE_KEEP: from the round's card back to the lobby: whoever has gone leaves here (MP_KICK: and removed golfers' rows) */")
    # 1
    rep("    R.players = R.players.filter(p => !p.out && (p.c || now() - (p.discAt || 0) < T.LOBBY_DROP)); R.away = null; startHole(R, 1); }",
        "    for (const p of R.players) clearT(R, 'drop:' + p.id); /* LOBBY_LATE */ R.players = R.players.filter(p => !p.out && !longGone(p)); R.away = null; startHole(R, 1); }")
    rep("    if (!R.players.length) { for (const k in R.timers)", "    if (!R.players.length || (R.phase === 'done' && R.players.every(p => !p.c && (p.left || p.out)))) { for (const k in R.timers)") # (all of them quit: the room goes at once, as before)
    rep("  const unout = R => { R.players = R.players.filter(p => !p.out); }; /* MP_KICK: back to the lobby: removed golfers' rows go */\n", "")
    rep("if (R.phase === 'done') { R.phase = 'lobby'; unout(R); }", "if (R.phase === 'done') toLobby(R);", 2)
    rep("if (R.phase === 'done') { R.phase = 'lobby'; unout(R); sync(R); }", "if (R.phase === 'done') { toLobby(R); sync(R); }")
    rep("case 'teeoff': if (R.players.filter(q => !q.out).length < T.MIN_PLAYERS", "case 'teeoff': if (R.players.filter(q => !q.out && !longGone(q)).length < T.MIN_PLAYERS")
    # 2
    rep("/* MP_KICK: removed: no more holes (blank on the card) */ if (!p.c && p.discAt && R.hole > 1) p.pu = true;", "/* MP_KICK: removed: no more holes (blank on the card) */ if (p.c) p.pu = false; /* PU_BACK */ else if (p.discAt && R.hole > 1) p.pu = true;")
    open(P, 'w', encoding='utf-8').write(s)
P = os.path.join(H, 'src/js/gm-mp.js'); s = open(P, encoding='utf-8').read()
if 'S.inbox.length = 0' not in s:
    rep("    S.Q.length = 0; S.pend = null; S.turn = null;", "    S.inbox.length = 0; /* (a message of the room just left) */ S.Q.length = 0; S.pend = null; S.turn = null;")
    rep("${P.length} players</span>", "${P.length} player${P.length === 1 ? '' : 's'}</span>")
    open(P, 'w', encoding='utf-8').write(s)
P = os.path.join(H, 'src/js/gm-flags.js'); s = open(P, encoding='utf-8').read()
if 'preMine' not in s:
    rep("const sayPre = f => {", "const preMine = () => { try { return !(MPX && window.__MP && __MP.S.inRound && !__MP.S.mine); } catch (e) { return true; } }; /* PRE_MINE: in a room, a pre-shot line is for your own shot only */\nconst sayPre = f => {")
    open(P, 'w', encoding='utf-8').write(s)
P = os.path.join(H, 'src/js/gm-shot.js'); s = open(P, encoding='utf-8').read()
if 'preMine' not in s:
    rep("sayPre(() => readLate(() => AV.say(preShotLine(), { pre: true })))", "sayPre(() => readLate(() => { if (preMine()) AV.say(preShotLine(), { pre: true }); }))")
    rep("setTimeout(() => sayPre(() => AV.say(preShotLine(), { pre: true })), 700);", "setTimeout(() => sayPre(() => { if (preMine()) AV.say(preShotLine(), { pre: true }); }), 700);")
    open(P, 'w', encoding='utf-8').write(s)
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read()
if 'LOBBY_SHORT' not in s:
    A = "#mpLSlot #mpLChat{width:100%}"
    rep(A, A + "@media (max-height:640px){#mpLSlot{height:114px}#mpLSlot #mpLChat .lines{max-height:41px}}@media (max-height:585px){html #mpSeats .mpSeat{flex-direction:row;gap:7px;padding:5px 6px}html #mpSeats .mpSeat .mpFace,html #mpSeats .mpSeat.open .plus{width:min(94cqh,34cqw);height:min(94cqh,34cqw);flex:none;border-width:3px}html #mpSeats .mpSeat.open .plus{font-size:min(60cqh,30px);padding-top:4px}html #mpSeats .mpSeat b{margin-top:3px;font-size:clamp(15px,12.5cqw,20px)}html #mpSeats .mpSeat.open small{display:none}} /* LOBBY_SHORT */")
    open(P, 'w', encoding='utf-8').write(s)
m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.94: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v3.94'"))
