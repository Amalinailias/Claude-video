"""Video 15, elegant version: halftone poster collage. Per frame: behind pass (paper / ink posters, gold sun, giant words) -> her clips
as mono halftone prints (her cut-out with a thin paper edge, or tilted photo prints with a paper border and a soft shadow), each
clipped to its own poster while the posters push sideways -> main pass (words, labels, map prints, counters, seals) -> a light
horizontal motion blur while a push is moving. SDR BT.709 H.264 (her footage is tone-mapped from HLG before the halftone).
usage: SEG_MODEL=<selfie_multiclass.tflite> python3 poster15e.py <prox_dir> <ovl_main> <ovl_behind> <audio.wav> <out.mp4> [--w 720]"""
import json, os, subprocess, sys
import numpy as np, cv2
PROX, OVL, BEH, AUD, OUT = sys.argv[1:6]
OW = int(sys.argv[sys.argv.index('--w') + 1]) if '--w' in sys.argv else 1080
SEG = os.environ.get('SEG_MODEL')
W, H, FPS = 1080, 1920, 30
meta = json.load(open(os.path.join(OVL, 'meta.json')))
T = meta['times']; TOTAL = meta['total']
CUTS, PST, TD = T['cuts'], T['posters'], T['td']
N = int(round(TOTAL * FPS))
TM = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24'
PAPER = np.array([238, 230, 214], np.float32) / 255          # print paper (warm ivory)
EDGE = np.array([244, 238, 226], np.float32) / 255           # print border / cut-out edge
INK = np.array([22, 20, 18], np.float32) / 255

cl = lambda x: min(1.0, max(0.0, x))
inout = lambda x: 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def ox(i, t):                                                 # same push as the page (gfx/_body.js)
    a, b = PST[i]
    if i > 0 and t < a + TD / 2: return 1080 * (1 - inout(cl((t - (a - TD / 2)) / TD)))
    if i < len(PST) - 1 and t > b - TD / 2: return -1080 * inout(cl((t - (b - TD / 2)) / TD))
    return 0.0


# fixed print screen (45 deg, 6.5 px cells) in output pixels, so the dots never crawl
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
CELL, ANG = 6.5, np.deg2rad(45)
u = (xx * np.cos(ANG) + yy * np.sin(ANG)) / CELL; v = (-xx * np.sin(ANG) + yy * np.cos(ANG)) / CELL
DIST = np.sqrt((u - np.round(u)) ** 2 + (v - np.round(v)) ** 2) * CELL
del u, v, xx, yy


def halftone(rgb, y0, y1, x0, x1, lo, hi, gam):
    L = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
    L = np.clip((L - lo) / (hi - lo), 0, 1) ** gam
    dark = 1 - L
    r = CELL * 0.71 * np.sqrt(dark)
    ink = np.clip(r - DIST[y0:y1, x0:x1] + 0.5, 0, 1)
    base = PAPER[None, None] * (1 - 0.22 * dark[..., None])
    return base * (1 - ink[..., None]) + INK[None, None] * ink[..., None]


_seg, _prev = None, {}


def person_mask(rgb8, key):
    global _seg
    import mediapipe as mp
    from mediapipe.tasks import python as mpt
    from mediapipe.tasks.python import vision
    if _seg is None:
        _seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=SEG), output_confidence_masks=True))
    m = 1.0 - np.squeeze(_seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb8))).confidence_masks[0].numpy_view()).astype(np.float32)
    if key in _prev: m = 0.6 * m + 0.4 * _prev[key]
    _prev[key] = m
    k, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8))
    if k > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        m = m * cv2.dilate((lab == big).astype(np.uint8), np.ones((25, 25), np.uint8)).astype(np.float32)
    m = np.clip((m - 0.35) / 0.3, 0, 1)
    return cv2.GaussianBlur(m, (0, 0), 1.2)


class Clip:
    def __init__(self, c):
        self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f"{c['src']:.3f}", '-i', os.path.join(PROX, c['clip'] + '.mov'),
                                   '-t', f"{c['t1'] - c['t0'] + 0.2:.3f}", '-vf', f'fps={FPS},{TM}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                  stdout=subprocess.PIPE)
        self.last = None

    def next(self):
        b = self.p.stdout.read(W * H * 3)
        if len(b) == W * H * 3: self.last = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        return self.last                                       # past the clip's end: its last frame holds (no slow motion)


def paste(frame, img, a, x0, y0, xlim, card=None, tone=(0.05, 0.9, 0.8), edge=None):
    h, w = a.shape
    fx0, fy0, fx1, fy1 = max(int(xlim[0]), x0, 0), max(0, y0), min(int(xlim[1]), x0 + w, W), min(H, y0 + h)
    if fx1 <= fx0 or fy1 <= fy0: return
    sx0, sy0 = fx0 - x0, fy0 - y0
    sl = (slice(sy0, sy0 + fy1 - fy0), slice(sx0, sx0 + fx1 - fx0))
    im, al = img[sl], a[sl]
    ht = halftone(im, fy0, fy1, fx0, fx1, *tone)
    if card is not None:                                        # the border stays plain paper, the photo is printed
        cp = card[sl][..., None]
        ht = ht * cp + EDGE[None, None] * (1 - cp)
    if edge is not None:                                        # thin paper edge round a cut-out
        e = edge[sl][..., None]
        ht = ht * (1 - e) + EDGE[None, None] * e
    sh = np.zeros((H, W), np.float32); sh[fy0:fy1, fx0:fx1] = al
    sh = cv2.GaussianBlur(np.roll(np.roll(sh, 18, 0), 8, 1), (0, 0), 20) * 0.38
    sh[:, :max(0, int(xlim[0]))] = 0; sh[:, min(W, int(xlim[1])):] = 0
    frame *= (1 - sh[..., None])
    reg = frame[fy0:fy1, fx0:fx1]
    reg[:] = reg * (1 - al[..., None]) + ht * al[..., None]


