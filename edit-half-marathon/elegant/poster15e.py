"""Video 15, elegant version: poster collage. Per frame: behind pass (paper / ink posters, gold sun, halftone dot fields, words that sit
behind her cut-out) -> her clips as colour photo prints (a paper border and a soft shadow) or her colour cut-out with a thin paper rim,
each clipped to its own poster while the posters push sideways -> main pass (words, labels, map prints, counters, seals) -> a light
horizontal motion blur while a push is moving.
v2 ('Semua video berwarna'): her footage keeps its own HLG/BT.2020 colours (no grade, no tone-map, as in the casual version); the
graphics are converted to HLG (SDR white -> 75 %) and the output is HEVC Main10 HLG.
usage: SEG_MODEL=<selfie_multiclass.tflite> python3 poster15e.py <prox_dir> <ovl_main> <ovl_behind> <audio.wav> <out.mp4> [--w 720]
       RANGE=a,b renders only a part (seconds)"""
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

# ------------------------------------------------------------------ SDR graphics -> HLG (same as compose8.py)
_LIN = ((np.arange(256) / 255.0) ** 2.4).astype(np.float32)
_M = np.array([[0.6274, 0.3293, 0.0433], [0.0691, 0.9195, 0.0114], [0.0164, 0.0880, 0.8956]], np.float32)
_YW = np.array([0.2627, 0.6780, 0.0593], np.float32)


def sdr2hlg(bgr):
    """8-bit sRGB graphics (BGR) -> HLG BT.2020 signal [0,1] (BGR); SDR white -> 75 % (BT.2408)"""
    rgb = _LIN[bgr][..., ::-1] @ _M.T
    fd = np.clip(rgb, 0, None) * np.float32(0.203)
    yd = fd @ _YW
    e = np.clip(fd * np.power(np.maximum(yd, 1e-6), np.float32(-1 / 6))[..., None], 0, 1)
    o = np.where(e <= 1 / 12, np.sqrt(3 * e), 0.17883277 * np.log(np.maximum(12 * e - 0.28466892, 1e-6)) + 0.55991073)
    return np.ascontiguousarray(o[..., ::-1], dtype=np.float32)


EDGE = sdr2hlg(np.array([[[226, 238, 244]]], np.uint8))[0, 0]      # print border / cut-out rim (warm white paper, BGR)
PAPER = sdr2hlg(np.array([[[214, 230, 238]]], np.uint8))[0, 0]

cl = lambda x: min(1.0, max(0.0, x))
inout = lambda x: 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def ox(i, t):                                                 # same push as the page (gfx/_body.js)
    a, b = PST[i]
    if i > 0 and t < a + TD / 2: return 1080 * (1 - inout(cl((t - (a - TD / 2)) / TD)))
    if i < len(PST) - 1 and t > b - TD / 2: return -1080 * inout(cl((t - (b - TD / 2)) / TD))
    return 0.0


_seg, _prev = None, {}


def person_mask(img8_bgr, key):
    global _seg
    import mediapipe as mp
    from mediapipe.tasks import python as mpt
    from mediapipe.tasks.python import vision
    if _seg is None:
        _seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=SEG), output_confidence_masks=True))
    m = 1.0 - np.squeeze(_seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img8_bgr[:, :, ::-1]))).confidence_masks[0].numpy_view()).astype(np.float32)
    if key in _prev: m = 0.6 * m + 0.4 * _prev[key]
    _prev[key] = m
    k, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8))
    if k > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        m = m * (lab == big).astype(np.float32)                 # only her (no stray background blobs next to her)
    m = np.clip((m - 0.35) / 0.3, 0, 1)
    return cv2.GaussianBlur(m, (0, 0), 1.2)


class Clip:
    """HLG frames (float BGR [0,1], code values untouched) of one print, at the output frame rate; past the clip's end its last
    frame holds (no slow motion)"""
    def __init__(self, c, off=0.0):                          # off: seconds into the print (a RANGE that starts mid-print)
        self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f"{c['src'] + off:.3f}", '-i', os.path.join(PROX, c['clip'] + '.mov'),
                                   '-t', f"{c['t1'] - c['t0'] + 0.2:.3f}", '-vf', f'fps={FPS},zscale=matrixin=2020_ncl:rangein=limited:range=full,format=gbrp16le,format=bgr48le',
                                   '-f', 'rawvideo', '-pix_fmt', 'bgr48le', '-'], stdout=subprocess.PIPE)
        self.last, self.still = None, bool(c.get('still'))

    def next(self):
        if self.still and self.last is not None: return self.last
        b = self.p.stdout.read(W * H * 6)
        if len(b) == W * H * 6: self.last = np.frombuffer(b, np.uint16).reshape(H, W, 3).astype(np.float32) * np.float32(1 / 65535)
        return self.last


def paste(frame, img, a, x0, y0, xlim, card=None, edge=None):
    h, w = a.shape
    fx0, fy0, fx1, fy1 = max(int(xlim[0]), x0, 0), max(0, y0), min(int(xlim[1]), x0 + w, W), min(H, y0 + h)
    if fx1 <= fx0 or fy1 <= fy0: return
    sx0, sy0 = fx0 - x0, fy0 - y0
    sl = (slice(sy0, sy0 + fy1 - fy0), slice(sx0, sx0 + fx1 - fx0))
    im, al = img[sl], a[sl]
    if card is not None:                                        # paper border round the photo
        cp = card[sl][..., None]
        im = im * cp + EDGE[None, None] * (1 - cp)
    if edge is not None:                                        # thin paper rim round her cut-out
        e = edge[sl][..., None]
        im = im * (1 - e) + EDGE[None, None] * e
    sh = np.zeros((H, W), np.float32); sh[fy0:fy1, fx0:fx1] = al
    sh = cv2.GaussianBlur(np.roll(np.roll(sh, 18, 0), 8, 1), (0, 0), 20) * 0.34
    sh[:, :max(0, int(xlim[0]))] = 0; sh[:, min(W, int(xlim[1])):] = 0
    frame *= (1 - sh[..., None])
    reg = frame[fy0:fy1, fx0:fx1]
    reg[:] = reg * (1 - al[..., None]) + im * al[..., None]


