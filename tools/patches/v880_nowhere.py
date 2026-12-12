# v880 (Neil 12 Dec 00:13: "remove that ... not something to be public"): /api/rec/where is gone; the server log still says which folder the
# records use, and warns when there's no volume
from pathlib import Path
R = Path(__file__).resolve().parents[2]
f = R / 'server.js'; s = f.read_text()
i = s.index("\n  if (url === '/api/rec/where'"); j = s.index("/* v879: where the records live (no secrets: folder names only) */", i) + len("/* v879: where the records live (no secrets: folder names only) */")
s = s[:i] + s[j:]; assert '/api/rec/where' not in s; f.write_text(s)
f = R / 'src/index.html'; s = f.read_text(); assert "BUILD = 'v879'" in s; f.write_text(s.replace("BUILD = 'v879'", "BUILD = 'v880'"))
print('where gone')
