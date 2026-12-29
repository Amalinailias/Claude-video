"""COROS 'Abang Sado' route screenshot -> clean satellite base, route reveal frames (orange core + black-blue casing,
growing outward from START along the route skeleton), full-route PNG for the phone, elevation profile samples."""
import json, sys, collections
import cv2, numpy as np
from skimage.morphology import skeletonize, remove_small_objects
src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src); Y0, Y1 = 914, 1560
crop = im[Y0:Y1].copy(); H, W = crop.shape[:2]
b, g, r = [crop[..., i].astype(int) for i in range(3)]
blue = (b > 190) & (r < 130) & (b - r > 90) & (g < 170)
flags = np.zeros((H, W), np.uint8); cv2.ellipse(flags, (913, 1094 - Y0), (62, 40), 0, 0, 360, 255, -1)       # start/finish flags over the route
one = np.zeros((H, W), np.uint8); cv2.rectangle(one, (975, 1068 - Y0), (1016, 1122 - Y0), 255, -1)           # the '1' label
route = cv2.morphologyEx(blue.astype(np.uint8) * 255, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
# base: remove route, arrow badges, flags, label (inpaint), keep the satellite colours
hole = cv2.dilate(route | flags | one, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
base = cv2.inpaint(crop, hole, 7, cv2.INPAINT_TELEA)
cv2.imwrite(out + '/sado_base.jpg', base, [cv2.IMWRITE_JPEG_QUALITY, 93])
# skeleton of the route (flags region joins the lines that meet at the start)
rm = (route > 0) | (cv2.dilate(flags, np.ones((3, 3), np.uint8)) > 0) & (cv2.dilate(route, np.ones((61, 61), np.uint8)) > 0)
rm = remove_small_objects(rm, max_size=400)
sk = skeletonize(rm)
# prune short spurs (badge blobs) twice
def prune(sk, n=14):
    sk = sk.copy()
    for _ in range(n):
        nb = cv2.filter2D(sk.astype(np.uint8), -1, np.ones((3, 3), np.float32)) - sk
        ends = sk & (nb == 1)
        sk[ends] = False
    return sk
skp = prune(sk, 12)
skp = skp | (cv2.dilate(skp.astype(np.uint8), np.ones((3, 3))) & sk).astype(bool)   # regrow 1 px where pruning ate real ends
ys, xs = np.where(skp)
st = np.array([935, 1096 - Y0]); k = np.argmin((xs - st[0]) ** 2 + (ys - st[1]) ** 2); start = (ys[k], xs[k])   # START = the red flag with '1' (matches the checkpoint on Google Maps)
dist = np.full((H, W), -1, np.int32); dist[start] = 0; q = collections.deque([start])
while q:
    y, x = q.popleft()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            yy, xx = y + dy, x + dx
            if 0 <= yy < H and 0 <= xx < W and skp[yy, xx] and dist[yy, xx] < 0:
                dist[yy, xx] = dist[y, x] + 1; q.append((yy, xx))
reach = dist >= 0; dmax = dist.max()
print('skeleton px', skp.sum(), 'reached', reach.sum(), 'dmax', dmax, 'start', start)
N = 72
cas = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27)); cor = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (14, 14))
def frame(lim):
    m = (reach & (dist <= lim)).astype(np.uint8) * 255
    c1 = cv2.dilate(m, cas); c2 = cv2.dilate(m, cor)
    glow = cv2.GaussianBlur(c2, (0, 0), 6)
    rgba = np.zeros((H, W, 4), np.uint8)
    a_g = (glow.astype(np.float32) / 255 * 0.55)
    rgba[..., :3] = (64, 35, 255); rgba[..., 3] = (a_g * 255).astype(np.uint8)           # neon red glow (BGR)
    rgba[c1 > 0] = (48, 18, 10, 255)                                                     # black-blue casing
    rgba[c2 > 0] = (64, 35, 255, 255)                                                    # neon red core
    return rgba
for i in range(N + 1):
    cv2.imwrite(f'{out}/rt/r{i:02d}.png', frame(dmax * i / N))
cv2.imwrite(out + '/route_full.png', frame(dmax))
# elevation profile (cyan line in the stats panel): top-most bright cyan pixel per column
B, G, R = [im[..., i].astype(int) for i in range(3)]
cy = (G > 170) & (B > 170) & (R < 150)
xs_e, ys_e = [], []
for x in range(125, 1158):
    col = np.where(cy[1935:2215, x])[0]
    if len(col): xs_e.append(x); ys_e.append(1935 + col.min())
ele = [round(45 + (2199 - y) / (2199 - 1940) * 120, 1) for y in ys_e]
fr = [round((x - xs_e[0]) / (xs_e[-1] - xs_e[0]), 4) for x in xs_e]
step = max(1, len(ele) // 160)
prof = dict(f=fr[::step], e=ele[::step], up=474, down=484)
json.dump(dict(w=W, h=H, start=[int(start[1]), int(start[0])], profile=prof, frames=N, bbox=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]),
          open(out + '/sado.json', 'w'))
print('profile pts', len(prof['e']), 'min', min(ele), 'max', max(ele), 'bbox', xs.min(), ys.min(), xs.max(), ys.max())
