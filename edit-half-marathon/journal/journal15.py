"""Video 15, design 4 'running journal': notebook pages that flip up. Per frame: behind pass (paper, spiral, the words behind her
cut-out) -> her clips as taped polaroid prints in full colour (HLG/BT.2020 code values untouched) that drop onto the page, or her
cut-out sticker with a white rim on the hook page, each moving with its page -> main pass (words, tapes, stickers, tallies, stamps)
-> a light vertical motion blur while a page flips. Graphics are converted to HLG (SDR white -> 75 %), output HEVC Main10 HLG.
usage: SEG_MODEL=<selfie_multiclass.tflite> python3 journal15.py <prox_dir> <ovl_main> <ovl_behind> <audio.wav> <out.mp4> [--w 720]
       RANGE=a,b renders only a part (seconds); STILLS=t1,t2 + DIRS=<main_times_dir>,<behind_times_dir> writes PNG checks instead"""
import json, os, subprocess, sys
import numpy as np, cv2
PROX, OVL, BEH, AUD, OUT = sys.argv[1:6]
OW = int(sys.argv[sys.argv.index('--w') + 1]) if '--w' in sys.argv else 1080
SEG = os.environ.get('SEG_MODEL')
W, H, FPS = 1080, 1920, 30
meta = json.load(open(os.path.join(OVL, 'meta.json')))
T = meta['times']; TOTAL = meta['total']
CUTS, PST, TD = T['cuts'], T['pages'], T['td']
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


def oy(i, t):                                                 # same flip as the pages (gfx/_body.js)
    a, b = PST[i]
    if i > 0 and t < a + TD / 2: return 1920 * (1 - inout(cl((t - (a - TD / 2)) / TD)))
    if i < len(PST) - 1 and t > b - TD / 2: return -1920 * inout(cl((t - (b - TD / 2)) / TD))
    return 0.0


ocub = lambda x: 1 - (1 - x) ** 3


def drop(c, t):                                              # the drop-in of a print (gfx/_body.js dropK: same)
    a = cl((t - c['tin']) / 0.42); k = ocub(a)
    return 1 + 0.14 * (1 - k), c['rot'] + 8 * (1 - k), -30 * (1 - k), min(1.0, a * 5)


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


_dur = {}


def dur(clip):
    if clip not in _dur:
        _dur[clip] = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(PROX, clip + '.mov')],
                                          capture_output=True, text=True).stdout)
    return _dur[clip]


class Clip:
    """HLG frames (float BGR [0,1], code values untouched) of one print, at the output frame rate; past the clip's end its last
    frame holds (no slow motion)"""
    def __init__(self, c, off=0.0):                          # off: seconds into the print (a RANGE that starts mid-print)
        st = c['src'] + off
        lim = min(c.get('hold', 1e9), dur(c['clip']) - 0.05)    # past a hold / the clip's end: seek to the last frame it shows
        st = min(st, lim)
        self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f"{st:.3f}", '-i', os.path.join(PROX, c['clip'] + '.mov'),
                                   '-t', f"{c['t1'] - c['t0'] + 0.2:.3f}", '-vf', f'fps={FPS},zscale=matrixin=2020_ncl:rangein=limited:range=full,format=gbrp16le,format=bgr48le',
                                   '-f', 'rawvideo', '-pix_fmt', 'bgr48le', '-'], stdout=subprocess.PIPE)
        self.last, self.still = None, bool(c.get('still'))
        self.pos, self.hold = st, c.get('hold')

    def next(self):
        if self.still and self.last is not None: return self.last
        if self.hold is not None and self.last is not None and self.pos > self.hold: return self.last
        self.pos += 1 / FPS
        b = self.p.stdout.read(W * H * 6)
        if len(b) == W * H * 6: self.last = np.frombuffer(b, np.uint16).reshape(H, W, 3).astype(np.float32) * np.float32(1 / 65535)
        return self.last


def paste(frame, img, a, x0, y0, ylim, card=None, edge=None):
    h, w = a.shape
    fx0, fy0, fx1, fy1 = max(0, x0), max(int(ylim[0]), y0, 0), min(x0 + w, W), min(int(ylim[1]), y0 + h, H)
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
    sh = cv2.GaussianBlur(np.roll(np.roll(sh, 16, 0), 6, 1), (0, 0), 16) * 0.30
    sh[:max(0, int(ylim[0]))] = 0; sh[min(H, int(ylim[1])):] = 0
    frame *= (1 - sh[..., None])
    reg = frame[fy0:fy1, fx0:fx1]
    reg[:] = reg * (1 - al[..., None]) + im * al[..., None]


