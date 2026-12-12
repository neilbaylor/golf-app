# v922 (Neil 12 Dec 18:35, "lets just not show anyone's chat while [the] shared modal is up"): MP_CARD_NOCHAT - while the shared Hole done card is
# up (#app.mpCardUp), the chat panel, the chat button and every chat bubble / typing dots are hidden for everyone; they come back with the next hole.
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'index.html'; s = f.read_text()
old = "#app.mpCardUp #bottom{transform:translateY(135%);pointer-events:none}"; assert s.count(old) == 1
s = s.replace(old, old + "#app.mpCardUp :is(#mpPanel,#mpChatBtn,.mpBub){opacity:0!important;pointer-events:none!important} /* MP_CARD_NOCHAT (v922): no chat while the shared card is up */")
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
