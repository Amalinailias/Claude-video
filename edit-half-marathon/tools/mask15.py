"""route-line masks from her route pictures (for picking waypoints): writes <out>/<name>_mask.png + a grid overlay."""
import sys, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
def masks(n, im):
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); h, s, v = [hsv[..., i].astype(int) for i in range(3)]
    if n == 'ol': return ((r > 190) & (g < 140) & (b < 140) & (r - g > 80)).astype(np.uint8)
    if n == 'tm': return ((h > 35) & (h < 85) & (s > 90) & (v > 45) & (g - r > 20)).astype(np.uint8)
    if n == 'rk': return ((s > 110) & (v > 150)).astype(np.uint8)
for n in ['ol', 'tm', 'rk']:
    im = cv2.imread(f'{src}/{n}.jpg'); m = masks(n, im)
    cv2.imwrite(f'{out}/{n}_mask.png', m * 255)
    vis = (im * 0.45).astype(np.uint8); vis[m > 0] = (0, 255, 255)
    for x in range(0, im.shape[1], 50):
        cv2.line(vis, (x, 0), (x, im.shape[0]), (80, 80, 80) if x % 100 else (160, 160, 160), 1)
        if x % 100 == 0: cv2.putText(vis, str(x), (x + 2, 12), 0, 0.4, (255, 255, 255), 1)
    for y in range(0, im.shape[0], 50):
        cv2.line(vis, (0, y), (im.shape[1], y), (80, 80, 80) if y % 100 else (160, 160, 160), 1)
        if y % 100 == 0: cv2.putText(vis, str(y), (2, y - 2), 0, 0.4, (255, 255, 255), 1)
    cv2.imwrite(f'{out}/{n}_grid.jpg', vis)
    print(n, m.sum())
