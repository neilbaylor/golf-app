#!/usr/bin/env python3
"""countydown holes 1-18 (Tee Party): OSM (out geom) + the 2021 NI coastal LiDAR DTM -> src/js/countydown.js
Usage: python3 tools/countydown/build_cd.py src/js/countydown.js [holes=1,...,18]   (then python3 tools/patches/v1_63_cd_holes5_9.py; python3 tools/build.py)
(v1.69 CD_Z20GND: the 2-yd ground needs the z20 cache first: python3 tools/countydown/z20_ground.py fetch; python3 tools/countydown/z20_ground.py smooth. The greens' fine grids: tools/countydown/fetch_z20.py)
Inputs (not in the repo): /home/claude/rcd/data/osm_geom.json (Overpass out geom, (c) OpenStreetMap contributors, ODbL),
/home/claude/rcd/data/e21/z17.npy + meta.txt (Full_NI_Elevation z17 LERC tiles, OGL), /home/claude/rcd/data/dtm/J*.asc (2010 OSNI 1 m DTM, OGL: only inland gaps in the 2021 survey, holes 5 on: GAP10_FROM), the summits' published positions (MOURNE below; no mountain DEM was reachable).
Everything placed comes from those sources; the rules that turn them into game features are listed in RULES below."""
import sys, os, json, math, base64
import numpy as np
from scipy import ndimage
from matplotlib.path import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import *

YD = 0.9144
RULES = {
 'frame': 'tee = the OSM hole way start (inside its back tee), pin = the way end (inside its green); +v toward the pin, +u to the right',
 'crop': 'hole line u-range +-70 yd, 30 yd behind the tee, 60 past the pin (as the other data courses)',
 'H': 'LiDAR DTM sampled every 2 yd; out to 130 yd either side of the crop, 70 behind, 140 past it, so the land round the map is the real dunes',
 'sea': 'no-data cells joined to the open sea -> -1.6 m; small inland gaps filled from their neighbours; the sea plays as water past the waterline (SEA_Z)',
 'marram': 'unmapped ground more than 9 yd from any fairway/green/tee/bunker that is a dune (slope > 11 deg or > 1.6 m above the nearest playing surface), plus OSM heath: FESCUE (marram) polygons',
 'gorse': 'OSM natural=scrub (Ulex europaeus) filled with gorse clumps; sparse gorse and heather clumps inside OSM heath',
 'blowouts': 'dune faces steeper than 30 deg inside the marram: open sand (waste)',
 'beach': 'OSM natural=beach landward of the waterline: open sand (waste)',
 'revetment': 'OSM man_made=breakwater (rock): rocks filling its outline',
}
SEA_Z = 1.0   # m OD: the sea's level in the game (about mid tide: a strand of beach below the dunes)
# the mountains across the bay for CD_BACK: summit (lat, lon, metres, layer 0 near / 1 behind) from published summit positions (approximate), the town and hotel by the shore
MOURNE = [(54.1795, -5.9206, 850, 0), (54.1878, -5.9417, 767, 0), (54.1676, -5.8850, 656, 0), (54.1960, -5.9560, 586, 0), (54.2030, -5.9420, 280, 0), (54.1600, -5.8700, 420, 0),
          (54.1845, -5.9925, 739, 1), (54.1440, -5.9800, 747, 1), (54.1905, -6.0170, 680, 1), (54.1560, -6.0300, 600, 1)]
TOWN = ((54.2140, -5.8880), (54.2005, -5.8866)); HOTEL = (54.2156, -5.8862); CLUBHOUSE = (54.2170, -5.8840)  # the hotel carries its own spire (Neil's photos 02-03); the clubhouse: white, red roof (approximate position)
# CD_VIEW (v1.63, holes 5 on: VIEW_FROM): the card's shore buildings placed as seen from the hole's own tee, at their true angular sizes. Positions: the hotel's spire (OSM node 11038034687, inside the hotel's OSM way 237510081), the club's listed location (36 Golf Links Road; it fits the hole 9 frames: from mid-fairway the hotel ~8 deg right of the summit, the clubhouse ~23 deg right of the hotel). Sizes: estimated from those frames (clubhouse ~60 m long, ~9 m to its ridge; hotel ~80 m across, ~17 m to its gables, its spire ~36 m)
VIEW_FROM = 5
G7_CAP = {2: 320, 4: 720, 6: 370, 13: 740, 14: 560}   # v1.63: hole 2's gorse masses 320 of its 1,114 (its frames: grassy marram dunes, modest gorse; and its fly-over peaked at 218k triangles); hole 4's 720 of its 3,299 (Neil's hole 4 photos 13-14: gorse covering the slopes either side); hole 6's (its dense OSM gorse bank behind the green) held to 370 instead of 460, so its fly-over stays under Peach 1's ~193k triangles (197.5k at 460)
G7_BIG = {13: 1.42, 14: 1.2, 15: 1.25, 16: 1.42, 17: 1.3, 18: 1.2}   # CD_BACK9: 13's and 14's gorse is near-solid in the frames: bigger bushes (same count, same triangles), each still clear of play
G7_KEEP = {10: lambda u, v: .28 if u < 0 and v < 225 else 1.0}   # CD_BACK9: the share of the gorse kept: 10's left dune is grass and heather, its gorse is on the right and past the green
HOTEL2 = (54.21568, -5.88466); CLUB2 = (54.21792, -5.88323); BLD = {'club': (60.0, 9.0), 'hotel': (80.0, 17.0, 36.0)}
def mourne_view(F, L, R_yd=1450):
    """az on the card's arc (radius R_yd round the hole's middle, the DEM card's) where each landmark lies on the line from the tee; and its painted width / heights in degrees, so from the tee it shows at its true bearing and size"""
    T = np.array(F.T); M = np.array(F.en(0, L / 2)); Rm = R_yd * YD
    def on_arc(e, n):
        dv = np.array([e, n]) - T; dist = float(np.hypot(*dv)); dv /= dist
        w = T - M; b = float(w @ dv); c = float(w @ w) - Rm * Rm; t = -b + math.sqrt(b * b - c); P = T + dv * t
        return (math.degrees(math.atan2(P[0] - M[0], P[1] - M[1])) + 360) % 360, dist, t
    out = {}
    for k, ll in (('club', CLUB2), ('hotel', HOTEL2)):
        az, dist, t = on_arc(*ll2m(*ll)); k_ = t / Rm   # (the card is t from the tee, R from the middle: angular sizes painted x t / R)
        dims = BLD[k]; out[k] = round(az, 2)
        out[k + 'Sz'] = [round(math.degrees(2 * math.atan(dims[0] / 2 / dist)) * k_, 2)] + [round(math.degrees(math.atan(h / dist)) * k_, 2) for h in dims[1:]]
    out['town'] = sorted([round(on_arc(*ll2m(*TOWN[0]))[0], 1), round(on_arc(*ll2m(*TOWN[1]))[0], 1)])
    out['view'] = 'tee'
    return out
# CD_HEATH2 (v1.63, Neil 20 Dec 18:35: 'Why so much red plants on hole 1? I don't see that much red in the photos'): heather per hole from that hole's own reference frames.
# (patches: share of the v1.61 count, their radius range, only on dune faces / banks steeper than this many degrees (0: anywhere); pads: share of the kind-4 heather pads kept; style)
# 1-3: golden marram and straw with dark gorse, heather barely there (faint dusty mauve); 4: a little russet-mauve on the dune tops; 5: rust-crimson patches on the far dunes; 6: the big dune faces; 7, 8: the banks; 9: a few by the tee and the ridges
HEATHER = {1: (.1, (1.0, 2.4), 0, .15, 'rust'), 2: (.08, (1.0, 2.2), 0, .12, 'rust'), 3: (.08, (1.0, 2.2), 0, .12, 'rust'), 4: (.1, (1.0, 2.4), 10, .1, 'rust'),
           5: (.3, (1.4, 3.4), 10, .35, 'crimson'), 6: (.34, (1.4, 3.6), 12, .4, 'crimson'), 7: (.32, (1.4, 3.4), 10, .4, 'crimson'), 8: (.32, (1.4, 3.4), 10, .4, 'crimson'), 9: (.22, (1.2, 3.0), 10, .3, 'crimson'),
           # CD_BACK9 (v1.8x): from the drone frames of 10-14 (always flecks through gold / brown rough, never a carpet); 15-18 have no frames yet: a few rust flecks only, like holes 1-3, until they do
           10: (.6, (1.2, 3.0), 4, .5, 'fleck'), 11: (.3, (1.2, 3.0), 10, .3, 'fleck'), 12: (.08, (1.0, 2.2), 10, .1, 'rust'), 13: (.2, (1.0, 2.4), 0, .2, 'fleck'), 14: (.26, (1.2, 2.8), 0, .3, 'fleck'),
           15: (.08, (1.0, 2.2), 10, .12, 'rust'), 16: (.08, (1.0, 2.2), 10, .1, 'fleck'), 17: (.08, (1.0, 2.2), 10, .1, 'fleck'), 18: (.08, (1.0, 2.2), 10, .1, 'fleck')}
# where on the hole the frames show it (hole yards; every other patch and pad dropped): 10 the left dune; 11 by the tees and on the big dune; 13 the rough beside the tee shot; 14 mostly the right side
HEATH_AT = {10: lambda u, v: u < -8, 11: lambda u, v: v < 190, 13: lambda u, v: v < 230, 14: lambda u, v: (u > 4) | (v < 70)}
# CD_BACK9: the things on 13 and 14 the photos show and OSM lacks, in the hole's yards. WALKS: the mown strips from the tees to the fairway (played as fairway); ISLES: the straw rough between them (fescue); both outlined from the drone frames.
# BELT: the pine belt right of and behind 14's green (hole 14's yards), along the edge of the 2021 survey, which stops at its fence; other holes see the same belt in the same place. The ground is only ever the surveys'
# (the strips, islands, near buildings, 17's bunker and 18's extra one: measured on the course guide's hole maps, turned and scaled onto our data by the bunkers: ~.6 yd mean error)
WALKS = {   # (2, 4-8: the front nine's, from the same maps (Neil's side, 21 Dec))
         2: [[[-20.0, 184.4], [-18.4, 170.7], [-20.4, 156.6], [-26.3, 100.1], [-26.1, 93.7], [-19.9, 91.7], [-17.9, 113.6], [-15.2, 134.7], [-14.3, 152.5], [-15.9, 166.9], [-15.8, 182.6]], [[-23.0, 189.6], [-21.2, 178.8], [-16.4, 176.2], [-14.7, 187.5]]],
         4: [[[-23.6, 168.0], [-28.8, 162.2], [-31.0, 148.6], [-32.4, 130.3], [-33.3, 112.1], [-34.7, 93.9], [-36.9, 80.3], [-38.9, 73.5], [-32.1, 73.3], [-31.3, 84.7], [-29.9, 102.9], [-28.8, 125.7], [-27.9, 143.9], [-25.8, 155.3], [-21.0, 162.9]], [[-16.3, 166.4], [-13.8, 158.1], [-13.6, 148.1], [-13.9, 139.0], [-16.1, 125.3], [-17.8, 111.7], [-19.2, 93.5], [-19.7, 75.2], [-19.3, 57.0], [-16.8, 48.7], [-13.7, 45.9], [-15.7, 56.9], [-17.0, 75.2], [-16.5, 93.4], [-15.1, 111.6], [-13.3, 125.3], [-11.6, 138.9], [-10.8, 150.3], [-12.0, 159.5], [-13.6, 166.4]], [[-30.7, 155.3], [-29.0, 159.1], [-24.4, 161.3], [-19.1, 163.8], [-16.8, 168.7], [-16.3, 172.5], [-12.5, 172.4], [-11.7, 165.7], [-10.5, 157.1], [-10.3, 153.3], [-13.0, 153.4], [-14.1, 155.8], [-16.7, 157.3], [-20.2, 158.5], [-23.5, 158.0], [-26.3, 154.7]]],   # (the last: where both run into the apron)
         5: [[[-58.0, 101.5], [-58.3, 85.9], [-56.6, 69.9], [-56.0, 55.5], [-54.5, 41.7], [-55.1, 24.6], [-48.6, 25.0], [-49.7, 40.9], [-50.3, 55.3], [-50.3, 68.9], [-50.6, 80.4], [-51.1, 91.1], [-51.1, 100.4]], [[-51.8, 91.3], [-49.9, 80.3], [-44.4, 74.4], [-37.9, 68.4], [-33.2, 59.1], [-28.4, 51.2], [-21.4, 43.6], [-13.9, 36.7], [-16.3, 35.0], [-25.1, 42.4], [-32.7, 49.0], [-39.4, 61.1], [-45.0, 70.6], [-50.1, 74.6]], [[-11.4, 34.2], [-7.3, 30.7], [-0.8, 19.7], [1.2, 10.1], [-4.9, 11.8], [-3.2, 17.9], [-7.2, 24.3], [-13.1, 32.3]]],
         6: [[[-11.0, 160.7], [-10.6, 152.1], [-4.3, 132.2], [-0.3, 112.3], [-0.2, 94.8], [0.0, 73.6], [1.0, 56.3], [0.5, 42.2], [-0.5, 26.1], [4.7, 25.5], [5.1, 41.6], [5.1, 57.4], [4.5, 69.8], [4.2, 87.3], [4.7, 106.5], [1.3, 126.3], [-1.5, 140.5], [-3.6, 153.0], [-5.7, 160.1]]],
         7: [[[2.7, 114.7], [2.7, 108.1], [-0.4, 104.0], [-0.8, 100.2], [0.6, 93.3], [0.2, 83.0], [-1.5, 72.6], [-3.6, 63.3], [-5.7, 53.7], [-7.8, 43.4], [-5.1, 43.3], [-0.2, 48.5], [-0.2, 53.7], [1.2, 64.0], [2.9, 74.3], [5.0, 84.7], [5.4, 93.3], [6.5, 99.5], [7.5, 106.4], [7.5, 110.2], [5.5, 115.0]], [[1.7, 117.4], [2.7, 112.9], [5.8, 112.9], [6.3, 118.1]]],
         8: [[[-7.6, 142.4], [-8.1, 136.9], [-10.0, 117.8], [-12.0, 97.4], [-11.6, 79.5], [-11.5, 63.0], [-12.6, 46.6], [-14.2, 41.2], [-7.4, 40.6], [-6.8, 57.0], [-7.4, 73.6], [-7.5, 87.3], [-6.6, 103.8], [-6.2, 120.2], [-4.2, 142.1]]],
         10: [[[-5.7, 116.8], [-2.2, 116.8], [-2.9, 91.5], [-2.0, 67.9], [1.5, 52.1], [2.4, 34.3], [-1.2, 34.3], [-3.6, 52.1], [-5.6, 67.9], [-6.0, 91.5]]],
         11: [[[-30.2, 104.3], [-23.4, 103.3], [-25.5, 88.3], [-22.9, 77.5], [-20.6, 59.8], [-24.2, 58.9], [-27.3, 76.1], [-32.8, 85.9]], [[-70.2, 203.3], [-42.2, 195.1], [-50.7, 183.8], [-61.3, 173.5], [-67.1, 156.9], [-71.2, 138.0], [-74.7, 138.5], [-73.0, 164.7], [-71.9, 182.0]]],
         12: [[[25.4, 148.3], [33.9, 148.4], [29.1, 119.4], [22.5, 93.8], [17.7, 59.7], [15.4, 32.5], [9.5, 32.4], [10.9, 59.7], [15.7, 93.8], [22.3, 119.4]]],
         13: [[[-25.3, 125.1], [-18.2, 124.0], [-14.4, 86.8], [-7.3, 33.0], [-12.1, 30.8], [-20.0, 84.0]], [[-9.6, 122.7], [-2.4, 121.6], [1.0, 77.1], [5.2, 28.9], [-0.7, 28.3], [-6.2, 78.2]]],
         14: [[[-7.1, 14.8], [-1.3, 15.0], [-2.8, 42.7], [0.1, 76.4], [-0.1, 114.3], [-2.8, 120.5], [-4.2, 143.7], [-2.6, 161.4], [-5.5, 162.1], [-7.1, 143.6], [-8.6, 118.3], [-7.9, 76.2], [-9.1, 42.5]], [[1.1, 119.4], [4.4, 119.5], [2.9, 131.2], [0.8, 162.3], [-1.7, 162.2], [0.6, 135.4]]],
         15: [[[-31.8, 125.7], [-25.5, 124.9], [-26.8, 99.4], [-24.9, 70.7], [-21.3, 54.5], [-13.6, 37.2], [-3.5, 27.3], [-7.0, 22.7], [-18.7, 30.7], [-28.1, 46.2], [-30.9, 67.9], [-32.8, 96.7]]],
         16: [[[0.4, 89.5], [5.4, 85.4], [6.0, 60.7], [4.5, 33.0], [6.0, 10.5], [1.8, 8.3], [0.1, 33.7], [1.2, 58.7], [-4.1, 85.7]], [[-7.4, 85.7], [-3.9, 83.5], [-7.3, 68.4], [-10.3, 56.5], [-15.2, 50.0], [-19.2, 42.3], [-21.9, 42.7], [-15.5, 55.7], [-11.7, 69.0]]],
         17: [[[-3, 12], [5.8, 12], [12.5, 44], [-3, 44]]],
         18: [[[0.1, 75.2], [27.7, 76.4], [31.5, 86.6], [38.7, 135.6], [34.5, 135.4], [26.1, 94.8], [9.3, 94.1], [15.2, 134.6], [10.2, 134.4], [4.2, 97.2], [-1.5, 133.9], [-5.7, 133.8], [-1.1, 102.1], [3.0, 85.4]]]}
