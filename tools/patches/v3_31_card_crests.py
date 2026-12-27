#!/usr/bin/env python3
"""v3.31 (Neil 27 Dec, his picks from the mocks): the course's crest on three more cards.
 - solo final card: the crest (50 px) left of the title, the title and its line left-aligned beside it.
 - multiplayer after-hole card: the crest (34 px) at the left, sitting on the title's baseline ('baseline with the title';
   'a few px high' -> 3 px lower).
 - multiplayer end-of-round card: the crest (34 px) left of the title on its baseline, 12 px before the title; the
   course line stays under the title; Palisade reads 'Palisade CC' there.
Markup in showRoundCard (gm-home) and the room card (gm-mp); styles in index.html. Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
sub('js/gm-home.js', [("$('#resCard').innerHTML = `<div class=\"rc\"><div class=\"rtop\"><div class=\"rwho\"><b>",
                       "$('#resCard').innerHTML = `<div class=\"rc\"><div class=\"rtop\">${(() => { try { const cl = (COURSES.find(c => c.id === MENU.course) || {}).logo; return cl ? `<img class=\"rcr\" src=\"${cl}\" alt=\"\">` : ''; } catch (e) { return ''; } })() /* v3.31: the course's crest */}<div class=\"rwho\"><b>")])
sub('js/gm-mp.js', [
 ("cn = (COURSES.find(c => c.id === R.course) || {}).name || '';", "cn = PAL_PUBLIC && R.course === 'riviera' ? 'Palisade CC' : (COURSES.find(c => c.id === R.course) || {}).name || '', cl = (COURSES.find(c => c.id === R.course) || {}).logo || ''; /* v3.31: its crest; Palisade CC here */"),
 ("C.querySelector('.mpcT').innerHTML = `<div class=\"rwho\"><b>", "C.querySelector('.mpcT').innerHTML = `<div class=\"rwho${cl ? ' cr' : ''}\">${cl ? `<img class=\"mcr\" src=\"${cl}\" alt=\"\">` : ''}<b>"),
 (" wins!`}</b>${esc(cn)}${NINE.name(R.course) ? ' · ' + NINE.name(R.course) : ''} · ${P.length} players</div>", " wins!`}</b><span>${esc(cn)}${NINE.name(R.course) ? ' · ' + NINE.name(R.course) : ''} · ${P.length} players</span></div>"),
 ("C.querySelector('.mpcT').textContent = done ? 'Round done!' : `Hole ${NINES_PICK ? hn(n - 1) : n} done`;", "{ const cl = (COURSES.find(c => c.id === R.course) || {}).logo || ''; C.querySelector('.mpcT').innerHTML = (cl ? `<img class=\"mcrh\" src=\"${cl}\" alt=\"\">` : '') + (done ? 'Round done!' : `Hole ${NINES_PICK ? hn(n - 1) : n} done`); } /* v3.31: the course's crest at its left */")])
sub('index.html', [
 ("#result.round .rwho{font-size:16px;line-height:1.15;min-width:0}", "#result.round .rwho{font-size:16px;line-height:1.15;min-width:0}\n#result.round .rcr{height:50px;width:auto;flex:none;margin-right:-1px}#result.round .rcr+.rwho{flex:1 1 auto;text-align:left} /* v3.31: the course's crest left of the title */"),
 ("#mpCard.round .rwho{font-size:15px;line-height:1.15;min-width:0}", "#mpCard.round .rwho{font-size:15px;line-height:1.15;min-width:0}\n#mpCard.round .rwho.cr{display:grid;grid-template-columns:auto 1fr;column-gap:12px}#mpCard.round .rwho.cr .mcr{grid-row:1;grid-column:1;height:34px;width:auto;align-self:end;margin:-10px 0 3px}#mpCard.round .rwho.cr b{grid-row:1;grid-column:2}#mpCard.round .rwho.cr span{grid-row:2;grid-column:2}\n#mpCard:not(.round) .mpcT{position:relative}#mpCard .mcrh{position:absolute;left:2px;bottom:3px;height:34px;width:auto} /* v3.31: the course's crest on the room's cards, on the title's baseline */")])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.31: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.31'", h, count=1))
print('ok')
