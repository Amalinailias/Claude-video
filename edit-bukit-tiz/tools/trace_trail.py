"""Trace the trail route (COROS satellite screenshot, lime line) in running order via least-cost paths through waypoints."""
import json, numpy as np, cv2
from skimage.graph import route_through_array
S = '/tmp/claude-0/-home-user-Claude-video/f3d34ded-851e-55f4-b712-958fd8422b45/scratchpad/v8'
im = cv2.imread(S + '/ref/coros_trail.jpg')
b, g, r = [im[..., i].astype(int) for i in range(3)]
mask = ((r > 190) & (g > 215) & (b < 140)).astype(np.uint8)
mask[:, 1040:] = 0; mask[1000:, :] = 0
for (x, y) in [(370, 355), (685, 243), (940, 438), (863, 260), (803, 578), (337, 684), (174, 407), (20, 155)]:
    cv2.circle(mask, (x, y), 26, 1, -1)            # km markers / start dot sit on the line
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8))
cost = np.where(mask > 0, 1.0, 60.0)
WP = [(22, 155), (60, 150), (185, 147), (208, 170), (222, 250), (190, 268), (166, 285), (170, 330), (205, 355), (207, 325), (300, 324), (355, 330),
      (372, 356), (405, 366), (440, 325), (458, 280), (440, 222), (462, 180), (466, 125), (580, 123), (683, 135), (688, 170), (678, 210), (685, 243),
      (685, 320), (684, 395), (628, 405), (640, 428), (700, 460), (745, 450), (778, 492), (800, 470), (835, 432), (890, 435), (940, 438),
      (902, 410), (936, 372), (930, 312), (880, 282), (863, 260), (800, 238), (752, 206), (800, 192), (870, 196), (905, 228), (985, 282),
      (997, 320), (996, 385), (1024, 396), (990, 412), (986, 445), (1018, 462), (988, 494), (890, 496), (876, 540), (832, 572), (803, 578),
      (760, 580), (736, 612), (730, 668), (706, 708), (668, 690), (640, 692), (600, 715), (540, 702), (450, 682), (362, 665), (337, 684),
      (352, 645), (376, 598), (370, 512), (340, 494), (298, 472), (288, 498), (262, 522), (290, 500), (296, 468), (258, 442), (215, 432), (200, 412),
      (174, 407), (158, 380), (110, 300), (98, 236), (127, 186), (60, 170), (24, 160)]
pts = []
for (x0, y0), (x1, y1) in zip(WP[:-1], WP[1:]):
    path, _ = route_through_array(cost, (y0, x0), (y1, x1), fully_connected=True, geometric=True)
    seg = [(c, r_) for r_, c in path]
    pts += seg if not pts else seg[1:]
P = np.array(pts, float)
k = 7
Ps = np.vstack([np.convolve(np.pad(P[:, i], (k, k), mode='edge'), np.ones(2 * k + 1) / (2 * k + 1), mode='valid') for i in range(2)]).T
d = np.r_[0, np.cumsum(np.hypot(*np.diff(Ps, axis=0).T))]
N = 1400
s = np.linspace(0, d[-1], N)
R = np.vstack([np.interp(s, d, Ps[:, 0]), np.interp(s, d, Ps[:, 1])]).T
dd = np.r_[0, np.cumsum(np.hypot(*np.diff(R, axis=0).T))]
json.dump(dict(w=im.shape[1], h=im.shape[0], pts=R.round(1).tolist(), frac=(dd / dd[-1]).round(5).tolist(), km=8.0), open(S + '/ref/route_trail.json', 'w'))
vis = (im * 0.45).astype(np.uint8)
for i in range(N - 1):
    c = (0, int(255 * i / N), 255 - int(255 * i / N))
    cv2.line(vis, tuple(R[i].astype(int)), tuple(R[i + 1].astype(int)), c, 4, cv2.LINE_AA)
for kk in range(1, 8):
    x, y = R[np.searchsorted(dd / dd[-1], kk / 8.0)].astype(int); cv2.circle(vis, (x, y), 13, (255, 255, 255), -1); cv2.putText(vis, str(kk), (x - 7, y + 6), 0, 0.55, (0, 0, 0), 2)
cv2.imwrite(S + '/ref/trail_check.jpg', vis[:1000])
print('length px', round(dd[-1]))
