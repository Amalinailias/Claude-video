"""Video 15 covers (IG): her cut-out from the hook clip (IMG_7312 at 2.4 s: smiling at the camera, the sharpest frame), on the
hook's ball + background, no 'Did you know?' text, a small gold 'RUNNING' box. v1 = black background + gold ball (the video's hook),
v2 = gold background + blue ball. Same placement as the video's hook (s 1.05, centre x 540, bottom 1990), a thin warm-white rim
round her and a soft shadow like the posters. The cover is an SDR image, so her HLG frame is tone-mapped for SDR (graphics stay sRGB).
The picture comes from her 4K original (SRC4K, the same frame is 1 frame earlier there: 2.366 s), so the cover is sharp.
usage: SRC4K=<IMG_7312.MOV> python3 cover15.py <IMG_7312 proxy> <layers dir> <out dir> [time]"""
import os, subprocess, sys
import numpy as np, cv2

clip, lay, out = sys.argv[1:4]
T = float(sys.argv[4]) if len(sys.argv) > 4 else 2.4
SEG = os.environ['SEG_MODEL']
W, H = 1080, 1920
# SDR tone map: mobius at 140 nits keeps her skin bright and clean (hable at 203 read darker than the video looks on her phone)
TM = os.environ.get('TM', 'zscale=t=linear:npl=140,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:param=0.5:desat=0,zscale=t=bt709:m=bt709:r=pc,format=bgr24')


SRC4K = os.environ.get('SRC4K')
T4 = T - 1 / 30 if SRC4K else T


def grab(vf, src=clip, t=T, w=W, h=H):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(p, np.uint8).reshape(h, w, 3)


hlg8 = grab('zscale=matrixin=2020_ncl:rangein=limited:range=full,format=bgr24')     # code values, for the matte (as in the video)
K4 = 2 if SRC4K else 1                                       # picture scale vs the 1080x1920 frame
sdr = grab(TM, SRC4K, T4, W * K4, H * K4) if SRC4K else grab(TM)
# gentle retouch: an orange street-lamp glint on her cheek beside the nose (hue 14-18 / sat 120-150 against her skin's 7-10 / ~85):
# inside a soft ellipse only, its hue and saturation are eased back to the skin round it (brightness untouched)
if abs(T - 2.4) < 1e-6:
    hsv = cv2.cvtColor(sdr, cv2.COLOR_BGR2HSV).astype(np.float32)
    yy, xx = np.mgrid[0:H * K4, 0:W * K4] / K4
    win = np.clip(1.4 - np.hypot((xx - 552) / 62, (yy - 1008) / 34), 0, 1)
    w = win * np.clip((hsv[..., 1] - 95) / 30, 0, 1)
    hsv[..., 0] -= (hsv[..., 0] - 9) * w
    hsv[..., 1] -= (hsv[..., 1] - 88) * w
    sdr = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
sdr = sdr.astype(np.float32) / 255
sdr1 = cv2.resize(sdr, (W, H), interpolation=cv2.INTER_AREA) if K4 > 1 else sdr

import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=SEG), output_confidence_masks=True))
m = 1.0 - np.squeeze(seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(hlg8[:, :, ::-1]))).confidence_masks[0].numpy_view()).astype(np.float32)
m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR) if m.shape != (H, W) else m
k, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8))
if k > 1: m = m * (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.float32)
m = np.clip((m - 0.35) / 0.3, 0, 1)
try:                                                        # a still is looked at closely: let the matte follow her edges
    m = cv2.ximgproc.guidedFilter(sdr1.astype(np.float32), m.astype(np.float32), 6, 1e-4)
except AttributeError:
    pass
