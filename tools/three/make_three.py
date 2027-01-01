#!/usr/bin/env python3
"""THREE_CUT (v4.18, Neil 31 Dec 18:58): Three.js r128 with only the parts the game names, from the release's own source: src/js/three.js and tools/three/parts.json (tools/build.py stops if the game names a part that isn't in it: run this again).
  npm pack three@0.128.0; tar -xzf three-0.128.0.tgz -C <dir>        python3 tools/three/make_three.py <dir>/package <esbuild>      (--full: the release's own file back, whole)"""
import sys, os, re, glob, json, subprocess, hashlib, shutil
pk, eb = sys.argv[1:3]; R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = os.path.join(R, 'src/js/three.js'); PJ = os.path.join(R, 'tools/three/parts.json')
rel = os.path.join(pk, 'build/three.min.js'); assert hashlib.md5(open(rel, 'rb').read()).hexdigest() == 'eb8549863a97355411c3259a3f93b8e1', 'not r128'
if '--full' in sys.argv: shutil.copy(rel, OUT); os.path.exists(PJ) and os.remove(PJ); print('whole release file back'); sys.exit()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
from used import used
allx = set(json.loads(subprocess.run(['node', '-e', 'console.log(JSON.stringify(Object.keys(require(process.argv[1]))))', os.path.abspath(rel)], capture_output=True, text=True, check=True).stdout)); parts = sorted(used() & allx)
w = os.path.join(pk, '_cut'); shutil.rmtree(w) if os.path.isdir(w) else None; shutil.copytree(os.path.join(pk, 'src'), w)
chunk = json.loads(subprocess.run(['node', '-e', 'const T = require(process.argv[1]), m = new T.ShaderMaterial(); console.log(JSON.stringify(Object.assign({ default_vertex: m.vertexShader, default_fragment: m.fragmentShader }, T.ShaderChunk)))', os.path.abspath(rel)], capture_output=True, text=True, check=True).stdout) # the shader pieces' text: the release's own, character for character (vsm_*: soft shadows, never on here: as in the source)
for f in glob.glob(os.path.join(w, '**/*.glsl.js'), recursive=True):
    s = open(f, encoding='utf-8').read(); s, n = re.subn(r'/\* glsl \*/`[^`]*`', lambda m: json.dumps(chunk.get(os.path.basename(f)[:-8]) or m[0][11:-1].strip()), s); assert n == 1, (f, n); open(f, 'w', encoding='utf-8').write(s)
e = os.path.join(w, '_entry.js'); open(e, 'w').write('import { ' + ', '.join(parts) + " } from './Three.js';\n/* plain writable properties, as the release has them (no getters) */ globalThis.THREE = { " + ', '.join(parts) + ' };\n')
r = subprocess.run([eb, e, '--bundle', '--minify', '--format=iife', '--target=es2017', '--legal-comments=none'], capture_output=True); assert not r.returncode, r.stderr.decode()[-900:]
js = b'/**\n * @license\n * Copyright 2010-2021 Three.js Authors\n * SPDX-License-Identifier: MIT\n * (r128, only the parts Tee Party uses: tools/three/make_three.py)\n */\n' + r.stdout; open(OUT, 'wb').write(js); json.dump({'parts': parts, 'all': sorted(allx)}, open(PJ, 'w'), separators=(',', ':')); shutil.rmtree(w)
print(len(parts), 'of', len(allx), 'parts,', len(js), 'bytes, was', os.path.getsize(rel))
