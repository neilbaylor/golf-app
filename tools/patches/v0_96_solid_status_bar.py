# v0.96 STATUS_SOLID (Neil 15 Dec, the blurred top in the home-screen app since iOS 26's Liquid Glass: of the options,
# "Ok let's just do 2 for now"): the home-screen app's status bar is solid ("black") instead of "black-translucent", so
# the game starts just below the clock row and iOS has nothing under the status bar to blur. The page's safe-area
# padding follows by itself (the top inset becomes 0). iOS keeps the style from when the app was added: re-add it to
# see this. Back: STATUS_BAR = 'black-translucent' in server.js.
import pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    s = p.read_text()
    if b in s: return
    assert s.count(a) == 1, (p.name, a[:70]); p.write_text(s.replace(a, b))
SV = R / 'server.js'
edit(SV, '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
         '<meta name="apple-mobile-web-app-status-bar-style" content="${STATUS_BAR}">')
edit(SV, "const HEAD = `<!doctype html>",
         "const STATUS_BAR = 'black'; /* v0.96 STATUS_SOLID (Neil 15 Dec: iOS 26 blurs whatever is drawn under a translucent status bar in the home-screen app; \"let's just do 2\"): a solid status bar, the game below it; 'black-translucent' = as before (re-add the app either way: iOS keeps the style it was added with) */\nconst HEAD = `<!doctype html>")
print('v0_96_solid_status_bar: ok')
