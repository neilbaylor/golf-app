#!/usr/bin/env python3
r"""v3.95 (Neil 29 Dec 23:20: yes to the tour list; "be very careful when fixing"): the tour's bugs from the 29 Dec bug hunt, season.js. Each reproduced on v3.94 first. None changes a score.
1. FERN_LAST: after the last event Fern (and your answers) no longer talk of next week, the next one or plenty of season left.
2. PAY_FIRST: the first payday said 'Down From 1st' (everyone is level at $0 before it): it says First Event.
3. PO_AGAIN: the playoff's 'still level' card said the others 'made double the 18th again'; it reads as the booth does: Back to the 18th, and X made par.
4. CARD_RELOAD: a reload on the tour's round card came back on the last hole; it goes on to the tour's board, as Continue does (the score was already in).
5. TEE_ONCE: a second tap on Tee Off started the day twice, and the front / back nine pick was lost.
6. CHIP_STILL: 'still' (and no change, holds on ...) only when it was so before the hole. Day 2's opening names everyone who shares the lead, and he doesn't still think a score wins it that somebody already has.
7. HUB_NAME: a long name on the tour's main screen shrinks to fit beside the money.
8. Playoff faces in the golfers' own soft colours, you in blue (Neil 29 Dec 23:20), as the leaderboards since v3.85.
9. The Peach's card says The Last Major (there are two since v2.07); 'plays tougher every year' only while it does (to season 5). Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(H, 'src/js/season.js'); s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:100]); s = s.replace(a, b)
if 'FERN_LAST' not in s:
    # 1
    rep("function fill(t, R, mine) { const e =", "const lastTalk = t => t.replace(/On to the next one/, 'On to next season').replace(/Plenty of season left/, 'See you next season').replace(/Next week\\'s a new week/, 'Next season\\'s a fresh start').replace(/Next event\\./, 'Next season.').replace(/Next week/, 'Next season').replace(/next week/, 'next season'); /* FERN_LAST: after the last event there's no next week */\nfunction fill(t, R, mine) { if (lastEv(S.f.ev)) t = lastTalk(t); const e =")
    # 2
    rep("prev = S.f.mpos0 || pos, up = prev - pos;", "first = S.res.filter(Boolean).length <= 1, prev = first ? pos : S.f.mpos0 || pos, up = prev - pos; /* PAY_FIRST: nobody has a place before the first cheque */")
    rep(": pos === 1 ? 'On Top' : 'Holding'}</div>", ": pos === 1 ? 'On Top' : first ? 'First Event' : 'Holding'}</div>")
    # 3
    rep("${poMade(P.alive, 4)} ${poThe()} again: you need ${poW(poBest(), 2)}.`;", "Back to ${poThe()}, and ${poMade(P.alive, 3)}. You need ${poW(poBest(), 2)}.`; /* PO_AGAIN: (the others' scores on the next hole) */")
    # 4
    rep("if (S && S.live && !S.live.done) { let tok = null;", "if (S && S.live && S.live.done) { let tok = null; try { tok = sessionStorage.getItem('tp_season_round'); } catch (e) {} if (tok !== String(S.live.at)) endLive(true); else { S.live.started = false; const t0 = Date.now(), iv = setInterval(() => { if (!S || !S.live) return clearInterval(iv); const bt = document.getElementById('boot'); if (typeof BOOT !== 'undefined' && !BOOT.on) { clearInterval(iv); S.live.started = true; try { QUIT.home(); } catch (e) { console.error(e); endLive(true); } } else if (Date.now() - t0 > 90000 || (typeof MENU !== 'undefined' && MENU.on && BOOT.on && bt && !bt.hidden && bt.classList.contains('home') && !document.getElementById('intro'))) { clearInterval(iv); endLive(true); } }, 400); } } /* CARD_RELOAD: a reload on the round card: the day is in; home, and the tour's board comes up as after Continue */ else if (S && S.live && !S.live.done) { let tok = null;")
    # 5
    rep("function play(day) { const po = day === 'po';", "const teeing2 = () => !!(S && S.live && !S.live.started && !S.live.done && Date.now() - S.live.at < 8000 && Date.now() >= S.live.at); /* TEE_ONCE: a second tap while the first is teeing off */\nfunction play(day) { if (teeing2()) return; const po = day === 'po';")
    # 6
    rep("ok = []; T.forEach((f, i) => { if (u.includes(i)) return; const t = f(e.x); if (t && t.length <= max) ok.push([i, t]); });", "ok = []; T.forEach((f, i) => { if (u.includes(i)) return; const t = f(e.x); if (t && t.length <= max && !(e.x.held === false && CHIP_STILL.test(t))) ok.push([i, t]); });")
    rep("function chipPick(e, M, max) {", "const CHIP_STILL = /\\bstill\\b|no change|nothing changes|holds on|won't let go|nobody's |keeping everyone/i; /* CHIP_STILL: words that say it was so before (x.held false: it wasn't) */\nfunction chipPick(e, M, max) {")
    rep("add('y_lead', 34, { k: R1[1].tot - me1.tot, B: nm(R1[1].w) });", "add('y_lead', 34, { k: R1[1].tot - me1.tot, B: nm(R1[1].w), held: R0[0].me && R0[1].tot > R0[0].tot });")
    rep("function chipTag(R1, named) {", "function chipTag(R1, named, R0) {")
    rep("(named ? [`${N} leads by ${R1[1].tot - me.tot}.`, `${N} is still ${R1[1].tot - me.tot} clear.`] : [`Still ${R1[1].tot - me.tot} clear.`, `${R1[1].tot - me.tot} clear of ${nm(R1[1].w)}.`])", "(named ? [`${N} leads by ${R1[1].tot - me.tot}.`, `${N} is still ${R1[1].tot - me.tot} clear.`] : [`Still ${R1[1].tot - me.tot} clear.`, `${R1[1].tot - me.tot} clear of ${nm(R1[1].w)}.`]).filter(t => !/still/i.test(t) || (R0[0].me && R0[1].tot > R0[0].tot))")
    rep("chipTag(R1, false)", "chipTag(R1, false, R0)"); rep("chipTag(R1, true)", "chipTag(R1, true, R0)", 2)
    rep("quietOk = qe && !twice(w => w === qe.w); /*", "quietOk = qe && !twice(w => w === qe.w), t0 = R0.filter(r => r.tot === R0[0].tot); if (qe) qe.x.held = qe.k === 'quiet' ? t0.length === 1 && t0[0].w === L1.w : qe.k === 'qtie' ? t0.some(r => r.me) && t0.some(r => r.w === ch.w) : qe.k === 'qchase' ? t0.length === 1 && t0[0].me && R0.find(r => !r.me).w === ch.w : t0.length === top.length && top.every(r => t0.some(q => q.w === r.w)); /* CHIP_STILL */ /*")
    rep("qe.k === 'quiet' ? `${nm(L1.w)} still leads ${chAt(L1.tot)}.` : qe.k === 'qchase' ? `${qe.x.W} is ${qe.x.k} back.` : 'Still tied at the top.'", "qe.k === 'quiet' ? `${nm(L1.w)} ${qe.x.held ? 'still leads' : 'leads'} ${chAt(L1.tot)}.` : qe.k === 'qchase' ? `${qe.x.W} is ${qe.x.k} back.` : qe.x.held || qe.k !== 'qtop' ? 'Still tied at the top.' : qe.x.k === 2 ? `${qe.x.W} and ${qe.x.O} share the lead, ${chAt(L1.tot)}.` : `${chCap(chN(qe.x.k))} golfers share the lead, ${chAt(L1.tot)}.`")
    rep("${lead.me ? `${S.name} leads at ${tp(lead.tot)}.` : `${nm(lead.w)} leads at ${tp(lead.tot)}.`}", "${ld.length > 3 ? `${cap1(cnt(ld.length))} golfers share the lead at ${tp(lead.tot)}.` : ld.length > 1 ? `${poNames(ld)} share the lead at ${tp(lead.tot)}.` : `${nm(lead.w)} leads at ${tp(lead.tot)}.`}")
    rep("mine = R.find(r => r.me), back = mine.tot - lead.tot;\n    L.push({ s: 'chip', t: `Day 2", "mine = R.find(r => r.me), back = mine.tot - lead.tot, ld = R.filter(r => r.tot === lead.tot).sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0)).map(r => r.w), cnt = n => ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n), cap1 = t => t[0].toUpperCase() + t.slice(1); /* (you first) */\n    L.push({ s: 'chip', t: `Day 2")
    rep("mine.pos === 1 ? `${S.name} has the lead${R.filter(r => r.tot === lead.tot).length > 1 ? ', but it\\'s shared' : ''}. Can", "mine.pos === 1 ? `${S.name} has ${ld.length > 1 ? 'a share of the lead' : 'the lead'}. Can")
    rep("I still think ${tp(g)} wins it. Here we go!`", "${lead.tot <= g ? `I said ${tp(g)} wins it. It'll take more than that now.` : `I still think ${tp(g)} wins it.`} Here we go!`")
    # 7
    rep('<span class="sea-dsp" style="font-size:22px;line-height:1">${esc(S.name)}', '<span class="sea-dsp sea-hnm" style="font-size:22px;line-height:1">${esc(S.name)}')
    rep("#season .sea-mel{flex:1;", "#season .sea-hnm{white-space:nowrap}\n#season .sea-mel{flex:1;")
    rep("function fitBtn() {", "function fitName(sc) { try { const e = sc.querySelector('.sea-hnm'); if (!e) return; if (e.style.fontSize !== '22px') e.style.fontSize = '22px'; const w = e.clientWidth, t = e.scrollWidth; if (w > 20 && t > w) e.style.fontSize = Math.max(12, Math.floor(44 * (w - 1) / t) / 2) + 'px'; } catch (er) {} } /* HUB_NAME: 22 px, or as much smaller as the room asks */\nfunction fitBtn() {")
    rep("function fitRoom(sc) { const L =", "function fitRoom(sc) { fitName(sc); const L =")
    # 8
    rep('<span class="fw"><img src="${face(w)}" alt="">', '<span class="fw"><img src="${listFace(w, w === S.who)}" alt="">')
    rep('<div class="${cls} po${x}"><img src="${face(w)}" alt="">', '<div class="${cls} po${x}"><img src="${listFace(w, w === S.who)}" alt="">')
    # 9
    rep('<div class="sea-dsp sea-maj">The Major</div>', '<div class="sea-dsp sea-maj">${EV.length > 5 ? \'The Last Major\' : \'The Major\'}</div>')
    rep("S.season > 1 && S.ev === 0 ? `The tour plays tougher", "S.season > 1 && S.season < 6 && S.ev === 0 ? `The tour plays tougher")
    open(P, 'w', encoding='utf-8').write(s)
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.95: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v3.95'"))
