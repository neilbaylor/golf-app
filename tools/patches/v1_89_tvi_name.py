#!/usr/bin/env python3
"""TVI_NAME (Neil 21 Dec 18:54, his iPhone on v1.86: "live could still come up 0.5px or tournament name down"): on the TPTV intro the tournament name sits half a
pixel lower beside the Live badge. A transform, so it isn't rounded away by the layout. Idempotent."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); p = os.path.join(R, 'src', 'js', 'season.js')
s = open(p, encoding='utf-8').read(); a = "#season .sea-tvi .tvd{color:#fffaf0;"; b = "#season .sea-tvi .tvd{transform:translateY(.5px);/* v1.89 TVI_NAME */color:#fffaf0;"
if b not in s:
    assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, b))
print('TVI_NAME applied')
