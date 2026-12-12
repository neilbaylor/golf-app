# v875 (Neil 11 Dec 21:23, "When I throw away the multiplayer modal it opens again"): after a throw, the click-swallow (meant for the stray click
# a mouse drag leaves) stayed armed and ate the room-code modal's own Cancel click that closes it, so the card sprang back. It now lasts one tick.
P = 'src/js/gm-home.js'; s = open(P, encoding='utf-8').read()
a = "card.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });"
assert s.count(a) == 1
s = s.replace(a, "const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; card.addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => card.removeEventListener('click', eat, { capture: true }), 0); /* (v875: only the drag's own click) */")
open(P, 'w', encoding='utf-8').write(s)
P = 'src/index.html'; s = open(P, encoding='utf-8').read(); assert s.count("BUILD = 'v874'") == 1; s = s.replace("BUILD = 'v874'", "BUILD = 'v875'"); open(P, 'w', encoding='utf-8').write(s)
print('v875 ok')
