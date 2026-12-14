"""v999 (Neil 13 Dec, option C): the rotate-to-portrait screen on club green (the tour hub's diagonal mown stripes) with its
phone and words on a tilted cream card (was plain paper)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'src/index.html'
s = H.read_text()
m = re.search(r"html\.rotOn #rotO\{[^}]*\}", s)
assert m
add = "html.rotOn #rotO{background:repeating-linear-gradient(135deg,#246f3e 0 26px,#20663a 26px 52px)}#rotO .rt{background:#fffaf0;border:4px solid #1d2a1a;border-radius:20px 16px 22px 15px;padding:14px 24px 14px 16px;box-shadow:5px 7px 0 #1d2a1a;transform:rotate(-1.5deg)} /* v999 (Neil 13 Dec, option C): club green with the message on a cream card */"
if 'v999 (Neil 13 Dec, option C)' not in s:
    s = s.replace(m.group(0), m.group(0) + add, 1)
s = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v999'", s); H.write_text(s)
