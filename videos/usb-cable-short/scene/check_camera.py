"""camera speed on every frame, without rendering: finds places where the camera stands still.  python check_camera.py"""
import numpy as np, anim as A
F = A.Film(90, 160, 1); C = []; S = []
for f in range(A.N): S.append(F.frame(f/24)); c = F.cam; C.append([*c.location, *[8*v for v in c.rotation_euler]])
C = np.array(C); d = np.linalg.norm(np.diff(C, axis=0), axis=1); slow = d < .012; i = 0
while i < len(d):
    if slow[i]:
        j = i
        while j < len(d) and slow[j]: j += 1
        if j-i >= 5: print(f'still {i}-{j} ({(j-i)/24:.2f} s) in {S[i]}')
        i = j
    else: i += 1
print('loop step', np.linalg.norm(C[0]-C[-1]).round(3), 'normal step there', d[:2].round(3), d[-2:].round(3))
