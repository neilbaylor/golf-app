# v876 (Neil 11 Dec 21:25 / 21:40, 'make the -1 bigger too'): on the course record board and the hole 1 fly-over card the to-par sits closer to the score (the score moves right).
P = 'src/index.html'; s = open(P, encoding='utf-8').read()
R = [(".recRow{display:grid;grid-template-columns:28px 44px minmax(0,1fr) auto 30px;", ".recRow{display:grid;grid-template-columns:28px 44px minmax(0,1fr) auto 25px;"),
     (".recRow .rtp{font:15px/1 var(--font-display);color:#c41f62;padding-top:2px;text-align:right}", ".recRow .rtp{font:19px/1 var(--font-display);color:#c41f62;padding-top:2px;text-align:right}\n.recRow:not(.np) .rsc{margin-right:-4px}"),
     ("#flyUI .recFly .recRow{grid-template-columns:22px 34px minmax(0,1fr) auto 24px;", "#flyUI .recFly .recRow{grid-template-columns:22px 34px minmax(0,1fr) auto 22px;"),
     ("#flyUI .recFly .rtp{font-size:13px}", "#flyUI .recFly .rtp{font-size:17px}")]
for a, b in R:
    assert s.count(a) == 1, a; s = s.replace(a, b)
open(P, 'w', encoding='utf-8').write(s); print('v876 topar ok')
