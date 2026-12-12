# v923 (Neil 12 Dec 18:37, "allow that shared modal to be thrown closed ... That would be the same as clicking the button"): MP_CARD_TOSS - the shared
# Hole done card can be thrown away: the same as tapping Next hole (it sends it and the card goes; a short drag springs back). Only while it has a
# Next hole button (the round's final card, Home / Play again, isn't thrown). The card was already centred on the whole screen, with no room kept for
# the chat (Neil 18:37: "no need to make room for that chat").
import re
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
f = R / 'js/gm-mp.js'; s = f.read_text()
old = "    if (MP_CARD_NOHUD) try { const f = () => app.classList.toggle('mpCardUp', !C.hidden);"; assert s.count(old) == 1
s = s.replace(old, "    if (MP_CARD_TOSS) { const nx = () => C.querySelector('.mpcB [data-c=\"next\"]:not([disabled])'); new MutationObserver(() => { if (!C.hidden) { C.style.transition = C.style.transform = C.style.opacity = ''; C.style.touchAction = nx() ? 'none' : ''; } }).observe(C, { attributes: true, attributeFilter: ['hidden'] }); /* (a fresh card: back in place) */\n"
    "      const go = () => { if (typeof REC === 'undefined' || !REC.fling) { setTimeout(go, 400); return; } REC.fling(C, () => (C.hidden || !nx() ? null : C), () => { const b = nx(); if (!b) return; b.click(); C.hidden = true; return 'keep'; }); }; go(); } /* MP_CARD_TOSS (v923): thrown away = Next hole */\n" + old)
old = "const MP_CHAT_COVER = true;"; assert s.count(old) == 1
s = s.replace(old, "const MP_CARD_TOSS = true; /* v923 (Neil 12 Dec 18:37): the shared Hole done card can be thrown away = Next hole. false = as v922 */\n" + old)
f.write_text(s)
f = R / 'index.html'; s = f.read_text(); B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'"); f.write_text(s); print('v' + str(int(B) + 1))
