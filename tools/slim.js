// node tools/slim.js < in.js > out.js : SRC_SLIM (tools/build.py's step; src/ is never written). The same program with its comments taken out and every character above U+00FF
// inside strings, templates and regular expressions written as \uXXXX. Line breaks stay, so line numbers match src/. One such character makes the
// browser keep the whole file at two bytes a letter (osler.js: 5.2 MB instead of 2.6). The result is parsed again and must be the same program, or the build stops.
const fs = require('fs'), path = require('path'); let acorn; try { acorn = require('./vendor/acorn/acorn.js'); } catch (e) { console.error('tools/slim.js: tools/vendor/acorn/acorn.js (acorn 8.18.0, MIT) is missing'); process.exit(1); }
const src = fs.readFileSync(0, 'utf8'), O = { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true };
const cm = []; const A = acorn.parse(src, { ...O, onComment: (b, t, s, e) => cm.push([s, e]) });
const wide = /[^\u0000-\u00ff]/g, esc = c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0');
let out = '', at = 0; const code = t => { let r = '', k = 0; for (const m of t.matchAll(wide)) { let b = 0; for (let i = m.index - 1; i >= 0 && t[i] === '\\'; i--) b++; if (b % 2) throw new Error('a backslash before a wide character: ' + t.slice(Math.max(0, m.index - 30), m.index + 10)); r += t.slice(k, m.index) + esc(m[0]); k = m.index + 1; } return r + t.slice(k); };
for (const [s, e] of cm) { out += code(src.slice(at, s)); const nl = src.slice(s, e).split('\n').length - 1; if (nl) out += '\n'.repeat(nl); else { const a = out[out.length - 1], z = src[e]; if (a && z && !/\s/.test(a) && !/\s/.test(z)) out += ' '; } at = e; }
out += code(src.slice(at));
const B = acorn.parse(out, O), W = []; const same = (x, y, p) => { if (x === y) return true; if (typeof x !== typeof y || !x || !y || typeof x !== 'object') return W.push(p), false; if (x instanceof RegExp || typeof x === 'bigint') return String(x) === String(y) || (W.push(p), false);
  const k = Object.keys(x).filter(q => q !== 'start' && q !== 'end' && q !== 'raw' && !(q === 'value' && x.type === 'Literal' && x.regex)), l = Object.keys(y); if (k.length !== l.filter(q => q !== 'start' && q !== 'end' && q !== 'raw' && !(q === 'value' && y.type === 'Literal' && y.regex)).length) return W.push(p), false; for (const q of k) if (!cmp(x[q], y[q], p + '.' + q, q)) return false; return true; };
const cmp = (x, y, p, q) => q === 'pattern' && typeof x === 'string' ? code(x) === y || x === y || (W.push(p), false) : same(x, y, p);
if (!same(A, B, '')) { console.error('tools/slim.js: not the same program at ' + W[0]); process.exit(1); }
if (/[^\u0000-\u00ff]/.test(out)) { console.error('tools/slim.js: a wide character is left'); process.exit(1); }
if (out.split('\n').length !== src.split('\n').length) { console.error('tools/slim.js: the lines moved'); process.exit(1); }
fs.writeFileSync(1, out);
