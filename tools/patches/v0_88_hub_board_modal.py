# v0.84 HUB_BOARD (Neil 15 Dec: "Clicking a non disabled course card here should show the leaderboard. Pop it in a
# modal with our normal transition and allow it to be tossed to close."): on the Tour hub, a played event's card and the
# current event's card once its Day 1 is in open that event's leaderboard in a card over the hub: the board screen's
# table (.sea-tab / .sea-lb), the event's colour around it, the records board's pop-in (drop .45s), thrown away to close
# (REC.fling, as TOSS_SHEETS / TOSS_ROUND), or the X, or a tap on the dim backdrop.
# Past boards: S.res kept only your own row, the winner and the winner's total. settle() now also keeps the final board
# (S.res[ev].lb: [golfer, D1, D2, total, place] per golfer, ~300 bytes an event; S.res is cleared each season) and
# po when a playoff decided it. The event just finished is filled in from S.f when the hub or the next field comes up
# (S.f still holds it until the next event's field is drawn). Older events of a career that's under way have no board:
# their card opens the winner and your row (D1/D2/total) with a note. Upcoming events and the current one before Day 1
# (nothing to rank yet) stay as they are. HUB_BOARD = null: as v0.83.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SJ = R / 'src/js/season.js'

# settle keeps the final board
edit(SJ, "winner: R[0].w, wtot: R[0].tot };\n  S.f.paid = true; save(); }",
     "winner: R[0].w, wtot: R[0].tot };\n  if (HUB_BOARD) lbKeep(R); /* (v0.84 HUB_BOARD: and the final board) */ S.f.paid = true; save(); }")
# the event just finished, from S.f, before the next field replaces it
edit(SJ, "function newField() {\n  const e = ev(),",
     "function newField() { lbBack(); /* (v0.84 HUB_BOARD) */\n  const e = ev(),")
edit(SJ, "function scrHub() {\n  const M = moneyRows(),",
     "function scrHub() { lbBack(); /* (v0.84 HUB_BOARD) */\n  const M = moneyRows(),")
# the hub's cards: the ones with a board open it
edit(SJ, "return `<div class=\"${cls}\">${crestEl(e.cid, 'var(--crest)')}",
     "const tap = lbTap(i); /* v0.84 HUB_BOARD */ return `<div class=\"${cls}${tap ? ' tap' : ''}\"${tap ? ` data-go=\"evlb\" data-v=\"${i}\" role=\"button\" tabindex=\"0\" aria-haspopup=\"dialog\"` : ''}>${crestEl(e.cid, 'var(--crest)')}")

# the flag, the board data, the modal
edit(SJ, "const DAY1_HUB = true;",
     r"""const HUB_BOARD = { keep: true }; /* v0.84 HUB_BOARD (Neil 15 Dec: "Clicking a non disabled course card here should show the leaderboard. Pop it in a modal with our normal transition and allow it to be tossed to close"): a played event's hub card, and the current one's once Day 1 is in, open its board in a card over the hub (the board screen's table; the records board's pop-in; thrown away, the X or the backdrop closes it). settle keeps the final board in S.res[ev].lb ([golfer, D1, D2, total, place]); events settled before v0.84 show the winner and your row. null = as v0.83 */
function lbKeep(R) { const x = S.res[S.f.ev]; if (!x) return; x.lb = R.map(r => [r.w, r.d1, r.today, r.tot, r.lbl]); if (R[0].playoff) x.po = 1; } /* HUB_BOARD: the final board, small */
function lbBack() { try { if (HUB_BOARD && S && S.f && S.f.paid && S.res[S.f.ev] && !S.res[S.f.ev].lb) { lbKeep(finalBoard()); save(); } } catch (e) {} } /* HUB_BOARD: the event just finished (settled before v0.84) is still in S.f until the next field */
const lbTap = i => !!(HUB_BOARD && S && (S.res[i] || (i === S.ev && S.f && S.f.ev === i && S.f.me[0] != null))); /* HUB_BOARD: played, or Day 1 in (before Day 1 there's nothing to rank) */
function lbData(i) { const e = EV[i], r = S.res[i];
  if (!r) { const F = S.f; return { e, par: F.par, sub: `After Day 1 of 2 · Chip Thinks ${tp(F.guess)} Wins`, rows: board(1, F.n, F.me[0]).map(x => ({ w: x.w, me: !!x.me, lbl: x.lbl, d1: x.today, d2: null, tot: x.tot })) }; } /* (scrBoard's Day 1 board) */
  const par = parOf(e.cid), won = r.pos === 1, sub = `Final · ${won ? 'You Won' + (r.po ? ' in a Playoff' : '') : 'You Finished ' + (String(r.lbl).startsWith('T') ? 'T' + r.pos : ord(r.pos))}${r.pay ? ' · ' + usdK(r.pay) : ''}`;
  if (r.lb) return { e, par, sub, rows: r.lb.map(a => ({ w: a[0], me: a[0] === S.who, d1: a[1], d2: a[2], tot: a[3], lbl: a[4] })) };
  const me = { w: S.who, me: true, lbl: r.lbl, d1: r.d ? r.d[0] : null, d2: r.d ? r.d[1] : null, tot: r.tot }; /* (before v0.84: the winner and you) */
  return { e, par, sub, part: true, gap: !won && r.pos > 2, rows: won || !r.winner ? [me] : [{ w: r.winner, me: false, lbl: '1', d1: null, d2: null, tot: r.wtot }, me] }; }
const lbmRow = (r, par) => `<div class="sea-lb${r.me ? ' me' : ''}"><span class="p">${r.lbl}</span><img src="${face(r.w)}" alt=""><b>${esc(nm(r.w))}${r.me ? ' <small>You</small>' : ''}</b>${[r.d1, r.d2].map(d => d == null ? '<span class="n" style="opacity:.35">–</span>' : `<span class="n">${par + d}</span>`).join('')}<span class="t${r.tot < 0 ? ' u' : ''}">${tp(r.tot)}</span></div>`; /* (lbRows' row) */
function lbOpen(i) { if (!lbTap(i)) return; closeModal(); const D = lbData(i), e = D.e, m = document.createElement('div'); m.className = 'sea-modal lbm';
  const rows = D.rows.map((r, k) => (D.gap && k === 1 ? '<div class="sea-lb lbgap" aria-hidden="true"><span class="p">⋯</span></div>' : '') + lbmRow(r, D.par)).join('');
  m.innerHTML = `<div class="sea-lbm" style="--ec:${e.col}" role="dialog" aria-modal="true" aria-labelledby="seaLbT"><div class="sea-bhd">${crestEl(e.cid, 44)}<div style="flex:1;min-width:0"><div class="sea-dsp" id="seaLbT" style="font-size:19px;line-height:1;padding-top:2px">${esc(e.name)}</div><div class="sea-lbs">${D.sub}</div></div><button type="button" class="sea-lbx" data-go="lbx" aria-label="Close"><svg viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14"/></svg></button></div>`
    + `<div class="sea-tab"><div class="sea-lb hd sea-dsp"><span style="text-align:center">Pos</span><span></span><span>Golfer</span><span style="text-align:center">D1</span><span style="text-align:center">D2</span><span style="text-align:right">Tot</span></div>${rows}</div>${D.part ? '<div class="sea-lbn">The full leaderboard is kept from your next event on</div>' : ''}</div>`;
  root.appendChild(m); m.addEventListener('click', ev => { if (ev.target === m) lbClose(); });
  const c = m.firstChild; c.addEventListener('transitionrun', () => { if (c.style.opacity === '0') m.classList.add('out'); }); /* (a throw: the backdrop fades as the card flies) */
  if (!root._lbFl && typeof REC !== 'undefined' && REC.fling) { root._lbFl = true; REC.fling(root, () => root.querySelector('.sea-modal.lbm .sea-lbm'), () => { lbClose(); return 'keep'; }); } } /* (the game's card toss: flung away closes it, a short drag springs back) */
function lbClose() { const m = root && root.querySelector('.sea-modal.lbm'); if (!m || m._gone) return; m._gone = true; m.classList.add('out'); setTimeout(() => m.remove(), 200); }
const DAY1_HUB = true;""")
edit(SJ, "ACT.payday = () => showScr(scrPayday());",
     "ACT.payday = () => showScr(scrPayday());\nACT.evlb = v => lbOpen(+v); ACT.lbx = () => lbClose(); /* v0.84 HUB_BOARD */")

