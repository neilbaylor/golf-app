#!/usr/bin/env python3
"""Tee Party build (since v874): the source is src/ in this repo.
  src/index.html   the page (HTML, CSS, inline scripts); each script file is named %%<name>%%
  src/js/<name>.js the game's script files (gm-* code parts, game start-up, course data, crew art)
Writes index.html and <name>.<hash10>.js into the repo root (cache-forever names, served by server.js),
and deletes hashed files the new page no longer names.  Usage: python3 tools/build.py [--check]
The old single-file source (sketchy-golf.html + split_build.py) was lost on 11 Dec; src/ was cut from the live v873 build."""
import hashlib, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
HASHED = re.compile(r'^([a-z0-9-]+)\.[0-9a-f]{10}\.js$')
MUSIC = re.compile(r'^([a-z0-9-]+)\.[0-9a-f]{10}\.m4a$') # v933: src/music/<n>.m4a -> music/<n>.<hash>.m4a, named in the page as %%music/<n>%%

SRC_SLIM = True # the script files are served without their comments and with characters above U+00FF written as \uXXXX (tools/slim.js: checked to be the same program, line for line); src/js keeps every comment. False = served as they are in src/js

def slim(name, data):
    wide = any(ord(c) > 255 for c in data.decode('utf-8'))
    if name == 'three.js': return data # OWN_THREE (v4.17): Three.js as released, licence line and all
    if not SRC_SLIM or (not wide and len(data) > 1200000): return data # (the big course data files: next to no comments)
    r = subprocess.run(['node', '--stack-size=4000', os.path.join(ROOT, 'tools', 'slim.js')], input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    assert r.returncode == 0 and r.stdout, name + ': ' + r.stderr.decode()[-400:]
    return r.stdout

PAGE_SLIM = True # (hc_02) the built index.html without the comments of its inline scripts (tools/slim.js: checked to be the same program) and styles; src/index.html keeps them, the line numbers stay. False = served as it is in src
def css_slim(t):
    """a style sheet without its comments: strings and url()s are stepped over, line breaks stay"""
    out = []; at = 0
    for m in re.finditer(r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'|url\([^)]*\)|/\*.*?\*/', t, re.S):
        if not m[0].startswith('/*'): continue
        a, z = t[m.start() - 1:m.start()], t[m.end():m.end() + 1]
        assert not a or not z or a in ' \t\r\n{};,' or z in ' \t\r\n{};,', 'css_slim: a comment between two letters: ' + t[max(0, m.start() - 40):m.end() + 20]
        out.append(t[at:m.start()]); out.append('\n' * m[0].count('\n')); at = m.end()
    return ''.join(out) + t[at:]
def page_slim(page):
    if not PAGE_SLIM: return page
    def one(m):
        if m[1] == 'style': return m[0][:m.start(3) - m.start()] + css_slim(m[3]) + m[0][m.end(3) - m.start():]
        if re.search(r'\b(?:src|type)\s*=', m[2]) or '/' + '*' not in m[3] and '/' + '/' not in m[3]: return m[0]
        js = slim('index.html', m[3].encode('utf-8')).decode('utf-8'); assert '</script' not in js.lower(), 'page_slim: a script would end early'
        return m[0][:m.start(3) - m.start()] + js + m[0][m.end(3) - m.start():]
    P = re.compile(r'<(script|style)((?:\s[^>]*)?)>(.*?)</\1>', re.S); r = P.sub(one, page)
    bare = lambda t: P.sub(lambda m: '<' + m[1] + m[2] + '>' + '\n' * m[3].count('\n'), t)
    assert bare(r) == bare(page), 'page_slim: something outside the scripts and styles changed, or the lines moved'
    return r

LATER_DATA = True # (Neil 22 Dec) the long strings of every hole but a course's first leave its script for <course>-later.<hash>.dat, fetched after the page is up (gm-holes LTR). False = whole scripts
LATER = {'countydown': 'countydown', 'osler': 'osler', 'pinevalley': 'pinevalley', 'riviera': 'riviera', 'aug': 'augusta', 'hunt': 'hunt'} # script name: course id
LATER_MIN = 3000
DAT = re.compile(r'^([a-z]+-later)\.([0-9a-f]{10})\.dat$')
def later(name, data):
    """(the script with marks, the strings one a line): hole n's strings are the marks in its own part of the data"""
    s = data.decode('utf-8'); out = []; at = 0; L = []; tok = re.compile(r'"((?:[^"\\]|\\.)*)"(:?)')
    regs = [(m.end() - 1, json.JSONDecoder().raw_decode(s, m.end() - 1)[1]) for m in re.finditer(r'(?:const P = |const [A-Z]+_HOLES = |\}\)\(|\["[a-z]+"\] = )\{(?="\d+L?":\{)', s)]
    assert len(regs) == (1 if name == 'countydown' else 2), (name, len(regs))
    for a, z in regs:
        hole = None
        for m in tok.finditer(s, a, z):
            if m[2] and re.fullmatch(r'\d+L?', m[1]) and re.match(r'\{"(?:HOLE|u0)"', s[m.end():m.end() + 8]): hole = m[1]
            elif not m[2] and len(m[1]) >= LATER_MIN and hole != '1':
                assert hole and '@@' not in m[1][:2]; v = json.loads('"' + m[1] + '"'); assert '\n' not in v; out.append(s[at:m.start()]); out.append(f'"@@{len(L)}@@"'); at = m.end(); L.append((m[0], v))
    out.append(s[at:]); r = ''.join(out); back = re.sub(r'"@@(\d+)@@"', lambda m: L[int(m[1])][0], r); assert back == s, name + ': later() is not reversible'
    return r.encode('utf-8'), '\n'.join(v for _, v in L).encode('utf-8')

def hk_src():
    """HOLE_SIG: the hash of every source the game is made of (the BUILD label aside)"""
    h = hashlib.sha256(re.sub(r"BUILD = 'v[0-9.]+'", '', open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()).encode('utf-8'))
    for fn in sorted(os.listdir(os.path.join(SRC, 'js'))):
        if fn.endswith('.js'): h.update(fn.encode()); h.update(hashlib.sha256(open(os.path.join(SRC, 'js', fn), 'rb').read()).digest())
    return h.hexdigest()[:20]

def hk_sig():
    """HOLE_SIG: tools/hk_sig.json's fingerprints, if they were made from these very sources; else null (the game signs by the build)"""
    p = os.path.join(ROOT, 'tools', 'hk_sig.json')
    if os.path.exists(p):
        j = json.load(open(p))
        if j.get('src') == hk_src(): return json.dumps(dict(j['sig'], **({'*': j['all']} if j.get('all') else {})), separators=(',', ':'), sort_keys=True) # SIG_ALL (v2.80): '*': every hole's fingerprints, { kind: { course: six characters a hole } }
    print('HOLE_SIG: the sources changed since tools/hk_sig.json: node tools/hk_sig.js, then build again (without it devices work the opening holes out again after this release)'); return 'null'

COMPILE_HINT = ('three', 'game', 'gm-flags', 'gm-holes', 'gm-cdat', 'gm-course', 'gm-scenery', 'gm-caddie', 'gm-swing', 'gm-shot', 'gm-loop', 'gm-home') # COMPILE_HINT (v4.19): Chrome compiles these files' functions off the page's thread, while they download. () = as before
def hint(name, data):
    """the hint as the file's first line; the game's files keep their line count ('use strict' moves to the front of the second line)"""
    if name not in COMPILE_HINT: return data
    if name == 'three': return b"//# allFunctionsCalledOnLoad\n" + data
    a, b = data.split(b'\n', 1); assert a.strip() == b"'use strict';", (name, a[:40])
    return b"//# allFunctionsCalledOnLoad\n'use strict'; " + b

def three_cut():
    """THREE_CUT (v4.18): every Three.js part the game names must be in the cut-down src/js/three.js"""
    p = os.path.join(ROOT, 'tools', 'three', 'parts.json')
    if not os.path.exists(p): return # (the whole release file)
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'three')); sys.dont_write_bytecode = True
    from used import used
    j = json.load(open(p)); miss = sorted((used() & set(j['all'])) - set(j['parts']))
    if miss: sys.exit('build FAILED: the game now uses ' + ', '.join('THREE.' + x for x in miss) + ', not in src/js/three.js: run tools/three/make_three.py')

