# before/after of the SLIM remap on single SDR frames (same field as compose8.slim_field)
import subprocess, sys
import numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
prox, model, out, a = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
VF = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24'
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=model), output_confidence_masks=True))
W, H = 1080, 1920
def grab(clip, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', f'{prox}/{clip}.mov', '-frames:v', '1', '-vf', VF, '-f', 'rawvideo', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).copy()
tiles = []
for spec in sys.argv[5:]:
    clip, src, dur, tt, aa, f0 = (spec.split(':') + ['', ''])[:6]; src, dur, tt = float(src), float(dur), float(tt); aa = float(aa) if aa else a; f0 = float(f0) if f0 else 0.05
    xs0, xs1 = [], []
    for k in range(5):
        img = grab(clip, src + dur * (f0 + (0.95 - f0) * k / 4))
        m = 1 - np.squeeze(seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=img)).confidence_masks[0].numpy_view())
        kk, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8))
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); ys, xs = np.nonzero(lab == big)
        xs0.append(np.percentile(xs, 2)); xs1.append(np.percentile(xs, 98))
    x0, x1 = min(xs0), max(xs1); cx, R = (x0 + x1) / 2, 1.6 * max(60, (x1 - x0) / 2)
    x = np.arange(W, dtype=np.float32); u = (x - cx) / R
    mx = np.clip(x + aa * (x - cx) * np.exp(-u * u), 0, W - 1).astype(np.float32)
    MX = np.ascontiguousarray(np.broadcast_to(mx, (H, W))); MY = np.ascontiguousarray(np.broadcast_to(np.arange(H, dtype=np.float32)[:, None], (H, W)))
    img = grab(clip, src + tt)
    sl = cv2.remap(img, MX, MY, cv2.INTER_LINEAR)
    print(spec, f'x {x0:.0f}-{x1:.0f} cx {cx:.0f} R {R:.0f}')
    tiles += [cv2.resize(img, (540, 960)), cv2.resize(sl, (540, 960))]
cv2.imwrite(out, cv2.cvtColor(np.hstack(tiles), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 88])
