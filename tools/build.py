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
    if not SRC_SLIM or (not wide and len(data) > 1200000): return data # (the big course data files: next to no comments)
    r = subprocess.run(['node', '--stack-size=4000', os.path.join(ROOT, 'tools', 'slim.js')], input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    assert r.returncode == 0 and r.stdout, name + ': ' + r.stderr.decode()[-400:]
    return r.stdout

def build(check=False):
    page = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
    out = {}; smap = {}
    for fn in sorted(os.listdir(os.path.join(SRC, 'js'))):
        if not fn.endswith('.js'): continue
        name = fn[:-3]; raw = open(os.path.join(SRC, 'js', fn), 'rb').read(); data = slim(fn, raw)
        h = hashlib.sha256(data).hexdigest()[:10]; out[f'{name}.{h}.js'] = data; smap[f'{name}.{h}.js'] = {'src': f'src/js/{fn}', 'same_lines': True, 'slimmed': data != raw, 'bytes_src': len(raw), 'bytes': len(data)}
        page = page.replace(f'%%{name}%%', f'{name}.{h}.js')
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
    if check: print('build check ok:', len(used), 'files,', len(mused), 'music'); return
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
    build('--check' in sys.argv)
