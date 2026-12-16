# v1.09 PO_CHIP (Neil 15 Dec, on v1.08's playoff result card: "Maybe chip could say it? Like in the hole flyover", then
# "Needs some margin above the buttons but looks good"): the playoff hole's result card has Chip say what happened, in
# the fly-over card's Chip strip (his face, "Chip · TPTV", the line typed out with the sentence pauses and his mouth
# moving), with more room above the buttons; and the line under the score word reads "Playoff · Hole 1 · the 9th".
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'
edit(SJ, "o = { k: S.live ? S.live.k : 0, kind: '', txt: '' };", "o = { k: S.live ? S.live.k : 0, kind: '', txt: '', h }; /* (v1.09: h, for the card's line) */")
edit(SJ, 'const el = el0 || document.createElement(\'div\'); el.className = \'seaPoL\'; el.innerHTML = `<b class="sea-dsp">Playoff</b>${esc(o.txt)}`; B.before(el);',
 'const el = el0 || document.createElement(\'div\'); el.className = \'seaPoL\'; if (el._t !== o.txt) { el._t = o.txt; el.innerHTML = `<div class="pc-f">${rig(\'chip\', 38, \'listen\', { head: true })}</div><div class="pc-t"><div class="sea-dsp pc-n">Chip · TPTV</div><p class="pc-l"></p></div>`; poType(el, o.txt); } B.before(el); /* v1.09 PO_CHIP: Chip says it */\n'
 '  { const sb = rs.querySelector(\'#resSub\'); if (sb) sb.textContent = `Playoff · Hole ${o.h || Math.max(1, (S.f.pl.h || 1) - (o.kind === \'tie\' ? 1 : 0))} · ${poThe()}`; } /* v1.09: the line under the score word */')
edit(SJ, "function poEnd() {",
 "let poRAF = 0; function poType(el, t) { cancelAnimationFrame(poRAF); const p = el.querySelector('.pc-l'), sv = el.querySelector('.pc-f svg'), talk = on => { if (sv) sv.setAttribute('class', `tpr tp-live tp-${on ? 'always' : 'listen'} rig-chip`); }; if (!p) return; if (!SEA_TYPE) { p.textContent = t; return; } p.innerHTML = '<span></span><span style=\"opacity:0\"></span>'; const a = p.firstChild, b = p.lastChild; b.textContent = t; talk(true); const t0 = performance.now(), clk = typeClock(t); let n = 0, pz0 = false;\n"
 "  const step = now => { if (!p.isConnected) return; const k = clk(now - t0); if (TYPE_PAUSE && TYPE_PAUSE.mouth) { const pz = typePaused(t, now - t0); if (pz !== pz0) { pz0 = pz; talk(!pz); } } if (k !== n) { n = k; a.textContent = t.slice(0, n); b.textContent = t.slice(n); } if (n < t.length) poRAF = requestAnimationFrame(step); else talk(false); }; poRAF = requestAnimationFrame(step); } /* v1.09 PO_CHIP: Chip's line types out on the card (as his fly-over line) */\n"
 "function poEnd() {")
edit(SJ, "#result .seaPoL{margin:10px 0 2px;padding:7px 11px 6px;background:#1d2a1a;color:#fffaf0;border-radius:12px;font:17px/1.2 var(--font-hand,'Patrick Hand',system-ui);text-align:left}",
 "#result .seaPoL{margin:10px 0 12px;padding:8px 11px 9px;background:#1d2a1a;color:#fffaf0;border-radius:12px;font:16px/1.15 var(--font-hand,'Patrick Hand',system-ui);text-align:left;display:flex;align-items:center;gap:9px}"
 "#result .seaPoL .pc-f{flex:none;width:42px;height:42px;border-radius:50%;background:#bfe6ff;border:2.5px solid #ffd23f;overflow:hidden;box-sizing:border-box;display:flex;align-items:center;justify-content:center}#result .seaPoL .pc-t{min-width:0;flex:1}#result .seaPoL .pc-n{font-size:11px;line-height:1;letter-spacing:.03em;color:#ffd23f;margin-bottom:3px}#result .seaPoL .pc-l{margin:0} /* v1.09 PO_CHIP: the fly-over's Chip strip */")
H = R / 'src/index.html'; H.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.09'", H.read_text()))
print('v1_09_po_chip: ok')
