# mp_rejoin_v1 (Neil 11 Dec 22:04 / 23:07, live v877): "leave the room from the lobby, join it again with the same golfer: 'X is already in that room'".
# Applies to v877 (633636f). Run from the repo root: python3 tools/patches/mp_rejoin_v1.py, then python3 tools/build.py
#
# Cause: the server only knew a phone by its seat's sid, kept in sessionStorage (tp_mp) and cleared by Leave. Leave sends 'leave' and closes the socket in
# the same moment, with no ack. When that 'leave' doesn't reach the server first (lost with the close, or a socket the browser / proxy keeps open), the seat
# stays: connected (until the 25-50 s ping check) or disconnected but inside TAKE_MIN (3 s). The rejoin arrives with no sid, i.e. as a stranger asking for
# a golfer that is held -> 'taken' -> "<Golfer> is already in that room". The same holds after an app swipe / tab close (sessionStorage is gone) while the
# server still holds the seat. Repro: leave2.js (scenario table in the report).
#
# The rules (Neil 23:07):
#   - the same device always gets its own seat back, whether or not a 'leave' arrived;
#   - a deliberate Leave frees the seat at once (anyone may take that golfer);
#   - a different device can't take a golfer held by a live or grace-window seat until it is freed or times out (TAKE_MIN, as before).
#
# DEV_ID (client): a persistent device id (localStorage tp_dev, 16 letters/digits; an in-memory one for the page's life where storage is blocked), sent in
#   every hello. false = no id sent (as v877).
# LEAVE_ACK (client): Leave sends 'leave' and keeps the socket open until the server's 'left' comes back (at most 800 ms), then closes it, so the 'leave'
#   isn't lost to the close. false = closed at once (as v877).
# DEV_SEAT (server): a hello from the device that holds a seat in that room (not removed) gets that seat back: scores, ball, turn, as a refresh does; a
#   socket still holding it (a lost 'leave', a half-open socket, or another tab on the same phone) is closed with 'moved'. A seat taken back after a Quit
#   also loses its ball's 'left' mark (as TAKE_BACK does). The device id is never sent to the other phones. Another device: unchanged (live seat:
#   'taken'; dropped over TAKE_MIN or left: TAKE_BACK). false = as v877.
#   Which seat: this device's seat with the golfer asked for (live or not), else a dropped seat of this device's. So two tabs on one computer with two
#   golfers (Neil's own room tests) keep a seat each; a second tab asking for the same golfer takes it over (the first shows "Opened on another screen",
#   as a refresh already does). A rejoin with another golfer while the old seat is still live (half-open) gets a new seat; the old one drops at the ping check.
#   DEV_SEAT_LIVE: false = only a disconnected seat is taken back (a half-open socket after a lost 'leave' is then 'taken' until the ping check drops it).
P = 'src/js/gm-mp.js'; s = open(P, encoding='utf-8').read()

def rep(src, a, b, n=1):
    c = src.count(a)
    assert c == n, (c, n, a[:120])
    return src.replace(a, b)

s = rep(s, "const MP_SHOT_CATCH = true;", "const DEV_ID = true; /* mp_rejoin_v1 (Neil 11 Dec, 'leave then join the same room again says already in the room'): a persistent device id (localStorage tp_dev) in every hello; server.js DEV_SEAT gives this device its own seat back. false = as v877 */\nconst LEAVE_ACK = true; /* mp_rejoin_v1: Leave keeps the socket open until the server's 'left' (at most 800 ms), so the 'leave' isn't lost to the close. false = closed at once (v877) */\nconst MP_SHOT_CATCH = true;")
s = rep(s, "  const log = (...a) => { try { console.log('[MP]', ...a); } catch (e) {} };",
        "  const log = (...a) => { try { console.log('[MP]', ...a); } catch (e) {} };\n  const DEV = DEV_ID ? (() => { const mk = () => { const a = new Uint8Array(16), c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; try { crypto.getRandomValues(a); } catch (e) { for (let i = 0; i < 16; i++) a[i] = Math.random() * 256; } return [...a].map(x => c[x % 62]).join(''); }; try { let d = localStorage.getItem('tp_dev'); if (!/^[A-Za-z0-9]{16}$/.test(d || '')) { d = mk(); localStorage.setItem('tp_dev', d); } return d; } catch (e) { return mk(); } })() : null; /* DEV_ID: this device (or, with storage blocked, this page) */")
