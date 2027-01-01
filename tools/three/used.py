"""THREE_CUT (v4.18): every Three.js part the game's source names (THREE.<name>, and through an alias: const T = THREE)."""
import os, re, glob
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def used():
    n = set()
    for f in sorted(glob.glob(os.path.join(R, 'src/js/*.js'))) + [os.path.join(R, 'src/index.html')]:
        if f.endswith('/three.js'): continue
        t = open(f, encoding='utf-8').read(); n |= set(re.findall(r'\bTHREE\.([A-Za-z_]\w*)', t))
        for m in re.finditer(r'\bTHREE\b(?!\.\w)', t):
            a, z = t[max(0, m.start() - 60):m.start()], t[m.end():m.end() + 12]; al = re.search(r'(?:\b(?:const|let|var)|,) (\w+) = $', a)
            if al and re.match(r'\s*[;,]', z): n |= {x for x in re.findall(r'(?<![\w.$])' + al[1] + r'\.([A-Z]\w*)', t)}; continue
            assert re.search(r'typeof $', a), f'{f}: THREE used in a way tools/three/used.py cannot follow: {(a + "THREE" + z)!r}'
    return n
