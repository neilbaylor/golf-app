"""v986 (Neil 13 Dec: "I was able to get more than 10 chars" in the tour's name box): iPhone Safari lets predictive text /
autocorrect insert past an input's maxlength. MAXLEN_HOLD: any text box with a maxlength is cut back to it (in characters,
emoji-safe) on every input and when a composition ends (tour name, course record name, room code)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'
s = H.read_text()
a = " var DBLTAP_GUARD = { ms: 500, px: 60 };"
b = (" var MAXLEN_HOLD = true; /* v986 (Neil 13 Dec): iPhone predictive text can insert past maxlength: cut back to it on input and compositionend. false = as v985 */"
     " if (MAXLEN_HOLD) { var cut = function (e) { var t = e.target; if (!t || t.tagName !== 'INPUT' || !(t.maxLength > 0) || e.isComposing) return; var ch = Array.from(t.value); if (ch.length > t.maxLength) t.value = ch.slice(0, t.maxLength).join(''); }; document.addEventListener('input', cut, true); document.addEventListener('compositionend', cut, true); }"
     " var DBLTAP_GUARD = { ms: 500, px: 60 };")
if 'var MAXLEN_HOLD = true;' not in s:
    assert s.count(a) == 1; s = s.replace(a, b)
s = re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v986'", s); H.write_text(s)
