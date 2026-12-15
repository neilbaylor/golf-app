# v0.81 SEA_ALL (Neil 15 Dec 18:08: "Let's turn tour on for everyone"): the tour (season.js, the home Tour button, its
# music) loads on every device unless that device opted out. Was: only a device that opened #season-n31l
# (tp_season_on = '1'). Now: on unless tp_season_on is '0'; #season-off sets '0' (was: removed the key); #season-n31l
# still opens the tour straight away.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b, n=1):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == n, (p.name, a[:70], s.count(a)); p.write_text(s.replace(a, b))
IX = R / 'src/index.html'
edit(IX, "if (location.hash === '#season-off') localStorage.removeItem('tp_season_on'); else",
     "if (location.hash === '#season-off') localStorage.setItem('tp_season_on', '0'); else")
edit(IX, "if (h === '#season-off') localStorage.removeItem('tp_season_on'); else",
     "if (h === '#season-off') localStorage.setItem('tp_season_on', '0'); else")
edit(IX, "<script>try { if (localStorage.getItem('tp_season_on') === '1') document.write('<script src=\"' + __splitN.season + '\"><\\/script>'); } catch (e) {} /* SEASON: only on a device that opened Neil's link */</script>",
     "<script>try { if (localStorage.getItem('tp_season_on') !== '0') document.write('<script src=\"' + __splitN.season + '\"><\\/script>'); } catch (e) {} /* SEASON (v0.81 SEA_ALL, Neil 15 Dec: \"turn tour on for everyone\"): on unless this device opted out with #season-off */</script>")
SC = R / 'src/js/gm-scenery.js'
edit(SC, "let sea = false; try { sea = localStorage.getItem('tp_season_on') === '1'; } catch (e) {}",
     "let sea = true; try { sea = localStorage.getItem('tp_season_on') !== '0'; } catch (e) {} /* (v0.81 SEA_ALL) */")
SJ = R / 'src/js/season.js'
edit(SJ, "Loaded only for Neil: the #season-n31l link sets tp_season_on on the device (#season-off takes it off); without it this file is never fetched.",
     "Loaded for everyone since v0.81 (Neil 15 Dec); #season-off sets tp_season_on = '0' on a device and the file isn't fetched there. #season-n31l opens the tour straight away.")
h = IX.read_text(); IX.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.81'", h))
print('v0_81_tour_for_all: ok')
