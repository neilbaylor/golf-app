"""v928 (Neil 13 Dec): the service worker keeps Coniferous Club's data (pinevalley, in every boot since v864) for offline opens,
and season.<hash>.js on a phone that uses it (kept when it's fetched; the page-keeping step skips it, so phones without
Neil's link still never download it). Run from the repo root: python3 tools/patches/v928_sw_offline.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'sw.js'; s = f.read_text()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
rep("HASHED = /^\\/(game|crew|hunt|aug|osler|tut|riviera|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$/", "HASHED = /^\\/(game|crew|hunt|aug|osler|tut|riviera|pinevalley|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$/")
rep("NAMES = /\\b(?:game|crew|hunt|aug|osler|tut|riviera|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js\\b/g", "NAMES = /\\b(?:game|crew|hunt|aug|osler|tut|riviera|pinevalley|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js\\b/g")
rep("if (n.startsWith('osler.') || n.startsWith('tut.') || n.startsWith('riviera.')) continue;", "if (n.startsWith('osler.') || n.startsWith('tut.') || n.startsWith('riviera.') || n.startsWith('season.')) continue; /* (v928 season: only a phone that loads it keeps it) */")
f.write_text(s)
f = R / 'src' / 'index.html'; s = f.read_text()
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s)
print('v928: sw keeps pinevalley + season; BUILD v' + str(int(B) + 1))
