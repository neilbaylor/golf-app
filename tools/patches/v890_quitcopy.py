# v890 (Neil 12 Dec 09:12, "Get rid of your score on this hole won't be kept from Quit modal"): the Quit this round? card is the title and its buttons
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
old = "<b id=\"quitT\">Quit this round?</b><p>Your score on this hole won't be kept.</p><div class=\"qb\">"
assert s.count(old) == 1
s = s.replace(old, "<b id=\"quitT\">Quit this round?</b><div class=\"qb\">")
old = "#quitUI .qb{display:flex;gap:10px}"
assert s.count(old) == 1
s = s.replace(old, "#quitUI .qb{display:flex;gap:10px;margin-top:16px}")
f.write_text(s)
print('quit card copy trimmed')
