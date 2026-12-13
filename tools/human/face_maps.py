"""Bake face-detail maps (colour zones, wrinkles, shine, pore strength) into the body's UV space.

How: rasterize every body triangle in UV space and store its 3D position per pixel ("position map").
Then every feature is drawn in a face-relative frame (eyes, nose tip, mouth), so it lands in the right
place whatever the body shape. Everything is our own code; no outside textures.
"""
import numpy as np
from scipy import ndimage


def position_map(Vb, faces, VT, res):
    """faces: list of (vert_idx_list, uv_idx_list, group). Returns pos (res,res,3) and mask (res,res)."""
    pos = np.zeros((res, res, 3), np.float32)
    mask = np.zeros((res, res), bool)
    for f in faces:
        vi, ti = f[0], f[1]
        if len(ti) < 3 or min(ti) < 0:
            continue
        for k in range(1, len(vi) - 1):
            ids = (0, k, k + 1)
            uv = np.array([VT[ti[j]] for j in ids]) * res
            P3 = np.array([Vb[vi[j]] for j in ids])
            x0, y0 = np.floor(uv.min(0)).astype(int)
            x1, y1 = np.ceil(uv.max(0)).astype(int)
            x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, res - 1), min(y1, res - 1)
            if x1 < x0 or y1 < y0:
                continue
            xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
            a, b, c = uv
            den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(den) < 1e-12:
                continue
            l1 = ((b[1] - c[1]) * (xs - c[0]) + (c[0] - b[0]) * (ys - c[1])) / den
            l2 = ((c[1] - a[1]) * (xs - c[0]) + (a[0] - c[0]) * (ys - c[1])) / den
            l3 = 1 - l1 - l2
            ins = (l1 >= -0.02) & (l2 >= -0.02) & (l3 >= -0.02)
            if not ins.any():
                continue
            p = l1[ins, None] * P3[0] + l2[ins, None] * P3[1] + l3[ins, None] * P3[2]
            yy = ys[ins].astype(int); xx = xs[ins].astype(int)
            pos[yy, xx] = p; mask[yy, xx] = True
    return pos, mask


def _hash3(ix, iy, iz, seed):
    h = (ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791) ^ (seed * 2654435761)
    h = (h ^ (h >> 13)) * 1274126177
    return ((h ^ (h >> 16)) & 0xFFFFFF) / float(0xFFFFFF)


def vnoise(p, scale, seed=0, octaves=4):
    """Smooth 3D value noise in [0,1] (fbm), p: (N,3) metres."""
    out = np.zeros(len(p)); amp = 1.0; tot = 0.0
    for o in range(octaves):
        q = p * scale * (2 ** o)
        i = np.floor(q).astype(np.int64); f = q - i
        f = f * f * (3 - 2 * f)
        acc = 0
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1):
                    w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                    acc = acc + w * _hash3(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz, seed + o)
        out += amp * acc; tot += amp; amp *= 0.5
    return out / tot


