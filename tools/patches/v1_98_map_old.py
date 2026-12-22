"""MAPC_OLD (perf, 22 Dec): the map worker's store of painted maps clears the ones an older painter made (their keys can't match again) at the next save, instead of holding them till the 256 MB cap pushes them out."""
import sys
P = 'src/js/gm-course.js'; s = open(P, encoding='utf-8').read()
if 'MAPC_OLD' in s: sys.exit('already in')
a = "for (const x of L) { if (/^v1\\./.test(x[0])) {"; assert s.count(a) == 1, s.count(a)
open(P, 'w', encoding='utf-8').write(s.replace(a, "for (const x of L) { if (/^v1\\./.test(x[0]) || (MC.ver && /^v2\\./.test(x[0]) && !x[0].startsWith('v2.' + MC.ver + '.'))) { /* (MAPC_OLD: an older painter's, never asked for again) */"))
print('MAPC_OLD in')
