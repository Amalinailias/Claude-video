"""Video 16: trace her Route Kapak line from her plotaroute screenshot ('IMG GPX Route Kapak.PNG', 1206x1241) as one loop in the
order her clips' GPS shows she ran it (IMG_7309 21:44 at the monument ... IMG_7335 22:40 back at the monument):
  A (plotaroute start, by the monument) -> north up the handle (west road) -> T -> right along the cross road (1st time) -> J ->
  left/north to the top corner at Lebuh Kota Iskandar (the highway: 'masuk susur kiri') -> west along the top -> down the west side ->
  east along the cross road -> T -> straight on, the cross road again (2nd time, IMG_7329 22:28) -> J -> RIGHT (IMG_7330 22:33, the
  right-turn arrow) -> south down the east road -> along the bottom -> north up the west road -> A.
The play button of the screenshot is inpainted; the map is cropped to the route + margin.
usage: python3 -I trace16.py <screenshot> <out dir>  -> map16.jpg (crop), map16.json (path in crop px, nodes), trace16.jpg (check)"""
import json, sys
import numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

SRC, OUT = sys.argv[1:3]
im = cv2.imread(SRC)
b, g, r = [im[..., i].astype(int) for i in range(3)]
mask = ((b > 140) & (b - r > 60) & (g > 70) & (g < 160) & (r < 90)).astype(np.uint8)
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8))
dist = cv2.distanceTransform(mask, cv2.DIST_L2, 3)
cost = np.where(mask > 0, 1.0 / (1.0 + dist), 25.0).astype(np.float64)   # gaps (play button, A marker) are crossed straight

WP = [(575, 775), (594, 690), (598, 600), (592, 482),                      # A -> T (handle, west road)
      (650, 463), (708, 484),                                               # cross road, 1st time -> J
      (735, 430), (758, 398),                                               # up to the top corner (Lebuh Kota Iskandar)
      (700, 384), (600, 346), (490, 308),                                   # west along the top
      (462, 340), (450, 400), (449, 468), (463, 499),                       # down the west side
      (520, 486), (592, 468),                                               # east along the cross road -> T
      (650, 463), (708, 484),                                               # cross road, 2nd time -> J
      (690, 540), (681, 600), (687, 700), (665, 800), (640, 940), (634, 962),   # south down the east road
      (590, 966), (536, 958),                                               # along the bottom
      (550, 880), (575, 775)]                                               # north up the west road -> A
NODE_AT = {'start': 0, 't1': 3, 'j1': 5, 'ne': 7, 'nw': 10, 'wc': 14, 't2': 16, 'j2': 18, 'br': 24, 'bl': 26, 'fin': 28}


def lcp(a, b, pad=40):
    H, W = cost.shape
    x0, x1 = max(0, min(a[0], b[0]) - pad), min(W, max(a[0], b[0]) + pad + 1)
    y0, y1 = max(0, min(a[1], b[1]) - pad), min(H, max(a[1], b[1]) + pad + 1)
    c = cost[y0:y1, x0:x1]; h, w = c.shape
    idx = np.arange(h * w).reshape(h, w)
    rows, cols, wts = [], [], []
    for dy, dx in [(0, 1), (1, 0), (1, 1), (1, -1)]:
        xs, xe = max(0, -dx), w - max(0, dx)
        A = idx[0:h - dy, xs:xe]; B = idx[dy:h, xs + dx:xe + dx]
        wgt = (c[0:h - dy, xs:xe] + c[dy:h, xs + dx:xe + dx]) / 2 * np.hypot(dx, dy)
        rows += [A.ravel(), B.ravel()]; cols += [B.ravel(), A.ravel()]; wts += [wgt.ravel(), wgt.ravel()]
    G = coo_matrix((np.concatenate(wts), (np.concatenate(rows), np.concatenate(cols))), shape=(h * w, h * w)).tocsr()
    s = (a[1] - y0) * w + (a[0] - x0); t = (b[1] - y0) * w + (b[0] - x0)
    _, pred = dijkstra(G, indices=s, return_predecessors=True)
    p, out = t, []
    while p != s and p >= 0:
        out.append((p % w + x0, p // w + y0)); p = pred[p]
    out.append((a[0], a[1]))
    return out[::-1]


pts, node = [], {}
inv = {v: k for k, v in NODE_AT.items()}
for i in range(len(WP) - 1):
    if i in inv: node[inv[i]] = len(pts)
    seg = lcp(WP[i], WP[i + 1])
    pts += seg[:-1]
node['fin'] = len(pts); pts.append(WP[-1])
P = np.array(pts, np.float64)
# smooth (moving average, closed loop) and resample every ~6 px
k = 7; Pp = np.concatenate([P[-k:], P, P[:k]]); Ps = np.array([Pp[i:i + 2 * k + 1].mean(0) for i in range(len(P))])
d = np.r_[0, np.cumsum(np.hypot(*np.diff(Ps, axis=0).T))]
step = 6.0; nd = np.arange(0, d[-1], step)
R = np.c_[np.interp(nd, d, Ps[:, 0]), np.interp(nd, d, Ps[:, 1])]
nodes = {kk: int(np.argmin(np.abs(nd - d[v]))) for kk, v in node.items()}
nodes['fin'] = len(R) - 1
# crop: route bbox + margin, portrait
X0, Y0, X1, Y1 = 330, 236, 880, 1040
clean = im.copy()
pb = np.zeros(im.shape[:2], np.uint8); cv2.circle(pb, (602, 640), 56, 255, -1)
clean = cv2.inpaint(clean, pb, 9, cv2.INPAINT_TELEA)
crop = clean[Y0:Y1, X0:X1]
cv2.imwrite(OUT + '/map16.jpg', crop, [cv2.IMWRITE_JPEG_QUALITY, 94])
path = [[round(x - X0, 1), round(y - Y0, 1)] for x, y in R]
json.dump({'w': X1 - X0, 'h': Y1 - Y0, 'path': path, 'node': nodes, 'len_px': round(float(nd[-1]), 1)}, open(OUT + '/map16.json', 'w'))
chk = crop.copy()
for i in range(1, len(path)):
    c = (0, 0, 255) if i < nodes['j1'] else (0, 200, 255) if i < nodes['t2'] else (255, 0, 255) if i < nodes['j2'] else (0, 255, 0)
    cv2.line(chk, tuple(int(v) for v in path[i - 1]), tuple(int(v) for v in path[i]), c, 2)
for kk, v in nodes.items():
    x, y = path[v]; cv2.putText(chk, kk, (int(x) + 6, int(y)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 2)
cv2.imwrite(OUT + '/trace16.jpg', chk)
print('points', len(path), 'length px', round(float(nd[-1])), 'nodes', nodes)
