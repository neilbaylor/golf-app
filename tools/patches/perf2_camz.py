# perf2_camz (perf2 agent, 12 Dec, from Neil's v876 tablet log: updateCull ~25% of the game's script, a full pass even in still views).
# CAM_Z_SNAP: the shot camera's distance ease (SP.z, 8% of the way per 1/60 s towards the club's distance) never quite arrives: in doubles it
# creeps on by ever smaller steps for about 7 s after every new shot, so at address the camera "moves" (by 1e-8 yd and less) on every frame:
# updateCull does a full pass every frame and the horizon test (TERRAIN_OCC, which waits for a still camera) never starts. Measured, Peach
# National 1, second shot, idle at address 1.5-7.5 s after the ball stopped: camera moved 125 of 125 frames, 125 full cull passes, horizon
# test on 0 frames. Now it lands on the target once within 1e-5 of it (the last step: under 0.2 mm, 1/30 of a pixel), as the camera's zoom
# already does (its 1e-4 rule). The same glide; it just ends. null = as before.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def rep(path, a, b, n=1):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read(); c = s.count(a)
    assert c == n, f'{path}: expected {n} of {a[:90]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F = 'src/js/gm-shot.js'
rep(F, "function swingPose() {\n",
    "const CAM_Z_SNAP = 1e-5; /* CAM_Z_SNAP (perf2 agent, Neil's v876 tablet log): the shot camera's distance ease lands on its target once within this of it (camera step under 0.2 mm), instead of creeping on by ever smaller steps for ~7 s, which kept the camera 'moving' at address: a full tree-culling pass every frame and no horizon test. null = as before */\n"
    "function swingPose() {\n")
rep(F, "SP.z = SP.z == null ? zt : lerp(SP.z, zt, 1 - Math.pow(.92, (SP.dt ?? 1 / 60) * 60)); /* 8% per 1/60 s, frame-rate independent */",
    "SP.z = SP.z == null ? zt : lerp(SP.z, zt, 1 - Math.pow(.92, (SP.dt ?? 1 / 60) * 60)); /* 8% per 1/60 s, frame-rate independent */ if (CAM_Z_SNAP && Math.abs(zt - SP.z) < CAM_Z_SNAP) SP.z = zt; /* CAM_Z_SNAP */")
print('perf2_camz ok')
