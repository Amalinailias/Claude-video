"""Video 15: trace her route lines from the route pictures she sent (least-cost path along the line mask through ordered
waypoints), then cut a portrait map tile per route and map the path into tile px.
  tm: Taman Merdeka (green loop), clockwise from the black start dot (up the left side, across the top first)
  ol: Orang Lidi (red, EduCity): the route is a stick figure; one lap = her Video 9 order as a closed tour from the hip:
      kaki kanan out/back, badan up, tangan kanan out/back, kepala loop, tangan kiri out/back, badan down, kaki kiri out/back
  rk: Route Kucing (pace-coloured): from the green start marker, along the coast first (same order as the Video 7 trace)
  dm: Dataran Mahkota: the Video 14 Strava crop + its traced loop (clockwise from the green start dot)
usage: python3 trace15.py <pictures dir: ol.jpg tm.jpg rk.jpg> <strava_pg.jpg> <video 14 data.js> <out dir> <tile w> <tile h>
writes <out>/map_<id>.jpg (2x tile px), <out>/routes15.json and <out>/trace_<id>.jpg checks"""
import json, re, sys
import numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

SRC, STRAVA, DATA14, OUT, TW, TH = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])


def mask_of(n, im):
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); h, s, v = [hsv[..., i].astype(int) for i in range(3)]
    if n == 'ol': m = (r > 190) & (g < 140) & (b < 140) & (r - g > 80)
    if n == 'tm': m = (h > 35) & (h < 85) & (s > 90) & (v > 45) & (g - r > 20)
    if n == 'rk': m = (s > 110) & (v > 150)
    return cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8))


WP = {
    'tm': [(63, 452), (88, 415), (104, 370), (125, 280), (148, 195), (163, 122), (200, 106), (262, 112), (270, 130), (264, 170), (250, 240),
           (236, 330), (226, 420), (220, 498), (196, 512), (166, 540), (140, 522), (110, 506), (72, 494), (60, 470), (63, 452)],
    'ol': [(558, 728),
           (600, 762), (655, 792), (720, 762), (800, 790), (903, 825), (800, 800), (720, 772), (655, 800), (590, 768), (560, 735),   # kaki kanan
           (520, 660), (470, 560), (415, 478),                                                                                      # badan up
           (450, 452), (560, 385), (650, 430), (760, 500), (838, 550), (845, 538), (760, 478), (650, 396), (560, 356), (470, 385),
           (432, 404),                                                                                                              # tangan kanan
           (468, 345), (478, 245), (420, 195), (370, 157), (205, 157), (150, 195), (103, 265), (105, 320), (140, 395), (200, 440),
           (265, 470), (330, 445), (400, 410),                                                                                      # kepala
           (330, 470), (268, 522), (258, 600), (280, 700), (296, 760), (318, 838), (290, 760), (275, 640), (280, 560), (330, 510),
           (405, 470),                                                                                                              # tangan kiri
           (440, 520), (490, 610), (545, 705), (566, 760), (585, 880), (600, 995), (750, 1022), (903, 1050), (750, 1032), (608, 1005),
           (590, 890), (572, 770), (558, 728)],                                                                                     # kaki kiri
    'rk': [(58, 640), (50, 680), (100, 705), (160, 740), (235, 795), (270, 720), (300, 670), (370, 630), (395, 680), (430, 740), (430, 845),
           (480, 850), (515, 848), (520, 825), (500, 740), (470, 640), (430, 540), (390, 460), (350, 360), (320, 250), (305, 210), (270, 170),
           (175, 122), (162, 115), (175, 140), (160, 160), (138, 168), (130, 200), (135, 225), (122, 245), (118, 262), (150, 262), (130, 270),
           (135, 300), (125, 335), (100, 352), (75, 358), (62, 385), (75, 420), (95, 445), (103, 500), (105, 560), (95, 590), (75, 610), (58, 640)],
}