def place_person(frame, c, img, shift, key, ylim):
    m = person_mask((np.clip(img, 0, 1) * 255).astype(np.uint8), key)
    s = c['s']; sw, sh = int(W * s), int(H * s)
    im = cv2.resize(img, (sw, sh), interpolation=cv2.INTER_AREA)
    a = cv2.resize(m, (sw, sh), interpolation=cv2.INTER_AREA)
    a2 = np.clip(cv2.GaussianBlur(cv2.dilate((a > 0.5).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(np.float32), (0, 0), 1.5), 0, 1)
    am = np.maximum(a, a2)
    x0 = int(round(c['cx'] - sw / 2)); y0 = int(round(c['bottom'] - sh + shift))
    paste(frame, im, am, x0, y0, ylim, edge=np.clip(a2 - a, 0, 1) / np.maximum(am, 1e-4))


def place_card(frame, c, img, shift, ylim, t):
    cx, cy, cw, ch = c['crop']
    y0c, y1c = int(max(0, cy - ch / 2)), int(min(H, cy + ch / 2)); x0c, x1c = int(max(0, cx - cw / 2)), int(min(W, cx + cw / 2))
    w, h, bs, bb = c['w'], c['h'], c['bs'], c['bb']
    s, r, dy, al = drop(c, t)
    if al <= 0: return
    im = cv2.resize(img[y0c:y1c, x0c:x1c], (w, h), interpolation=cv2.INTER_AREA)
    PW, PH = w + 2 * bs, h + bs + bb
    photo = np.zeros((PH, PW, 3), np.float32); photo[bs:bs + h, bs:bs + w] = im
    isph = np.zeros((PH, PW), np.float32); isph[bs:bs + h, bs:bs + w] = 1
    a = np.ones((PH, PW), np.float32)
    D = int(np.hypot(PW, PH) * s) + 6
    M = cv2.getRotationMatrix2D((PW / 2, PH / 2), -r, s)
    M[0, 2] += D / 2 - PW / 2; M[1, 2] += D / 2 - PH / 2
    rot = lambda x: cv2.warpAffine(x, M, (D, D), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    x0 = int(round(c['cx'] - D / 2)); y0 = int(round(c['cy'] + dy + shift - D / 2))
    paste(frame, rot(photo), rot(a) * al, x0, y0, ylim, card=rot(isph))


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


def compose(t, beh, ovl, clips, fresh=False):
    frame = np.empty((H, W, 3), np.float32); frame[:] = PAPER
    over(frame, beh)
    for k, c in enumerate(CUTS):
        if c['t0'] - 1e-6 <= t < c['t1']:
            if fresh or k not in clips: clips[k] = Clip(c, max(0.0, t - c['t0']))
            img = clips[k].next()
            if fresh: clips.pop(k).p.kill()
            if img is None: continue
            sh = oy(c['p'], t); ylim = (sh, sh + 1920)
            if c['kind'] == 'person': place_person(frame, c, img, sh, k, ylim)
            else: place_card(frame, c, img, sh, ylim, t)
        elif k in clips and t >= c['t1']:
            clips.pop(k).p.kill()
    over(frame, ovl)
    vel = max(abs(oy(i, t + 0.5 / FPS) - oy(i, t - 0.5 / FPS)) for i in range(len(PST)))
    if vel > 6:
        frame = cv2.blur(frame, (1, int(min(121, vel * 0.3)) | 1))
    return frame


if os.environ.get('STILLS'):                                  # layout checks: tone-mapped PNGs at given times
    md, bd = os.environ['DIRS'].split(',')
    TMF = 'setparams=color_trc=arib-std-b67:color_primaries=bt2020:colorspace=bt2020nc,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=bgr24'
    for i, ts in enumerate(os.environ['STILLS'].split(',')):
        f = compose(float(ts), cv2.imread(f'{bd}/t_{i:03d}.png', cv2.IMREAD_UNCHANGED), cv2.imread(f'{md}/t_{i:03d}.png', cv2.IMREAD_UNCHANGED), {}, True)
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr48le', '-s', f'{W}x{H}', '-i', '-', '-vf', TMF, '-f', 'rawvideo', '-'],
                             input=(np.clip(f, 0, 1) * 65535 + 0.5).astype(np.uint16).tobytes(), capture_output=True).stdout
        cv2.imwrite(f'{OUT}_{i:03d}.png', np.frombuffer(raw, np.uint8).reshape(H, W, 3))
    sys.exit(0)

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
    frame = compose(n / FPS, rd(BEH, n), rd(OVL, n), clips)
    enc.stdin.write((np.clip(frame, 0, 1) * 65535 + 0.5).astype(np.uint16).tobytes())
    if n % 60 == 0: print(f'{n}/{N}', flush=True)
enc.stdin.close(); enc.wait()
print('done', OUT)
