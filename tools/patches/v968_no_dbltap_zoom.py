"""v968 (Neil 13 Dec, iPhone: a double tap zoomed the page): NO_ZOOM_TA's touch-action pan-x pan-y was only on html and
body, but touch-action reaches a touch only through the element's ancestors up to the nearest scroll container, and the
game's layers (#app and its overflow:hidden boxes) are scroll containers, so their insides fell back to auto (double-tap
zoom on). Now every element gets pan-x pan-y at zero specificity (:where), so any element's own touch-action (the canvas's
none, a list's pan-y) still wins."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'
s = H.read_text()
a = "st.textContent = 'html,body{touch-action:pan-x pan-y}';"
b = "st.textContent = ':where(html,body,body *){touch-action:pan-x pan-y}'; /* (v968: every element, zero specificity: touch-action only reaches down to the nearest scroll container) */"
if b not in s:
    assert s.count(a) == 1; s = s.replace(a, b)
s = re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v968'", s); H.write_text(s)