ISLES = {13: [[[-17.3, 115.1], [-10.9, 114.1], [-7.6, 78.5], [-3.1, 32.3], [-5.2, 32.7], [-12.5, 75.6]]],
         16: [[[-4.6, 67.9], [0.4, 71.6], [2.0, 64.1], [1.0, 50.3], [-3.6, 45.5], [-6.4, 52.6]], [[-2.6, 34.1], [2.3, 36.7], [4.5, 29.7], [1.5, 21.2], [-3.6, 24.2]], [[4.4, 10.7], [9.4, 14.4], [10.5, 7.0], [6.3, 1.5], [2.3, 4.3]]],
         18: [[[-0.2, 141.5], [9.0, 141.9], [9.4, 132.7], [1.1, 130.7]], [[16.6, 141.4], [33.4, 140.4], [33.8, 132.0], [19.5, 132.3]]]}
ISLE_DRY = {14: [[[-2.8, 121.8], [0.2, 121.9], [-0.2, 135.3], [-2.4, 156.3], [-3.6, 143.7]]]}   # (14's thin strip: painted straw, not standing grass: a ball just past it had the tufts across the camera)
# CD_BACK9: the broad straw-gold rough beside 15-18's fairways in the frames (painted dry rough: the lie stays rough), as rough outlines cut back to where the ground is plain rough
HEDGE = {17: [[(17, -16), (30, 8), (40, 30), (47, 52)], [(40, 78), (46, 104), (49, 132), (45, 160), (41, 176)]]}   # the tall hedge and trees along 17's lane, right of the tee (the guide's map, his h17/01-03)
STRAW = {15: [[(6, 22), (38, 30), (32, 118), (-8, 118), (-2, 60)], [(-100, 112), (-58, 112), (-66, 175), (-72, 238), (-108, 238)], [(-18, 112), (20, 118), (26, 250), (-6, 250), (-26, 200), (-24, 150)]],
         16: [[(6, 118), (44, 118), (46, 162), (4, 162)], [(4, 170), (52, 170), (54, 246), (16, 240), (3, 205)]],
         17: [[(-62, 165), (-30, 165), (-29, 300), (-24, 348), (-62, 340)], [(18, 60), (44, 90), (50, 205), (24, 205), (12, 130)], [(18, 240), (60, 240), (60, 372), (18, 372)]],
         18: [[(-42, 110), (-14, 120), (-10, 200), (-16, 310), (-44, 300)], [(-44, 335), (-6, 335), (2, 470), (-10, 505), (-44, 470)], [(-.5, 129), (6.8, 94), (9.6, 109), (13.8, 129.5)], [(18, 129.7), (34, 130.4), (25, 96.4), (11.8, 96)], [(38, 118), (62, 118), (92, 320), (92, 500), (48, 560), (30, 535), (44, 470), (58, 410), (44, 330), (38, 220)]]}
HEATH_ADD = {16: [(17, 22, 1.7), (20, 30, 2.0), (18, 39, 1.5)], 17: [(18, 428, 2.0), (22, 425, 1.8), (14, 432, 1.5), (-34, 255, 1.6), (-38, 246, 1.3)],
             18: [(52, 250, 1.8), (60, 300, 1.6), (57, 366, 1.9), (66, 420, 1.6), (52, 478, 1.5), (74, 352, 1.4)]}   # a few heather flecks the frames show outside the marram
# CD_BACK9 (Neil 21 Dec, his yardage book's green maps): the putting surface's outline on 10-18, traced from the book, scaled by its depth marks and fitted (turn and shift) to OSM's green: OSM's outlines
# take in the mown collar (up to ~4 yd too big, so the banks showed as red rims). 12's OSM outline already matched (within ~.3 yd) and stays. Heights are only ever the LiDAR's; bunkers stay where the LiDAR has their hollows
GREEN_MAP = {2: [[-2.8, 401.8], [-5.3, 403.3], [-7.5, 406.4], [-8.5, 410.3], [-8.7, 414.5], [-8.5, 418.5], [-7.8, 422.5], [-6.7, 426.4], [-4.9, 430.1], [-2.8, 432.5], [0.2, 434.0], [3.0, 434.2], [5.9, 433.0], [7.8, 430.6], [9.0, 427.6], [9.4, 424.1], [8.9, 420.8], [7.7, 416.9], [6.7, 413.7], [5.1, 409.9], [3.1, 406.2], [0.9, 403.5], [-1.1, 402.2]],   # (2: OSM's took in ~6 yd of the apron in front: 41 yd deep, the guide's map has 33)
             3: [[1.8, 455.7], [-1.7, 456.7], [-4.4, 458.9], [-6.6, 462.9], [-8.8, 466.4], [-10.5, 470.8], [-11.4, 475.1], [-11.4, 482.2], [-10.9, 486.5], [-8.7, 490.1], [-4.4, 492.7], [1.8, 493.7], [6.2, 492.7], [9.7, 490.0], [11.6, 486.5], [12.3, 483.0], [13.0, 477.8], [13.7, 471.6], [13.3, 466.4], [11.9, 462.0], [9.2, 458.5], [5.3, 456.3]],
             7: [[-2.0, 118.5], [-5.6, 119.2], [-8.2, 122.1], [-9.6, 125.9], [-10.6, 129.6], [-11.3, 134.8], [-10.9, 140.6], [-9.7, 144.1], [-6.8, 147.4], [-3.0, 149.2], [1.4, 149.4], [5.3, 148.3], [9.0, 145.3], [11.1, 141.8], [12.0, 138.1], [11.6, 134.5], [10.2, 130.2], [8.0, 126.5], [5.1, 123.5], [1.8, 120.2], [-0.2, 118.8]],
             9: [[3.1, 405.8], [-0.6, 406.1], [-4.2, 407.9], [-6.9, 411.2], [-9.0, 415.3], [-10.5, 418.8], [-11.3, 423.8], [-11.5, 428.2], [-10.5, 432.1], [-8.0, 435.4], [-4.6, 437.4], [-0.4, 438.5], [3.7, 438.3], [7.3, 436.6], [9.5, 434.4], [10.5, 430.9], [10.7, 426.5], [10.7, 421.3], [10.8, 416.1], [9.6, 411.5], [7.9, 408.3], [5.6, 406.5]],
             10: [[0.0, 173.3], [-2.7, 174.3], [-4.3, 175.8], [-5.7, 178.5], [-7.3, 181.1], [-9.3, 185.2], [-10.7, 189.2], [-10.9, 192.6], [-10.1, 195.9], [-8.3, 198.6], [-5.3, 200.3], [-1.9, 201.1], [1.1, 201.2], [4.5, 200.6], [7.2, 198.7], [8.8, 195.8], [9.5, 192.2], [9.3, 188.5], [8.6, 183.8], [7.7, 179.7], [6.4, 176.7], [4.0, 174.4], [2.0, 173.5]],
             11: [[-4.1, 402.1], [-7.0, 403.5], [-9.3, 406.7], [-11.2, 411.5], [-12.8, 415.9], [-13.1, 420.0], [-11.5, 424.0], [-8.5, 428.4], [-5.2, 431.9], [-1.7, 434.4], [2.0, 435.9], [5.1, 435.7], [8.4, 434.4], [11.6, 431.7], [13.9, 428.2], [14.7, 424.4], [13.8, 420.6], [11.6, 416.8], [8.9, 412.8], [5.8, 408.8], [2.8, 405.2], [-0.8, 402.4]],
             13: [[-1.1, 390.5], [-5.1, 391.1], [-8.3, 393.4], [-10.7, 396.7], [-12.3, 400.6], [-12.9, 405.3], [-12.7, 410.5], [-11.5, 415.4], [-9.7, 419.6], [-6.5, 423.7], [-2.0, 425.7], [2.9, 427.2], [7.5, 429.7], [12.3, 430.4], [16.6, 428.9], [19.5, 425.3], [20.1, 421.1], [18.9, 417.2], [16.0, 412.6], [13.0, 407.5], [10.5, 402.9], [8.2, 398.7], [5.4, 395.1], [2.3, 392.1]],
             14: [[0.0, 181.6], [-3.2, 183.1], [-5.6, 186.5], [-7.0, 190.6], [-9.0, 195.6], [-11.3, 200.5], [-12.8, 205.5], [-12.8, 210.5], [-11.3, 214.4], [-8.6, 216.9], [-5.0, 218.4], [0.0, 218.6], [3.5, 217.7], [6.5, 215.0], [8.9, 210.9], [10.3, 206.4], [10.9, 201.4], [10.4, 195.6], [9.3, 190.6], [7.2, 186.5], [4.1, 183.3]],
             15: [[-4.7, 419.1], [-8.4, 420.9], [-11.2, 423.9], [-13.3, 428.0], [-14.0, 431.8], [-13.2, 435.2], [-11.4, 438.4], [-8.5, 442.7], [-4.5, 446.6], [-0.2, 449.6], [3.9, 451.2], [8.0, 451.3], [12.3, 450.2], [14.8, 447.4], [15.6, 443.5], [14.4, 439.7], [11.2, 436.0], [8.6, 432.1], [6.6, 428.1], [4.6, 424.0], [1.7, 420.7], [-1.5, 419.1]],
             16: [[-5.1, 299.4], [-6.8, 302.2], [-7.7, 305.6], [-8.6, 310.1], [-9.7, 313.9], [-9.9, 317.4], [-9.6, 320.7], [-8.8, 323.9], [-7.2, 326.1], [-4.5, 327.9], [-1.2, 328.7], [1.9, 328.6], [4.7, 327.7], [7.3, 325.4], [9.4, 322.3], [10.6, 319.0], [10.7, 315.5], [9.8, 312.7], [8.0, 309.2], [6.6, 306.2], [4.9, 303.4], [2.6, 300.7], [0.3, 298.8], [-2.6, 298.6]],
             17: [[0.0, 386.6], [-3.8, 387.4], [-6.5, 389.2], [-8.4, 391.8], [-9.8, 395.7], [-11.0, 399.5], [-11.6, 403.7], [-11.6, 407.9], [-11.2, 412.1], [-10.4, 416.3], [-9.1, 419.5], [-7.0, 420.6], [-3.6, 420.6], [-1.5, 419.6], [0.9, 417.2], [3.8, 413.8], [7.1, 410.7], [11.6, 407.9], [14.9, 405.8], [16.2, 403.7], [16.2, 401.6], [15.1, 399.5], [13.0, 397.1], [11.4, 395.0], [9.9, 392.1], [7.7, 389.2], [4.2, 387.2]],
             18: [[3.8, 524.4], [0.0, 525.1], [-3.7, 527.1], [-6.3, 529.8], [-7.1, 533.3], [-7.1, 536.5], [-7.8, 540.4], [-9.2, 544.2], [-10.1, 548.0], [-10.0, 550.9], [-8.6, 553.8], [-5.8, 555.7], [-3.1, 556.6], [-0.3, 556.6], [2.5, 554.9], [4.6, 552.4], [6.4, 548.7], [7.5, 544.5], [9.1, 540.0], [10.1, 536.2], [10.1, 532.5], [9.0, 529.3], [7.0, 526.4]]}
PIN_AT = {9: (2.0, 421.5), 13: (0.0, 403.5)}   # 13's pin: OSM's sat on the ridge (3.6%); this spot is ~.6%, no more than 1% within 2.5 yd
# the near buildings not in OSM, measured on the guide's maps of 10 and 18 (the two agree to ~7 yd): the long white building's three roofs, the cottage and the low roof by it, the sheds left of 10. (kind, u, v, long side, deep, eaves, ridge (yd), turn (rad))
NEAR_BLD = {18: [('main', -42, 612.2, 21.7, 13.8, 6.4, 10.4, .33), ('wing', -59.7, 613.8, 18.5, 9.9, 6.0, 9.6, .27), ('wing', -78.5, 622.1, 18.5, 17.8, 6.2, 10.8, .19), ('cot', 20, 615.4, 14, 9.2, 3.0, 5.6, .06), ('cot2', 32, 616, 9.5, 7, 2.7, 4.8, .06), ('out', -3.4, 612.9, 13.4, 9.2, 2.6, 4.0, 1.58)],
            10: [('main', -36.7, -17, 21.7, 13.8, 6.4, 10.4, 3.33), ('wing', -19.3, -20.9, 18.5, 9.9, 6.0, 9.6, 3.28), ('wing', -1.8, -31.8, 18.5, 17.8, 6.2, 10.8, 3.19), ('shed', -31.3, 243.4, 15.8, 5.1, 2.6, 4.0, 1.52), ('out', -41.6, 123.8, 11.8, 5.1, 2.4, 3.6, -.63), ('out', -43, 192.9, 5.9, 5.1, 2.3, 3.4, -.14)]}
