# mpperf v1 (server.js): multiplayer server perf pass. Each change sits behind its own flag (false = exactly as before).
# Run from the repo root: python3 tools/patches/mpperf_server_v1.py
P = 'server.js'; s = open(P, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, n, a[:120])
    s = s.replace(a, b)

# ---------------------------------------------------------------------------------------------------------------
# 1. MP_FRAME_ONCE: a broadcast builds its WebSocket frame (header + JSON) once and writes that same Buffer to every golfer's socket, instead of
#    a Buffer.concat (alloc + copy) per recipient. Same bytes on the wire, same per-socket checks (closed, MP_BP aim skip and cut), same counters.
#    Measured (srvload.js, 100 rooms / 400 sockets, ~1550 msgs out/s, paired runs on a shared 2-core box): 33.9-49.5 vs 33.5-34.5 cpu ms/s: within noise.
#    The server already uses ~3.5% of a core at that load (event-loop p99 ~14 ms at 10 ms resolution); this is tidy-up, not a win.
rep("  const MP_AIMCAP = true;", "  const MP_FRAME_ONCE = true; /* mpperf: a broadcast's frame (header + JSON) is built once and the same Buffer written to each socket (was one Buffer.concat per golfer). Same bytes. false = as before */\n  const MP_AIMCAP = true;")
rep("  function frame(c, op, data) {\n    if (c.closed || c.sock.destroyed) return; const n = data.length; let h;\n    if (n < 126) { h = Buffer.from([0x80 | op, n]); } else if (n < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(n, 2); } else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeUInt32BE(0, 2); h.writeUInt32BE(n, 6); }\n    try { c.sock.write(Buffer.concat([h, data])); } catch (e) {}\n",
    "  function frameBuf(op, data) { const n = data.length; let h;\n    if (n < 126) { h = Buffer.from([0x80 | op, n]); } else if (n < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(n, 2); } else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeUInt32BE(0, 2); h.writeUInt32BE(n, 6); }\n    return Buffer.concat([h, data]); }\n  function frame(c, op, data, fb) {\n    if (c.closed || c.sock.destroyed) return;\n    try { c.sock.write(fb || frameBuf(op, data)); } catch (e) {} /* (MP_FRAME_ONCE: fb = an already framed broadcast) */\n")
rep("  function send(c, o, buf) { if (!c || c.closed) return; if (MP_BP && o.t === 'aim' && c.sock.writableLength > T.BP_SOFT) { bpSkip++; return; } /* MP_BP: behind: skip aim frames */ const s = buf || Buffer.from(JSON.stringify(o)); msgsOut++; bytesOut += s.length; frame(c, 0x1, s); }",
    "  function send(c, o, buf, fb) { if (!c || c.closed) return; if (MP_BP && o.t === 'aim' && c.sock.writableLength > T.BP_SOFT) { bpSkip++; return; } /* MP_BP: behind: skip aim frames */ const s = buf || Buffer.from(JSON.stringify(o)); msgsOut++; bytesOut += s.length; frame(c, 0x1, s, fb); }")
rep("  const broadcast = (R, o, except) => { let buf = null; for (const p of R.players) if (p.c && p !== except) send(p.c, o, buf || (buf = Buffer.from(JSON.stringify(o)))); }; /* the message is serialised once, not once per golfer */",
    "  const broadcast = (R, o, except) => { let buf = null, fb = null; for (const p of R.players) if (p.c && p !== except) { if (!buf) { buf = Buffer.from(JSON.stringify(o)); if (MP_FRAME_ONCE) fb = frameBuf(0x1, buf); } send(p.c, o, buf, fb); } }; /* the message is serialised once, not once per golfer (MP_FRAME_ONCE: framed once too) */")

# ---------------------------------------------------------------------------------------------------------------
# 2. REACT_BATCH (Neil 11 Dec 21:47, with the phones' MP_REACT_BATCH): a reaction may carry a count n (a burst of taps sent as one message). It is relayed with
#    its count, clamped to 1..REACT_N_MAX and to a per-socket budget of REACT_N_RATE floats a second (burst REACT_N_BURST), so a modified phone can't flood a
#    room however it sends; and it is not echoed to its sender (its phone played every tap already). The per-socket message bucket stays (5/s, burst 8).
#    An old phone (no n) is relayed exactly as before, echo included. false = n ignored, as before.
#    Measured (mash.js, 20 taps in 2 s, 2-player room): server react msgs in 20 -> 3-4, out 30 (15 relayed x2 incl. echo) -> 3-4, bytes out on reacts ~1.1 kB -> ~0.18 kB.
rep("  const MP_AIMCAP = true;", "  const REACT_BATCH = true; /* mpperf (Neil 11 Dec 21:47): see 'react' (false = as before) */\n  const MP_AIMCAP = true;")
rep("    AIM_MAX: 1024, ", "    REACT_N_MAX: 20,        // REACT_BATCH: the most taps one reaction message may count\n    REACT_N_RATE: 8,        // REACT_BATCH: counted taps relayed per second per socket (burst REACT_N_BURST); over it the count is cut, then the message dropped\n    REACT_N_BURST: 24,\n    AIM_MAX: 1024, ")
rep("      case 'react': if (EMO.includes(m.e)) broadcast(R, { t: 'react', from: p.id, e: m.e }); return;",
    "      case 'react': if (!EMO.includes(m.e)) return; if (REACT_BATCH && m.n != null) { const B = c.rn || (c.rn = { n: T.REACT_N_BURST, t: now() }), t = now(); B.n = Math.min(T.REACT_N_BURST, B.n + (t - B.t) / 1000 * T.REACT_N_RATE); B.t = t; const n = Math.min(int(m.n, 1, T.REACT_N_MAX, 1), Math.floor(B.n)); if (n < 1) return; B.n -= n; return broadcast(R, { t: 'react', from: p.id, e: m.e, n }, p); } /* REACT_BATCH: a counted burst, capped per socket; not echoed to its sender */\n        broadcast(R, { t: 'react', from: p.id, e: m.e }); return;")

open(P, 'w', encoding='utf-8').write(s)
print('mpperf v1 server ok')
