# mpperf v1 (client, src/): multiplayer perf pass. Each change sits behind its own flag (false = exactly as before).
# Run from the repo root: python3 tools/patches/mpperf_v1.py, then python3 tools/build.py
import re
P = 'src/js/gm-mp.js'; s = open(P, encoding='utf-8').read()
H = 'src/index.html'; h = open(H, encoding='utf-8').read()

def rep(src, a, b, n=1):
    c = src.count(a)
    assert c == n, (c, n, a[:120])
    return src.replace(a, b)

# ---------------------------------------------------------------------------------------------------------------
# 1. MP_REACT_BATCH (Neil 11 Dec 21:47: "It's really easy for users to send a lot of emojis quickly. Maybe let them do it locally but don't send them all on the wire?")
#    Every tap still plays on your own screen at once (no local rate gate any more, no blocked taps). On the wire: the first tap of an emoji goes at once ({e, n:1});
#    further taps of it within REACT_WIN (600 ms) are counted and go as one message {e, n:k} at the end of each window. Others see a burst: up to 3 floats
#    per message, 140 ms apart, the first with a small pink tag with the burst's running count (x10, x18, x20; only the newest tag stays). Your own reaction is never echoed back (server.js skips the sender of an n message;
#    an older server's echo is dropped here). Measured (mash.js, 20 taps in 2 s, 2-player room): sent 20 msgs / 440 B -> 3-4 msgs / 85-112 B; the other phone got
#    15 react msgs (the server's 5/s cap dropped 5) -> 3-4; the tapper saw 15 of its 20 taps -> 20; the other phone shows 7-9 floats with x10 / x18 / x20.
#    false = one message per tap, as before (MP_OPT_CHAT's local gate).
s = rep(s, "const MP_OPT_CHAT = true;", "const MP_REACT_BATCH = true; /* mpperf (Neil 11 Dec 21:47): your reactions all play on your screen; on the wire a burst of taps goes as one message with a count every 600 ms (the first at once); others see up to 3 floats and an 'x n' tag. false = one message per tap (as v875) */\nconst MP_OPT_CHAT = true;")
s = rep(s, "CODE: 'HUNT', AIM_MS: 100,", "CODE: 'HUNT', REACT_WIN: 600, REACT_FLOATS: 3, REACT_GAP: 140, /* MP_REACT_BATCH */ AIM_MS: 100,")
s = rep(s, "case 'react': if (!CHAT.echo('r', m.from, m.e)) CHAT.react(m.from, m.e); break;",
        "case 'react': if (MP_REACT_BATCH) { if (m.from !== S.you) { const k = m.from + m.e, t = performance.now(), B = S.rin || (S.rin = {}), o = B[k], n = m.n > 1 ? Math.min(m.n, 99) : 1, tot = o && t - o.at < K.REACT_WIN * 2.5 ? o.tot + n : n; B[k] = { tot, at: t }; CHAT.react(m.from, m.e, n, tot); } break; } /* MP_REACT_BATCH: mine all played as I tapped them (an older server's echo is dropped); theirs: the burst's running count */ if (!CHAT.echo('r', m.from, m.e)) CHAT.react(m.from, m.e); break;")
s = rep(s, "function react(pid, e) { if (midSwing()) { held.push(['r', pid, e]); return; } if (S.mute && pid !== S.you) return; const a = anchor(pid); if (!a) return;\n      const f = document.createElement('div'); f.className = MP_EMO_LONG ? 'mpEmo long' : 'mpEmo'; f.textContent = e; fx().appendChild(f);",
        "function react(pid, e, n, tot) { if (midSwing()) { held.push(['r', pid, e, n, tot]); return; } if (S.mute && pid !== S.you) return; const a = anchor(pid); if (!a) return;\n      const f = document.createElement('div'); f.className = MP_EMO_LONG ? 'mpEmo long' : 'mpEmo'; f.textContent = e; if (MP_REACT_BATCH && tot > 1) { const x = document.createElement('b'), kx = pid + e; x.className = 'mpX'; x.textContent = '×' + tot; f.appendChild(x); if (RX[kx] && RX[kx].isConnected) RX[kx].remove(); RX[kx] = x; } /* (only the newest count shows) */ if (MP_REACT_BATCH && n > 1) for (let i = 1; i < Math.min(n, K.REACT_FLOATS); i++) setTimeout(() => react(pid, e, 1, 0), i * K.REACT_GAP); /* MP_REACT_BATCH: someone else's burst: a few floats, the first with the burst's count so far */ fx().appendChild(f);")