NEAR_PINE = {18: [(-76, 642), (-71, 650), (-66, 654), (-79, 652), (-8, 660), (-3, 667), (3, 658), (8, 668), (13, 661), (-13, 670), (24, 672), (31, 677), (38, 671), (45, 678), (52, 672), (59, 679), (66, 673), (73, 679), (28, 684), (42, 686), (56, 687), (70, 688), (-84, 640), (80, 674), (17, 676)]}
B17 = [[2.9, 320.4], [6.1, 316.9], [4.8, 306.0], [3.6, 289.5], [1.7, 282.4], [-5.2, 286.7], [-15.0, 293.9], [-9.6, 305.2], [-3.5, 314.7]]
I17 = [[2.2, 314.7, 2.6], [0.4, 316.4, 1.5], [-5.4, 307.4, 2.0], [-3.8, 305.7, 2.0], [-2.0, 303.3, 2.1], [-1.9, 300.6, 2.0], [-8.7, 302.1, 1.8], [-5.6, 298.3, 1.2], [-0.2, 295.8, 1.8], [-10.9, 296.7, 1.9], [-9.1, 294.9, 2.0], [-7.0, 292.9, 2.0], [-5.0, 290.6, 1.9], [-0.2, 287.8, 1.8], [-3.1, 294.9, 1.0], [-0.6, 309.0, 1.4], [1.7, 305.6, 1.1], [-2.2, 290.4, 0.8]]   # its low islands of marram: u, v, radius
BUNK_ADD = {1: [[[-12.9, 469.4], [-13.3, 471.3], [-14.5, 472.4], [-15.9, 472.5], [-17.0, 471.2], [-17.5, 469.4], [-17.1, 467.4], [-15.9, 466.4], [-14.5, 466.3], [-13.4, 467.5]], [[29.2, 432.2], [28.7, 435.2], [26.8, 436.8], [24.7, 437.1], [23.1, 435.1], [22.4, 432.2], [22.9, 429.1], [24.8, 427.6], [26.9, 427.4], [28.6, 429.3]], [[-8.3, 374.4], [-9.4, 375.4], [-11.2, 375.4], [-13.1, 374.6], [-14.1, 373.2], [-14.1, 371.6], [-13.0, 370.6], [-11.2, 370.6], [-9.3, 371.4], [-8.3, 372.8]]],   # hole 1's three pots that OSM lacks (left 23, right 51-60, left 108-113 yd short of the green on the guide's map), each set on its own dug hollow in the 2021 LiDAR
            6: [[[20.0, 208.0], [19.8, 209.4], [18.9, 210.2], [17.8, 210.2], [17.0, 209.4], [16.7, 208.0], [17.0, 206.6], [17.8, 205.8], [18.9, 205.7], [19.8, 206.6]]],   # 6's tiny pot right of the line, 141 yd short of the green: on the map and a ~.8-yd hollow in the LiDAR
            18: [[[46.5, 208.9], [47.7, 211.7], [50.6, 212.6], [53.3, 211.3], [53.7, 208.4], [52.1, 206.0], [48.5, 205.7]]]}   # not in OSM: 18's pot right of the fairway, 321 yd short of the green on the guide's map
# DUG: the one place dug where the survey has no hollow, by Neil's choice (21 Dec 18:52): 4's middle bunker ~21 yd short of the green, on the guide's map but newer than the 2021 LiDAR and the photos. Its size and place are the map's, its depth
# (yd) the middle of hole 4's own eleven pots; the bowl is cut only inside its outline (+ .6 yd, as every pot's), the ground round it stays the LiDAR's
DUG = {4: [([[3.2, 173.4], [2.6, 174.8], [0.8, 175.5], [-1.3, 175.6], [-3.3, 175.1], [-4.6, 173.8], [-4.8, 172.3], [-4.3, 170.9], [-2.6, 170.1], [-0.5, 170.1], [1.6, 170.6], [2.8, 172.0]], 1.0)]}
ADD_KEEP = (1, 2, 3, 4, 5, 6, 7, 8, 9)   # holes already played when their pots, mown strips and map outlines were added
WILD_BUNK = {1375667718}   # 17's mid-fairway bunker (a pond until it was converted): shallow, no dug bowl or bearded face: the 2021 LiDAR's own dish (~.85 m), a low lip on its left / far edge and low islands of marram in the sand (h17/05-08)
ISLE_DRY = {14: [[(1.6, 112), (3.2, 112), (1.8, 135), (2.2, 156), (-1.4, 156), (-.3, 134)]]}   # (14's thin strip: painted straw, not standing grass: a ball just past it had the tufts across the camera)
BELT = [(-60, 384), (-38, 345), (-13, 304), (12, 262), (37, 222), (60, 186), (88, 141)]
BELT_IN, BELT_W, BELT_H = 2.5, 17.0, (11.0, 15.5)   # yards from the survey's edge to the first trunks, the belt's depth, the pines' heights (yards)
STREAM_14 = ((-54, -24), (175, 192))   # the stream left of 14's green: where the LiDAR's channel is looked for (u, v ranges)
CROP_MORE = {10: (0, 34, 0, 44)}   # CD_BACK9: yards of map added (left, right, behind the tee, past the pin) inside the same height grid: 10's big heathery dune past and right of its green
HEATH_STYLE = {'fleck': {'fill': None, 'dabs': ['rgba(152,50,76,.5)', 'rgba(138,66,86,.42)', 'rgba(122,62,68,.42)', 'rgba(170,74,98,.4)', 'rgba(114,72,60,.42)'], 'k': .46, 'pad': ['#84485a', '#7a4450', '#8e5262', '#6f4448', '#80505a']},   # (CD_BACK9: 10-14's photos: pink-crimson flecks gone dusky among gold and brown grass)
               'rust': {'fill': None, 'dabs': ['rgba(138,86,50,.42)', 'rgba(118,72,42,.4)', 'rgba(156,102,60,.36)', 'rgba(104,70,44,.4)'], 'k': .55, 'pad': ['#7a5a3a', '#6e5034', '#866244', '#735238', '#80603e']},   # (v1.63, Neil 20:41 and his hole 4 photos 13-14: holes 1-4 have no pink at all; at most a little rust-brown bracken / dead heather)
               'mauve': {'fill': None, 'dabs': ['rgba(138,104,112,.42)', 'rgba(122,92,100,.38)', 'rgba(154,120,126,.36)', 'rgba(112,86,90,.4)'], 'k': .55, 'pad': ['#8a7076', '#7e666c', '#93787e', '#76626a', '#86706a']},
               'crimson': {'fill': 'rgba(120,44,58,.12)', 'dabs': ['rgba(150,40,62,.62)', 'rgba(168,54,74,.55)', 'rgba(128,34,52,.62)', 'rgba(140,58,64,.5)', 'rgba(110,40,48,.55)'], 'k': .8, 'pad': ['#8c3a4a', '#9a4654', '#7e3242', '#a04e5a', '#86404a']}}
# CD_POTS (v1.63, Neil's reference 11: 'small, round, deep bowls with steep revetted faces, dark sand floors in shadow'): each OSM bunker's bowl as deep as the full-resolution lidar (1.2 m) has it; the 2-yd height grid smooths a 3-5 yd pot to a shallow pan. Only ever lowers the ground inside the bunker's outline (and .6 yd past it), never raises; outlines and lies stay OSM's
POTS = True
def pot_bowls(Hy, BUNK, F, ztee, hu0, hv0, d):
    out = []
    for b in BUNK:
        P = np.array(b['poly'], float); pth = Path(P); (bu0, bv0), (bu1, bv1) = P.min(0), P.max(0)
        xs, ys = np.meshgrid(np.arange(bu0 - 3, bu1 + 3, .4), np.arange(bv0 - 3, bv1 + 3, .4)); pts = np.c_[xs.ravel(), ys.ravel()]
        def edist(q):
            a = P; b_ = np.roll(P, -1, 0); ab = b_ - a; L2 = (ab ** 2).sum(1) + 1e-9
            t = np.clip(((q[:, None, :] - a[None]) * ab[None]).sum(2) / L2[None], 0, 1); c = a[None] + ab[None] * t[..., None]
            return np.sqrt(((q[:, None, :] - c) ** 2).sum(2)).min(1)
        ins = pth.contains_points(pts); ed = edist(pts); E, N = F.en(pts[:, 0], pts[:, 1]); zf = (z_at(E, N) - ztee) / YD
        zg = (gnd_z(E, N) - ztee) / YD if GND_ON else zf; zg = np.where(np.isnan(zg), zf, zg)   # (CD_Z20GND: the rim the bowl is cut from is the z20 ground's; its depth is v1.68's)
        rim = ~ins & (ed > 1.0) & (ed < 2.5) & ~np.isnan(zf); fl = ins & ~np.isnan(zf)
        if rim.sum() < 4 or fl.sum() < 3: continue
        rz = float(np.median(zf[rim])); real = b.get('dig') or float(np.clip(rz - np.percentile(zf[fl], 15), 0, 2.2))   # (dig: DUG's own depth)
        if real < .25: continue
        i0 = max(0, int((bv0 - 2 - hv0) / d)); i1 = min(Hy.shape[0] - 1, int((bv1 + 2 - hv0) / d) + 1); j0 = max(0, int((bu0 - 2 - hu0) / d)); j1 = min(Hy.shape[1] - 1, int((bu1 + 2 - hu0) / d) + 1)
        gj, gi = np.meshgrid(np.arange(j0, j1 + 1), np.arange(i0, i1 + 1)); g = np.c_[(hu0 + gj * d).ravel(), (hv0 + gi * d).ravel()]
        gin = pth.contains_points(g); ged = edist(g); sel = gin | (ged < .6)
        if not sel.any(): continue
        dd = np.where(gin, ged, -ged); k = np.clip((dd + .6) / 1.6, 0, 1); k = k * k * (3 - 2 * k)   # (a steep revetted face: full depth 1 yd in from the edge)
        rg = rim & ~np.isnan(zg); rz = float(np.median(zg[rg])) if GND_ON and rg.sum() >= 4 else rz
        tgt = rz - real * k; ii, jj = gi.ravel()[sel], gj.ravel()[sel]; Hy[ii, jj] = np.minimum(Hy[ii, jj], tgt[sel])
        out.append(round(real, 2))
    return out
# CD_FINE (v1.67, Neil 20 Dec 20:06: 'Add finer ground just where it matters ... Just do the greens'): each green, its fringe and a few yards of collar get a 0.5-yd height grid from the
# same 2021 LiDAR (z17, ~0.7 m; z18 tiles where fetched), stored as the fine ground MINUS the 2-yd grid's own bilinear height (the game adds it back), so the 2-yd ground is untouched and the fine
# detail fades to nothing by GF_OUT yd off the green (and 1 yd short of any bunker). Nothing shaped by hand: the LiDAR minus its own 2-yd sampling, weighted by distance only
GF_ON = True
GF_S, GF_IN, GF_OUT, GF_BK = 0.5, 2.6, 5.5, (.6, 1.8)   # grid step; full weight out to the fringe's edge (2.6 yd), none from GF_OUT yd off the green; bunkers: none within GF_BK[0] yd of the sand, full from GF_BK[1]
GF_Z, GF_ZDIR, GF_SIG = 20, '/home/claude/rcd/data/e21/z%d', .25   # the greens' tiles (z20, ~0.09 m pixels, decoded to .npy per tile: tools/countydown/fetch_z20.py), and the Gaussian (ground metres) over their LERC blocks
def poly_edist(P, q):
    a = np.asarray(P, float); b_ = np.roll(a, -1, 0); ab = b_ - a; L2 = (ab ** 2).sum(1) + 1e-9; out = np.empty(len(q))
    for k in range(0, len(q), 4000):
        Q = q[k:k + 4000]; t = np.clip(((Q[:, None, :] - a[None]) * ab[None]).sum(2) / L2[None], 0, 1); c = a[None] + ab[None] * t[..., None]
        out[k:k + 4000] = np.sqrt(((Q[:, None, :] - c) ** 2).sum(2)).min(1)
    return out
def gf_blocks(a):
    """one z20 tile (256 x 256): its LERC block size B (one per tile, 8-32 px: where nearly every row steps at once) and each block's mean height at the block's middle (pixel row, col)"""
    ch = (np.abs(np.diff(a, axis=1)) > 1e-6).sum(0); cr = (np.abs(np.diff(a, axis=0)) > 1e-6).sum(1); B = 0
    for cnt in (ch, cr):
        q = np.nonzero(cnt >= 200)[0]
        if len(q) > 2: B = max(B, int(np.bincount(np.diff(q)).argmax()))
    if B < 2: B = 8
    e = list(range(0, 256, B)) + [256]; P = []
    for i in range(len(e) - 1):
        for j in range(len(e) - 1):
            blk = a[e[i]:e[i + 1], e[j]:e[j + 1]]
            if blk.size and not np.isnan(blk).all(): P.append(((e[i] + e[i + 1] - 1) / 2, (e[j] + e[j + 1] - 1) / 2, float(np.nanmean(blk))))
    return B, P
GF_NEED = set()   # (tiles gf_src wanted and didn't find)
# CD_Z20GND (v1.69, Neil 21 Dec): the whole 2-yd ground from the z20 tiles too, by the greens' method (each LERC block's mean at its middle, C1 Clough-Tocher across the tiles, the GF_SIG
# Gaussian), cached by tools/countydown/z20_ground.py (fetch, smooth). The z17 mosaic packs each 5.6 m block to +-0.1 m: on hole 1 the z17 ground was 6.3 cm RMS off z20 (44 cm at worst) and
# gave the fairways ripples of ~4% slope that aren't there. z17 stays only where z20 has no data (the sea's edge and the survey's gaps), blended in over GND_FADE yd; the lies, rough,
# marram, heather and gorse are still laid out from the z17 ground (so each hole's look stays as v1.68 placed it), as are the tee's reference height, the sea line and the pots' depths
GND_ON = True
GND_CACHE, GND_FADE = '/home/claude/rcd/data/e21/z20g', 6.0
GND_MISS = set(); _GND_T = {}; GND_STAT = {}
def gnd_z(E, N):
    """the smoothed z20 ground (z20_ground.py smooth: every second z20 pixel) at local metres, bilinear; NaN where it has no data (or its tile isn't cached: GND_MISS)"""
    O = 20037508.342787404; Rz = 2 * O / (256 * 2 ** 20); x, y = m2merc(np.asarray(E, float), np.asarray(N, float)); off = RES / 2 / Rz   # (pixel centres read as gf_src reads them)
    gc = ((x + O) / Rz - off) / 2; gr = ((O - y) / Rz - off) / 2; c0 = np.floor(gc).astype(np.int64); r0 = np.floor(gr).astype(np.int64); fc = gc - c0; fr = gr - r0
    def at(R, C):
        out = np.full(R.shape, np.nan, np.float64); tr, tc = R // 128, C // 128
        for key in set(zip(tr.ravel().tolist(), tc.ravel().tolist())):
            if key not in _GND_T:
                f = f'{GND_CACHE}/{key[0]}_{key[1]}.npy'; _GND_T[key] = np.load(f) if os.path.exists(f) else None
            A = _GND_T[key]
            if A is None: GND_MISS.add(key); continue
            m = (tr == key[0]) & (tc == key[1]); out[m] = A[R[m] - key[0] * 128, C[m] - key[1] * 128]
        return out
    return (at(r0, c0) * (1 - fc) + at(r0, c0 + 1) * fc) * (1 - fr) + (at(r0 + 1, c0) * (1 - fc) + at(r0 + 1, c0 + 1) * fc) * fr
