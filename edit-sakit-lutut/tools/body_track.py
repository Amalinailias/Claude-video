"""Per-frame person box on a 1080x1920 HLG proxy (MediaPipe selfie multiclass): top/bottom/left/right/height + centroid.
usage: python3 body_track.py <proxy.mov> <out.json> <model.tflite> [fps] [start] [dur]   (times in the json are source times)
"""
import json, subprocess, sys
import numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
src, out, model = sys.argv[1:4]
fps = float(sys.argv[4]) if len(sys.argv) > 4 else 8
T0 = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
DUR = ['-t', sys.argv[6]] if len(sys.argv) > 6 else []
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=model), output_confidence_masks=True))
W, H = 270, 480
p = subprocess.Popen(['ffmpeg', '-v', 'quiet', '-ss', str(T0), '-i', src] + DUR + ['-vf', f'fps={fps},zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24,scale={W}:{H}',
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
res = []
k = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    img = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img)))
    m = (1.0 - np.squeeze(r.confidence_masks[0].numpy_view())) > 0.5
    n, lab, st, cen = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    if n > 1:
        i = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        x, y, w, h, a = st[i]
        res.append([round(T0 + k / fps, 3), int(x * 4), int(y * 4), int((x + w) * 4), int((y + h) * 4), int(a * 16), round(float(cen[i][0]) * 4, 1), round(float(cen[i][1]) * 4, 1)])
    else:
        res.append([round(T0 + k / fps, 3), None, None, None, None, 0, None, None])
    k += 1
json.dump(res, open(out, 'w'))
print(out, len(res), 'frames')
