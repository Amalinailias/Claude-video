# order the skeleton of her COROS line along manual waypoints (shortest paths on the skeleton graph, pin gaps bridged)
import sys, json, cv2, numpy as np, networkx as nx
sk = np.load('skel.npy'); ys, xs = np.nonzero(sk); P = list(zip(xs.tolist(), ys.tolist())); S = set(P)
G = nx.Graph()
for x, y in P:
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        q = (x + dx, y + dy)
        if q in S: G.add_edge((x, y), q, weight=float(np.hypot(dx, dy)))
deg = dict(G.degree()); ends = [p for p in P if deg.get(p, 0) == 1]
for i, a in enumerate(ends):                       # bridge gaps under the pins / park icon
    for b in ends[i + 1:]:
        d = float(np.hypot(a[0] - b[0], a[1] - b[1]))
        if d < 85: G.add_edge(a, b, weight=d * 1.05)
comps = list(nx.connected_components(G)); print('graph components', len(comps), [len(c) for c in comps][:6])
WP = [(580, 395), (580, 370), (600, 300), (775, 330), (762, 375), (738, 455), (725, 560), (680, 745), (690, 840), (690, 975), (600, 975), (520, 972), (470, 1000),
      (405, 950), (440, 860), (520, 650), (540, 540), (560, 452), (594, 440), (600, 488), (594, 440), (583, 505), (548, 545), (565, 600), (560, 700), (556, 752),
      (620, 752), (680, 752), (705, 640), (730, 520), (740, 455), (742, 408)]
nodes = np.array(list(G.nodes()))
snap = lambda p: tuple(nodes[np.argmin(((nodes - p) ** 2).sum(1))].tolist())
path = []
for a, b in zip(WP[:-1], WP[1:]):
    seg = nx.shortest_path(G, snap(a), snap(b), weight='weight')
    path += seg if not path else seg[1:]
path = np.array(path, float)
# smooth a little and resample every 4 px
k = 9; pad = np.pad(path, ((k, k), (0, 0)), mode='edge'); sm = np.array([pad[i:i + 2 * k + 1].mean(0) for i in range(len(path))])
d = np.r_[0, np.cumsum(np.hypot(*np.diff(sm, axis=0).T))]
L = d[-1]; s = np.arange(0, L, 4.0)
res = np.c_[np.interp(s, d, sm[:, 0]), np.interp(s, d, sm[:, 1])]
mpp = 2030 / L
print('path length %.0f px -> %.3f m/px (2.03 km)' % (L, mpp))
json.dump(dict(pts=[[round(x, 1), round(y, 1)] for x, y in res], mpp=mpp, wp=WP), open('route_ordered.json', 'w'))
im = cv2.imread(sys.argv[1]); vis = (im * 0.5).astype(np.uint8)
cols = [(int(255 * (1 - i / len(res))), 80, int(255 * i / len(res))) for i in range(len(res))]
for i in range(len(res) - 1): cv2.line(vis, tuple(res[i].astype(int)), tuple(res[i + 1].astype(int)), cols[i], 4, cv2.LINE_AA)
for i in range(0, len(res), 60): cv2.putText(vis, str(round(i * 4 * mpp)), tuple(res[i].astype(int) + [6, 0]), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (255, 255, 255), 1)
cv2.imwrite('ordered_vis.png', cv2.resize(vis[268:1020, 360:810], None, fx=1.6, fy=1.6))
