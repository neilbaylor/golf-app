"""v961 (Neil 13 Dec): Chip's fly-over line knows how far into the event it is (early day 1 is
never "needs a run of birdies"), with a few lines for each spot, picked by hole so it holds still.
Also: TPTV ticker updates off (TPTV_ON false) and its blip removed (SND_TPTV and SND.tptv gone)."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
P = R / 'src/js/season.js'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))
s = P.read_text()
NEW = r"""function chipSays(R) { const me = R.find(r => r.me), back = me.tot - R[0].tot, h = (HOLES || [])[HOLE_N - 1] || HOLE, par = h && h.par, N = S.name; /* v961 (Neil 13 Dec): the line fits how far in it is */
  if (myToday().m === 0) return S.live.day === 1 ? `Here we go! The first tee at ${theEv(ev(S.live.ev))}.` : me.pos === 1 ? (R[1] && R[1].tot === me.tot ? `${N} starts Day 2 tied for the lead.` : `${N} starts Day 2 in front. Let's see if they hold on.`) : `${N} starts Day 2 ${back} back.`;
  const n = S.f.n, done = (S.live.day - 1) * n + myToday().m, fr = done / (2 * n), pick = a => a[(HOLE_N + S.live.day * 3) % a.length], stage = fr < .35 ? 0 : fr < .7 ? 1 : 2, left = n - myToday().m;
  if (me.pos === 1 && R[1] && R[1].tot > me.tot) { const k = R[1].tot - me.tot; return pick([[`${N} leads by ${k}. Early days, though.`, `Nice start. ${N} is ${k} clear.`, `${N} out front by ${k}. Long way to go.`], [`${N} leads by ${k}. Can they keep it rolling?`, `${k} clear at the turn of the event. Keep the foot down.`, `${N} by ${k}. The field needs to make a move.`], [`${N} leads by ${k}. Can they close it out?`, `${k} clear with the finish in sight.`, `${N} by ${k}. Just keep it in play.`]][stage]); }
  if (me.pos === 1) return pick(stage < 2 ? ['Tied at the top. Plenty of golf left.', `${N} shares the lead. Nice and steady.`] : ['Tied at the top. Every shot counts now.', 'A share of the lead. Somebody has to blink.']);
  if (S.live.day === 2 && left === 1) return back === 1 ? '1 back. A birdie here forces a playoff.' : back === 2 ? (par === 5 ? '2 back. Needs an eagle here to force a playoff.' : '2 back. Needs a miracle on the last.') : `${back} back. One last hole. Finish strong.`;
  if (S.live.day === 2 && left <= 3 && back <= 2) return `${back} back with ${left} to play. Running out of holes.`;
  const ch = par === 5 ? ', and this par 5 is a birdie chance' : par === 3 ? `. ${N} needs to find the green and give themselves a look` : '';
  if (back <= 2) return pick([[`Just ${back} back, and it's early${ch}.`, `${back} back. No need to force anything yet.`, `Right in the mix, ${back} back. Plenty of golf left.`], [`${back} back${ch || '. Plenty of golf left'}.`, `Right in the mix, ${back} back.`, `${back} back. A birdie or two and ${N} is right there.`], [`${back} back${ch || '. Time to make something happen'}.`, `${back} back. ${N} needs a birdie soon.`]][stage]);
  if (back <= 5) return pick([[`${back} back, but there's a lot of golf left.`, `${back} back. Stay patient, the birdies will come.`, `Early days. ${N} has time to chip away.`], [`${back} back. A couple of birdies and we're talking.`, `${back} back. ${N} needs to make a move soon.`], [`${back} back. Needs a run of birdies.`, `${back} back. Has to take some chances now.`]][stage]);
  return pick([[`${back} back. Still early, but ${N} needs to get going.`, 'A slow start. Lots of holes to turn it around.'], [`${back} back. Needs something special.`, `${back} back. Time to take some chances.`], [`${back} back. Time to go for broke.`, `${back} back. Nothing to lose now.`]][stage]); }"""
m = re.search(r"function chipSays\(R\) \{.*?Time to go for broke\.`; \}", s, re.S)
if m and 'v961 (Neil 13 Dec): the line fits' not in s:
    s = s.replace(m.group(0), NEW); P.write_text(s)
assert 'v961 (Neil 13 Dec): the line fits' in P.read_text()
edit(P, "function ticker(before) { /* TPTV:", "const TPTV_ON = false; /* v961 (Neil 13 Dec: one came in as he was about to putt; \"let's just drop tptv updates for now\"). true = as v960 */\nfunction ticker(before) { if (!TPTV_ON) return; /* TPTV:")
_s = P.read_text(); P.write_text(_s.replace(" try { if (typeof SND !== 'undefined' && SND.tptv) SND.tptv(); } catch (e) {} /* (Neil 13 Dec: the broadcast blip, sound_v1_tptv) */", ""))
G = R / 'src/js/gm-shot.js'
_g0 = G.read_text()
if "const SND_TPTV = { v: .5 };" in _g0: G.write_text(_g0.replace("const SND_TPTV = { v: .5 }; /* sound_v1_tptv", "const SND_TPTV = false; /* v961 (Neil 13 Dec: TPTV updates dropped, the blip too; was { v: .5 }) */ /* sound_v1_tptv"))
H = R / 'src/index.html'; h = H.read_text(); H.write_text(re.sub(r"BUILD = 'v9\d\d'", "BUILD = 'v961'", h))
# the blip's code goes too (synthesised, nothing was downloaded for it)
SC = R / 'src/js/gm-scenery.js'; _s = SC.read_text(); _m = re.search(r"\n    tptv\(\) \{ if \(!SND_TPTV .*?/\* sound_v1_tptv: Season's ticker \(three quick rising blips\) \*/", _s)
if _m: SC.write_text(_s.replace(_m.group(0), ''))
_g = G.read_text(); _m = re.search(r"const SND_TPTV = false; /\* v961[^\n]*\n", _g)
if _m: G.write_text(_g.replace(_m.group(0), ''))
