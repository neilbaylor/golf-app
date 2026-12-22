"""SW_CD / MAPC_OLD (perf, 21 Dec): files saved on a phone that nothing ever cleared.
sw.js: NAMES (what's kept) had countydown, HASHED (what's cleared) didn't: every visitor saved the hidden course's 3.5 MB data file, and one more copy after each deploy that changed it. Now HASHED has it,
and while the course is hidden (the page does not say var CD_OPEN = true) it's neither fetched ahead nor held on to. gm-course.js: the map worker's store of painted maps clears the ones an older painter
made (their keys can't match again) instead of holding them till the 256 MB cap pushes them out."""
import sys
def sub(p, a, b):
    s = open(p, encoding='utf-8').read(); assert s.count(a) == 1, (p, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
if 'cdHid' in open('sw.js', encoding='utf-8').read(): sys.exit('already in')
sub('sw.js', "HASHED = /^\\/(game|crew|hunt|aug|osler|tut|riviera|pinevalley|season|gm-[a-z0-9]+)", "HASHED = /^\\/(game|crew|hunt|aug|osler|tut|riviera|pinevalley|countydown|season|gm-[a-z0-9]+)")
sub('sw.js', "const text = await r.clone().text(), want = [...new Set(text.match(NAMES) || [])];", "const text = await r.clone().text(), cdOpen = /\\bvar CD_OPEN\\s*=\\s*true\\b/.test(text), cdHid = n => !cdOpen && n.startsWith('countydown.'), want = [...new Set(text.match(NAMES) || [])].filter(n => !cdHid(n)); /* (Course 6's data while it's hidden, i.e. the page does not say var CD_OPEN = true: not fetched ahead, and old copies go below) */")
sub('sw.js', "const keep = new Set([...want, ...oldNames]);", "const keep = new Set([...want, ...oldNames.filter(n => !cdHid(n))]);")
# (the painted maps' clean-up, MAPC_OLD, ships apart)
print('SW_CD in')
