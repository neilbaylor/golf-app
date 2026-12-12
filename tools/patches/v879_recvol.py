# v879 (Neil 12 Dec 00:03: his Palisade F9 record vanished on the v878 deploy): the records file only went to the volume if it was mounted at
# exactly /data; otherwise it sat next to server.js and every deploy wiped it. Railway gives the volume's real mount path in
# RAILWAY_VOLUME_MOUNT_PATH: it's used first (after RECORDS_DIR). /api/rec/where tells which folder is in use and whether it's a volume.
from pathlib import Path
R = Path(__file__).resolve().parents[2]
f = R / 'server.js'; s = f.read_text()
old = "const REC_DIR = process.env.RECORDS_DIR || (fs.existsSync('/data') ? '/data' : __dirname), REC_FILE = path.join(REC_DIR, 'records.json');"
assert s.count(old) == 1
s = s.replace(old, "const REC_DIR = process.env.RECORDS_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || (fs.existsSync('/data') ? '/data' : __dirname), REC_FILE = path.join(REC_DIR, 'records.json'); /* v879: Railway's own volume path first (it isn't always /data) */\n"
    "const REC_VOL = !!(process.env.RECORDS_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || REC_DIR === '/data'); if (!REC_VOL) console.warn('[rec] WARNING: no volume found: records are kept next to server.js and a deploy starts them over');")
open(f, 'w').write(s)
print('rec volume path in')
f = R / 'server.js'; s = f.read_text()
old = "  if (url === '/api/rec' && (req.method === 'GET' || req.method === 'HEAD')) return recJson(res, 200, { b: REC_B });"
assert s.count(old) == 1
s = s.replace(old, old + "\n  if (url === '/api/rec/where' && req.method === 'GET') { let st = null; try { st = fs.statSync(REC_FILE); } catch (e) {} return recJson(res, 200, { dir: REC_DIR, volume: REC_VOL, railwayVolume: process.env.RAILWAY_VOLUME_MOUNT_PATH || null, dataDir: fs.existsSync('/data'), file: !!st, saved: st ? st.mtime.toISOString() : null }); } /* v879: where the records live (no secrets: folder names only) */")
open(f, 'w').write(s)
print('where endpoint in')
