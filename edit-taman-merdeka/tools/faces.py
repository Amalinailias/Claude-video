# YuNet face scan of one clip (autorotated, full res) at FPS; writes [[t, [[x,y,w,h,score],...]], ...] in pixels of the 2160x3840 frame
import sys, json, subprocess, numpy as np, cv2
clip, out, model = sys.argv[1:4]
FPS = 6
cv2.setNumThreads(2)
W, H = 2160, 3840
det = cv2.FaceDetectorYN.create(model, '', (W, H), score_threshold=0.55, nms_threshold=0.3, top_k=200)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', clip, '-vf', f'fps={FPS},scale={W}:{H},format=bgr24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
res, i = [], 0
while True:
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    f = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    f = cv2.convertScaleAbs(f, alpha=1.25, beta=-30)          # HLG decodes flat: a little contrast helps the detector
    boxes = []
    for scale in (1.0, 0.5):                                   # full res for small faces, half res for big ones
        g = f if scale == 1.0 else cv2.resize(f, (W // 2, H // 2))
        det.setInputSize((g.shape[1], g.shape[0]))
        _, faces = det.detect(g)
        if faces is not None:
            for r in faces:
                x, y, w, h = (r[:4] / scale).tolist(); boxes.append([round(x), round(y), round(w), round(h), round(float(r[14]), 2)])
    # merge duplicates from the two scales
    keep = []
    for b in sorted(boxes, key=lambda b: -b[4]):
        if all(abs(b[0] + b[2] / 2 - k[0] - k[2] / 2) > 0.5 * max(b[2], k[2]) or abs(b[1] + b[3] / 2 - k[1] - k[3] / 2) > 0.5 * max(b[3], k[3]) for k in keep):
            keep.append(b)
    res.append([round(i / FPS, 3), keep]); i += 1
json.dump(res, open(out, 'w'))
n = sum(1 for r in res if r[1])
print(clip.split('/')[-1], 'frames', len(res), 'with faces', n, 'max faces', max((len(r[1]) for r in res), default=0), flush=True)
