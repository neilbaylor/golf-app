"""v987 (Neil 13 Dec): a short TPTV intro before the booth (about 1.6 s, time for the music to change): the TPTV plate pops in
on the event's colour with a Live tag and the day, then the card wipes away to Chip and Fern, who start talking after it.
A tap skips it. SEA_TVI = null: as v986."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "  onPop = () => { speak(lines, 0); autoLine(); }; root._lines = lines; root._li = 0; root._day = day;\n  return `<div class=\"sea-scr sea-booth\">",
 "  onPop = () => { const go = () => { if (root._lines !== lines) return; speak(lines, 0); autoLine(); }; if (!SEA_TVI || matchMedia('(prefers-reduced-motion: reduce)').matches) return go(); const tv = root.querySelector('.sea-booth .sea-tvi'), done = () => { clearTimeout(tvTO); if (tv && tv.isConnected && !tv.classList.contains('out')) { tv.classList.add('out'); setTimeout(() => tv.remove(), 420); go(); } }; if (tv) tv.addEventListener('pointerdown', done, { once: true }); tvTO = setTimeout(done, SEA_TVI.ms); }; root._lines = lines; root._li = 0; root._day = day; /* (v987 SEA_TVI: the TPTV intro first; they talk after it) */\n"
 "  return `<div class=\"sea-scr sea-booth\">${SEA_TVI && !matchMedia('(prefers-reduced-motion: reduce)').matches ? `<div class=\"sea-tvi\" style=\"--ec:${e.col}\" aria-hidden=\"true\"><div class=\"tvb\"></div><div class=\"sea-dsp tvl\">TPTV</div><div class=\"tvs\"><span class=\"sea-dsp sea-live\"><i></i>Live</span><span class=\"sea-dsp tvd\">${esc(e.name)} · Day ${day}</span></div></div>` : ''}")
edit(P, "function scrBooth(day) {", "const SEA_TVI = { ms: 1600 }; let tvTO = 0; /* v987 (Neil 13 Dec): the TPTV intro before the booth (ms on screen). null = as v986 */\nfunction scrBooth(day) {")
edit(P, "#season .sea-plq{position:absolute;",
 "#season .sea-tvi{position:absolute;inset:0;z-index:20;background:#1d2a1a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;overflow:hidden;transition:clip-path .4s cubic-bezier(.6,0,.4,1);clip-path:inset(0 0 0 0)}#season .sea-tvi.out{clip-path:inset(0 0 100% 0)}"
 "#season .sea-tvi .tvb{position:absolute;left:-10%;right:-10%;top:50%;height:184px;margin-top:-92px;background:var(--ec);transform:rotate(-4deg) scaleX(0);animation:tviBar .45s cubic-bezier(.3,1.2,.5,1) .05s forwards;border-block:4px solid #fffaf0}"
 "#season .sea-tvi .tvl{position:relative;font-size:64px;line-height:1;background:#ffd23f;color:#1d2a1a;border:5px solid #1d2a1a;border-radius:16px;padding:16px 28px 6px;box-shadow:5px 7px 0 #000;transform:rotate(-3deg) scale(0);animation:tviPop .5s cubic-bezier(.3,1.5,.5,1) .2s forwards}"
 "#season .sea-tvi .tvs{position:relative;display:flex;align-items:center;gap:10px;opacity:0;animation:tviIn .35s ease-out .55s forwards}#season .sea-tvi .tvd{color:#fffaf0;font-size:15px;letter-spacing:.03em}"
 "@keyframes tviBar{to{transform:rotate(-4deg) scaleX(1)}}@keyframes tviPop{to{transform:rotate(-3deg) scale(1)}}@keyframes tviIn{from{opacity:0;translate:0 8px}to{opacity:1;translate:0 0}} /* v987: the TPTV intro */"
 "#season .sea-plq{position:absolute;")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v987'", h))
edit(P, "function showScr(h) { mount(); clearTimeout(talkTO); clearTimeout(lineTO);", "function showScr(h) { mount(); clearTimeout(talkTO); clearTimeout(lineTO); clearTimeout(tvTO);")