s = rep(s, "for (const [k, a, b] of h) k === 'm' ? msg(a, b) : react(a, b); }", "for (const [k, a, b, c, d] of h) k === 'm' ? msg(a, b) : react(a, b, c, d); }")
s = rep(s, "    function echo(k, pid, v) {",
        "    const RB = {}, RX = {}; function tap(e) { if (!K.EMO.includes(e)) return; react(S.you, e); const W = RB[e]; if (W) { W.k++; return; } if (send({ t: 'react', e, n: 1 })) RB[e] = { k: 0, t: setTimeout(() => rbFlush(e), K.REACT_WIN) }; } /* MP_REACT_BATCH: the first tap of a burst at once, the rest counted */\n"
        "    function rbFlush(e) { const W = RB[e]; if (!W) return; if (W.k > 0 && send({ t: 'react', e, n: W.k })) { W.k = 0; W.t = setTimeout(() => rbFlush(e), K.REACT_WIN); } else delete RB[e]; } /* (still tapping: one message per window with the count; a quiet window ends the burst) */\n"
        "    function echo(k, pid, v) {")
s = rep(s, "el('mpReacts').addEventListener('click', e => { const b = e.target.closest('button'); if (b && send({ t: 'react', e: b.dataset.e }) && MP_OPT_CHAT) opt('r', b.dataset.e); });",
        "el('mpReacts').addEventListener('click', e => { const b = e.target.closest('button'); if (b && MP_REACT_BATCH) { if (S.ws && S.ws.readyState === 1) tap(b.dataset.e); return; } /* MP_REACT_BATCH (as before: only while connected) */ if (b && send({ t: 'react', e: b.dataset.e }) && MP_OPT_CHAT) opt('r', b.dataset.e); });")
h = rep(h, ".mpEmo.long{animation:mpFloatL", ".mpEmo .mpX{position:absolute;left:78%;top:-7px;font:13px/1 var(--font-display);color:#fff;text-shadow:0 1px 0 rgba(29,42,26,.45);background:var(--pink);border:2px solid var(--ink);border-radius:7px 5px 8px 5px;padding:3px 5px 0;transform:rotate(-6deg);white-space:nowrap;filter:none} /* MP_REACT_BATCH: the count on someone's burst of reactions */\n.mpEmo.long{animation:mpFloatL")

# ---------------------------------------------------------------------------------------------------------------
# 2. MP_STRIP_DIFF: the group strip / WATCHING column (STRIP.draw, run on every room, turn, timer and shot message) wrote each golfer's score, tag and
#    'hidden' every time, changed or not: each textContent write replaces the text node (a DOM mutation and a style/layout invalidation of the panel
#    while the 3D frame runs). Now a value is written only when it differs. Identical on screen. Measured (stripmut.js, 2-golfer room, 30 room syncs on a
#    watcher): 60 -> 0 DOM mutation records under #mpStrip / #mpSide / #mpMe (2 per sync per other golfer -> 0; 4 golfers: ~6 -> 0). false = as before.
s = rep(s, "const MP_OPT_CHAT = true;", "const MP_STRIP_DIFF = true; /* mpperf: the strip's score, tag and hidden are written only when they change (they were rewritten on every room / turn / timer / shot message). Same on screen. false = as v877 */\nconst MP_OPT_CHAT = true;")
s = rep(s, "        if (t) { t.classList.toggle('on', act); t.classList.toggle('off', !p.conn); t.querySelector('small').textContent = toPar(p); t.querySelector('i').textContent = tg; t.querySelector('i').hidden = !tg; }",
        "        if (t && MP_STRIP_DIFF) { t.classList.toggle('on', act); t.classList.toggle('off', !p.conn); const sm = t.querySelector('small'), ti = t.querySelector('i'), tp = toPar(p); if (sm.textContent !== tp) sm.textContent = tp; if (ti.textContent !== tg) ti.textContent = tg; if (ti.hidden !== !tg) ti.hidden = !tg; } /* MP_STRIP_DIFF */\n        else if (t) { t.classList.toggle('on', act); t.classList.toggle('off', !p.conn); t.querySelector('small').textContent = toPar(p); t.querySelector('i').textContent = tg; t.querySelector('i').hidden = !tg; }")
s = rep(s, "        if (w) { w.classList.toggle('off', !p.conn); w.querySelector('i').textContent = !p.conn ? '…' : '';",
        "        if (w) { w.classList.toggle('off', !p.conn); { const wi = w.querySelector('i'), wt = !p.conn ? '…' : ''; if (!MP_STRIP_DIFF || wi.textContent !== wt) wi.textContent = wt; } /* (MP_STRIP_DIFF) */")

open(P, 'w', encoding='utf-8').write(s); open(H, 'w', encoding='utf-8').write(h)
print('mpperf v1 client ok')