def place_person(frame, c, rgb8, shift, key, xlim):
    m = person_mask(rgb8, key)
    s = c['s']; sw, sh = int(W * s), int(H * s)
    img = cv2.resize(rgb8, (sw, sh), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    a = cv2.resize(m, (sw, sh), interpolation=cv2.INTER_AREA)
    a2 = np.clip(cv2.GaussianBlur(cv2.dilate((a > 0.5).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(np.float32), (0, 0), 1.5), 0, 1)
    edge = np.clip(a2 - a, 0, 1)                                # ~7 px paper rim outside her outline
    x0 = int(round(c['cx'] - sw / 2 + shift)); y0 = int(round(c['bottom'] - sh))
    paste(frame, img, np.maximum(a, a2), x0, y0, xlim, tone=(0.0, 0.76, 0.6), edge=edge / np.maximum(np.maximum(a, a2), 1e-4))


def place_card(frame, c, rgb8, shift, xlim):
    cx, cy, cw, ch = c['crop']
    y0c, y1c = int(max(0, cy - ch / 2)), int(min(H, cy + ch / 2)); x0c, x1c = int(max(0, cx - cw / 2)), int(min(W, cx + cw / 2))
    crop = rgb8[y0c:y1c, x0c:x1c]
    w, h, bd = c['w'], c['h'], 14
    img = cv2.resize(crop, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    photo = np.zeros((h + 2 * bd, w + 2 * bd, 3), np.float32); photo[bd:bd + h, bd:bd + w] = img
    isph = np.zeros(photo.shape[:2], np.float32); isph[bd:bd + h, bd:bd + w] = 1
    a = np.ones(photo.shape[:2], np.float32)
    M = cv2.getRotationMatrix2D(((w + 2 * bd) / 2, (h + 2 * bd) / 2), -c['rot'], 1.0)
    D = int(np.hypot(w + 2 * bd, h + 2 * bd)) + 4
    M[0, 2] += (D - (w + 2 * bd)) / 2; M[1, 2] += (D - (h + 2 * bd)) / 2
    rot = lambda x: cv2.warpAffine(x, M, (D, D), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    x0 = int(round(c['cx'] - D / 2 + shift)); y0 = int(round(c['cy'] - D / 2))
    paste(frame, rot(photo), rot(a), x0, y0, xlim, card=rot(isph), tone=(0.02, 0.82, 0.66))


def rd(d, n):
    im = cv2.imread(os.path.join(d, f'f_{n:05d}.png'), cv2.IMREAD_UNCHANGED)
    if im is None: return None
    im = im.astype(np.float32) / 255
    if im.shape[2] == 3: im = np.dstack([im, np.ones(im.shape[:2], np.float32)])
    return np.dstack([im[..., 2], im[..., 1], im[..., 0], im[..., 3]])


OH = OW * 16 // 9
RANGE = [int(round(float(x) * FPS)) for x in os.environ.get('RANGE', f'0,{TOTAL}').split(',')]
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-ss', f'{RANGE[0] / FPS:.3f}', '-i', AUD, '-map', '0:v', '-map', '1:a', '-t', f'{(min(N, RANGE[1]) - RANGE[0]) / FPS:.3f}',
                        '-vf', f'scale={OW}:{OH}:flags=area', '-c:a', 'aac', '-b:a', '192k',
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
                        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
clips = {}
for n in range(max(0, RANGE[0]), min(N, RANGE[1])):
    t = n / FPS
    back, front = rd(BEH, n), rd(OVL, n)
    frame = back[..., :3].copy() if back is not None else np.ones((H, W, 3), np.float32) * PAPER
    if back is not None and back[..., 3].min() < 0.999:
        frame = frame * back[..., 3:4] + PAPER * (1 - back[..., 3:4])
    for k, c in enumerate(CUTS):
        if c['t0'] - 1e-6 <= t < c['t1']:
            if k not in clips: clips[k] = Clip(c)
            rgb8 = clips[k].next()
            if rgb8 is None: continue
            sh = ox(c['p'], t); xlim = (sh, sh + 1080)
            if c['kind'] == 'person': place_person(frame, c, rgb8, sh, k, xlim)
            else: place_card(frame, c, rgb8, sh, xlim)
        elif k in clips and t >= c['t1']:
            clips.pop(k).p.kill()
    if front is not None:
        frame = frame * (1 - front[..., 3:4]) + front[..., :3] * front[..., 3:4]
    vel = max(abs(ox(i, t + 0.5 / FPS) - ox(i, t - 0.5 / FPS)) for i in range(len(PST)))
    if vel > 6:
        frame = cv2.blur(frame, (int(min(121, vel * 0.35)) | 1, 1))
    enc.stdin.write((np.clip(frame, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes())
    if n % 60 == 0: print(f'{n}/{N}', flush=True)
enc.stdin.close(); enc.wait()
print('done', OUT)
