#!/usr/bin/env python3
"""NO_DARK (Neil 21 Dec 20:04: a friend's iPhone showed the game with flipped colours, most likely a dark mode extension in Safari): the page now says it is light
only (color-scheme "only light", which also stops a browser's own auto dark) and carries Dark Reader's opt-out tag. Nothing changes for anyone else. Extensions that
read neither can still recolour the page; the player turns those off for the site. Idempotent."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (f, s.count(a), a[:80]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
edit('server.js', '<meta name="theme-color" content="#1d2a1a">', '<meta name="color-scheme" content="only light"><meta name="darkreader-lock"><meta name="theme-color" content="#1d2a1a">')
edit('src/index.html', '  color-scheme:light;\n', '  color-scheme:only light; /* NO_DARK */\n')
print('NO_DARK applied')