# the look
edit(SJ, "#season .sea-cb{display:flex;gap:10px;justify-content:flex-end;margin-top:4px}",
     "#season .sea-cb{display:flex;gap:10px;justify-content:flex-end;margin-top:4px}\n"
     "#season .sea-ev.tap{cursor:pointer}#season .sea-ev.tap:active{transform:translate(0,2px);box-shadow:1px 2px 0 #1d2a1a}#season .sea-ev.next.tap:active{box-shadow:0 0 0 3px #1d2a1a,2px 3px 0 3px #1d2a1a} /* v0.84 HUB_BOARD */\n"
     "#season .sea-modal.lbm{transition:opacity .2s}#season .sea-modal.lbm.out{opacity:0;pointer-events:none}\n"
     "#season .sea-lbm{width:min(360px,100%);max-height:calc(100% - 24px);box-sizing:border-box;background:var(--ec,#1f6b3a);color:#fffaf0;border:4px solid #1d2a1a;border-radius:20px 16px 22px 15px;box-shadow:5px 7px 0 #1d2a1a;padding:12px;display:flex;flex-direction:column;gap:10px;transform:rotate(-.6deg);animation:drop .45s cubic-bezier(.3,1.6,.5,1);touch-action:none}\n"
     "#season .sea-lbm .sea-bhd{display:flex;align-items:center;gap:10px}#season .sea-lbs{font-size:15px;line-height:1.1;opacity:.85;margin-top:2px}\n"
     "#season .sea-lbx{width:40px;height:40px;border-radius:50%;border:2.5px solid #1d2a1a;background:#fffaf0;color:#1d2a1a;display:grid;place-items:center;padding:0;flex:none;box-shadow:2px 3px 0 #1d2a1a;cursor:pointer}#season .sea-lbx svg{width:15px;height:15px}#season .sea-lbx:active{transform:translate(0,2px);box-shadow:1px 1px 0 #1d2a1a}\n"
     "#season .sea-lbm .sea-tab{border-width:3px;border-radius:14px;box-shadow:3px 4px 0 #1d2a1a;color:#1d2a1a}#season .sea-lbm .sea-lb{height:min(var(--row),32px)}#season .sea-lbm .sea-lb.lbgap{height:18px;line-height:1}\n"
     "#season .sea-lbn{font-size:14px;line-height:1.15;opacity:.85;text-align:center}\n"
     "@media (prefers-reduced-motion:reduce){#season .sea-lbm{animation:none}}")

p = R / 'src/index.html'; h = p.read_text(); p.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.88'", h))
print('v0_88_hub_board_modal: ok')
