# YuNet face scan of a 1080x1920 HLG proxy over [a, b] s (6 fps), detecting on a 2x upscale (small far faces) and at 1x (big ones).
# writes [[t, [[x,y,w,h,score],...]], ...] in pixels of a 2160x3840 frame (the format face_tracks.py reads)
import sys, json, subprocess, numpy as np, cv2
clip, out, model, a, b = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
FPS = 6
cv2.setNumThreads(4)
W, H = 1080, 1920
det = cv2.FaceDetectorYN.create(model, '', (W * 2, H * 2), score_threshold=0.55, nms_threshold=0.3, top_k=300)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', clip, '-vf', f'fps={FPS},format=bgr24',
                      '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
res, i = [], 0
while True:
    buf = p.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    f = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    f = cv2.convertScaleAbs(f, alpha=1.35, beta=-20)          # HLG decodes flat (and it is night): more contrast helps the detector
    boxes = []
    for sc in (2.0, 1.0):
        g = cv2.resize(f, (int(W * sc), int(H * sc)), interpolation=cv2.INTER_CUBIC) if sc != 1.0 else f
        det.setInputSize((g.shape[1], g.shape[0]))
        _, faces = det.detect(g)
        if faces is not None:
            for r in faces:
                x, y, w, h = (r[:4] / sc * 2).tolist(); boxes.append([round(x), round(y), round(w), round(h), round(float(r[14]), 2)])
    keep = []
    for bx in sorted(boxes, key=lambda q: -q[4]):
        if all(abs(bx[0] + bx[2] / 2 - k[0] - k[2] / 2) > 0.5 * max(bx[2], k[2]) or abs(bx[1] + bx[3] / 2 - k[1] - k[3] / 2) > 0.5 * max(bx[3], k[3]) for k in keep):
            keep.append(bx)
    res.append([round(a + i / FPS, 3), keep]); i += 1
json.dump(res, open(out, 'w'))
print(clip.split('/')[-1], 'samples', len(res), 'with faces', sum(1 for r in res if r[1]), 'max', max((len(r[1]) for r in res), default=0))
