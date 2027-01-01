"""BR_QUEUE (1 Jan, Neil "Yes"): the server compressed (brotli) every file at once after a start: about 510 MB at its peak, in the first 20 s after
each deploy. Now one at a time, the page and the scripts first, the later holes' data last; a file is sent as gzip until its turn has come, as before.
server.js only: no BUILD bump. BR_LANES = 99 = all at once, as before. Run again: no change."""
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'server.js'); s = open(p, encoding='utf-8').read()
if 'BR_QUEUE' not in s:
    a = "const cache = {}; for (const [k, [buf, type]] of Object.entries(files)) {"
    b = "if (BR_ASYNC && type !== 'image/png' && !raw) zlib.brotliCompress(buf, BR_OPTS || {}, (e, out) => { if (!e) c.br = out; else console.error('[br]', k, e.message); }); }"
    assert s.count(a) == 1 and s.count(b) == 1
    s = s.replace(a, "const BR_LANES = 1, BR_Q = []; /* BR_QUEUE: brotli one file at a time (all at once took ~510 MB at its peak just after a start) */\n" + a)
    s = s.replace(b, """if (BR_ASYNC && type !== 'image/png' && !raw && !BR_Q.some(q => q.buf === buf && q.also.push(c))) BR_Q.push({ k, buf, also: [c] }); } /* (the page is listed twice, '/' and '/index.html': made once) */
{ const late = q => (/\\.dat$/.test(q.k) ? 1 : 0); BR_Q.sort((a, b) => late(a) - late(b)); const t0 = Date.now(); let on = 0; const next = () => { const q = BR_Q.shift(); if (!q) { if (!on) console.log('[br] all files compressed, ' + Math.round((Date.now() - t0) / 1000) + ' s'); return; } on++;
  zlib.brotliCompress(q.buf, BR_OPTS || {}, (e, out) => { on--; if (!e) for (const c of q.also) c.br = out; else console.error('[br]', q.k, e.message); next(); }); }; for (let i = 0; i < BR_LANES; i++) next(); }""")
    open(p, 'w', encoding='utf-8').write(s)
