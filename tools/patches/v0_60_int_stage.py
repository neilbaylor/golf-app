# v0.60 (Neil 15 Dec), Fern's interview set, season.js:
#  INT_CAP ("this is too tall, we never wanna see below her buttons"; his shot is a 440x956 phone, iPhone 16 Pro Max class,
#   where the stage grew to 392 u and the desk cut Fern at her waist): the stage is never taller than u units of the set
#   (u = its width / 385, the characters' scale), the height it has on a 390x844 phone: the desk cuts the two at Fern's
#   second button on every taller screen (430x932, 440x956, the tablet column, desktop); spare height sits below the
#   answers. Shorter screens are as before. null = the stage takes all the height, as v0.59.
#  INT_PLATE ("i think the name could just be higher", "its just placed too low"): the player's name card hangs from
#   just under the desk's lip (it sat at the desk's foot, where the bubble came up over it), a touch smaller; and when
#   new words need more room the bubble comes up over the desk's foot only as far as the card's bottom, the stage
#   giving the rest.
#   null = as v0.59.
# Idempotent.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
SE = 'src/js/season.js'
def edit(p, a, b, done=None):
    f = R / p; s = f.read_text()
    if (done or b) in s: return
    assert s.count(a) == 1, (p, a[:80], s.count(a)); f.write_text(s.replace(a, b, 1))

# the flags, before intFit
edit(SE, "function intFit(sc) {",
r'''const INT_CAP = { u: 333 }; /* v0.60 INT_CAP (Neil 15 Dec: "this is too tall, we never wanna see below her buttons"): the stage at most u units of the set tall (a 390x844 phone's: the desk at Fern's second button), spare height below the answers. null = as v0.59 */
const INT_PLATE = { top: 39, f: 15, fit: 10, min: 11, gap: 4 }; /* v0.60 INT_PLATE (Neil 15 Dec: "i think the name could just be higher to fix this on all devices", "its not cause its long, its just placed too low"): the name card's top top u up from the desk's foot, just under its lip, a little smaller (font f u; only a name over fit letters, which the name box never allows, gets smaller, to min u); the bubble comes up over the desk no higher than gap px under the card. null = as v0.59 */
function intFit(sc) {''')
# the overlap fallback keeps the bubble under the card
edit(SE, "const over = ss.scrollHeight - ss.clientHeight; if (over > 0) { const m = Math.min(over, 36);",
 "const over = ss.scrollHeight - ss.clientHeight; if (over > 0) { const np = INT_PLATE && sc.querySelector('.int-np'), room = np ? Math.max(0, st.getBoundingClientRect().bottom - np.getBoundingClientRect().bottom - INT_PLATE.gap) : 36, m = Math.min(over, 36, room); /* (v0.60 INT_PLATE: never over the name card) */")
# the card: centred on the desk's front, a long name smaller
edit(SE, "plate = `<span class=\"sea-dsp int-np\" style=\"left:${U(62 + pdx + (INT_TAIL ? INT_TAIL.plate : 55) * INT_K)}\">${esc(S.name)}</span>`;",
 "plate = `<span class=\"sea-dsp int-np${INT_PLATE ? ' mid' : ''}\" style=\"left:${U(62 + pdx + (INT_TAIL ? INT_TAIL.plate : 55) * INT_K)}${INT_PLATE ? `;top:calc(100% - ${INT_PLATE.top} * var(--u));font-size:${U(Math.max(INT_PLATE.min, String(S.name).length > INT_PLATE.fit ? INT_PLATE.f * INT_PLATE.fit / String(S.name).length : INT_PLATE.f).toFixed(2))}` : ''}\">${esc(S.name)}</span>`; /* (v0.60 INT_PLATE) */")
# CSS: the card's centring; the stage's cap (the scroll box is the stage's width's container)
edit(SE, "#season .int-np{position:absolute;bottom:calc(9 * var(--u));transform:translateX(-50%) rotate(-3deg);",
 "#season .int-np.mid{bottom:auto;padding:4px 10px 1px}${INT_CAP ? `#season .int-st .sea-s{container-type:inline-size}@supports (width:1cqw){#season .int-st .sea-stage{max-height:calc(100cqw * ${INT_CAP.u} / 385)}}` : ''} /* v0.60 INT_PLATE: the card hangs from just under the desk's lip; INT_CAP: the stage no taller than INT_CAP.u of the set's units */\n#season .int-np{position:absolute;bottom:calc(9 * var(--u));transform:translateX(-50%) rotate(-3deg);",
 done="#season .int-np.mid{")

f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.60'", s, count=1)
if s2 != s: f.write_text(s2)
