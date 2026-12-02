"""face-skin area per frame (MediaPipe selfie_multiclass, class 3) at 4 fps for every proxy -> segments with a big face"""
import glob, os, subprocess, sys, json
import numpy as np, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
S = '/tmp/claude-0/-home-user-Claude-video/f3d34ded-851e-55f4-b712-958fd8422b45/scratchpad'
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=S + '/models/selfie_multiclass.tflite'), output_category_mask=True))
TM = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=rgb24'
res = {}
for f in sorted(glob.glob(S + '/v8/work/IMG_*.mov')):
    if '_60' in f: continue
    name = os.path.basename(f)[:-4]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'fps=4,scale=270:480,' + TM, '-f', 'rawvideo', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270, 3)
    a = []
    for im in fr:
        m = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(im))).category_mask.numpy_view()
        a.append(float((m == 3).mean()))
    res[name] = a
    hits = [i / 4 for i, v in enumerate(a) if v > 0.02]
    print(name, len(a) / 4, 'face>2%:', (f'{hits[0]:.2f}-{hits[-1]:.2f} n={len(hits)}' if hits else '-'), 'max', round(max(a), 3), flush=True)
json.dump(res, open(S + '/v8/facescan.json', 'w'))
