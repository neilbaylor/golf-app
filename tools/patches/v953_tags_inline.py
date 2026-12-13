"""v953 (Neil 13 Dec): the hub's UP NEXT / MAJOR tags sit inside their tile, in front of the
course name, so they never cover the You tile above."""
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, """return `<div class="${cls}">${next ? '<span class="sea-tag">Up Next</span>' : e.major && !r ? '<span class="sea-tag maj">Major</span>' : ''}${crestEl(e.cid, 'var(--crest)')}<div class="sea-evt"><div class="sea-dsp sea-evn">${esc(e.name)}</div><div class="sea-sub">${sub}</div></div>""",
 """return `<div class="${cls}">${crestEl(e.cid, 'var(--crest)')}<div class="sea-evt"><div class="sea-dsp sea-evn">${esc(e.name)}</div><div class="sea-sub">${next ? '<span class="sea-tag">Up Next</span>' : e.major && !r ? '<span class="sea-tag maj">Major</span>' : ''}${sub}</div></div>""")
edit(P, "#season .sea-tag.maj{background:#1f6b3a;color:#ffd23f}",
 "#season .sea-tag.maj{background:#1f6b3a;color:#ffd23f}#season .sea-ev .sea-tag,#season .sea-ev .sea-tag[class]{position:relative;left:auto;top:-1px;display:inline-block;vertical-align:middle;margin-right:7px;font-size:11px;padding:3px 6px 0;border-width:2px;transform:rotate(-2deg);box-shadow:1.5px 2px 0 #1d2a1a;-webkit-text-stroke:0;opacity:1}#season .sea-ev.next,#season .sea-ev.major:not(.played){padding-top:9px}@media (max-height:720px){#season .sea-ev.next,#season .sea-ev.major:not(.played){padding-top:5px}} /* v953: the tags inside the tile, before the course name */")
