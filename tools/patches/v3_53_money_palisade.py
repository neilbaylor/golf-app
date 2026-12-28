#!/usr/bin/env python3
r"""v3.53 (Neil 28 Dec 14:48: "On the money list screen have palisade fill it's circle like it does elsewhere").
The money list's row of event crests drew every crest at 80% of its circle; Palisade's round crest now fills it (102%,
as on the tour hub's cards and the leaderboard pop-up since v3.3x). The strip's circles carry data-c="<course id>".
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
p = os.path.join(R, 'js', 'season.js'); s = open(p, encoding='utf-8').read(); o = s
for a, b in [
    ("""<span class="sea-cr${i === done && !last ? ' nx' : ''}" style=""", """<span class="sea-cr${i === done && !last ? ' nx' : ''}" data-c="${e.cid}" style="""),
    ("#season .sea-cr img{width:80%;height:80%;object-fit:contain}", "#season .sea-cr img{width:80%;height:80%;object-fit:contain}#season .sea-cr[data-c=\"riviera\"] img{width:102%;height:102%;max-width:none}"),
]:
    if b in s: continue
    assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
if s != o: open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.53: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.53'", h, count=1))
print('ok')
