#!/usr/bin/env python3
"""fx_01 BR_CHILD (fx agent, 1 Jan; server.js only, no BUILD bump).
WHAT: after a start the server makes each file's brotli copy in a short-lived helper process (one file at a time, the same order, the same
  settings), a new helper for each file, not in the server's own process. Each helper exits when its file is done.
WHY: brotli at quality 11 takes a few hundred MB of working memory. v4.22's BR_QUEUE cut the peak (513 -> 278 MB) but the server's own
  memory then STAYED at that peak for as long as it ran (the freed working memory is not given back to the system by the allocator).
  In a helper process it all goes back when the helper exits.
NUMBERS (this machine, node 22, VmRSS / VmHWM from /proc every 250 ms, fx_work/rig/srvcmp.js): the server's memory once the queue is done
  305 -> 107 MB (after 150 more requests 310 -> 116); the most held at any moment, server + helper, 305 -> 240 MB; the largest helper 114 MB;
  all files compressed after 107-109 s -> 117-121 s (a new helper per file: one helper for all of them peaked at 363 MB, so not that).
PROOF: 150 responses (49 addresses x br / gzip / neither, a 304, a music range, ?prof) have the same bytes and headers as the old server's; gzip is still sent until a file's turn has come;
  if a helper can't start, dies or errors, that file and the rest are compressed in the server's own process exactly as before (both
  cases run: the same 150 responses). Not tested: Railway itself (it needs to be able to start a second node process: any normal container can).
UNDO: BR_CHILD = false in server.js.  Usage: python3 fx_01_br_child.py <repo root>. Run again: no change."""
import sys, pathlib
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
p = root / 'server.js'; s = p.read_text()
if 'BR_CHILD' in s: print('fx_01: already applied'); sys.exit(0)
old = "  zlib.brotliCompress(q.buf, BR_OPTS || {}, (e, out) => { on--; if (!e) for (const c of q.also) c.br = out; else console.error('[br]', q.k, e.message); next(); }); }; for (let i = 0; i < BR_LANES; i++) next(); }"
assert s.count(old) == 1, 'fx_01: the brotli queue line was not found'
new = "  brDo(q.buf, (e, out) => { on--; if (!e) for (const c of q.also) c.br = out; else console.error('[br]', q.k, e.message); if (!BR_Q.length && !on) brKidEnd(); next(); }); }; for (let i = 0; i < BR_LANES; i++) next(); }"
head = "const BR_LANES = 1, BR_Q = [];"
assert s.count(head) == 1
kid = r"""const BR_CHILD = true; /* BR_CHILD (fx_01): each brotli copy is made in a helper process of its own that exits when it is done, so brotli's working memory (a few hundred MB over the files at quality 11) goes back to the system; made in this process it stayed here for good. The same bytes. A helper that can't start, dies or errors: that file, and the rest, here as before. false = all here */
const BR_KID = { k: null, n: 0, bad: false, src: "const z=require('zlib');process.on('message',m=>{z.brotliCompress(Buffer.from(m.buf.buffer,m.buf.byteOffset,m.buf.byteLength),m.opts||{},(e,out)=>{try{process.send({id:m.id,out:out,err:e?String(e.message||e):null})}catch(x){process.exit(1)}})});process.on('disconnect',()=>process.exit(0));" };
function brKidEnd() { const k = BR_KID.k; BR_KID.k = null; if (k) try { k.p.disconnect(); } catch (e) {} } /* (the helper leaves once its channel closes; one that is busy is never ended: BR_LANES files at most are out) */
function brDo(buf, cb) { /* BR_CHILD: one file's brotli copy, by a helper if one can be had */
  const here = () => zlib.brotliCompress(buf, BR_OPTS || {}, cb); if (!BR_CHILD || BR_KID.bad) return here();
  try { let k = BR_KID.k; if (!k) { k = BR_KID.k = { p: require('child_process').spawn(process.execPath, ['-e', BR_KID.src], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'], serialization: 'advanced' }), w: new Map() };
      const gone = why => { if (BR_KID.k === k) BR_KID.k = null; if (k.w.size) { BR_KID.bad = true; console.error('[br] helper ' + why + ': compressing here'); } for (const [id, f] of [...k.w]) { k.w.delete(id); f(); } }; /* (its own waiting files only) */
      k.p.on('message', m => { const f = m && k.w.get(m.id); if (!f) return; k.w.delete(m.id); if (m.err || !m.out) { BR_KID.bad = true; return f(); } f(Buffer.from(m.out.buffer, m.out.byteOffset, m.out.byteLength)); });
      k.p.on('error', e => gone('error ' + (e && e.message))); k.p.on('exit', c => gone('exit ' + c)); }
    const id = ++BR_KID.n; k.w.set(id, out => { if (BR_LANES === 1) brKidEnd(); /* one helper a file: nothing piles up in it */ return out ? cb(null, out) : here(); }); k.p.send({ id, buf, opts: BR_OPTS || null }, e => { if (e && k.w.has(id)) { k.w.delete(id); BR_KID.bad = true; here(); } });
  } catch (e) { BR_KID.bad = true; here(); } }
"""
s = s.replace(old, new).replace(head, kid + head)
p.write_text(s); print('fx_01: BR_CHILD applied to server.js')
