"""The pipe trick as pure maths (x = back of the jet, z = up). Three rings, three joints:
joint 1 is cut straight across, joints 2 and 3 are cut on a slant of A degrees, leaning opposite ways.
Every ring only ever SPINS on its joint. python swivel.py checks that this really bends the pipe."""
import numpy as np
A = 95 / 4                      # slant of each cut; half a turn on both cuts bends the pipe by 4 x A = 95 degrees
L1, L2, L3 = .95, 1.55, 1.0     # length of each ring along its middle (pipe radius = 1)
def rot(axis, deg):
    a = np.asarray(axis, float); a = a / np.linalg.norm(a); t = np.radians(deg); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(t)*K + (1-np.cos(t))*K@K
s, c = np.sin(np.radians(A)), np.cos(np.radians(A)); X = np.array([1., 0, 0]); N2 = np.array([c, 0, -s]); N3 = np.array([c, 0, s])   # directions the slanted cuts face, pipe straight
def spin1(t):
    """how far ring 1 must turn so the pipe end never swings sideways, when ring 2 turns by t and ring 3 by -t"""
    if t < 1e-6: t = 1e-3
    d = rot(N2, t) @ rot(N3, -t) @ X; return np.degrees(np.arctan2(d[1], -d[2])) * -1
def pose(t, fix=True):
    """t = 0 (straight) .. 180 (down). returns [(R, start point)] of rings 1, 2, 3"""
    R1 = rot(X, spin1(t) if fix else 0); R2 = R1 @ rot(N2, t); R3 = R2 @ rot(N3, -t); p2 = X*L1; p3 = p2 + R2 @ X*L2; return [(R1, np.zeros(3)), (R2, p2), (R3, p3)]
if __name__ == '__main__':
    print(' t   bend  sideways  ring1  | spin about the pipe axis (ring1, ring2 on 1, ring3 on 2) | sideways without ring 1')
    for t in (0, 30, 60, 90, 120, 150, 180):
        d = pose(t)[2][0] @ X; e = pose(t, False)[2][0] @ X; print(f'{t:3d} {np.degrees(np.arccos(d[0])):6.1f} {d[1]:8.4f} {spin1(t):7.1f}  |  {spin1(t)-spin1(0):6.1f} {t:5d} {-t:5d}  | {np.degrees(np.arcsin(e[1])):6.1f} deg')
    for t in (0, 77, 180):       # joints stay closed: both rings on a joint share the same flat circle
        P = pose(t); n = [N2, N3]
        for i in (0, 1): a, b = P[i][0] @ n[i], P[i+1][0] @ n[i]; assert np.allclose(a, b), (t, i)
    print('joints stay closed at every angle: OK')
    d = rot(N2, 180) @ X; print('one slanted cut, half a turn: bend', round(np.degrees(np.arccos(d[0])), 1))
