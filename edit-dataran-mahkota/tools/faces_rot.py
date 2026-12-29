# YuNet face scan of a landscape clip at several rotations (the selfie was tilted), every frame at 30 fps.
# out: [[t, [[cx, cy, size, score], ...]], ...] in 1920x1080 px (centre + square size)
import sys, json, subprocess, numpy as np, cv2
src, out, model = sys.argv[1:4]
W, H = 1920, 1080
ANG = (0, -35, -60, -85, 30)
det = cv2.FaceDetectorYN.create(model, '', (W, H), score_threshold=0.62, nms_threshold=0.3, top_k=300)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps=30,scale={W}:{H},format=bgr24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
res, i = [], 0
while True:
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    f = cv2.convertScaleAbs(np.frombuffer(buf, np.uint8).reshape(H, W, 3), alpha=1.35, beta=-20)
    found = []
    for a in ANG:
        M = cv2.getRotationMatrix2D((W / 2, H / 2), a, 1.0)
        c, s = abs(M[0, 0]), abs(M[0, 1]); nw, nh = int(H * s + W * c), int(H * c + W * s)
        M[0, 2] += nw / 2 - W / 2; M[1, 2] += nh / 2 - H / 2
        g = cv2.warpAffine(f, M, (nw, nh))
        for sc in (1.0, 1.6):
            gg = cv2.resize(g, (int(nw * sc), int(nh * sc))) if sc != 1 else g
            det.setInputSize((gg.shape[1], gg.shape[0]))
            _, fs = det.detect(gg)
            Mi = cv2.invertAffineTransform(M)
            for r in (fs if fs is not None else []):
                x, y, w, h = (r[:4] / sc).tolist()
                cx, cy = Mi @ np.array([x + w / 2, y + h / 2, 1.0])
                found.append([float(cx), float(cy), float(max(w, h)), float(r[14])])
    found.sort(key=lambda b: -b[3]); keep = []
    for b in found:
        if all(np.hypot(b[0] - k[0], b[1] - k[1]) > 0.5 * max(b[2], k[2]) for k in keep): keep.append(b)
    res.append([round(i / 30, 3), [[round(v, 1) for v in b] for b in keep]]); i += 1
json.dump(res, open(out, 'w'))
print('frames', i, 'faces/frame', round(np.mean([len(b) for _, b in res]), 2))
