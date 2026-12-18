# Her box in each clip window (proxy px, 1080x1920): MediaPipe person matte on a few frames.
# usage: person_box.py <proxy dir> <model> clip:src:dur [clip:src:dur ...]   -> prints x0 y0 x1 y1 cx per window
import subprocess, sys
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
prox, model = sys.argv[1:3]
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=model), output_confidence_masks=True))
VF = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24'
for spec in sys.argv[3:]:
    clip, src, dur = spec.split(':'); src, dur = float(src), float(dur)
    boxes = []
    for k in range(5):
        t = src + dur * k / 4
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', f'{prox}/{clip}.mov', '-frames:v', '1', '-vf', VF, '-f', 'rawvideo', '-'], capture_output=True).stdout
        if len(raw) < 1080 * 1920 * 3: continue
        img = np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3)
        m = 1 - np.squeeze(seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img))).confidence_masks[0].numpy_view())
        ys, xs = np.nonzero(m > 0.5)
        if len(xs) < 500: continue
        boxes.append((np.percentile(xs, 2), np.percentile(ys, 1), np.percentile(xs, 98), np.percentile(ys, 99.5), np.median(xs)))
    b = np.array(boxes)
    print(f'{spec:22s} x {b[:,0].min():5.0f}-{b[:,2].max():5.0f}  y {b[:,1].min():5.0f}-{b[:,3].max():5.0f}  cx {np.median(b[:,4]):5.0f}  w {np.median(b[:,2]-b[:,0]):4.0f}', flush=True)
