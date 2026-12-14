"""v989 (Neil 13 Dec): Fern always asks two questions; three after winning The Peach (the Peach Underwear, a win question,
the season's last). Not winning: two from your finish's set (or the new 'next' pair); at The Peach the second is the
season's last."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
edit(P, "  last: { id: 'ls', q: 'Last event of the season. Any message for the rest of the tour?', a: ['Great playing, everyone. See you next season.', 'Thanks for pushing me all year.', 'Better luck next season, fellas.'] } };",
 "  last: { id: 'ls', q: 'Last event of the season. Any message for the rest of the tour?', a: ['Great playing, everyone. See you next season.', 'Thanks for pushing me all year.', 'Better luck next season, fellas.'] },\n"
 "  next: [ /* v989: a second question when you didn't win */\n"
 "    { id: 'n1', q: 'What are you working on before the next event?', a: ['Putting. Always putting.', 'Distance control with the wedges.', 'Nothing. The game\\'s fine. The course was wrong.'] },\n"
 "    { id: 'n2', q: 'Any words for the fans watching at home?', a: ['Thanks for sticking with me.', 'More birdies coming, I promise.', 'You\\'re watching the next champ.'] }] };")
edit(P, "  if (won) { out.push(S.f.ev === 4 ? QS.peach : mine.playoff ? QS.playoff : careerWins === 1 ? QS.first : fresh(QS.win)); out.push(S.f.ev === 4 ? QS.last : fresh(QS.win2)); }\n  else { let q = fresh(mine.pos <= 5 ? QS.top : mine.pos <= 8 ? QS.mid : QS.low); if (q.id === 't3' && mine.tot === R[0].tot) q = QS.top[0]; out.push(q); }",
 "  if (won) { if (S.f.ev === 4) out.push(QS.peach, mine.playoff ? QS.playoff : careerWins === 1 ? QS.first : fresh(QS.win), QS.last); else out.push(mine.playoff ? QS.playoff : careerWins === 1 ? QS.first : fresh(QS.win), fresh(QS.win2)); } /* (v989: The Peach, three) */\n"
 "  else { const set = mine.pos <= 5 ? QS.top : mine.pos <= 8 ? QS.mid : QS.low, ok = x => !(x.id === 't3' && mine.tot === R[0].tot); let q = fresh(set.filter(ok)); out.push(q); out.push(S.f.ev === 4 ? QS.last : fresh(set.filter(x => x !== q && ok(x)).concat(QS.next))); } /* (v989: always two) */")
edit(P, "/* Fern's interview: after every event. One question, two after a win (The Peach too).", "/* Fern's interview: after every event. Two questions; three after winning The Peach (v989).")
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v989'", h))