hv = cv2.cvtColor((sdr1 * 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
green = ((hv[..., 0] >= 36) & (hv[..., 0] <= 90)).astype(np.float32) * np.clip((hv[..., 1] - 60) / 30, 0, 1) * (hv[..., 2] > 40)
green = cv2.GaussianBlur(cv2.dilate(green, np.ones((3, 3), np.uint8)), (0, 0), 1.0)
# grass caught in the matte (her clothes have no green): along her head and shoulders it is cut away; low in the frame, between
# her arm and body, cutting it would leave holes (rim specks), so there it is darkened to her black top instead
TOPZ = (np.arange(H) < 1400).astype(np.float32)[:, None]
m = m * (1 - green * TOPZ)
lime = ((hv[..., 0] >= 26) & (hv[..., 0] < 36)).astype(np.float32) * np.clip((hv[..., 1] - 170) / 30, 0, 1)   # lamp-lit grass (yellow-green)
GREEN_LOW = np.clip(green + cv2.GaussianBlur(cv2.dilate(lime, np.ones((3, 3), np.uint8)), (0, 0), 1.0), 0, 1) * (1 - TOPZ)
m = cv2.GaussianBlur(np.clip(m, 0, 1), (0, 0), 1.0)

if GREEN_LOW.max() > 0:
    # where grass shows as a patch (between her arm and body), fill it with her dark top from round it (a normalised blur that
    # leaves the green pixels out); lone green specks elsewhere are only made grey (darkening them left black dots)
    dens = cv2.GaussianBlur(GREEN_LOW, (0, 0), 5)
    patch = cv2.GaussianBlur(cv2.dilate(np.clip((dens - 0.12) / 0.12, 0, 1), np.ones((9, 9), np.uint8)), (0, 0), 3)
    gl = cv2.resize(GREEN_LOW, (W * K4, H * K4), interpolation=cv2.INTER_LINEAR)[..., None]
    pt = cv2.resize(patch, (W * K4, H * K4), interpolation=cv2.INTER_LINEAR)[..., None]
    keep = 1 - np.clip(gl + pt, 0, 1)
    fill = cv2.GaussianBlur(sdr * keep, (0, 0), 18 * K4) / np.maximum(cv2.GaussianBlur(keep, (0, 0), 18 * K4)[..., None], 1e-3)
    grey = np.repeat(sdr.mean(2, keepdims=True), 3, 2)
    sdr = sdr * (1 - gl) + grey * gl
    sdr = sdr * (1 - pt) + fill * pt
EDGE = np.array([226, 238, 244], np.float32) / 255           # warm white rim (BGR), as the video


def place(s, cx, bottom):
    """her cut-out at scale s (of the 1080x1920 frame), centred on cx, bottom edge at y = bottom: (picture, alpha) in the frame"""
    sw, sh = int(W * s), int(H * s)
    im = cv2.resize(sdr, (sw, sh), interpolation=cv2.INTER_AREA if sw <= sdr.shape[1] else cv2.INTER_CUBIC)
    a = cv2.resize(m, (sw, sh), interpolation=cv2.INTER_LINEAR)
    k = max(3, int(round(13 * s / 1.05)) | 1)
    a2 = np.clip(cv2.GaussianBlur(cv2.dilate((a > 0.5).astype(np.uint8), np.ones((k, k), np.uint8)).astype(np.float32), (0, 0), 1.5 * s / 1.05), 0, 1)
    am = np.maximum(a, a2)
    edge = np.clip(a2 - a, 0, 1) / np.maximum(am, 1e-4)
    x0, y0 = int(round(cx - sw / 2)), int(round(bottom - sh))

    def crop_to_frame(x):
        full = np.zeros((H, W) + x.shape[2:], np.float32)
        fx0, fy0, fx1, fy1 = max(0, x0), max(0, y0), min(W, x0 + sw), min(H, y0 + sh)
        full[fy0:fy1, fx0:fx1] = x[fy0 - y0:fy1 - y0, fx0 - x0:fx1 - x0]
        return full

    IM, AM, ED = crop_to_frame(im), crop_to_frame(am), crop_to_frame(edge)
    return IM * (1 - ED[..., None]) + EDGE * ED[..., None], AM


# v7 ("dekatkan jarak … dengan running box", 9:16, label unmoved): the scene scaled K7 about the title's top centre (540, 524) and
# moved up so 'Did you' sits ~120 px under the label; her bottom edge still reaches past the frame (no cut-off body)
K7, T7 = 1.153, 234
PLACE = {'v7': (1.05 * K7, 540, T7 + K7 * (1990 - 524))}
PLACE['v8'] = PLACE['v9'] = PLACE['v10'] = PLACE['v11'] = PLACE['v12'] = PLACE['v7']
IM, AM = place(1.05, 540, 1990)
NAMES = {'v1': 'video15_cover_gold_ball_black.jpg', 'v2': 'video15_cover_blue_ball_gold.jpg', 'v3': 'video15_cover_black_v2.jpg',
         'v4': 'video15_cover_black_v4.jpg', 'v5': 'video15_cover_tiktok_1080x1920.jpg', 'v6': 'video15_cover_black_v6.jpg',
         'v5ig': 'video15_cover_ig_feed_1080x1440.jpg', 'v7': 'video15_cover_9x16_v7.jpg', 'v8': 'video15_cover_9x16_blue_gold.jpg', 'v9': 'video15_cover_9x16_darkblue_gold.jpg', 'v10': 'video15_cover_9x16_darkblue_gold_nolabel.jpg', 'v11': 'video15_cover_9x16_darkblue_gold_notext.jpg', 'v12': 'video15_cover_9x16_darkblue_gold_title.jpg'}
for v in NAMES:
    bg = cv2.imread(os.path.join(lay, f'{v}_bg.png'))[..., :3].astype(np.float32) / 255
    dy = 290 if v.endswith('ig') else 0                     # IG feed (3:4): the scene moved up 290 px, as in cover.html
    IMv, AMv = place(*PLACE[v]) if v in PLACE else (IM, AM)
    am, imv = AMv[dy:dy + bg.shape[0]], IMv[dy:dy + bg.shape[0]]
    sh0 = np.zeros_like(am); sh0[18:, 8:] = am[:-18, :-8]             # shadow offset (no wrap-round)
    shd = cv2.GaussianBlur(sh0, (0, 0), 20) * 0.34
    f = bg * (1 - shd[..., None])
    f = f * (1 - am[..., None]) + imv * am[..., None]
    fg = cv2.imread(os.path.join(lay, f'{v}_fg.png'), cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    f = fg[..., :3] * fg[..., 3:] + f * (1 - fg[..., 3:])
    o = (np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8)
    name = NAMES[v]
    cv2.imwrite(os.path.join(out, name), o, [cv2.IMWRITE_JPEG_QUALITY, 95])
    print('wrote', name)
