"""Trace the route polyline from the map screenshot: blue-line mask + least-cost path through ordered waypoints."""
import json, sys
import numpy as np, cv2
from skimage.graph import route_through_array
S = '/tmp/claude-0/-home-user-Claude-video/f3d34ded-851e-55f4-b712-958fd8422b45/scratchpad/v7'
im = cv2.imread(S + '/ref/map_rkp.jpg')
b, g, r = [im[..., i].astype(int) for i in range(3)]
mask = (((b - r) > 60) & (r < 140) & (g > 90) & (g < 180) & (b > 150)).astype(np.uint8)
mask[1020:1240, 880:1200] = 0                      # 'Bukit Chagar' / 'JB Sentral' labels (same blue)
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8))
cost = np.where(mask > 0, 1.0, 40.0)
WP = [(325,1245),(322,1290),(370,1305),(405,1315),(520,1345),(612,1385),(632,1355),(636,1310),(648,1250),(660,1205),(745,1127),(862,1250),
      (876,1300),(888,1355),(925,1386),(1000,1382),(1012,1342),(975,1235),(940,1185),(900,1125),(865,1075),(810,1005),(785,975),(700,880),
      (605,720),(575,670),(540,595),(455,525),(315,500),(325,535),(297,562),(287,605),(300,640),(278,668),(275,690),(298,722),(322,726),
      (325,790),(292,846),(255,846),(262,885),(270,940),(300,950),(325,985),(345,1060),(375,1120),(352,1165),(330,1240)]
pts = []
for (x0, y0), (x1, y1) in zip(WP[:-1], WP[1:]):
    path, _ = route_through_array(cost, (y0, x0), (y1, x1), fully_connected=True, geometric=True)
    seg = [(c, r_) for r_, c in path]
    pts += seg if not pts else seg[1:]
P = np.array(pts, float)
# smooth + resample by arc length
k = 9
Ps = np.vstack([np.convolve(np.pad(P[:, i], (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid') for i in range(2)]).T
d = np.r_[0, np.cumsum(np.hypot(*np.diff(Ps, axis=0).T))]
N = 1200
s = np.linspace(0, d[-1], N)
R = np.vstack([np.interp(s, d, Ps[:, 0]), np.interp(s, d, Ps[:, 1])]).T
json.dump(dict(w=im.shape[1], h=im.shape[0], pts=R.round(1).tolist(), wp=WP, km=11.018), open(S + '/ref/route_rkp.json', 'w'))
vis = (im * 0.55).astype(np.uint8)
for i in range(N - 1):
    c = (0, int(255 * i / N), 255 - int(255 * i / N))
    cv2.line(vis, tuple(R[i].astype(int)), tuple(R[i + 1].astype(int)), c, 4, cv2.LINE_AA)
for i, (x, y) in enumerate(WP):
    cv2.circle(vis, (x, y), 4, (255, 255, 255), -1)
cv2.imwrite(S + '/ref/route_check.jpg', vis)
print('path px', len(P), 'length px', round(d[-1]))