def gf_src(F, GREEN, Z=None, sig=None):
    """the z20 tiles (cached in GF_ZDIR, one per ~22 m) round this green, as a bilinear height function (local metres -> m), or None (no tiles: z17).
    The service's LERC tiles keep each 8x8-ish block to within 0.1 m: at z17 / z18 a block spans 5.6 / 2.8 m of a green, flat to a single level (steps of up to 0.2 m at its edges,
    the green's real humps lost); at z20 a block is ~0.7 m and a green's own rise across it is far under the 0.2 m step, so each block holds its own middle height to about a centimetre.
    Each block's mean at its middle (gf_blocks), joined by a smooth (C1) Clough-Tocher surface across all the tiles, then a light Gaussian (GF_SIG m)"""
    Z = Z or GF_Z; sig = GF_SIG if sig is None else sig; dd = GF_ZDIR % Z
    if not os.path.isdir(dd): os.makedirs(dd, exist_ok=True)
    P = np.array(GREEN, float); m = GF_OUT + 2; corners = [F.en(u, v) for u in (P[:, 0].min() - m, P[:, 0].max() + m) for v in (P[:, 1].min() - m, P[:, 1].max() + m)]
    O = 20037508.342787404; Rz = 2 * O / (256 * 2 ** Z); xs, ys = zip(*[m2merc(e, n_) for e, n_ in corners])
    c0, c1 = int((min(xs) + O) / Rz // 256), int((max(xs) + O) / Rz // 256); r0, r1 = int((O - max(ys)) / Rz // 256), int((O - min(ys)) / Rz // 256)
    A = np.full(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.nan, np.float32); pts = []; miss = False
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1):
            f = f'{dd}/{r}_{c}.npy'
            if not os.path.exists(f): GF_NEED.add((Z, r, c)); miss = True; continue
            B_, P_ = gf_blocks(np.load(f)); pts += [((r - r0) * 256 + y_, (c - c0) * 256 + x_, z_) for y_, x_, z_ in P_]
    if miss: return None
    from scipy.interpolate import CloughTocher2DInterpolator
    pts = np.array(pts); yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]
    A = CloughTocher2DInterpolator(pts[:, :2], pts[:, 2])(yy, xx).astype(np.float32)   # (the blocks' middles joined smoothly, across tile edges too: no steps, no creases)
    A = np.where(np.isnan(A), np.nanmean(A), A)   # (outside the outermost middles, half a block at the mosaic's rim: never sampled)   # (a tile not fetched yet: tools/countydown/fetch_z20.py)
    if sig: A = ndimage.gaussian_filter(A, sig * K / Rz, mode='nearest')   # (sig ground metres -> Mercator pixels)
    X0 = -O + c0 * 256 * Rz; Y0 = O - r0 * 256 * Rz; off = RES / 2 / Rz   # (the tiles' samples sit on pixel corners, and z17.npy is read as pixel centres, half a z17 pixel off: these are read with the same offset so the two line up; fitted on z18: exactly this)
    def z(e, n_):
        x, y = m2merc(e, n_); cc = (x - X0) / Rz - off; rr = (Y0 - y) / Rz - off
        ci = np.clip(np.floor(cc).astype(int), 0, A.shape[1] - 2); ri = np.clip(np.floor(rr).astype(int), 0, A.shape[0] - 2); fc = cc - ci; fr = rr - ri
        return A[ri, ci] * (1 - fc) * (1 - fr) + A[ri, ci + 1] * fc * (1 - fr) + A[ri + 1, ci] * (1 - fc) * fr + A[ri + 1, ci + 1] * fc * fr
    z.tiles = (Z, r0, r1, c0, c1); return z
def fine_green(F, GREEN, BUNK, Hq, hu0, hv0, d, ztee, zsrc=None):
    """the green's fine grid: (u0, v0, nu, nv, residual yd (rows v, cols u), weight) on a GF_S grid; Hq the 2-yd grid as the game decodes it"""
    zsrc = zsrc or z_at; P = np.array(GREEN, float); s = GF_S
    u0 = math.floor((P[:, 0].min() - GF_OUT - .5) / s) * s; u1 = math.ceil((P[:, 0].max() + GF_OUT + .5) / s) * s
    v0 = math.floor((P[:, 1].min() - GF_OUT - .5) / s) * s; v1 = math.ceil((P[:, 1].max() + GF_OUT + .5) / s) * s
    nu = int(round((u1 - u0) / s)) + 1; nv = int(round((v1 - v0) / s)) + 1
    uu, vv = np.meshgrid(u0 + np.arange(nu) * s, v0 + np.arange(nv) * s); q = np.c_[uu.ravel(), vv.ravel()]
    E, N = F.en(uu, vv); zf = (zsrc(E, N) - ztee) / YD
    Hn = Hq.shape; fx = np.clip((uu - hu0) / d, 0, Hn[1] - 1.001); fy = np.clip((vv - hv0) / d, 0, Hn[0] - 1.001); i = fx.astype(int); j = fy.astype(int); a_ = fx - i; b_ = fy - j
    hb = (Hq[j, i] * (1 - a_) + Hq[j, i + 1] * a_) * (1 - b_) + (Hq[j + 1, i] * (1 - a_) + Hq[j + 1, i + 1] * a_) * b_   # (the game's hAt)
    r = zf - hb
    ins = Path(P).contains_points(q).reshape(uu.shape); ed = poly_edist(P, q).reshape(uu.shape); dout = np.where(ins, 0, ed)
    x = np.clip((dout - GF_IN) / (GF_OUT - GF_IN), 0, 1); w = 1 - x * x * (3 - 2 * x)
    for b in BUNK:
        B = np.array(b['poly'], float)
        if B[:, 0].max() < u0 - 3 or B[:, 0].min() > u1 + 3 or B[:, 1].max() < v0 - 3 or B[:, 1].min() > v1 + 3: continue
        bi = Path(B).contains_points(q).reshape(uu.shape); bd = np.where(bi, 0, poly_edist(B, q).reshape(uu.shape))
        y = np.clip((bd - GF_BK[0]) / (GF_BK[1] - GF_BK[0]), 0, 1); w = w * (y * y * (3 - 2 * y))
    r = np.where(np.isnan(r), 0, r); w = np.where(np.isnan(zf), 0, w)
    return u0, v0, nu, nv, r, w, ins

def gf_pack(G, src):
    """CD_FINE's grid for the game: the residual (fine minus 2-yd, x its weight) in thousandths of a yard, row by row as steps from the cell before (each row starts from 0): a byte (int8) a step,
    or -128 then the step as int16 LE when it is past +-127 (a steep bank edge: a few dozen cells a green); base64. And the weight every 4th cell (2 yd) as 0-255, for the green's relief light"""
    u0, v0, nu, nv, r, w, ins = G; q = .001; a = np.round(r * w / q).astype(int); B = bytearray(); big = 0
    for j in range(nv):
        rec = 0
        for i in range(nu):
            dd = int(a[j, i] - rec); rec = int(a[j, i])
            if -127 <= dd <= 127: B += int(dd).to_bytes(1, 'little', signed=True)
            else: B += b'\x80' + int(dd).to_bytes(2, 'little', signed=True); big += 1
    w4 = w[::4, ::4]
    return {'u0': round(float(u0), 2), 'v0': round(float(v0), 2), 'd': GF_S, 'nu': int(nu), 'nv': int(nv), 'q': q, 'b64': base64.b64encode(bytes(B)).decode(),
            'wk': 4, 'wnu': int(w4.shape[1]), 'wnv': int(w4.shape[0]), 'w64': base64.b64encode(np.round(w4 * 255).astype('u1').tobytes()).decode(),
            'src': f'z{src.tiles[0]} tiles ({(src.tiles[2] - src.tiles[1] + 1) * (src.tiles[4] - src.tiles[3] + 1)}), Gaussian {GF_SIG} m' if src else 'z17', 'esc': int(big)}

MTN_NEAR = 2150   # metres: the range's lower slopes run on down to the town (from 3500 its near edge stood 150-280 m up and hung over the land)
def mourne_dem():
    """the Mournes from Copernicus GLO-30 (30 m DSM, (c) DLR / ESA Copernicus, free licence): ~240 m grid, south-west of the course, 2.15 km out and beyond; vertices as course-local metres (east, north) and height"""
    Z = np.load(D + 'mourne_cop30.npz'); z = Z['z']; lat0, lon0, dlat, dlon = float(Z['lat0']), float(Z['lon0']), float(Z['dlat']), float(Z['dlon'])
    st = 8; zs = z[::st, ::st]; ny, nx = zs.shape
    E = np.zeros((ny, nx)); N = np.zeros((ny, nx))
    for i in range(ny):
        for j in range(nx): E[i, j], N[i, j] = ll2m(lat0 - i * st * dlat, lon0 + j * st * dlon)
    dist = np.hypot(E, N); az = (np.degrees(np.arctan2(E, N)) + 360) % 360
    keep = (dist > MTN_NEAR) & (az > 150) & (az < 275)
    vi = -np.ones((ny, nx), int); V = []
    for i in range(ny):
        for j in range(nx):
            if keep[i, j]: vi[i, j] = len(V); V.append([int(round(E[i, j] / 10)), int(round(N[i, j] / 10)), int(round(max(0, zs[i, j])))])
    T = []
    for i in range(ny - 1):
        for j in range(nx - 1):
            a, b, c, e = vi[i, j], vi[i, j + 1], vi[i + 1, j], vi[i + 1, j + 1]
            if min(a, b, c, e) < 0: continue
            T += [int(a), int(c), int(b), int(b), int(c), int(e)]
    return {'v': [x for p in V for x in p], 't': T, 'near': MTN_NEAR, 'step_m': round(st * 30.9), 'src': 'Copernicus GLO-30 DEM (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA'}

def mourne():
    def az_d(lat, lon):
        e, n = ll2m(lat, lon); return (math.degrees(math.atan2(e, n)) + 360) % 360, math.hypot(e, n)
    pk = []
    for lat, lon, h, l in MOURNE:
        a, dd = az_d(lat, lon); pk.append([round(a, 2), round(math.degrees(math.atan((h - 10) / dd)), 2), round(math.degrees(math.atan((1150 if l == 0 else 1400) / dd)), 2), l])
    top = round(max(p[1] for p in pk) * 1.25, 2)
    return {'a': [150, 275], 'pk': pk, 'top': top, 'r': 2100, 'town': sorted([round(az_d(*TOWN[0])[0], 1), round(az_d(*TOWN[1])[0], 1)]), 'hotel': round(az_d(*HOTEL)[0], 1), 'club': round(az_d(*CLUBHOUSE)[0], 1),
            'src': 'painted: summits at their published positions and heights, seen from the course; the town, hotel and spire by position'}
# Neil's Championship Links card, White tees (74.0 / 131), 6,878 yd, par 71 (out 35, in 36): (par, yards, men's stroke index)
# stroke index (v1.62, Neil 20 Dec 17:18): GolfPass's Championship Links scorecard; the club's own pages confirm 3 = 3, 4 = 15, 6 = 11, 14 = 12
CARD18 = {1: (5, 523, 13), 2: (4, 424, 9), 3: (4, 475, 3), 4: (3, 215, 15), 5: (4, 429, 7), 6: (4, 369, 11), 7: (3, 135, 17), 8: (4, 424, 1), 9: (4, 427, 5), 10: (3, 188, 18), 11: (4, 430, 8), 12: (5, 478, 16), 13: (4, 423, 2), 14: (3, 202, 12), 15: (4, 454, 4), 16: (4, 318, 14), 17: (4, 416, 10), 18: (5, 548, 6)}
assert sorted(v[2] for v in CARD18.values()) == list(range(1, 19))
CARD = CARD18

def poly_area(P):
    a = 0.0
    for i in range(len(P)):
        x0, y0 = P[i]; x1, y1 = P[(i + 1) % len(P)]; a += x0 * y1 - x1 * y0
    return a / 2

def clip_rect(P, u0, u1, v0, v1):
    def clip(P, inside, inter):
        out = []
        for i in range(len(P)):
            a, b = P[i - 1], P[i]
            ia, ib = inside(a), inside(b)
            if ib:
                if not ia: out.append(inter(a, b))
                out.append(b)
            elif ia: out.append(inter(a, b))
        return out
    def ix(a, b, x): t = (x - a[0]) / ((b[0] - a[0]) or 1e-9); return (x, a[1] + (b[1] - a[1]) * t)
    def iy(a, b, y): t = (y - a[1]) / ((b[1] - a[1]) or 1e-9); return (a[0] + (b[0] - a[0]) * t, y)
    for ins, inter in ((lambda p: p[0] >= u0, lambda a, b: ix(a, b, u0)), (lambda p: p[0] <= u1, lambda a, b: ix(a, b, u1)),
                       (lambda p: p[1] >= v0, lambda a, b: iy(a, b, v0)), (lambda p: p[1] <= v1, lambda a, b: iy(a, b, v1))):
        if not P: break
        P = clip(P, ins, inter)
    return P

def keyhole(outer, holes):
    """one simple ring from an outer ring and its holes (zero-width bridges): even-odd and nonzero fills both read it right"""
    R = list(outer)
    if poly_area(R) < 0: R = R[::-1]
    for h in sorted(holes, key=lambda h: -abs(poly_area(h))):
        h = list(h)
        if poly_area(h) > 0: h = h[::-1]
        best = None
        for i, p in enumerate(R):
            for j, q in enumerate(h):
                d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
                if best is None or d < best[0]: best = (d, i, j)
        _, i, j = best
        R = R[:i + 1] + h[j:] + h[:j + 1] + R[i:]
    return R

def simplify(P, tol):
    """Douglas-Peucker on a closed ring"""
    P = list(P)
    if len(P) < 5: return P
    def dp(pts):
        if len(pts) < 3: return pts
        a, b = np.array(pts[0]), np.array(pts[-1]); ab = b - a; L = np.hypot(*ab) or 1e-9
        q = np.array(pts[1:-1]) - a; dd = np.abs(ab[0] * q[:, 1] - ab[1] * q[:, 0]) / L
        k = int(np.argmax(dd)) + 1
        if dd[k - 1] > tol: return dp(pts[:k + 1])[:-1] + dp(pts[k:])
        return [pts[0], pts[-1]]
    n = len(P) // 2
    return dp(P[:n + 1])[:-1] + dp(P[n:] + [P[0]])[:-1]

def mask_polys(mask, u0, v0, d, tol=0.8, min_area=30.0):
    """grid mask (rows v, cols u) -> simple rings (keyholed) in hole yards"""
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    m = np.pad(mask.astype(float), 1)
    m = ndimage.gaussian_filter(m, 0.7)
    ny, nx = m.shape
    xs = u0 + (np.arange(nx) - 1) * d; ys = v0 + (np.arange(ny) - 1) * d
    fig = plt.figure(); cs = plt.contourf(xs, ys, m, levels=[0.5, 2.0]); plt.close(fig)
    rings = []
    for path in cs.get_paths():
        for poly in path.to_polygons():
            if len(poly) >= 4: rings.append([(float(x), float(y)) for x, y in poly])
    outers = [r for r in rings if poly_area(r) > 0]
    holes = [r for r in rings if poly_area(r) < 0]
    if not outers and holes:  # orientation convention flipped
        outers, holes = [r[::-1] for r in holes], [r[::-1] for r in outers]
    res = []
    for o in outers:
        if abs(poly_area(o)) < min_area: continue
        po = Path(o); hs = [h for h in holes if po.contains_point(h[0]) and abs(poly_area(h)) >= 6]
        r = keyhole(simplify(o, tol), [simplify(h, tol) for h in hs])
        res.append([[round(x, 1), round(y, 1)] for x, y in r])
    return res

class Frame:
    def __init__(s, T, P):
        s.T = np.array(T, float); f = np.array(P, float) - s.T; s.L = np.hypot(*f); s.f = f / s.L; s.r = np.array([s.f[1], -s.f[0]])
    def uv(s, p):
        d = np.asarray(p, float) - s.T; return (float(d @ s.r) / YD, float(d @ s.f) / YD)
    def en(s, u, v):
        u = np.asarray(u, float) * YD; v = np.asarray(v, float) * YD
        return s.T[0] + s.r[0] * u + s.f[0] * v, s.T[1] + s.r[1] * u + s.f[1] * v
    def bearing(s): return (math.degrees(math.atan2(s.f[0], s.f[1])) + 360) % 360

