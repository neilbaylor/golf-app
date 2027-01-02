"""hc_02 PAGE_SLIM (home / CSS perf agent, 2 Jan): the page itself is served without its notes, as the script files have been since SRC_SLIM.

What: index.html is the one file nothing can show without, and the built copy carried every comment in its styles and inline scripts.
Now tools/build.py takes them out of the BUILT index.html only (src/index.html keeps every one):
 - inline scripts go through tools/slim.js, which parses the result again and stops the build unless it is the same program;
 - style blocks lose their comments; a comment that stands between two letters / digits stops the build (taking it out could join them);
 - everything outside the scripts and styles is byte for byte the same, and so is every line's number (?prof, error reports).
Numbers and proof: hc_work/STATUS.md (hc_02).
Undo: PAGE_SLIM = False in tools/build.py.
Run from the repo root: python3 tools/patches/hc_02_page_slim.py, then build.
"""
from pathlib import Path
import sys
R = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]
f = R / 'tools/build.py'; s = f.read_text()
if 'PAGE_SLIM' in s: print('hc_02: already in'); sys.exit(0)
A = "LATER_DATA = True # (Neil 22 Dec)"
N = '''PAGE_SLIM = True # (hc_02) the built index.html without the comments of its inline scripts (tools/slim.js: checked to be the same program) and styles; src/index.html keeps them, the line numbers stay. False = served as it is in src
def css_slim(t):
    """a style sheet without its comments: strings and url()s are stepped over, line breaks stay"""
    out = []; at = 0
    for m in re.finditer(r'"(?:[^"\\\\\\n]|\\\\.)*"|\\'(?:[^\\'\\\\\\n]|\\\\.)*\\'|url\\([^)]*\\)|/\\*.*?\\*/', t, re.S):
        if not m[0].startswith('/*'): continue
        a, z = t[m.start() - 1:m.start()], t[m.end():m.end() + 1]
        assert not a or not z or a in ' \\t\\r\\n{};,' or z in ' \\t\\r\\n{};,', 'css_slim: a comment between two letters: ' + t[max(0, m.start() - 40):m.end() + 20]
        out.append(t[at:m.start()]); out.append('\\n' * m[0].count('\\n')); at = m.end()
    return ''.join(out) + t[at:]
def page_slim(page):
    if not PAGE_SLIM: return page
    def one(m):
        if m[1] == 'style': return m[0][:m.start(3) - m.start()] + css_slim(m[3]) + m[0][m.end(3) - m.start():]
        if re.search(r'\\b(?:src|type)\\s*=', m[2]) or '/' + '*' not in m[3] and '/' + '/' not in m[3]: return m[0]
        js = slim('index.html', m[3].encode('utf-8')).decode('utf-8'); assert '</script' not in js.lower(), 'page_slim: a script would end early'
        return m[0][:m.start(3) - m.start()] + js + m[0][m.end(3) - m.start():]
    P = re.compile(r'<(script|style)((?:\\s[^>]*)?)>(.*?)</\\1>', re.S); r = P.sub(one, page)
    bare = lambda t: P.sub(lambda m: '<' + m[1] + m[2] + '>' + '\\n' * m[3].count('\\n'), t)
    assert bare(r) == bare(page), 'page_slim: something outside the scripts and styles changed, or the lines moved'
    return r

'''
assert s.count(A) == 1; s = s.replace(A, N + A)
B = "    if check: print('build check ok:'"
assert s.count(B) == 1; s = s.replace(B, "    page = page_slim(page)\n" + B)
f.write_text(s); print('hc_02: in')
