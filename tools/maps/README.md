# Ready-made maps (MAP_READY)

`maps/<course>-<hole>.<hash>.tpm`: a hole's painted map, compressed for the graphics chip (ASTC 6x6, all mip levels), served as brotli and kept by the browser. The game downloads one while it builds the hole and paints it itself, as before, if it isn't in within `MAP_READY.wait` ms, can't be used, or the device has no ASTC.

Make them again after any change to a course's painted map (nothing else notices a stale one):

1. build, copy the app somewhere, `node tools/maps/dump_maps.js <app> <dump folder> countydown 1-18` (hunt: 1-9; about 10 s a hole, 30 MB a hole on disk: delete the folder after)
2. `python3 tools/maps/make_maps.py <dump folder> countydown` (writes the files and `MAP_READY_LIST` in `src/js/gm-flags.js`), then build again

`maps/<course>.json` holds each hole's file hash (`h`) and the hash of the picture it was made from (`src`): dump again and compare `src` to see whether a map is out of date. The maps leave out the cup's faint tint, so moving pins don't matter.

## Flags, tee signs, backdrop cards, clubhouse, birds (v4.12; off: `?nopicfiles`)
`dump_pics.js` then `make_pics.py` (each file says how) -> `maps/tx-<n>.<hash>.tpm` and `PIC_LIST`. Run both again after a change to any of those pictures. Until then the changed one is simply left painted (`?prof`: "left painted"), never shown wrong.