s = rep(s, "  const hello = () => send({ t: 'hello', code: S.code, sid: sid(), ",
        "  const hello = () => send({ t: 'hello', code: S.code, sid: sid(), ...(DEV ? { dev: DEV } : {}), ")
s = rep(s, "send({ t: 'hello', code: v, sid: null, who: S.myWho, name: CHARS[S.myWho] ? CHARS[S.myWho].name : 'Golfer', lefty: S.myLefty, course: S.room.course });",
        "send({ t: 'hello', code: v, sid: null, ...(DEV ? { dev: DEV } : {}), who: S.myWho, name: CHARS[S.myWho] ? CHARS[S.myWho].name : 'Golfer', lefty: S.myLefty, course: S.room.course });")
s = rep(s, "send({ t: 'leave' }); S.want = false; const ws = S.ws; S.ws = null; try { ws && ws.close(); } catch (e) {} remember(false);",
        "send({ t: 'leave' }); S.want = false; const ws = S.ws; S.ws = null; if (LEAVE_ACK && ws && ws.readyState === 1) { const shut = () => { try { ws.close(); } catch (e) {} }, to = setTimeout(shut, 800); ws.addEventListener('message', e => { if (typeof e.data === 'string' && e.data.indexOf('\"t\":\"left\"') >= 0) { clearTimeout(to); shut(); } }); } /* LEAVE_ACK: closed once the server says 'left' (800 ms at most) */ else try { ws && ws.close(); } catch (e) {} remember(false);")
open(P, 'w', encoding='utf-8').write(s)

P = 'server.js'; s = open(P, encoding='utf-8').read()
s = rep(s, "  const MP_AIMCAP = true;", "  const DEV_SEAT = true, DEV_SEAT_LIVE = true; /* mp_rejoin_v1 (Neil 11 Dec): the device that holds a seat gets it back (see hello). false = as v877 */\n  const MP_AIMCAP = true;")
s = rep(s, "let R0 = rooms.get(code); const seat = R => (m.sid && R.players.some(q => q.sid === String(m.sid))) || (MP_RESTORE && typeof m.you === 'string' && R.players.some(q => q.sid === null && q.id === m.you));",
        "let R0 = rooms.get(code); const dev = DEV_SEAT && typeof m.dev === 'string' && /^[A-Za-z0-9]{8,32}$/.test(m.dev) ? m.dev : null, wd = m.who, devSeat = R => dev ? R.players.find(q => q.dev === dev && !q.out && q.who === wd && (DEV_SEAT_LIVE || !q.c)) || R.players.find(q => q.dev === dev && !q.out && !q.c) : null; /* DEV_SEAT: this device's own seat: its golfer's (live or not), else a dropped one of this device's (a second tab with another golfer keeps its own seat) */\n    const seat = R => (m.sid && R.players.some(q => q.sid === String(m.sid))) || (MP_RESTORE && typeof m.you === 'string' && R.players.some(q => q.sid === null && q.id === m.you)) || !!devSeat(R);")
s = rep(s, "const want = /^[a-z]{2,16}$/.test(m.who || '') ? m.who : 'neil'; let p0 = R0 && ((m.sid && R0.players.find(q => q.sid === String(m.sid))) || (MP_RESTORE && typeof m.you === 'string' && R0.players.find(q => q.sid === null && q.id === m.you)));",
        "const want = /^[a-z]{2,16}$/.test(m.who || '') ? m.who : 'neil'; let p0 = R0 && ((m.sid && R0.players.find(q => q.sid === String(m.sid))) || (MP_RESTORE && typeof m.you === 'string' && R0.players.find(q => q.sid === null && q.id === m.you)) || devSeat(R0)); /* (DEV_SEAT: or the seat this device holds: a lost 'leave', an app closed and opened again) */")
s = rep(s, "p.c = c; p.discAt = null; c.room = R; c.pid = p.id; if (TAKE_BACK) p.left = false;",
        "p.c = c; p.discAt = null; c.room = R; c.pid = p.id; if (DEV_SEAT) { if (dev) p.dev = dev; if (p.left && p.ball && p.ball.left) delete p.ball.left; } /* DEV_SEAT: the seat is this device's (never sent to the others) */ if (TAKE_BACK) p.left = false;")
open(P, 'w', encoding='utf-8').write(s)
print('mp_rejoin_v1 ok')
