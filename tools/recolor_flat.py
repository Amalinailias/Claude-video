"""Recolour a flat 4-colour graphic (her takaful frames: navy background, teal label pill, white lines/text, yellow accents) to
blue + gold, keeping every shape and letter exactly: each pixel is unmixed into the two source colours it blends between
(anti-aliased edges included) and re-mixed with the target colours, which may vary across the picture (gradients).
usage: python3 -I recolor_flat.py <in.png> <out.png>"""
import sys
import numpy as np, cv2

src = cv2.imread(sys.argv[1], cv2.IMREAD_COLOR).astype(np.float32)
H, W = src.shape[:2]
hexb = lambda h: np.array([int(h[5:7], 16), int(h[3:5], 16), int(h[1:3], 16)], np.float32)     # '#RRGGBB' -> BGR
SRC = np.array([[82, 36, 30], [128, 122, 31], [255, 255, 255], [48, 196, 244]], np.float32)    # navy, teal, white, yellow (BGR)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lerp = lambda a, b, t: hexb(a) * (1 - t[..., None]) + hexb(b) * t[..., None]
# targets: sapphire-blue background (soft radial, lighter behind the icon), the label a gold pill with deep-blue letters,
# the calendar's lines pale champagne gold, its rings and number a richer gold (top light -> bottom deeper, like the covers)
r = np.clip(np.hypot(xx - 540, (yy - 960) * 0.8) / 1150, 0, 1)
T_bg = lerp('#2A4CA2', '#10235A', r ** 1.2)
pill = (xx > 50) & (xx < 500) & (yy > 285) & (yy < 412)
T_pill = lerp('#EBD6A2', '#C9A664', np.clip((yy - 300) / 97, 0, 1))
T_line = lerp('#F1E2BA', '#DCC48C', np.clip((yy - 700) / 530, 0, 1))
T_text = np.broadcast_to(hexb('#14275E'), (H, W, 3))
T_white = np.where(pill[..., None], T_text, T_line)
T_acc = lerp('#E9C46E', '#B98A3A', np.clip((yy - 700) / 460, 0, 1))
TGT = [T_bg, T_pill, T_white, T_acc]

best = np.full((H, W), np.inf, np.float32); out = np.zeros_like(src)
for i in range(4):
    for j in range(i + 1, 4):
        d = SRC[j] - SRC[i]
        t = np.clip(((src - SRC[i]) @ d) / (d @ d), 0, 1)
        res = np.linalg.norm(src - (SRC[i] + t[..., None] * d), axis=2)
        m = res < best
        best[m] = res[m]
        out[m] = (TGT[i] * (1 - t[..., None]) + TGT[j] * t[..., None])[m]
print('max unmix residual %.1f (of 255), pixels over 12: %d' % (best.max(), int((best > 12).sum())))
cv2.imwrite(sys.argv[2], np.clip(out + 0.5, 0, 255).astype(np.uint8))