def bake(Vb, faces, VT, lm, age=0.3, male=1.0, beard=0.0, res=2048, seed=0):
    """lm: dict with eye_l, eye_r, nose_tip, mouth (3D). age 0 (teen) .. 1 (old).
    Returns float arrays (res,res): colour (3ch multiplier), height, rough, pore."""
    pos, mask = position_map(Vb, faces, VT, res)
    P = pos[mask].astype(np.float64)
    el, er = np.array(lm['eye_l']), np.array(lm['eye_r'])
    if el[0] > er[0]:
        el, er = er, el
    E = (el + er) / 2; d = np.linalg.norm(er - el)
    ex = (er - el) / d
    u = (P - E) @ ex / d                       # across the face (+ = character's left/right per ex)
    v = (P[:, 2] - E[2]) / d                    # up
    fwd = -(P[:, 1] - E[1]) / d                 # towards camera (+)
    front = fwd > -0.9                          # front half of the head
    nt = np.array(lm['nose_tip']); mo = np.array(lm['mouth'])
    vn = (nt[2] - E[2]) / d; vm = (mo[2] - E[2]) / d
    au = np.abs(u)
    head = (P[:, 2] > lm['neck_z'])

    def g(cu, cv, s, su=None):
        su = su or s
        return np.exp(-((u - cu) ** 2) / (2 * su ** 2) - ((v - cv) ** 2) / (2 * s ** 2))

    def gs(cu, cv, s, su=None):     # symmetric pair
        return np.maximum(g(cu, cv, s, su), g(-cu, cv, s, su))

    n1 = vnoise(P, 9, seed); n2 = vnoise(P, 40, seed + 7); n3 = vnoise(P, 160, seed + 3, 2)
    # ---------- height (wrinkles) ----------
    H = np.zeros(len(P))
    wob = (vnoise(P, 25, seed + 11, 2) - 0.5)
    # forehead lines: curved horizontal grooves
    fa = (0.25 + 0.9 * age) * front * head
    for k in range(4):
        vk = 0.62 + 0.14 * k + 0.07 * u ** 2 + 0.04 * wob
        prof = np.exp(-((v - vk) / (0.011 + 0.004 * age)) ** 2)
        span = np.clip(1 - (au / (0.75 - 0.05 * k)) ** 4, 0, 1) * (0.6 + 0.8 * vnoise(P, 6, seed + 20 + k, 2))
        H -= fa * prof * span * (1.0 - 0.15 * k)
    # frown lines between the brows
    for s_ in (-1, 1):
        pr = np.exp(-((u - s_ * (0.085 + 0.03 * (v - 0.3))) / 0.010) ** 2) * np.clip(1 - ((v - 0.30) / 0.13) ** 2, 0, 1)
        H -= (0.15 + 0.7 * age) * pr * front
    # crow's feet: lines fanning out from the outer eye corners
    for s_ in (-1, 1):
        cu, cv = s_ * 0.80, -0.02
        du, dv = (u - cu) * s_, v - cv
        r = np.hypot(du, dv); ang = np.arctan2(dv, du)
        fan = (du > 0) & (r < 0.36) & (np.abs(ang) < 0.85)
        lines = np.cos(ang * 13 + 2.0 * wob) ** 16
        H -= (0.1 + 1.0 * age) * fan * lines * np.clip((r - 0.04) / 0.06, 0, 1) * np.clip((0.36 - r) / 0.15, 0, 1) * 0.8
    # under-eye crease (arc) and a soft bag above it
    for s_ in (-1, 1):
        du = (u - s_ * 0.5) / 0.32
        arc = -0.20 - 0.06 * (1 - du ** 2)
        inside = np.clip(1 - du ** 2, 0, 1)
        H -= (0.35 + 0.6 * age) * inside * np.exp(-((v - arc) / 0.016) ** 2)
        H += (0.15 + 0.5 * age) * inside * np.exp(-((v - arc - 0.045) / 0.035) ** 2) * 0.6
    # upper eyelid crease + soft brow-bone fullness above it
    for s_ in (-1, 1):
        du = (u - s_ * 0.5) / 0.30
        inside = np.clip(1 - du ** 2, 0, 1)
        arc = 0.105 + 0.035 * (1 - du ** 2)
        H -= 0.7 * inside * np.exp(-((v - arc) / 0.014) ** 2) * front
        H += 0.25 * inside * np.exp(-((v - arc - 0.05) / 0.04) ** 2) * front
    # nasolabial folds: nose wing -> past the mouth corner
    for s_ in (-1, 1):
        t = np.clip((vn - 0.05 - v) / (vn - 0.05 - (vm - 0.18)), 0, 1)
        cu_ = s_ * (0.26 + 0.26 * t ** 0.8)
        along = (v < vn - 0.02) & (v > vm - 0.22)
        H -= (0.45 + 0.7 * age) * along * np.exp(-((u - cu_) / (0.03 + 0.02 * age)) ** 2) * np.sin(np.pi * np.clip(t * 1.05, 0, 1)) ** 0.5
        # cheek fullness just outside the fold
        H += 0.35 * along * np.exp(-((u - cu_ - s_ * 0.07) / 0.06) ** 2) * np.sin(np.pi * t)
    # chin dimple/crease under the lower lip
    H -= (0.3 + 0.3 * age) * np.exp(-((v - (vm - 0.30)) / 0.025) ** 2) * np.clip(1 - (u / 0.22) ** 2, 0, 1) * front
    # lip vertical lines (inside the lip band)
    lipband = np.exp(-((v - vm) / 0.075) ** 2) * np.clip(1 - (u / 0.42) ** 2, 0, 1) * (fwd > 0)
    H -= 0.6 * lipband * np.cos(u * 140 + 3 * wob) ** 8
    # neck rings
    nk = (P[:, 2] < lm['neck_z'] + 0.02) & (P[:, 2] > lm['neck_z'] - 0.09)
    zz = (P[:, 2] - lm['neck_z']) / d
    H -= (0.2 + 0.6 * age) * nk * (np.cos(zz * 50 + 4 * wob) ** 12) * (fwd > -0.3)
    # fine skin texture everywhere (bigger on cheeks/nose)
    H += 0.10 * (n2 - 0.5) + 0.05 * (n3 - 0.5)

    # ---------- colour multiplier ----------
    C = np.ones((len(P), 3))
    def tint(w, rgb):
        nonlocal C
        C = C * (1 - w[:, None]) + C * np.array(rgb)[None, :] * w[:, None]
    red = (0.75 * gs(0.62, -0.55, 0.22, 0.26) + 0.8 * g(0, vn + 0.05, 0.12, 0.10) + 0.5 * gs(0.17, vn + 0.03, 0.06)
           + 0.35 * g(0, vm - 0.45, 0.12, 0.18) + 0.3 * g(0, 0.33, 0.07, 0.10)) * front
    red = np.clip(red * (0.75 + 0.5 * n1), 0, 1)
    tint(red, (1.12, 0.70, 0.70))
    # forehead/temples a touch more yellow and lighter
    tint(np.clip((v - 0.4) / 0.4, 0, 1) * head * 0.5, (1.04, 1.02, 0.93))
    # eye-socket shade (slightly darker, cooler)
    tint(np.clip(gs(0.5, -0.12, 0.10, 0.22) * 1.2, 0, 1) * 0.45, (0.86, 0.80, 0.86))
    # beard / stubble shadow
    if beard > 0:
        bz = (v < vn + 0.02) & head & (fwd > -0.8)
        lipgap = 1 - np.exp(-((v - vm) / 0.06) ** 2) * np.clip(1 - (u / 0.40) ** 2, 0, 1)
        cheekline = np.clip((vn - 0.25 - v + 0.6 * np.clip(au - 0.45, 0, 1)) / 0.2, 0, 1)
        upper = np.exp(-((v - (vn + vm) / 2) / 0.07) ** 2) * np.clip(1 - (u / 0.38) ** 2, 0, 1)
        bw = np.clip(np.maximum(cheekline, upper) * bz * lipgap, 0, 1) * (0.7 + 0.3 * n2)
        tint(bw * beard * 0.85, (0.62, 0.64, 0.72))
    # blotches + tiny dark spots (moles/freckles)
    blot = (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.10
    C *= (1 + blot)[:, None]
    C[:, 0] *= 1 + (n1 - 0.5) * 0.08
    mol = (vnoise(P, 300, seed + 99, 1) > 0.985) * front * head
    C *= (1 - 0.35 * mol)[:, None]

    # ---------- roughness (T-zone shinier) and pore strength ----------
    tz = np.clip(g(0, 0.55, 0.30, 0.22) + g(0, vn + 0.1, 0.30, 0.13) + 0.6 * g(0, vm - 0.45, 0.10, 0.15), 0, 1) * front
    R = 0.52 - 0.18 * tz + 0.06 * (n2 - 0.5) - 0.18 * lipband
    PO = np.clip(0.45 + 0.55 * np.maximum(gs(0.45, -0.55, 0.2, 0.22), g(0, vn + 0.1, 0.18, 0.12)) + 0.3 * tz, 0, 1)

    def to_img(vals, ch, fill):
        out = np.full((res, res, ch), fill, np.float32)
        out[mask] = vals.reshape(len(vals), ch)
        # grow edges outward so UV seams don't show a line
        idx = ndimage.distance_transform_edt(~mask, return_distances=False, return_indices=True)
        out = out[idx[0], idx[1]]
        return out
    H = ndimage.gaussian_filter(to_img(H, 1, 0.0)[..., 0], 0.7)
    import os
    if os.environ.get('FACEMAP_DEBUG'):
        np.savez_compressed(os.environ['FACEMAP_DEBUG'], color=to_img(C, 3, 1.0), height=H, mask=mask)
    return dict(color=to_img(C, 3, 1.0), height=H, rough=to_img(R, 1, 0.5)[..., 0],
                pore=to_img(PO, 1, 0.5)[..., 0], frac=mask.mean())