GAP10_FROM = 5   # CD_GAP10 (v1.63): from this hole on, a large no-data gap in the 2021 survey is the sea only where the 2010 OSNI DTM has no land there either; where it has land, that land fills the gap (levelled to the 2021 ground round the gap's edge). Hole 9's gap past its green (the clubhouse side) was being drawn as a pool of sea. Hole 1 has one behind its tee, out of its views: left as shipped (holes 1-4 unchanged)
INLAND_FROM, INLAND_M = 10, 150.0   # CD_BACK9: from this hole on, a gap neither survey covers more than INLAND_M metres inland of the shore line isn't sea: filled smoothly from the ground round it (14's and 15's far corners, past the pine belt)
def sea_filled(E, N, gap10=False, inland=False):
    z = z_at(E, N); nan = np.isnan(z)
    if nan.any():
        lab, n = ndimage.label(nan)
        sizes = ndimage.sum(nan, lab, range(1, n + 1))
        sea = np.zeros_like(nan)
        for k, sz in enumerate(sizes, 1):
            if sz > 400 and gap10:
                from dtm2010 import z10
                cm = lab == k; ring = ndimage.binary_dilation(cm, iterations=2) & ~nan
                zb = z10(E[cm], N[cm]); zr = z10(E[ring], N[ring]); ok = ~np.isnan(zr)
                off = float(np.median(z[ring][ok] - zr[ok])) if ok.sum() > 10 else 0.0
                land = ~np.isnan(zb) & (zb + off > SEA_Z)
                zz = z[cm]; zz[land] = zb[land] + off; z[cm] = zz
                cm2 = cm.copy(); cm2[cm] = ~land
                if inland: c_, t_, n_, o_ = SEA_LINE; cm2 &= (E - c_[0]) * n_[0] + (N - c_[1]) * n_[1] - o_ > -INLAND_M
                sea |= cm2 & (cm2.sum() > 400)
                print('  gap10: gap of', int(sz), 'cells,', int(land.sum()), 'filled from the 2010 DTM (offset %.2f m)' % off, int((~land).sum()), 'left')
                continue
            if sz > 400: sea |= lab == k
        z = np.where(sea, -1.6, z)
        gap = np.isnan(z)
        if gap.any():
            idx = ndimage.distance_transform_edt(gap, return_distances=False, return_indices=True)
            z = z[tuple(idx)]
            if inland:
                for _ in range(600): z = np.where(gap, ndimage.uniform_filter(z, 3, mode='nearest'), z)   # (a smooth sheet across the gap, held at its rim)
    return z

def stream14(F, ztee):
    """CD_BACK9: the stream left of 14's green: the LiDAR channel (ground more than .3 yd below its surroundings' 15-yd mean) joined up in STREAM_14, as outlines"""
    s = .5; us = np.arange(-80, 0, s); vs = np.arange(150, 230, s); U, V = np.meshgrid(us, vs); E, N = F.en(U, V); z = z_at(E, N); z = np.where(np.isnan(z), np.nanmean(z), z) / YD
    lo = (ndimage.gaussian_filter(z, 1.5) - ndimage.uniform_filter(z, 61)) < -.3; (a0, a1), (b0, b1) = STREAM_14; lo &= (U > a0) & (U < a1) & (V > b0) & (V < b1)
    lab, k = ndimage.label(lo); assert k, 'no channel left of 14'
    m = lab == 1 + int(np.argmax(ndimage.sum(lo, lab, range(1, k + 1))))
    return mask_polys(m, us[0], vs[0], s, tol=.4, min_area=15)
def pine_belt(F14):
    """CD_BACK9: the pines by 14 as course-local metres (E, N, radius yd, height yd, lean, lean angle): three staggered rows along BELT"""
    R = np.random.default_rng(1414); P = np.array(BELT, float); out = []; Lb = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    for row in range(3):
        s_ = row * 2.1 + 1
        while s_ < Lb[-1]:
            i = min(len(P) - 2, int(np.searchsorted(Lb, s_, 'right')) - 1); t = P[i + 1] - P[i]; t = t / np.hypot(*t); nrm = np.array([-t[1], t[0]])   # (out of the hole: right of the line's run is the green)
            if nrm[0] < 0: nrm = -nrm
            q = P[i] + t * (s_ - Lb[i]) + nrm * (BELT_IN + row * BELT_W / 2.4 + float(R.uniform(-1.2, 1.2))); e, n_ = F14.en(q[0], q[1])
            out.append((float(e), float(n_), float(R.uniform(4.3, 6.0)), float(R.uniform(*BELT_H)), float(R.uniform(0, .05)), float(R.uniform(0, 6.28)))); s_ += float(R.uniform(6.2, 8.8))
    return out
def wheel_view(F, L, R_yd=1450):
    """the seafront's big white Ferris wheel for the mountains' card on 15-18: [bearing on the card's arc, width in degrees]. No map position: in h17/07 it stands .8 deg left of the highest summit, taken 1,500 m from there; ~32 m across"""
    if WHEEL[0] is None:
        els = load_osm(); g = [ring_m(e['geometry']) for e in els if e.get('tags', {}).get('golf') == 'hole' and e['tags'].get('golf:course:name') == 'Championship' and e['tags']['ref'] == '17'][0]
        a = np.array(g[0]) + (np.array(g[-1]) - np.array(g[0])) * .52; s_ = np.array(ll2m(*MOURNE[0][:2])) - a; b = math.atan2(s_[0], s_[1]) - math.radians(.8); WHEEL[0] = a + 1500 * np.array([math.sin(b), math.cos(b)])
    T = np.array(F.T); M = np.array(F.en(0, L / 2)); Rm = R_yd * YD; dv = WHEEL[0] - T; dist = float(np.hypot(*dv)); dv = dv / dist; w = T - M; b = float(w @ dv); t = -b + math.sqrt(b * b - float(w @ w) + Rm * Rm); P = T + dv * t
    return [round((math.degrees(math.atan2(P[0] - M[0], P[1] - M[1])) + 360) % 360, 2), round(math.degrees(2 * math.atan(16 / dist)) * t / Rm, 2)]
WHEEL = [None]
NORTH = None
def north_view(F, L, ztee, belt):
    """CD_NORTH (CD_BACK9): the skyline ahead on the holes that play away from the mountains, for a backdrop card: from the Copernicus GLO-30 heights (north_cop30.npz), three bands (to 2.5 km, to 6 km, beyond),
    the highest angle (hundredths of a degree) every degree of bearing, seen from the hole's middle at its tee's height; the caravans' and farms' real bearings from OSM; and the pine belt's, where it's too far off to be real trees"""
    global NORTH
    if NORTH is None: NORTH = np.load(D + 'north_cop30.npz')
    z = NORTH['z']; la, lo, dl, dn = (float(NORTH[k]) for k in ('lat0', 'lon0', 'dlat', 'dlon')); M = np.array(F.en(0, L / 2)); a0, a1 = -85, 112; az = np.arange(a0, a1 + 1)
    B_ = ((700, 2500), (2500, 6000), (6000, 16000)); out = []
    for b0, b1 in B_:
        dd = np.arange(b0, b1, 40.0); t = np.radians(az)[:, None]; E = M[0] + np.sin(t) * dd; N = M[1] + np.cos(t) * dd
        r = (la - (LAT0 + N / 111320)) / dl; c = (LON0 + E / (111320 * K) - lo) / dn; ok = (r >= 0) & (c >= 0) & (r < z.shape[0] - 1) & (c < z.shape[1] - 1)
        h = np.where(ok, ndimage.map_coordinates(z, [np.clip(r, 0, z.shape[0] - 1), np.clip(c, 0, z.shape[1] - 1)], order=1), 0) - dd * dd * .87 / 12742000
        out.append(ndimage.gaussian_filter1d(np.degrees(np.arctan((h - ztee - 1.5) / dd)).max(1), .7))
    def rel(e, n_): dv = np.array([e, n_]) - M; return round((math.degrees(math.atan2(dv[0], dv[1])) + 180) % 360 - 180, 1), float(np.hypot(*dv))
    hs = []; si = []
    for e in load_osm():
        t = e.get('tags', {}); b = t.get('building')
        if b and e['type'] == 'way' and 'geometry' in e:
            a, dist = rel(*np.mean(ring_m(e['geometry']), 0))
            if a0 < a < a1 and 350 < dist < 2600: hs.append([a, round(math.degrees(5.5 / dist), 2), 1 if b == 'static_caravan' else 0, round(math.degrees(9 / dist), 2)])
        if t.get('man_made') == 'silo' and e['type'] == 'node':
            a, dist = rel(*ll2m(e['lat'], e['lon']))
            if a0 < a < a1 and dist > 350: si.append([a, round(math.degrees(17 / dist), 2)])
    R = np.random.default_rng(77); hs = [hs[i] for i in sorted(R.choice(len(hs), min(len(hs), 170), replace=False))] if hs else []
    pb = []
    for e, n_, r_, h, *_ in belt:
        a, dist = rel(e, n_); u, v = F.uv((e, n_))
        if a0 < a < a1 and v > L + 90: pb.append([a, round(math.degrees(math.atan(h * YD / dist)), 2)])
    return {'a': [a0, a1], 'el': [[int(round(x * 100)) for x in b] for b in out], 'houses': hs, 'silos': si, 'pines': sorted(pb)}
NORTH_HOLES = (10, 11, 12, 13, 14)   # the holes that play away from the mountains (bearings 5-32 deg); 15-18 turn back toward them (184-219 deg) and use the mountains' card
def b64h(a):
    q = np.clip(np.round(a * 100), -32768, 32767).astype('<i2')
    return base64.b64encode(q.tobytes()).decode()

TEE_ROOM_AT = {18: 2.4}   # CD_BACK9 (Neil's side, 21 Dec: use the longer box; 'less is ok when tee block won't let it'): 18's 539-551-yd box is 5 m wide, so 2.5 m either side at most; the game brings the markers in to fit (TEE_MARK2)
TEE_HARD_FROM = 5   # v1.63: from this hole on TEE_ROOM is a hard rule (holes 1-4 keep v1.62's picks)
TEE_MID, TEE_ROOM = 1.0, 3.2   # v1.62: the White spot kept this many metres in from both sides of its box, across the line off it (the game's two markers sit square to that line, about 2.4 yd either side of the ball, 1 yd in from the edge); each metre short costs TEE_MID m of card distance
def lat_room(P, q, g):
    """the room from q to the box's edge across the line off the tee (the lesser side, metres; 0 if q is outside)"""
    a = np.array(q, float); b = np.array(g[1] if math.dist(g[0], g[1]) > 1 else g[-1], float); f = b - a; f /= (np.hypot(*f) or 1); r = np.array([f[1], -f[0]]); PP = Path(P)
    if not PP.contains_point(tuple(a)): return 0.0
    out = []
    for sgn in (1, -1):
        t = 0.0
        while t < 15 and PP.contains_point(tuple(a + r * sgn * (t + .25))): t += .25
        out.append(t)
    return min(out)

def white_tee(g, n, tees):
    """the White tee: of the tee boxes by this hole's start, the one whose distance to the pin along the hole line best matches the card; none within 10 yd: the point that far back along the line"""
    want = CARD18[n][1] * YD; seg = [math.dist(g[i], g[i + 1]) for i in range(len(g) - 1)]; Ltot = sum(seg)
    def proj(p):
        best = None; acc = 0
        for i in range(len(g) - 1):
            a, b = np.array(g[i]), np.array(g[i + 1]); ab = b - a; t = max(0, min(1, float((np.array(p) - a) @ ab / (ab @ ab)))); q = a + ab * t; dd = float(np.hypot(*(np.array(p) - q)))
            if best is None or dd < best[0]: best = (dd, acc + t * seg[i])
            acc += seg[i]
        return best
    def at(s_):
        acc = 0
        for i in range(len(g) - 1):
            if s_ <= acc + seg[i]: t = (s_ - acc) / seg[i]; return (g[i][0] + (g[i + 1][0] - g[i][0]) * t, g[i][1] + (g[i + 1][1] - g[i][1]) * t), i
            acc += seg[i]
        return g[-1], len(g) - 2
    cands = []
    for f in tees:   # every spot on the box (a 0.5 m grid inside it): the one nearest the card's distance, then nearest the line
        P = np.array(f['P']); c = P.mean(0); off, s_ = proj(c)
        if off > 30 or s_ > Ltot * .5: continue
        (x0, y0), (x1, y1) = P.min(0), P.max(0); xs, ys = np.meshgrid(np.arange(x0, x1, .5), np.arange(y0, y1, .5)); pts = np.c_[xs.ravel(), ys.ravel()]
        pts = pts[Path(P).contains_points(pts)] if len(pts) else pts
        for q in (pts if len(pts) else [c]):
            o2, s2 = proj(q); er = abs((Ltot - s2) - want); lr = lat_room(P, q, g); cands.append((er + .05 * o2 + TEE_MID * max(0.0, TEE_ROOM - lr), tuple(q), s2, o2, er, lr))
    cands.sort(); ok = [k for k in cands if k[4] <= 10 * YD]
    if n >= TEE_HARD_FROM:   # (v1.63, holes 5 on: at least TEE_ROOM of box on both sides is a rule, not a cost: the roomy spot nearest the card's distance, within 10 yd if there is one, else within 20 yd (hole 5: its 429-yd box is 3.5 m wide, so the big box's far end))
        rm = sorted((k[4] + .05 * k[3], k) for k in cands if k[5] >= TEE_ROOM_AT.get(n, TEE_ROOM) and k[4] <= 20 * YD)
        if rm: ok = [k for _, k in rm if k[4] <= 10 * YD] or [rm[0][1]]
   # (within 10 yd of the card's distance; the room across the box only chooses among those spots)
    if ok:
        _, c, s_, off, _, _ = ok[0]; pick = {'how': 'tee box', 'yd_to_pin': round((Ltot - s_) / YD, 1), 'off_line_yd': round(off / YD, 1)}
        _, i = at(s_); return [c] + list(g[i + 1:]), pick
    s_ = max(0.0, Ltot - want); p, i = at(s_)
    return [p] + list(g[i + 1:]), {'how': 'on the line (no tee box within 10 yd)', 'yd_to_pin': round(want / YD, 1), 'nearest_box_off_yd': round(cands[0][0] / YD, 1) if cands else None}

# PATH_OFF: paths left out of a hole, by OSM way: hole: (way, ...). Every track OSM tags as grass was painted as grey stone; Neil 21 Dec 21:55 'No stone path' (his photos show plain ground). Tracks with no surface in OSM stay (2's main path by the tee)
PATH_OFF = {1: (486403989, 486403993), 2: (486403993,), 3: (486458044, 486458049), 4: (486458044, 486458027, 486458049), 5: (486458044,), 6: (486458044,), 9: (486403989,), 13: (486458024,), 15: (486458024,)}

