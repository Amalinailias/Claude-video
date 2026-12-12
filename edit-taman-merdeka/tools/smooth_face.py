# gentle skin smoothing on HER face only ("smooth kan sikit my face"), baked into a 1080x1920 HLG proxy
# mask = face-skin class of the mediapipe selfie multiclass segmenter (largest blob = her selfie face), feathered and
# smoothed over time; filter = colour-guided filter (edge preserving: eyes, brows, lips, hijab edge stay sharp);
# blend k of the way to the filtered image, so some skin texture stays. Colours are not changed (HDR passthrough).
# usage: smooth_face.py <in.mov> <out.mov> <t0-t1[,t0-t1...]> [k=0.6] [radius=10] [--track tracks.json clip minsize] [--check out.jpg t]
# --track: segment a square crop around her YuNet face track (needed when the face is small in the frame)
import sys, subprocess, numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
src, dst, rng = sys.argv[1], sys.argv[2], sys.argv[3]
k = float(sys.argv[4]) if len(sys.argv) > 4 and not sys.argv[4].startswith('--') else 0.6
rad = int(sys.argv[5]) if len(sys.argv) > 5 and not sys.argv[5].startswith('--') else 10
CHK = sys.argv[sys.argv.index('--check') + 1:sys.argv.index('--check') + 3] if '--check' in sys.argv else None
import os
SEG = os.environ.get('SEG_MODEL', 'models/selfie_multiclass.tflite')   # mediapipe selfie_multiclass_256x256.tflite
W, H, FPS = 1080, 1920, 30
ranges = [tuple(float(v) for v in r.split('-')) for r in rng.split(',')]
TR = []
if '--track' in sys.argv:
    import json
    a = sys.argv.index('--track'); trf, tclip, tmin = sys.argv[a + 1], sys.argv[a + 2], float(sys.argv[a + 3])
    TR = [tr for tr in json.load(open(trf)).get(tclip, []) if max(p[3] for p in tr[2]) >= tmin]
def face_box(t):
    for t0, t1, ks in TR:
        if t0 - 0.3 <= t <= t1 + 0.3:
            ts = [p[0] for p in ks]
            return [float(np.interp(t, ts, [p[i] for p in ks])) * 0.5 for i in (1, 2, 3)]
    return None
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=SEG), output_confidence_masks=True))
prev = None

def face_mask(img16, t):
    global prev
    img8 = (img16 >> 8).astype(np.uint8)
    fb = face_box(t) if TR else None
    if fb:
        cx, cy, sz = fb; half = int(sz * 0.9)
        x0, y0, x1, y1 = max(0, int(cx - half)), max(0, int(cy - half)), min(W, int(cx + half)), min(H, int(cy + half))
        res = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img8[y0:y1, x0:x1])))
        mc = np.squeeze(res.confidence_masks[3].numpy_view()).astype(np.float32)
        m = np.zeros((H, W), np.float32); m[y0:y1, x0:x1] = cv2.resize(mc, (x1 - x0, y1 - y0), interpolation=cv2.INTER_LINEAR)
    else:
        res = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img8)))
        m = np.squeeze(res.confidence_masks[3].numpy_view()).astype(np.float32)          # class 3 = face skin
        if m.shape != (H, W): m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8))
    if n <= 1: prev = None; return None
    big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
    if st[big, cv2.CC_STAT_AREA] < 4000: prev = None; return None                     # no selfie-sized face in frame
    keep = cv2.dilate((lab == big).astype(np.uint8), np.ones((31, 31), np.uint8)).astype(np.float32)
    m = np.clip((m - 0.35) / 0.4, 0, 1) * keep
    m = cv2.GaussianBlur(m, (0, 0), 4)
    if prev is not None: m = 0.6 * m + 0.4 * prev                                      # steady over time (no shimmer)
    prev = m
    return m

def smooth(img16, m):
    ys, xs = np.nonzero(m > 0.01)
    y0, y1, x0, x1 = max(0, ys.min() - 3 * rad), min(H, ys.max() + 3 * rad), max(0, xs.min() - 3 * rad), min(W, xs.max() + 3 * rad)
    reg = img16[y0:y1, x0:x1].astype(np.float32) / 65535
    f = cv2.ximgproc.guidedFilter(reg, reg, rad, 0.0005)
    # protect features: strong local contrast (eyes, lashes, brows, lip line, nostrils) keeps its detail
    lum = cv2.cvtColor(reg, cv2.COLOR_RGB2GRAY)
    g = cv2.GaussianBlur(np.hypot(cv2.Sobel(lum, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(lum, cv2.CV_32F, 0, 1, ksize=3)), (0, 0), 2.5)
    prot = np.clip((g - 0.035) / 0.05, 0, 1)
    prot = cv2.GaussianBlur(cv2.dilate(prot, np.ones((7, 7), np.uint8)), (0, 0), 3)
    a = (k * m[y0:y1, x0:x1] * (1 - 0.85 * prot))[..., None]
    out = img16.copy()
    out[y0:y1, x0:x1] = np.clip((reg + a * (f - reg)) * 65535 + 0.5, 0, 65535).astype(np.uint16)
    return out

dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], stdout=subprocess.PIPE)
enc = None if CHK else subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
    '-vf', 'zscale=matrix=2020_ncl:range=limited,format=yuv420p10le', '-c:v', 'libx265', '-preset', 'fast', '-crf', '12',
    '-x265-params', 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error',
    '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv', '-tag:v', 'hvc1', dst], stdin=subprocess.PIPE)
n = done = 0
while True:
    buf = dec.stdout.read(W * H * 6)
    if len(buf) < W * H * 6: break
    t = n / FPS
    if any(a - 0.2 <= t <= b + 0.2 for a, b in ranges) and (not CHK or abs(t - float(CHK[1])) < 0.3):
        im = np.frombuffer(buf, np.uint16).reshape(H, W, 3)
        m = face_mask(im, t)
        if m is not None:
            o = smooth(im, m); done += 1
            if CHK and abs(t - float(CHK[1])) < 0.5 / FPS:
                ys, xs = np.nonzero(m > 0.05); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
                cut = lambda a: cv2.cvtColor((a[y0:y1, x0:x1] >> 8).astype(np.uint8), cv2.COLOR_RGB2BGR)
                mv = cv2.cvtColor((m[y0:y1, x0:x1] * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
                cv2.imwrite(CHK[0], np.hstack([cut(im), cut(o), mv])); print('check', CHK[0]); break
            buf = o.tobytes()
    if enc: enc.stdin.write(buf)
    n += 1
if enc: enc.stdin.close(); enc.wait()
dec.terminate(); print('frames', n, 'smoothed', done)