def place_person(frame, c, img, shift, key, xlim):
    m = person_mask((np.clip(img, 0, 1) * 255).astype(np.uint8), key)
    s = c['s']; sw, sh = int(W * s), int(H * s)
    im = cv2.resize(img, (sw, sh), interpolation=cv2.INTER_AREA)
    a = cv2.resize(m, (sw, sh), interpolation=cv2.INTER_AREA)
    a2 = np.clip(cv2.GaussianBlur(cv2.dilate((a > 0.5).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(np.float32), (0, 0), 1.5), 0, 1)
    am = np.maximum(a, a2)
    x0 = int(round(c['cx'] - sw / 2 + shift)); y0 = int(round(c['bottom'] - sh))
    paste(frame, im, am, x0, y0, xlim, edge=np.clip(a2 - a, 0, 1) / np.maximum(am, 1e-4))


def place_card(frame, c, img, shift, xlim):
    cx, cy, cw, ch = c['crop']
    y0c, y1c = int(max(0, cy - ch / 2)), int(min(H, cy + ch / 2)); x0c, x1c = int(max(0, cx - cw / 2)), int(min(W, cx + cw / 2))
    w, h, bd = c['w'], c['h'], 16
    im = cv2.resize(img[y0c:y1c, x0c:x1c], (w, h), interpolation=cv2.INTER_AREA)
    photo = np.zeros((h + 2 * bd, w + 2 * bd, 3), np.float32); photo[bd:bd + h, bd:bd + w] = im
    isph = np.zeros(photo.shape[:2], np.float32); isph[bd:bd + h, bd:bd + w] = 1
    a = np.ones(photo.shape[:2], np.float32)
    M = cv2.getRotationMatrix2D(((w + 2 * bd) / 2, (h + 2 * bd) / 2), -c['rot'], 1.0)
    D = int(np.hypot(w + 2 * bd, h + 2 * bd)) + 4
    M[0, 2] += (D - (w + 2 * bd)) / 2; M[1, 2] += (D - (h + 2 * bd)) / 2
    rot = lambda x: cv2.warpAffine(x, M, (D, D), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    x0 = int(round(c['cx'] - D / 2 + shift)); y0 = int(round(c['cy'] - D / 2))
    paste(frame, rot(photo), rot(a), x0, y0, xlim, card=rot(isph))


def rd(d, n):
    return cv2.imread(os.path.join(d, f'f_{n:05d}.png'), cv2.IMREAD_UNCHANGED)


def over(frame, png):
    """alpha-blend an SDR overlay PNG (converted to HLG) onto the frame, only over the rows it covers"""
    if png is None: return
    if png.shape[2] == 3:
        frame[:] = sdr2hlg(png); return
    al = png[:, :, 3]
    rows = np.where(al.max(1) > 0)[0]
    if not len(rows): return
    r0, r1 = rows[0], rows[-1] + 1
    a = al[r0:r1, :, None].astype(np.float32) / 255
    frame[r0:r1] = sdr2hlg(np.ascontiguousarray(png[r0:r1, :, :3])) * a + frame[r0:r1] * (1 - a)


OH = OW * 16 // 9
RANGE = [int(round(float(x) * FPS)) for x in os.environ.get('RANGE', f'0,{TOTAL}').split(',')]
zs = f'zscale=w={OW}:h={OH}:f=spline36:' if OW != W else 'zscale='
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr48le', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-ss', f'{RANGE[0] / FPS:.3f}', '-i', AUD, '-map', '0:v', '-map', '1:a', '-t', f'{(min(N, RANGE[1]) - RANGE[0]) / FPS:.3f}',
                        '-vf', zs + 'matrix=2020_ncl:range=limited,format=yuv420p10le',
                        '-c:v', 'libx265', '-preset', 'medium', '-crf', '20' if OW != W else '17', '-profile:v', 'main10', '-tag:v', 'hvc1',
                        '-x265-params', 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error',
                        '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv',
                        '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
clips = {}
for n in range(max(0, RANGE[0]), min(N, RANGE[1])):
    t = n / FPS
    frame = np.empty((H, W, 3), np.float32); frame[:] = PAPER
    over(frame, rd(BEH, n))
    for k, c in enumerate(CUTS):
        if c['t0'] - 1e-6 <= t < c['t1']:
            if k not in clips: clips[k] = Clip(c, max(0.0, t - c['t0']))
            img = clips[k].next()
            if img is None: continue
            sh = ox(c['p'], t); xlim = (sh, sh + 1080)
            if c['kind'] == 'person': place_person(frame, c, img, sh, k, xlim)
            else: place_card(frame, c, img, sh, xlim)
        elif k in clips and t >= c['t1']:
            clips.pop(k).p.kill()
    over(frame, rd(OVL, n))
    vel = max(abs(ox(i, t + 0.5 / FPS) - ox(i, t - 0.5 / FPS)) for i in range(len(PST)))
    if vel > 6:
        frame = cv2.blur(frame, (int(min(121, vel * 0.35)) | 1, 1))
    enc.stdin.write((np.clip(frame, 0, 1) * 65535 + 0.5).astype(np.uint16).tobytes())
    if n % 60 == 0: print(f'{n}/{N}', flush=True)
enc.stdin.close(); enc.wait()
print('done', OUT)