def main(out, holes):
    els = load_osm()
    tag = lambda e: e.get('tags', {})
    HW = {tag(e)['ref']: ring_m(e['geometry']) for e in els if tag(e).get('golf') == 'hole' and tag(e).get('golf:course:name') == 'Championship'}
    feats = {k: [] for k in ('green', 'fairway', 'tee', 'bunker', 'rough', 'heath', 'scrub', 'beach', 'breakwater', 'wood')}
    for e in els:
        t = tag(e); k = t.get('golf') or t.get('natural') or t.get('man_made')
        if k in feats and e['type'] in ('way', 'relation'):
            for P in polys(e):
                if len(P) >= 4: feats[k].append({'P': P[:-1] if math.dist(P[0], P[-1]) < .05 else P, 'in': inners(e), 'id': e['id'], 't': t})
    paths = [(e['id'], ring_m(e['geometry'])) for e in els if e['type'] == 'way' and tag(e).get('highway') in ('path', 'footway', 'track', 'service', 'steps', 'cycleway', 'bridleway')]
    coast = [ring_m(e['geometry']) for e in els if e['type'] == 'way' and tag(e).get('natural') == 'coastline']
    starts = {n: HW[n][0] for n in HW}
    global SEA_LINE, MOURNE_D
    MOURNE_D = mourne()
    global MDEM
    MDEM = mourne_dem(); print('mourne dem', len(MDEM['v']) // 3, 'verts', len(MDEM['t']) // 3, 'tris')
    cp = np.array([p for P in coast for p in P if -600 < p[0] < 900 and -900 < p[1] < 450])
    cm = cp.mean(0); _, _, vt = np.linalg.svd(cp - cm); t = vt[0]; nrm = np.array([-t[1], t[0]])
    land_c = np.mean([HW[k][0] for k in '1234'], 0)
    if (land_c - cm) @ nrm > 0: nrm = -nrm
    offs = []
    for s_ in np.arange(-700, 701, 50):
        b0 = cm + t * s_
        for o in np.arange(0, 600, 2.0):
            z = z_at(*(b0 + nrm * o))
            if np.isnan(z) or z <= SEA_Z: offs.append(o); break
    SEA_LINE = (cm, t, nrm, float(np.median(offs)))
    print('sea line', np.round(cm), np.round(t, 3), np.round(nrm, 3), 'waterline off m', SEA_LINE[3], 'spread', np.percentile(offs, [10, 90]))
    F14 = Frame(*[white_tee(HW['14'], 14, feats['tee'])[0][k] for k in (0, -1)]); BELT_EN = pine_belt(F14); STREAM_EN = [[tuple(map(float, F14.en(*p))) for p in P] for P in stream14(F14, 0)]
    D = {}
    for n in holes:
        g = HW[str(n)]; g, TEE_PICK = white_tee(g, n, feats['tee'])
        F = Frame(g[0], g[-1])
        CL = [F.uv(p) for p in g]; CL[0] = (0.0, 0.0); CL[-1] = (0.0, round(F.L / YD, 1))
        L = CL[-1][1]
        U0 = math.floor(min(p[0] for p in CL)) - 70; U1 = math.ceil(max(p[0] for p in CL)) + 70; V0 = -30; V1 = int(round(L + 60))
        crop = {'U0': U0, 'U1': U1, 'V0': V0, 'V1': V1}
        hu0, hu1, hv0, hv1 = U0 - 130, U1 + 130, V0 - 70, V1 + 140
        if n in CROP_MORE: a_, b_, c_, e_ = CROP_MORE[n]; U0 -= a_; U1 += b_; V0 -= c_; V1 += e_; crop = {'U0': U0, 'U1': U1, 'V0': V0, 'V1': V1}
        d = 2.0; nu = int((hu1 - hu0) / d) + 1; nv = int((hv1 - hv0) / d) + 1
        uu, vv = np.meshgrid(hu0 + np.arange(nu) * d, hv0 + np.arange(nv) * d)
        Eg, Ng = F.en(uu, vv)
        zm = sea_filled(Eg, Ng, gap10=n >= GAP10_FROM, inland=n >= INLAND_FROM)
        ztee = float(z_at(*F.T))
        Hy = (zm - ztee) / YD
        Hy17 = Hy   # (the z17 ground: the lies, rough and plants below are laid out from it, as in v1.68)
        if GND_ON:   # CD_Z20GND: the ground itself from z20 wherever it has data (and z17 had land there: z17's gaps keep their sea / 2010 fill), z17 blended in over GND_FADE yd at its edge
            zg = gnd_z(Eg, Ng); ok = ~np.isnan(zg) & ~np.isnan(z_at(Eg, Ng))
            x_ = np.clip(ndimage.distance_transform_edt(ok) * d / GND_FADE, 0, 1); wg = x_ * x_ * (3 - 2 * x_)
            Hy = (np.where(ok, zm + wg * (np.where(ok, zg, 0) - zm), zm) - ztee) / YD
            GND_STAT[n] = {'z20': round(float(ok.mean()), 4), 'full': round(float((wg >= 1).mean()), 4)}
        teeP = [P for P in ([F.uv(q) for q in f['P']] for f in feats['tee']) if any(hu0 < u < hu1 and hv0 < v < hv1 for u, v in P)]
        if teeP and False:   # (v1.61: off again: the tees keep the lidar's raised platform, its open sides edged in boards by the paint) CD_TEE: each tee platform's bank eased over ~3 yd (a natural bank, not a step); the tee top keeps the lidar's level
            tm = np.zeros(uu.shape, bool); pts_ = np.c_[uu.ravel(), vv.ravel()]
            for P in teeP: tm.ravel()[Path(P).contains_points(pts_)] = True
            dt = ndimage.distance_transform_edt(~tm) * d; sm_ = ndimage.gaussian_filter(Hy, 1.4)
            w_ = np.clip((dt - .5) / 3.0, 0, 1) * np.clip((6.0 - dt) / 2.0, 0, 1); w_ = np.where(tm, 0, w_)
            Hy = Hy * (1 - w_) + sm_ * w_
        box = (hu0, hu1, hv0, hv1)
        def tf(P): return [F.uv(p) for p in P]
        def keep(P, pad=0):
            return any(U0 - 25 - pad <= u <= U1 + 25 + pad and V0 - 25 - pad <= v <= V1 + 25 + pad for u, v in P)
        def rnd(P): return [[round(u, 1), round(v, 1)] for u, v in P]
        def clipH(P, b=None):
            b = b or (U0 - 30, U1 + 30, V0 - 25, V1 + 30); Q = clip_rect(P, *b); return rnd(Q) if len(Q) >= 3 else None
        # greens
        pin = (0.0, L); GREEN = None; OG = []
        for f in feats['green']:
            P = tf(f['P'])
            if Path(P).contains_point(pin): GREEN = P
            elif keep(P): q = clipH(P); OG.append(q) if q else None
        assert GREEN, 'no green at the pin'
        if n in GREEN_MAP: GREEN = [tuple(p) for p in GREEN_MAP[n]]
        G = np.array(GREEN); c = G.mean(0); ev, evec = np.linalg.eigh(np.cov((G - c).T)); rx, ry = np.sqrt(ev) * 2.0
        rot = math.atan2(evec[1, 1], evec[0, 1])
        # fairways (OSM inners keyholed in), own = crossed by the hole line
        def crosses(P):
            pth = Path(P)
            for i in range(1, len(CL)):
                a, b = np.array(CL[i - 1]), np.array(CL[i])
                for t in np.linspace(0, 1, 60):
                    if pth.contains_point(tuple(a + (b - a) * t)): return True
            return False
        FWY = []
        for f in feats['fairway']:
            P = tf(f['P'])
            if not keep(P): continue
            inn = [tf(h) for h in f['in']] if n != 17 else []   # (17: its hole is the big bunker, painted over the fairway: no seam to it)
            own = crosses(P)
            P2 = keyhole(P, inn) if inn else P
            q = clipH(P2)
            if q: FWY.append({'own': own, 'poly': q})
        # tees: own = nearest hole start is this hole's; used = holds the origin
        TEES = []
        for f in feats['tee']:
            P = tf(f['P'])
            if not keep(P): continue
            cen = np.mean(f['P'], 0); near = min(starts, key=lambda k: math.dist(cen, starts[k]))
            used = Path(P).contains_point((0, 0))
            own = near == str(n) and math.dist(cen, starts[str(n)]) < 60
            q = clipH(P)
            if q: TEES.append({'own': own, 'used': used, 'poly': q})
        TEES.sort(key=lambda t: (not t['used'], not t['own']))
        BUNK = []
        for f in feats['bunker']:   # (17's 36-yd bunker in mid-fairway (way 1375667718) was a pond until it was converted (Neil 21 Dec): the 2010 LiDAR has the old water, dead flat at 4.55 m; the 2021 one, used here, has it dished ~.85 m. Provisional: its shape and lips follow his photos)
            P = tf(f['P'])
            if keep(P, -10) and all(U0 - 30 <= u <= U1 + 30 and V0 - 25 <= v <= V1 + 30 for u, v in P): BUNK.append({'deep': False, 'poly': rnd(B17 if n == 17 and f['id'] in WILD_BUNK else P), **({'wild': True} if n >= 10 and f['id'] in WILD_BUNK else {})})
        for P in BUNK_ADD.get(n, []): BUNK.append({'deep': False, 'poly': rnd(P)})
        for P, dp in DUG.get(n, []): BUNK.append({'deep': False, 'poly': rnd(P), 'dig': dp})
        # playing surfaces mask on the H grid (for the rough / marram rules)
        def rast(Ps):
            m = np.zeros(uu.shape, bool)
            pts = np.c_[uu.ravel(), vv.ravel()]
            for P in Ps:
                Pa = np.array(P); bu0, bv0 = Pa.min(0) - 2; bu1, bv1 = Pa.max(0) + 2
                sel = (pts[:, 0] >= bu0) & (pts[:, 0] <= bu1) & (pts[:, 1] >= bv0) & (pts[:, 1] <= bv1)
                if sel.any(): m.ravel()[np.where(sel)[0][Path(P).contains_points(pts[sel])]] = True
            return m
        play = rast([f['poly'] for f in FWY] + [t['poly'] for t in TEES] + [b['poly'] for b in BUNK] + WALKS.get(n, []) + [GREEN] + OG)
        fw_or_green = rast([f['poly'] for f in FWY] + [GREEN] + OG + [t['poly'] for t in TEES])
        dist_play = ndimage.distance_transform_edt(~play) * d
        # height above the nearest playing surface
        idx = ndimage.distance_transform_edt(~fw_or_green, return_distances=False, return_indices=True)
        above = (Hy17 - Hy17[tuple(idx)]) * YD
        gy, gx = np.gradient(Hy17 * YD, d * YD); slope = np.degrees(np.arctan(np.hypot(gx, gy)))
        slope_s = ndimage.uniform_filter(slope, 3)
        land = zm > SEA_Z + 0.6
        heath = rast([tf(f['P']) for f in feats['heath'] if keep(tf(f['P']), 60)])
        scrub = rast([tf(f['P']) for f in feats['scrub'] if keep(tf(f['P']), 60)])
        sea0 = zm <= SEA_Z
        near_sea = ndimage.distance_transform_edt(~sea0) * d < 70
        beachm = (rast([tf(f['P']) for f in feats['beach']]) | (near_sea & (zm < SEA_Z + 2.4))) & (zm > SEA_Z + .15)
        rev = rast([tf(f['P']) for f in feats['breakwater'] if keep(tf(f['P']), 60)])
        dune = (slope_s > 11) | (above > 1.6)
        marram = land & ~play & ~beachm & ~rev & (((dist_play > 9) & dune) | (heath & (dist_play > 3)) | (scrub & (dist_play > 3)))
        marram = ndimage.binary_opening(marram, iterations=1)
        marram = ndimage.binary_closing(marram, iterations=2) & ~play & land & ~beachm
        blow = marram & (slope > 30) & (dist_play > 12)
        blow = ndimage.binary_opening(blow, iterations=1)
        # only the crop's neighbourhood carries lies; polygons clipped there
        inC = (uu >= U0 - 30) & (uu <= U1 + 30) & (vv >= V0 - 25) & (vv <= V1 + 30)
        tall_ = marram & ~((np.abs(uu) < 8.5) & (vv > -14) & (vv < 10)) if n == 16 else marram   # (TEE_CLEAR: 16's tall marram hid the left marker of the tee in use)
        FESC = mask_polys(tall_ & inC, hu0, hv0, d) + [rnd(P) for P in ISLES.get(n, [])]   # (CD_BACK9: + the straw between the mown strips)
        waste_m = (beachm | blow) & inC & ~play
        PINE = mask_polys(waste_m, hu0, hv0, d, tol=.6, min_area=12)
        sea_m = (zm <= SEA_Z) & inC
        # heather patches (CD_HEATH paint): through the marram and the OSM heath, away from play
        hk, hr, hs, hpad, hsty = HEATHER.get(n, (1, (2.0, 5.5), 0, 1, None))   # (CD_HEATH2)
        ii, jj = np.where((marram | heath) & inC & (dist_play > 4) & land & (slope_s > hs))
        if n in HEATH_AT and len(ii): kp = HEATH_AT[n](uu[ii, jj], vv[ii, jj]); ii, jj = ii[kp], jj[kp]
        HEATH = []
        if len(ii):
            Rh = np.random.default_rng(3000 + n)
            for s0 in Rh.choice(len(ii), size=min(len(ii), int(min(700, int(len(ii) * d * d / 90)) * hk)), replace=False):
                HEATH.append([round(float(uu[ii[s0], jj[s0]] + Rh.uniform(-1, 1)), 1), round(float(vv[ii[s0], jj[s0]] + Rh.uniform(-1, 1)), 1), round(float(Rh.uniform(*hr)), 1)])
        HEATH += [list(map(float, x)) for x in HEATH_ADD.get(n, [])]
        # straw-dry rough on the dune shoulders and banks (Riviera's LAB.dry paint): rough cells on a slope or raised, not beside the fairway
        drym = land & ~play & ~marram & ~beachm & ~rev & (dist_play > 2.5) & ((slope_s > 6) | (above > .8)) & inC
        if n in STRAW: drym |= rast(STRAW[n]) & land & ~play & ~marram & ~beachm & (dist_play > 2.5) & inC
        drym = ndimage.binary_opening(drym, iterations=1)
        DRY = []
        for P in mask_polys(drym, hu0, hv0, d, tol=.8, min_area=20):
            pa = np.array(P); i0 = np.clip(((pa[:, 1] - hv0) / d).astype(int), 0, nv - 1); j0 = np.clip(((pa[:, 0] - hu0) / d).astype(int), 0, nu - 1)
            gu = float(np.mean(gx[i0, j0])); gv = float(np.mean(gy[i0, j0]))
            DRY.append({'p': P, 'a': round(math.atan2(-gv, -gu), 2), 'k': round(float(min(1, max(0, np.mean(slope_s[i0, j0]) / 20))), 2)})
        for P in ISLE_DRY.get(n, []): DRY.append({'p': rnd(P), 'a': 1.57, 'k': .6})
        WATER = [{'kind': 'sea', 'poly': P} for P in mask_polys(sea_m, hu0, hv0, d, tol=1.0, min_area=200)]
        STREAM = []
        if n >= 10:   # (14's stream, on every hole that has it in its map: 15 too)
            for P in STREAM_EN:
                q = clip_rect([F.uv(p) for p in P], U0 - 25, U1 + 25, V0 - 20, V1 + 25)
                if len(q) >= 3: STREAM.append(rnd(q))
        # islands: gorse (kind 1, some in bloom: kind 6) and heather (kind 4: a low pad in the heather tones)
        R = np.random.default_rng(1000 + n)
        isl = []; stones = []; lip = []; hedge_ = []
        for t_ in TEES:   # marram along each tee's edge (not its front), leaning in over the mown edge
            P = t_['poly']; A2 = poly_area(P); o = 1 if A2 > 0 else -1
            for i in range(len(P)):
                a_, b_ = P[i], P[(i + 1) % len(P)]; Ls = math.dist(a_, b_)
                if Ls < 1e-6: continue
                tu, tv = (b_[0] - a_[0]) / Ls, (b_[1] - a_[1]) / Ls; nu_, nv_ = o * tv, -o * tu
                if nv_ > .7: continue
                for t in np.arange(0, Ls, .7):
                    if R.random() < .35: continue
                    oo = float(R.uniform(.6, 2.0)); uu_, vv_ = a_[0] + tu * t + nu_ * oo, a_[1] + tv * t + nv_ * oo
                    i2 = int(round((vv_ - hv0) / d)); j2 = int(round((uu_ - hu0) / d))
                    if 0 <= i2 < nv and 0 <= j2 < nu and fw_or_green[i2, j2]: continue
                    lip.append([round(uu_, 2), round(vv_, 2), round(math.atan2(nv_, nu_), 2), int(R.random() < .5), round(float(R.uniform(1.6, 3.0)), 2)])
        for b in BUNK:   # the bunker beards: long leaning mops along each bunker's outer edge
            P = b['poly']; A2 = poly_area(P); o = 1 if A2 > 0 else -1
            if b.get('wild'):   # (WILD_BUNK: low islands of marram in the sand, thicker toward the far end, and a low ragged lip along the left / far edge)
                Rw = np.random.default_rng(1717); pw = Path(P); cen = np.mean(P, 0)
                for cu, cv, rr in I17:
                    for _ in range(int(rr * rr * 3.4)):
                        t, q_ = Rw.uniform(0, 6.283), rr * math.sqrt(Rw.random()); u, v = cu + math.cos(t) * q_, cv + math.sin(t) * q_ * .8
                        if pw.contains_point((u, v)): lip.append([round(u, 2), round(v, 2), round(float(Rw.uniform(0, 6.28)), 2), int(Rw.random() < .4), round(float(Rw.uniform(.8, 1.45)), 2)])
                for i in range(len(P)):
                    a_, b_ = P[i], P[(i + 1) % len(P)]; Ls = math.dist(a_, b_); mx = (a_[0] + b_[0]) / 2 - cen[0]; my = (a_[1] + b_[1]) / 2 - cen[1]
                    if Ls < 1e-6 or -mx * .75 + my * .35 < 1.5: continue
                    for t in np.arange(0, Ls, .5):
                        if Rw.random() < .2: continue
                        lip.append([round(a_[0] + (b_[0] - a_[0]) * t / Ls + float(Rw.uniform(-.5, .5)), 2), round(a_[1] + (b_[1] - a_[1]) * t / Ls + float(Rw.uniform(-.5, .5)), 2), round(float(Rw.uniform(0, 6.28)), 2), 1, round(float(Rw.uniform(.9, 1.5)), 2)])
                continue
            for i in range(len(P)):
                a_, b_ = P[i], P[(i + 1) % len(P)]; Ls = math.dist(a_, b_)
                if Ls < 1e-6: continue
                tu, tv = (b_[0] - a_[0]) / Ls, (b_[1] - a_[1]) / Ls; nu_, nv_ = o * tv, -o * tu
                for t in np.arange(0, Ls, .55):
                    if R.random() < .3: continue
                    oo = float(R.uniform(.2, 1.1)); lip.append([round(a_[0] + tu * t + nu_ * oo, 2), round(a_[1] + tv * t + nv_ * oo, 2), round(math.atan2(nv_, nu_), 2), 1, round(float(R.uniform(1.3, 2.3)), 2)])
        def free(u, v, r):
            i = int(round((v - hv0) / d)); j = int(round((u - hu0) / d))
            if not (0 <= i < nv and 0 <= j < nu): return False
            return dist_play[i, j] > r + 2.5 and land[i, j] and not beachm[i, j]
        def scatter(mask, dens, kinds, rr, hh):
            ii, jj = np.where(mask & inC)
            if not len(ii): return
            area = len(ii) * d * d; k = int(area * dens)
            for s in R.choice(len(ii), size=min(k, len(ii)), replace=False):
                u = float(uu[ii[s], jj[s]] + R.uniform(-1, 1)); v = float(vv[ii[s], jj[s]] + R.uniform(-1, 1))
                kind = kinds[int(R.integers(len(kinds)))]; a = float(R.uniform(*rr)); b = a * float(R.uniform(.6, 1))
                if not free(u, v, a): continue
                isl.append([round(u, 1), round(v, 1), round(a, 2), round(b, 2), round(float(R.uniform(0, 6.28)), 2), kind, round(float(R.uniform(*hh)), 2)])
        def stands(mask, n_seed_per, kinds, rr, hh, spread, per):   # gorse in banks: a seed, then a clump of overlapping bushes round it
            ii, jj = np.where(mask & inC)
            if not len(ii): return
            k = int(len(ii) * d * d * n_seed_per)
            for s0 in R.choice(len(ii), size=min(k, len(ii)), replace=False):
                cu, cv = float(uu[ii[s0], jj[s0]]), float(vv[ii[s0], jj[s0]])
                for _ in range(per):
                    u = cu + float(R.normal(0, spread)); v = cv + float(R.normal(0, spread)); a = float(R.uniform(*rr)); b = a * float(R.uniform(.65, 1))
                    i2 = int(round((v - hv0) / d)); j2 = int(round((u - hu0) / d))
                    if not (0 <= i2 < nv and 0 <= j2 < nu) or not mask[i2, j2] or not free(u, v, a * .6): continue
                    isl.append([round(u, 1), round(v, 1), round(a, 2), round(b, 2), round(float(R.uniform(0, 6.28)), 2), kinds[int(R.integers(len(kinds)))], round(float(R.uniform(*hh)), 2)])
        stands(scrub & ~play, 1 / 22.0, [7], (3.2, 6.0), (2.4, 3.6), 4.2, 6)   # OSM gorse (Ulex): banks of big masses over the dune faces (kind 7: CD_GORSE)
        stands(heath & marram & ~scrub, 1 / 70.0, [7], (2.8, 5.4), (2.1, 3.2), 3.8, 6)   # gorse banks in the OSM heath
        stands(marram & ~heath & ~scrub & (slope_s > 12) & (dist_play > 9), 1 / 420.0, [7], (2.6, 5.0), (2.0, 3.0), 3.4, 5)   # and on the steeper dune faces
        scatter(heath & marram & ~scrub, 1 / 70.0, [1, 6, 6, 4, 4, 4], (1.0, 2.2), (.5, 1.2))  # OSM heath: gorse and heather
        scatter(marram & ~heath & ~scrub & (dist_play > 14), 1 / 260.0, [1, 6, 4, 4], (.9, 1.8), (.4, 1.0))  # a little through the dunes
        # marram clumps: long leaning mops (the bunker beards' instanced mesh) through the band where the rough gives way to the dunes, all leaning down the prevailing south-westerly
        lean = math.radians((45 - F.bearing()) % 360); ii, jj = np.where(marram & inC & (dist_play > 2) & (dist_play < 26))
        if len(ii):
            for s0 in R.choice(len(ii), size=min(3000, len(ii), int(len(ii) * d * d / 2.4)), replace=False):
                u = float(uu[ii[s0], jj[s0]] + R.uniform(-1, 1)); v = float(vv[ii[s0], jj[s0]] + R.uniform(-1, 1))
                lip.append([round(u, 2), round(v, 2), round(lean + float(R.normal(0, .35)), 2), int(R.random() < .55), round(float(R.uniform(2.2, 3.8)), 2)])
        for k_, ln in enumerate(HEDGE.get(n, [])):   # (kind 8, CD_HEDGE: a tall leafy bank 6-10 yd high, no bloom: Neil's pick B, 21 Dec 23:14, from his h17/02)
            Rq = np.random.default_rng(1750 + k_)
            for (ua, va), (ub, vb) in zip(ln[:-1], ln[1:]):
                for t in np.arange(0, math.dist((ua, va), (ub, vb)), 1.05 if k_ == 0 else 1.35):
                    f_ = t / math.dist((ua, va), (ub, vb)); r_ = float(Rq.uniform(3.6, 5.4)); u = ua + (ub - ua) * f_ + float(Rq.uniform(-13, 6) if k_ == 0 else Rq.uniform(-9, 7)); v = va + (vb - va) * f_ + float(Rq.normal(0, 1.5))
                    if free(u, v, r_ * .5): hedge_.append([round(u, 1), round(v, 1), round(r_, 2), round(r_ * float(Rq.uniform(.75, 1)), 2), round(float(Rq.uniform(0, 6.28)), 2), 8, round(float(Rq.uniform(6.0, 10.0)), 2)])
        g7 = [x for x in isl if x[5] == 7]; o7 = [x for x in isl if x[5] != 7]
        c7 = G7_CAP.get(n, 460)
        if n in G7_KEEP: Rg = np.random.default_rng(7000 + n); g7 = [x for x in g7 if Rg.random() < G7_KEEP[n](x[0], x[1])]
        if len(g7) > c7: g7 = [g7[i] for i in sorted(R.choice(len(g7), c7, replace=False))]
        if len(o7) > 160: o7 = [o7[i] for i in sorted(R.choice(len(o7), 160, replace=False))]
        if n in G7_BIG:
            for x in g7:
                k_ = min(G7_BIG[n], max(1.0, (dist_play[int(round((x[1] - hv0) / d)), int(round((x[0] - hu0) / d))] - 2.0) / x[2])); x[2] = round(x[2] * k_, 2); x[3] = round(x[3] * k_, 2); x[6] = round(x[6] * (1 + (k_ - 1) * .4), 2)
        if n == 10: g7 = [x for i, x in enumerate(g7) if i % 9]   # (its fly-over and green view came to 191k / 197k triangles, over the 190k limit)
        if n >= 10:   # (TEE_CLEAR: no tall bush reaching within 4.2 yd of the line beside the tee in use: on 17 one hid a marker and part of the shot)
            n7 = len(g7) + len(o7); tall = lambda x: x[6] > .8 and x[1] > -20 and x[1] < 14 and abs(x[0]) - x[2] < 4.2; g7 = [x for x in g7 if not tall(x)]; o7 = [x for x in o7 if not tall(x)]
            if n7 > len(g7) + len(o7): print(n, 'TEE_CLEAR dropped', n7 - len(g7) - len(o7))
        if n == 14: far = lambda x: not (x[6] > .6 and x[0] > 0 and -20 < x[1] < 45 and x[0] - x[2] < 9.5); g7 = [x for x in g7 if far(x)]; o7 = [x for x in o7 if far(x)]   # (CD14_TRIM, Neil 22 Dec 'I prefer trimmed': the gorse just ahead on the right of 14's tee)
        isl = g7 + o7 + hedge_   # (a ceiling on the islands' instances: Coniferous carries 121-213, each a few bushes)
        if hpad < 1: Rk = np.random.default_rng(5000 + n); isl = [x for x in isl if x[5] != 4 or (Rk.random() < hpad and (n not in HEATH_AT or bool(HEATH_AT[n](x[0], x[1]))))]   # (CD_HEATH2: the heather pads thinned per hole, after the ceilings: the gorse and the rest keep their places)
        for f in feats['breakwater']:
            P = tf(f['P'])
            if not keep(P, 40): continue
            pa = np.array(P); bu0, bv0 = pa.min(0); bu1, bv1 = pa.max(0); pth = Path(P)
            for _ in range(int(abs(poly_area(P)) / 1.6)):
                u, v = R.uniform(bu0, bu1), R.uniform(bv0, bv1)
                if pth.contains_point((u, v)) and U0 - 30 <= u <= U1 + 30 and V0 - 25 <= v <= V1 + 30:
                    stones.append([round(float(u), 1), round(float(v), 1), round(float(R.uniform(.45, 1.0)), 2), round(float(R.uniform(0, 6.28)), 2)])
        # cart paths and footpaths (clipped to the map)
        PATHS = []
        for pid, P in paths:
            if pid in PATH_OFF.get(n, ()): continue
            Q = [F.uv(p) for p in P]
            run = []
            for q in Q:
                if U0 - 20 <= q[0] <= U1 + 20 and V0 - 20 <= q[1] <= V1 + 25: run.append([round(q[0], 1), round(q[1], 1)])
                else:
                    if len(run) >= 2: PATHS.append(run)
                    run = []
            if len(run) >= 2: PATHS.append(run)
        # fairway edges every 4 yd along the line (own fairways), for the caddie and the camera
        FWL, FWR = [], []
        own = [f['poly'] for f in FWY if f['own']]
        def cl_u(v):
            for i in range(1, len(CL)):
                (a, b), (x, y) = CL[i - 1], CL[i]
                if v <= y or i == len(CL) - 1: return a + (x - a) * min(1, max(0, (v - b) / ((y - b) or 1)))
        if own:
            vmin = min(p[1] for P in own for p in P); vmax = max(p[1] for P in own for p in P)
            for v in range(int(math.ceil(vmin / 4) * 4), int(vmax) + 1, 4):
                c0 = cl_u(v); us = np.arange(c0 - 80, c0 + 80, .5)
                ins = np.zeros(len(us), bool)
                for P in own: ins |= Path(P).contains_points(np.c_[us, np.full(len(us), v)])
                if not ins.any(): continue
                # the run nearest the line
                runs = []; s = None
                for i, x in enumerate(ins):
                    if x and s is None: s = i
                    if not x and s is not None: runs.append((s, i - 1)); s = None
                if s is not None: runs.append((s, len(us) - 1))
                a, b = min(runs, key=lambda r: 0 if us[r[0]] <= c0 <= us[r[1]] else min(abs(us[r[0]] - c0), abs(us[r[1]] - c0)))
                FWL.append([round(float(us[a]), 1), v]); FWR.append([round(float(us[b]), 1), v])
        if n in WALKS and (own or n == 7):   # (CD_BACK9: the mown strips joined to the fairway they run into, one outline; the caddie's edges above stay the fairway's own)
            g_ = .2; Wp = [np.array(P, float) for P in WALKS[n]]; k_ = next((i for i, f in enumerate(FWY) if (f['own'] or n == 7) and any(Path(f['poly']).contains_points(W).any() for W in Wp)), None); al = Wp + ([np.array(FWY[k_]['poly'])] if k_ is not None else [])
            lo_ = np.min([a.min(0) for a in al], 0) - 2; hi_ = np.max([a.max(0) for a in al], 0) + 2; gu_ = np.arange(lo_[0], hi_[0], g_); gv_ = np.arange(lo_[1], hi_[1], g_); UU, VV = np.meshgrid(gu_, gv_); q_ = np.c_[UU.ravel(), VV.ravel()]
            m_ = np.zeros(len(q_), bool)
            for a in al: m_ |= Path(a).contains_points(q_)
            Us = mask_polys(m_.reshape(UU.shape), gu_[0], gv_[0], g_, tol=.22, min_area=20); own_c = np.mean(FWY[k_]['poly'], 0) if k_ is not None else None
            Uq = max(Us, key=lambda P: abs(poly_area(P))); FWY += [{'own': False, 'poly': P} for P in Us if P is not Uq]   # (a strip that doesn't reach the fairway stays its own)
            if k_ is not None: FWY[k_] = {'own': FWY[k_]['own'], 'poly': Uq}
            else: FWY.append({'own': False, 'poly': Uq})   # (18's: mown paths round the two islands, stopping at the fairway's edge)
        # the sea for the horizon: the coast's line (OSM coastline nodes near holes 1-4, fitted), moved out to the SEA_Z waterline; normal toward the sea
        cm, t, nrm, off = SEA_LINE
        p0 = np.array(F.uv(cm + nrm * off)); p1 = np.array(F.uv(cm + nrm * (off + 100)))
        nn = (p1 - p0) / np.hypot(*(p1 - p0))
        lake = [round(float(p0[0]), 1), round(float(p0[1]), 1), round(float(nn[0]), 4), round(float(nn[1]), 4), 0, round((SEA_Z - ztee) / YD, 2)]
        # LAB: the look (lab systems the other data courses use)
        LAB = {
            'islands': {'isl': isl, 'stones': stones, 'lip': lip, 'wasteLie': 'sand', 'tuftFar': 100, 'tuftNear': 60,
                        'pal': {'shrub': ['#2f3f1f', '#36471f', '#2a3a1c', '#3b4b25', '#33441f', '#2c3d1b', '#405126', '#374a22'],
                                'broom': ['#e8b923', '#f0c534', '#e0a51e', '#3c4c24', '#efc23a', '#33441f'],
                                'fescue': HEATH_STYLE[hsty]['pad'] if hsty else ['#9e2f5c', '#b4406c', '#8a2a50', '#c0507a', '#963a62'],
                                'skirt': ['#8f7f5c', '#857655', '#9a8964'],
                                'pad': ['#6f7d45', '#7a8a4c', '#66753f'],
                                'lip': ['#9a9a5c', '#a8a464', '#8c8e54', '#b8ad6e', '#949456', '#c2b478'],
                                'rust': ['#d3c287', '#c9b67a', '#ddcd98', '#bcaa70'], 'lean': .32}},
            'bunkerLip': {'mops': {'gap': -0.95, 'k0': 1.55, 'k1': 1.25, 'p1': .8, 'p2': .22, 'step': .26}, 'faceW': .9, 'face': 'rgba(170,146,104,.55)' if POTS else 'rgba(255,250,238,.5)',
                          'shadeW': .75 if POTS else .42, 'shade': 'rgba(60,44,26,.66)' if POTS else 'rgba(78,58,34,.58)', 'lip': '#6b6a3a', 'step': .4, 'gap': .2, 'jit': .4, 'r0': .13, 'r1': .22},
            'waste': {'sand': '#e9dcbc', 'mottle': ['#f2e8d0', '#e1d2ae', '#efe3c6', '#d9c9a2', '#f6eedb'], 'scrub': '#6d7247', 'straw': '#a08a5a',
                      'tufts': .03, 'tuftCol': ['#a59a62', '#b4a56c', '#9a915c', '#c0ae74'], 'dabs': 0, 'edge': .5, 'litter': .05},
            'bunkerSand': '#d6c29b' if POTS else '#e8dbbd',   # (CD_POTS: darker sand, as on reference 11)
            'sandTex': {'pits': .35, 'col': 'rgba(150,126,90,.2)', 'hi': 'rgba(255,250,236,.5)', 'streak': .08},
            'obGrey': False,
            'triCap': {'far': [5, 4], 'inkCut': 260, 'flyFar': True, 'lumpFar': [5, 4], 'ulumpFar': [5, 4], 'moundFar': [8, 3], 'stoneFar': 0},   # (Coniferous's: the far bushes and mounds in fewer facets; v1.62 stoneFar: the revetment's rocks past the far-detail distance as 20-facet stones, CD_STONE_FAR)
            'dry': DRY,
            'heath': HEATH, **({'heathStyle': {k: v for k, v in HEATH_STYLE[hsty].items() if k != 'pad'}} if hsty else {}),
            'mourne': dict(MOURNE_D, brg=round(F.bearing(), 2), tee=[round(float(F.T[0]), 1), round(float(F.T[1]), 1)], sea=SEA_Z, **(mourne_view(F, L) if n >= VIEW_FROM else {})),
        }
        TREES = []
        if n >= 10:
            if n in NORTH_HOLES: LAB['north'] = north_view(F, L, ztee, BELT_EN if n != 14 else [])   # (14 has the belt itself)
            for e_, n_, r_, h_, l_, la_ in BELT_EN:
                u, v = F.uv((e_, n_))
                if not (U0 - 28 <= u <= U1 + 28 and V0 - 24 <= v <= V1 + (130 if n == 14 else 28)): continue   # (14: the whole belt, past its map too: it closes the view behind the green)
                i2 = int(round((v - hv0) / d)); j2 = int(round((u - hu0) / d))
                if dist_play[i2, j2] < 3 + r_ * .5: continue
                TREES.append({'u': round(u, 1), 'v': round(v, 1), 'r': round(r_, 1), 'h': round(h_, 1), 'lob': False, 'lean': round(l_, 3), 'leanA': round(la_, 2), 'form': 'pine'})
            for e in els:   # the single trees OSM has by the hole (15's birches right of the tee)
                if e['type'] == 'node' and tag(e).get('natural') == 'tree':
                    u, v = F.uv(ll2m(e['lat'], e['lon']))
                    if U0 - 34 <= u <= U1 + 34 and V0 - 24 <= v <= V1 + 28: TREES.append({'u': round(u, 1), 'v': round(v, 1), 'r': 3.4, 'h': 8.5, 'lob': False, 'lean': .05, 'leanA': 1.0})
            BL = []
            for e in els:   # near buildings with a mapped footprint: 17's houses along the lane, 18's green shed
                if e['type'] != 'way' or not tag(e).get('building') or 'geometry' not in e or n not in (17, 18): continue
                q = np.array([F.uv(p) for p in ring_m(e['geometry'])[:-1]]); c_ = q.mean(0)
                if not (-70 < c_[0] < 112 and -66 < c_[1] < L + 60) or (n == 17 and c_[1] > 125): continue
                best = None
                for i in range(len(q)):   # the smallest box round it
                    t = q[(i + 1) % len(q)] - q[i]; a = math.atan2(t[1], t[0]); R_ = np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]); w_ = q @ R_.T; sz = np.ptp(w_, axis=0)
                    if best is None or sz[0] * sz[1] < best[0]: best = (sz[0] * sz[1], a, sz, (w_.min(0) + w_.max(0)) / 2 @ R_)
                _, a, sz, m_ = best
                if sz[0] < sz[1]: a += math.pi / 2; sz = sz[::-1]
                small = sz[0] * sz[1] < 90 or tag(e)['building'] in ('garage', 'shed'); kd = 'shed' if n == 18 else ('out' if small else 'house')
                BL.append([kd, round(float(m_[0]), 1), round(float(m_[1]), 1), round(float(sz[0]), 1), round(float(sz[1]), 1), *((2.6, 3.9) if small else (3.4, 6.0)), round(a, 2)])
            BL += [list(b) for b in NEAR_BLD.get(n, [])]
            if BL: LAB['near'] = BL
            if n in (10, 18): LAB['mourne']['clubSz'] = [.02, .02]   # (the long white building stands in the hole itself here: off the distant card)
            Rn_ = np.random.default_rng(1800 + n)
            for u, v in NEAR_PINE.get(n, []): TREES.append({'u': u, 'v': v, 'r': round(float(Rn_.uniform(4.0, 5.6)), 1), 'h': round(float(Rn_.uniform(11.5, 15.0)), 1), 'lob': False, 'lean': round(float(Rn_.uniform(0, .05)), 3), 'leanA': round(float(Rn_.uniform(0, 6.28)), 2), 'form': 'pine'})
            if n >= 15: LAB['mourne']['wheel'] = wheel_view(F, L)
            if n == 17: LAB['wild'] = {'isl': I17, 'poly': rnd(B17)}   # (CD_WILD: the bunker's islands, painted as well)
            if STREAM: LAB['darkWater'] = True   # (the stream's water painted dark, as OslerBrook's)
        meta = {'attribution': {'lidar': '2021 NI 3D Coastal Survey LiDAR DTM (DfI / OSNI, Open Government Licence)', 'map': '\u00a9 OpenStreetMap contributors (ODbL)'},
                'ztee_m': round(ztee, 2), 'course': 'countydown', 'ground': 'dtm2021', 'bearing_deg': round(F.bearing(), 2),
                'tee_ll_frame': [round(float(F.T[0]), 2), round(float(F.T[1]), 2)], 'sea_z_m': SEA_Z, 'rules': RULES if n == holes[0] else None,
                'white_tee': TEE_PICK, 'card18': CARD18 if n == holes[0] else None, 'counts': {'dry': len(DRY), 'fescue': len(FESC), 'waste': len(PINE), 'isl': len(isl), 'stones': len(stones), 'bunkers': len(BUNK), 'water': len(WATER)}}
        GFD = fine_green(F, GREEN, BUNK, np.round(Hy * 100) / 100, hu0, hv0, d, ztee, gf_src(F, GREEN)) if (GF_ON or os.environ.get('CD_GF_DUMP')) else None   # (CD_FINE: against the 2-yd grid before the pots are dug, so the pots stay as they are)
        if GFD and os.environ.get('CD_GF_DUMP'):
            np.savez(os.environ['CD_GF_DUMP'] + f'/gf{n}.npz', u0=GFD[0], v0=GFD[1], r=GFD[4], w=GFD[5], ins=GFD[6], zt=ztee, T=F.T, f=F.f, green=np.array(GREEN))
        GF = gf_pack(GFD, gf_src(F, GREEN)) if GF_ON and GFD else None
        if GND_ON: meta['gnd'] = dict(src=f'z20 tiles (LERC block means, Clough-Tocher, Gaussian {GF_SIG} m)', **GND_STAT[n])   # (CD_Z20GND: the share of the 2-yd grid on z20, and fully so)
        POTD = pot_bowls(Hy, [b for b in BUNK if not b.get('wild')], F, ztee, hu0, hv0, d) if POTS else []; meta['pots'] = {'n': len(POTD), 'depth_yd': sorted(POTD)} if POTS else None   # (CD_POTS)
        for b in BUNK: b.pop('dig', None)
        gcell = Path(GREEN).contains_points(np.c_[uu.ravel(), vv.ravel()]).reshape(uu.shape)
        gs = np.hypot(*np.gradient(Hy, d)) * 100; gmed = float(np.median(gs[gcell])) if gcell.any() else 0.0
        meta['green_slope'] = {'soften_k': round(min(1.0, 3.2 / gmed), 2) if gmed > 3.2 else None, 'note': f'lidar green median {gmed:.1f}%'}
        par, yds, hcp = CARD[n]
        D[str(n)] = {'HOLE': {'n': n, 'par': par, 'yds': yds, 'hcp': hcp}, 'realName': None,
                     'CL': rnd(CL), 'holeLine': rnd(CL), 'lenYds': round(sum(math.dist(CL[i - 1], CL[i]) for i in range(1, len(CL))), 1),
                     'PIN': {'u': PIN_AT[n][0], 'v': PIN_AT[n][1]} if n in PIN_AT else {'u': 0.0, 'v': L},
                     'GREEN': {'c': [round(float(c[0]), 1), round(float(c[1]), 1)], 'rx': round(float(rx), 1), 'ry': round(float(ry), 1), 'rot': round(rot, 3), 'poly': rnd(GREEN)},
                     'other_greens': OG, 'FWL': FWL, 'FWR': FWR, 'fairways': FWY, 'tees': TEES, 'bunkers': BUNK, 'water': [{'kind': 'stream', 'poly': P} for P in STREAM], 'ob': [],
                     'PINE': PINE, 'BUSHES': [], 'TREES': TREES, 'paths': PATHS, 'crop': crop,
                     'H': {'u0': hu0, 'v0': hv0, 'd': d, 'nu': nu, 'nv': nv, 'b64': b64h(Hy)}, 'FESCUE': FESC, 'lake': lake, 'meta': meta, 'LAB': LAB, **({'GF': GF} if GF else {})}
        print(n, 'tee', TEE_PICK, 'L', L, 'crop', crop, 'H', nu, nv, 'fwy', len(FWY), sum(f['own'] for f in FWY), 'tees', len(TEES), [t['used'] for t in TEES][:3], 'bunk', len(BUNK), 'OG', len(OG),
              'fesc', len(FESC), 'waste', len(PINE), 'water', len(WATER), 'isl', len(isl), 'stones', len(stones), 'paths', len(PATHS), 'FWL', len(FWL), 'lake', lake, 'ztee', round(ztee, 1))
    return D