def lcp(cost, a, b, pad=45):
    """least-cost 8-connected pixel path a -> b (x, y) inside their bounding box + pad"""
    H, W = cost.shape
    x0, x1 = max(0, min(a[0], b[0]) - pad), min(W, max(a[0], b[0]) + pad + 1)
    y0, y1 = max(0, min(a[1], b[1]) - pad), min(H, max(a[1], b[1]) + pad + 1)
    c = cost[y0:y1, x0:x1]; h, w = c.shape
    idx = np.arange(h * w).reshape(h, w)
    rows, cols, wts = [], [], []
    for dy, dx in [(0, 1), (1, 0), (1, 1), (1, -1)]:
        ys, ye = 0, h - dy
        xs, xe = max(0, -dx), w - max(0, dx)
        A = idx[ys:ye, xs:xe]; B = idx[ys + dy:ye + dy, xs + dx:xe + dx]
        wgt = (c[ys:ye, xs:xe] + c[ys + dy:ye + dy, xs + dx:xe + dx]) / 2 * np.hypot(dx, dy)
        rows += [A.ravel(), B.ravel()]; cols += [B.ravel(), A.ravel()]; wts += [wgt.ravel(), wgt.ravel()]
    G = coo_matrix((np.concatenate(wts), (np.concatenate(rows), np.concatenate(cols))), shape=(h * w, h * w)).tocsr()
    s = idx[a[1] - y0, a[0] - x0]; e = idx[b[1] - y0, b[0] - x0]
    _, pred = dijkstra(G, indices=s, return_predecessors=True)
    path = [e]
    while path[-1] != s:
        path.append(pred[path[-1]])
    path = path[::-1]
    return [(int(p % w) + x0, int(p // w) + y0) for p in path]


def resample(P, N, k):
    P = np.asarray(P, float)
    if k:
        P = np.vstack([np.convolve(np.pad(P[:, i], (k, k), mode='wrap'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid') for i in range(2)]).T
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    s = np.linspace(0, d[-1], N)
    return np.vstack([np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])]).T


def tile(im, P, name):
    """portrait tile (TW x TH aspect) around the route: contain the route bbox with a margin, clamp inside the picture"""
    H, W = im.shape[:2]
    x0, y0 = P.min(0); x1, y1 = P.max(0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bw, bh = (x1 - x0) * 1.16 + 30, (y1 - y0) * 1.12 + 30
    ar = TW / TH
    ch = max(bh, bw / ar); cw = ch * ar
    # inside the picture where it is big enough; where it is not (the narrow Taman Merdeka screenshot), centre on the route and
    # pad with the card's navy (feathered), never with made-up map
    X0 = min(max(0, cx - cw / 2), W - cw) if cw <= W else cx - cw / 2
    Y0 = min(max(0, cy - ch / 2), H - ch) if ch <= H else cy - ch / 2
    sc = 2 * TW / cw
    M = np.float32([[sc, 0, -X0 * sc], [0, sc, -Y0 * sc]])
    t = cv2.warpAffine(im, M, (2 * TW, 2 * TH), flags=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    a = cv2.warpAffine(np.ones(im.shape[:2], np.float32), M, (2 * TW, 2 * TH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    if a.min() < 0.999:
        a = cv2.GaussianBlur(cv2.erode(a, np.ones((9, 9), np.uint8)), (0, 0), 7)[..., None]
        t = (t * a + np.float32([48, 18, 10]) * (1 - a)).astype(np.uint8)
    cv2.imwrite(f'{OUT}/map_{name}.jpg', t, [cv2.IMWRITE_JPEG_QUALITY, 90])
    Q = (P - [X0, Y0]) * (TW / cw)                                        # tile px (1x)
    return Q, dict(crop=[round(X0, 1), round(Y0, 1), round(cw, 1), round(ch, 1)])


res = {}
for n in ['tm', 'ol', 'rk']:
    im = cv2.imread(f'{SRC}/{n}.jpg')
    m = mask_of(n, im)
    cost = np.where(m > 0, 1.0, 30.0)
    pts = []
    for a, b in zip(WP[n][:-1], WP[n][1:]):
        seg = lcp(cost, a, b)
        pts += seg if not pts else seg[1:]
    P = resample(pts, 900, {'tm': 3, 'ol': 3, 'rk': 4}[n])
    Q, info = tile(im, P, n)
    res[n] = dict(info, pts=Q[::3].round(1).tolist(), img=f'assets/map_{n}.jpg')
    vis = (im * 0.5).astype(np.uint8)
    for i in range(len(P) - 1):
        c = cv2.applyColorMap(np.uint8([[int(255 * i / len(P))]]), cv2.COLORMAP_TURBO)[0, 0].tolist()
        cv2.line(vis, tuple(np.int32(P[i])), tuple(np.int32(P[i + 1])), c, 3)
    for i in range(0, len(P), 60):
        cv2.putText(vis, str(i // 60), tuple(np.int32(P[i]) + 6), 0, 0.45, (255, 255, 255), 1)
    cv2.imwrite(f'{OUT}/trace_{n}.jpg', vis)
    print(n, len(pts), 'px path', info)

# Dataran Mahkota: the Video 14 crop + loop
s = open(DATA14).read()
ox = float(re.search(r'ox:\s*([\d.]+)', s).group(1)); oy = float(re.search(r'oy:\s*([\d.]+)', s).group(1))
path = json.loads(re.search(r'path:\s*(\[\[.*?\]\])', s, re.S).group(1))
im = cv2.imread(STRAVA)
P = resample(np.array(path) - [ox, oy], 900, 0)
Q, info = tile(im, P, 'dm')
res['dm'] = dict(info, pts=Q[::3].round(1).tolist(), img='assets/map_dm.jpg')
print('dm', info)
json.dump(dict(tw=TW, th=TH, routes=res), open(f'{OUT}/routes15.json', 'w'))
