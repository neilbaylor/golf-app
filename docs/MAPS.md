# Ready-made maps and the on-device compressor: switched off (v2.54, Neil 24 Dec)

Neil, 24 Dec: "Let's make a new version with no maps stuff at all; but keep our maps implementation around with tons of notes
so we can bring it back" and "we'll bring maps back once we get perf sorted". Nothing was deleted. One switch turns it all off.

**v4.24 (1 Jan 2027): `MAP_READY_ALL`, `MAPS_OFF` and `?maps` are gone;** the maps are on for everyone, `?nomaps` = without them for that load. Below: how it got there.

**v3.04 (Neil 26 Dec): on for everyone.** `MAP_READY_ALL = true` after `?prof` reports from his iPhone, the Adreno 619 tablet and the Mali-G615 tablet (same or better speed, 45-150 MB less on the chip, none late, none failed). `?nomaps` loads without them. The compressor stays off.

**v2.91 (Neil 25 Dec): back by link only.** `MAPS_OFF = false`, `?maps` per tab; the compressor stays off by `ASTC_OFF`. Maps made from v2.89.
Checked with a stand-in for the chip (each block decoded and sent as plain pixels): home screen 255 MB on the first visit, 139 MB on the second.

## The switch
`MAPS_OFF = true` in `src/js/gm-flags.js` (patch `tools/patches/v2_54_maps_off.py`).
- `MAP_READY` is null for everyone: `?maps` does nothing, the tab's `tp_maps` mark is removed.
- `MAP_ASTC` (the compressor, `?astc`) and `ASTC_KEEP` are null / false: the tab's `tp_astc` mark is removed.
- The two early reads in `src/index.html`'s head (MR_EARLY and ASTC_KEEP's) return at once.
To bring it back: `MAPS_OFF = false`, build, and `?maps` / `?astc` work per tab again as in v2.53.
`MAP_READY_ALL` / `MAP_ASTC_ALL` (for everyone) stay false until Neil's phone and both tablets prove it.

## What the two things are
1. **Ready-made maps (MAP_READY, v2.13-v2.53).** A hole's painted course map, made ahead by `tools/maps` (ASTC 6x6 blocks +
   mipmaps + a small picture, brotli), served from `/maps/<course>-<hole>.<hash>.tpm` (server.js `MAPS_RX`; the files are in
   `maps/`, the list in `MAP_READY_LIST`). The game sends the blocks straight to the GPU (`akUp` / `mrPut`) in place of
   painting the map in the map worker. Kept on the device in Cache Storage `maps-1` (up to `MAP_READY.mb` = 300 MB), list in
   localStorage `tp_maps_k`.
2. **The compressor (MAP_ASTC, v2.01-v2.09, `?astc`).** The GPU itself compresses a finished painted map to ASTC 4x4
   (`astcG`), checked against the original; `ASTC_KEEP` keeps the result in IndexedDB `tp-astc`.

## The parts, in the order they were added (all in gm-scenery.js unless said)
- `mrHas / mrOwn / mrFirst`: is there a file for this hole, is it on this device, is it the course's opening hole.
- `mrFile / mrStore / mrKeep / mrAudit`: fetch, keep, list, `?prof` audit (MAP_KEEP_CHECK: a file counts once really saved).
- `mrGet / mrMap`: the file asked for once; `mrMap` is what `paintCourseSteps` (gm-course) asks first. Under the loading
  screen it waits `MAP_READY.boot` (2 s, or 1.5x a painting's time: STORE_RACE), else paints.
- `mrHome / mrLater` (MR_HOME): opening holes' files fetched from the home screen / in a round, for the next visit.
- `mrBoot` + MR_EARLY (index.html head): opening files read from Cache Storage while the scripts load.
- `MR_RACE` (v2.42): on a first visit the opening files are downloaded from the front of the line and painted from the back.
- `MR_LOOK` (v2.38): a map sent to the GPU is looked at (`mrLook`), sent another way if wrong (`mrSend` ways 0-2);
  `MRH.how === 3` = none works here.
- `MAPS_AGAIN` (v2.53): a stray GL error no longer counts against the map (the look decides); the device is given up on
  only after three visits, for a week (localStorage `tp_maps_way`; the old `tp_maps_how` is dropped).
- Not maps, and still ON: the map worker's own kept paintings (MAP_STORE, MAPC_QUICK, MAPB_QUICK, HOLE_SIG, IndexedDB).

## What we learned (why it's off)
- **Neil's iPhone (24 Dec, v2.51, return visit with ?maps):** 3.4 s to the home screen, 117-120 fps. Works well there.
  One flaw: the opening map was on the phone but its read took 0.7 s, the wait was 0.5 s, so it was painted (2.1 s).
  Fix idea, not built: take whichever comes first and drop the other.
- **Both Android tablets:** "I can never seem to get ?maps to load on either Android tablet"; it did load in a private
  window. Most likely cause: the device had been marked `how: 3` (none of the ways works) by a stray GL error, for good.
  MAPS_AGAIN fixes that in tests, but it was never confirmed on the tablets.
- **Tablet, 23 Dec (v2.35, ?maps):** first load 30 s, "Maps doesn't seem to work in Android", black ground on some holes
  (v2.38's MR_LOOK was the answer to the black ground).
- A first visit downloads up to 9 MB of opening maps: not acceptable on a slow connection unless it's clearly faster.
- Neil: "We only do maps to make it faster obviously." So: back only when a tablet report shows it is.

## Before turning it back on
1. Tablet `?prof` reports without maps are good (no long stops: see `graphics chip's queue` in the report).
2. `MAPS_OFF = false` on a test link first; reports from the phone and both tablets, first visit and return visit.
3. Check the `maps sent:` and `ready-made maps:` lines: used > 0, 0 failed, way 0-2.
4. Then decide on `MAP_READY_ALL`; then the compressor (`?astc`) can be deleted for good.

**v2.92, MR_SWAP (25 Dec):** an opening hole that was painted because its map came late gets the map afterwards, on a quiet home screen, and the painting is freed (`?nomapswap` = off; report: "put in later"). Tested with the ASTC stand-in: six openers, 253 -> about 137 MB on the chip.