if __name__ == '__main__':
    out = sys.argv[1]; holes = [int(x) for x in (sys.argv[2] if len(sys.argv) > 2 else ','.join(map(str, range(1, 19)))).split(',')]
    HO = main(out, holes)
    for n in [k for k in ADD_KEEP if k in holes]:   # the rest of the hole stays as it was: its scattered plants from a build without the added pots and strips, less any in the way, plus the new pots' own beards
        pots, strips, grn, dug = BUNK_ADD.pop(n, []), WALKS.pop(n, []), GREEN_MAP.pop(n, None), DUG.pop(n, []); D0 = main(out, [n])[str(n)]; new, old = HO[str(n)]['LAB'], D0['LAB']
        if pots: BUNK_ADD[n] = pots
        if strips: WALKS[n] = strips
        if grn: GREEN_MAP[n] = grn
        if dug: DUG[n] = dug; pots = pots + [q for q, _ in dug]
        away = lambda x, r, L: not L or min(float(poly_edist(np.array(P, float), np.array([x[:2]], float))[0]) * (-1 if Path(P).contains_point(x[:2]) else 1) for P in L) > r
        clear = lambda x, r, r2: away(x, r, pots) and away(x, r2, strips)
        I1, I0 = new['islands'], old['islands']; beard = [x for x in I1['lip'] if x[3] == 1 and x[4] <= 2.3 and not away(x, 1.2, pots)] if pots else []
        I1['lip'] = [x for x in I0['lip'] if clear(x, 1.6, .5)] + beard
        I1['isl'] = [x for x in I0['isl'] if clear(x, 1.5 + x[2], x[2] * .8)]; I1['stones'] = [x for x in I0['stones'] if clear(x, 1.5, .5)]
        new['heath'] = [x for x in old['heath'] if clear(x, x[2], x[2])]
        print(n, 'added pots', len(pots), 'strips', len(strips), 'beards', len(beard), 'lip', len(I0['lip']), len(I1['lip']), 'isl', len(I0['isl']), len(I1['isl']), 'heath', len(old['heath']), len(new['heath']))
    _cw = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clover_links_crest.webp')  # v1.72: Neil's Clover Links crest
    crest = ('data:image/webp;base64,' + base64.b64encode(open(_cw, 'rb').read()).decode()) if os.path.exists(_cw) else os.popen('python3 ' + os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crest_placeholder.py')).read().strip()
    assert crest.startswith(('data:image/png;base64,', 'data:image/webp;base64,'))
    js_m = "const CD_MTN = " + json.dumps(MDEM, separators=(',', ':')) + "; /* CD_DEM: the Mournes, Copernicus GLO-30 (course-local 10 m units east, north; metres up) */\n"
    js = ("'use strict'; /* Tee Party: course `countydown` (Course 6, its own link only: CD_ON). Ground: 2021 NI 3D Coastal Survey LiDAR DTM, contains public sector information licensed under the Open Government Licence v3.0; "
          "map data (c) OpenStreetMap contributors (ODbL). Built by tools/countydown/build_cd.py */\n"
          "const CD_LOGO = '" + crest + "'; /* Neil's Clover Links crest (v1.72; tools/art/clover_links_crest.webp) */\n"
          "const CD_HOLES = " + json.dumps(HO, separators=(',', ':'), ensure_ascii=False) + ";\n" + js_m)
    open(out, 'w', encoding='utf-8').write(js)
    print('wrote', out, os.path.getsize(out))