def build(check=False):
    three_cut()
    sig = hk_sig()
    if check and sig == 'null': sys.exit('build check FAILED: no per-hole fingerprints for these sources (HOLE_SIG null). Run: python3 tools/build.py && node tools/hk_sig.js --quick && python3 tools/build.py. Do not ship without them (v3.43 did, 27 Dec: every device worked its kept hole data out again).')
    page = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read(); page = page.replace('%%hk-sig%%', sig)
    out = {}; smap = {}; dats = {}; lj = os.path.join(ROOT, 'tools', 'later.json')
    for fn in sorted(os.listdir(os.path.join(SRC, 'js'))):
        if not fn.endswith('.js'): continue
        name = fn[:-3]; raw = open(os.path.join(SRC, 'js', fn), 'rb').read(); data = hint(name, slim(fn, raw))
        if LATER_DATA and name in LATER: data, dat = later(name, data); lk = f'{name}-later'; dats[lk] = (hashlib.sha256(dat).hexdigest()[:10], dat); page = page.replace(f'%%{lk}%%', f'{lk}.{dats[lk][0]}.dat')
        h = hashlib.sha256(data).hexdigest()[:10]; out[f'{name}.{h}.js'] = data; smap[f'{name}.{h}.js'] = {'src': f'src/js/{fn}', 'same_lines': True, 'slimmed': data != raw, 'bytes_src': len(raw), 'bytes': len(data)}
        page = page.replace(f'%%{name}%%', f'{name}.{h}.js')
    if not LATER_DATA: page = re.sub(r'%%[a-z]+-later%%', '', page)
    for k, (h, dat) in dats.items(): assert dat.isascii(), k # (a character a byte: the page checks the text's length)
    page = page.replace('%%later-len%%', json.dumps({f'{k}.{h}.dat': len(dat) for k, (h, dat) in dats.items()}))
    mus = {}
    mdir = os.path.join(SRC, 'music')
    for fn in sorted(os.listdir(mdir)) if os.path.isdir(mdir) else []:
        if not fn.endswith('.m4a'): continue
        name = fn[:-4]; data = open(os.path.join(mdir, fn), 'rb').read(); h = hashlib.sha256(data).hexdigest()[:10]
        mus[f'{name}.{h}.m4a'] = data; page = page.replace(f'%%music/{name}%%', f'music/{name}.{h}.m4a')
    assert not re.findall(r'%%music/[a-z0-9-]+%%', page), 'unknown music names in src/index.html'
    left = re.findall(r'%%[a-z0-9-]+%%', page)
    assert not left, f'unknown script names in src/index.html: {left}'
    used = set(re.findall(r'[a-z0-9-]+\.[0-9a-f]{10}\.js', page))
    missing = used - set(out); assert not missing, missing
    mused = set(re.findall(r'music/([a-z0-9-]+\.[0-9a-f]{10}\.m4a)', page)); assert not (mused - set(mus)), mused - set(mus)
    page = page_slim(page)
    if check: print('build check ok:', len(used), 'files,', len(mused), 'music'); return
    was = json.load(open(lj)) if os.path.exists(lj) else {}; now = {k: [h] + [x for x in was.get(k, []) if x != h][:1] for k, (h, _) in dats.items()} # (the version before stays: a tab opened before a deploy may still ask for it)
    for k, (h, dat) in dats.items(): open(os.path.join(ROOT, f'{k}.{h}.dat'), 'wb').write(dat)
    for f in os.listdir(ROOT):
        m = DAT.match(f)
        if m and m[2] not in now.get(m[1], []): os.remove(os.path.join(ROOT, f))
    open(lj, 'w').write(json.dumps(now, indent=1) + '\n')
    md = os.path.join(ROOT, 'music'); os.makedirs(md, exist_ok=True)
    for k in mused:
        p = os.path.join(md, k)
        if not os.path.exists(p): open(p, 'wb').write(mus[k])
    for f in os.listdir(md):
        if MUSIC.match(f) and f not in mused: os.remove(os.path.join(md, f))
    for k in used:
        p = os.path.join(ROOT, k)
        if not os.path.exists(p): open(p, 'wb').write(out[k])
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)
    open(os.path.join(ROOT, 'tools', 'build_map.json'), 'w').write(json.dumps({k: smap[k] for k in sorted(used)}, indent=1) + '\n') # (not served: which src file each built file is; the line numbers are the same)
    stale = [f for f in os.listdir(ROOT) if HASHED.match(f) and f not in used]
    for f in stale: os.remove(os.path.join(ROOT, f))
    print('built', len(used), 'files; removed stale:', ' '.join(stale) or 'none')

if __name__ == '__main__':
    if '--hk-src' in sys.argv: print(hk_src()); sys.exit()
    build('--check' in sys.argv)
