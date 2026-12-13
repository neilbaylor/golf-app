"""v927 SEASON (Neil 12 Dec): the Tee Party Tour, season mode, behind Neil's link only.
  src/js/season.js is the whole mode (written directly in src/js). This patch wires it in:
  - the SPLIT loader's name map gets "season"; the very first script takes #season-n31l (sets tp_season_on on the device) / #season-off (takes it off) off the address
  - the tail loads season.<hash>.js only when tp_season_on is set (everyone else never fetches it)
  - server.js serves season.<hash>.js (HASHED)
  - NAME_10: the multiplayer name on the server gets the course-record name's rule (recName: 10 at most, the same characters), so one name fits every spot
Run from the repo root: python3 tools/patches/v927_season.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
f = R / 'src' / 'index.html'; s = f.read_text()
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
rep('"gm-mp": "%%gm-mp%%"}', '"gm-mp": "%%gm-mp%%", "season": "%%season%%"}')
rep("(function () { var h = location.hash, at = ''; try { at = !h && sessionStorage.getItem('tp_at') || ''; } catch (e) {} if (!/^#(augusta|",
    "try { if (location.hash === '#season-n31l' || location.hash === '#season-off') { if (location.hash === '#season-off') localStorage.removeItem('tp_season_on'); else { localStorage.setItem('tp_season_on', '1'); sessionStorage.setItem('tp_season_open', '1'); } history.replaceState(null, '', location.pathname + location.search); } } catch (e) {} /* SEASON: Neil's link (the hash comes off before anything reads it) */\n"
    "(function () { var h = location.hash, at = ''; try { at = !h && sessionStorage.getItem('tp_at') || ''; } catch (e) {} if (!/^#(augusta|")
rep('<script src="%%game%%" onerror="__splitFail()"></script>',
    '<script src="%%game%%" onerror="__splitFail()"></script>\n<script>try { if (localStorage.getItem(\'tp_season_on\') === \'1\') document.write(\'<script src="\' + __splitN.season + \'"><\\/script>\'); } catch (e) {} /* SEASON: only on a device that opened Neil\'s link */</script>')
B = re.search(r"BUILD = 'v(\d+)'", s).group(1); s = s.replace(f"BUILD = 'v{B}'", f"BUILD = 'v{int(B) + 1}'")
f.write_text(s)
f = R / 'server.js'; s = f.read_text()
rep("lab|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$/; /* (osler", "lab|season|gm-[a-z0-9]+)\\.[0-9a-f]{10}\\.js$/; /* (osler")
rep("let n = String(name || who || 'Golfer').replace(/[^\\p{L}\\p{N} .'-]/gu, '').slice(0, 14) || 'Golfer';", "let n = recName(name || who || 'Golfer') || 'Golfer'; /* NAME_10 (v927): the course-record name's rule */")
rep("name: String(q.name || 'Golfer').replace(/[^\\p{L}\\p{N} .'-]/gu, '').slice(0, 14) || 'Golfer',", "name: recName(q.name || 'Golfer') || 'Golfer',")
f.write_text(s)
print('v927 season wired; BUILD v' + str(int(B) + 1))

# v927 (perf agent): the Season overlay is opaque, so the 3D home under it is not drawn while it's open (glCovered)
f = R / 'src' / 'js' / 'gm-loop.js'; s = f.read_text()
a = "function glCovered() {\n"
if "classList.contains('seaOpen')" not in s:
    assert s.count(a) == 1
    s = s.replace(a, a + "  if (document.documentElement.classList.contains('seaOpen')) return true; /* SEA_COVER (v927): the Season overlay (season.js) covers the whole screen */\n")
    f.write_text(s)

# v927 (QA): the link also works in a tab that's already open (hashchange: set or clear the flag, then reload)
f = R / 'src' / 'index.html'; s = f.read_text()
a = "history.replaceState(null, '', location.pathname + location.search); } } catch (e) {} /* SEASON: Neil's link (the hash comes off before anything reads it) */"
if "addEventListener('hashchange', function () { var h = location.hash; if (h !== '#season-n31l'" not in s:
    assert s.count(a) == 1
    s = s.replace(a, a + " addEventListener('hashchange', function () { var h = location.hash; if (h !== '#season-n31l' && h !== '#season-off') return; try { if (h === '#season-off') localStorage.removeItem('tp_season_on'); else { localStorage.setItem('tp_season_on', '1'); sessionStorage.setItem('tp_season_open', '1'); } } catch (e) {} history.replaceState(null, '', location.pathname + location.search); location.reload(); }); /* (the link typed into a tab that's already open) */")
    f.write_text(s)
