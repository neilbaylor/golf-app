#!/usr/bin/env python3
"""OWN_FONTS (v4.16): the game's three fonts from our own server. Takes the unpacked npm packages (npm pack @fontsource/luckiest-guy @fontsource/patrick-hand @fontsource/caveat; the same files Google Fonts serves),
writes fonts/<name>.<hash>.woff2 and prints the @font-face rules for src/index.html (tools/patches/v4_16_own_fonts.py holds them). Licences: Luckiest Guy Apache 2.0, Patrick Hand and Caveat SIL OFL 1.1 (fonts/LICENSES.txt).
  python3 make_fonts.py <folder with the unpacked packages> <repo>"""
import sys, os, re, glob, hashlib
src, root = sys.argv[1:3]; out = os.path.join(root, 'fonts'); os.makedirs(out, exist_ok=True); css = []; lic = []
for pk, fam, wt, sheet, subs in (('luckiest-guy', 'Luckiest Guy', '400', '400.css', ('extra', 'latin-ext', 'latin')), ('patrick-hand', 'Patrick Hand', '400', '400.css', ('extra', 'latin-ext', 'vietnamese', 'latin')), ('caveat', 'Caveat', '700', '700.css', ('extra', 'latin-ext', 'latin'))):
    d = glob.glob(os.path.join(src, f'fontsource-{pk}-*', 'package'))[0]; t = open(os.path.join(d, sheet)).read(); lic.append(f'===== {fam} =====\n' + open(os.path.join(d, 'LICENSE')).read())
    for s in subs: # (latin last: where two ranges share a character, such as the space, the browser takes the later rule, so plain text never fetches the others)
        m = re.search(r"@font-face \{[^}]*url\(\./files/(" + re.escape(f'{pk}-{s}-{wt}-normal') + r"\.woff2)\)[^}]*unicode-range: ([^;]+);", t)
        if not m: continue
        b = open(os.path.join(d, 'files', m[1]), 'rb').read(); n = f'{pk}-{s}.{hashlib.sha256(b).hexdigest()[:10]}.woff2'; open(os.path.join(out, n), 'wb').write(b)
        css.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{wt};font-display:swap;src:url(/fonts/{n}) format('woff2');unicode-range:{m[2].replace(' ', '')}}}")
open(os.path.join(out, 'LICENSES.txt'), 'w').write('\n\n'.join(lic)); print('\n'.join(css))
