"""Video 8 compositor (voiceover video): trail B-roll chosen per scene (T.broll), kept in its ORIGINAL HDR colours
(HLG/BT.2020 code values untouched, no grade), small zoom pulses / shakes, frosted glass, SDR graphics converted to HLG.

usage: python3 compose7.py <clips_dir> <ovl> <audio.wav> <out.mp4> [--preview] [--mask <dir>] [--behind <dir>]
env: LIMIT=<s> START=<s>
     SLIM=<a> (video 12 v2): slims her a little: a horizontal-only remap per B-roll item, x_src = x + a(x-cx)exp(-((x-cx)/R)^2),
     centred on her (person matte of 5 frames of the item, R = 1.6 x her half-width). It depends on x only, so vertical lines
     (the pole) stay straight, and it is constant over each item, so the background never wobbles. 0.15 -> ~9 % narrower.
     PUSHIN=0 drops the slow push-in on every shot (v12 v2 tried all views wide; she then asked for the original framing back).
"""
import json, math, os, subprocess, sys
import numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor

clips, ovl, audio, out = sys.argv[1:5]
arg = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
MASKDIR, BEHIND = arg('--mask'), arg('--behind')
preview = '--preview' in sys.argv
meta = json.load(open(os.path.join(ovl, 'meta.json')))
T = meta['times']
GRAY = T.get('gray', [])
TOTAL = meta['total']
FPS, W, H = int(os.environ.get('FPS', '30')), 1080, 1920      # video 12: her clips are 24 fps -> FPS=24
N = int(math.ceil(TOTAL * FPS))
if os.environ.get('LIMIT'):
    N = min(N, int(float(os.environ['LIMIT']) * FPS))
START = float(os.environ.get('START', '0'))
N0 = int(round(START * FPS))
BR = T['broll']
BUMPS = [tuple(b) for b in T.get('bumps', [])]
SHAKES = [tuple(x) for x in T.get('shakes', [])]
FE = T.get('fe')                                   # frame-escape window: video in a rounded frame, her cut-out on top
FES = [f for f in (T.get('fe'), T.get('fe2')) if f]   # v12 v2: a second text-behind window (closing thumbs-up shot)
SEG = os.environ.get('SEG_MODEL', '/tmp/claude-0/-home-user-Claude-video/f3d34ded-851e-55f4-b712-958fd8422b45/scratchpad/models/selfie_multiclass.tflite')
_seg, _prev = None, {'m': None, 'n': -9}


def person_mask(img8, n):
    """soft person matte (largest person blob), lightly smoothed over time"""
    global _seg
    import mediapipe as mp
    from mediapipe.tasks import python as mpt
    from mediapipe.tasks.python import vision
    if _seg is None:
        _seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=SEG), output_confidence_masks=True))
    res = _seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img8[:, :, ::-1])))
    m = 1.0 - np.squeeze(res.confidence_masks[0].numpy_view()).astype(np.float32)
    if _prev['m'] is not None and n - _prev['n'] == 1:
        m = 0.65 * m + 0.35 * _prev['m']
    _prev['m'], _prev['n'] = m, n
    k, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8))
    if k > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        m = m * cv2.dilate((lab == big).astype(np.uint8), np.ones((25, 25), np.uint8)).astype(np.float32)
    return cv2.GaussianBlur(m, (0, 0), 1.6)


def rrect(x0, y0, x1, y1, r):
    m = np.zeros((H, W), np.uint8)
    x0, y0, x1, y1, r = int(x0), int(y0), int(x1), int(y1), int(r)
    cv2.rectangle(m, (x0 + r, y0), (x1 - r, y1), 255, -1); cv2.rectangle(m, (x0, y0 + r), (x1, y1 - r), 255, -1)
    for cx, cy in [(x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)]:
        cv2.circle(m, (cx, cy), r, 255, -1, lineType=cv2.LINE_AA)
    return cv2.GaussianBlur(m, (3, 3), 0).astype(np.float32)[..., None] / 255


def text_behind(base, t, n, beh, fe=None):
    """full-frame shot, zoomed up from the bottom so her head reaches the text; text (behind pass) sits under her cut-out"""
    fe = fe or FE
    a = min(1.0, max(0.0, (t - fe['t0']) / fe['d'])); c1, c3 = 1.70158, 2.70158
    eb = 1 + c3 * (a - 1) ** 3 + c1 * (a - 1) ** 2
    z = (fe['from'] + (fe['zoom'] - fe['from']) * eb) * bump(t)          # v8: punch-ins / shakes also apply on the hook shot
    ax, ay = fe['anchor']
    dx, dy = shake(t)
    M = np.float32([[z, 0, ax - z * ax + dx], [0, z, ay - z * ay + dy]])
    out = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    pm = person_mask((np.clip(base, 0, 1) * 255).astype(np.uint8), n)
    pm = cv2.warpAffine(pm, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
    content = out.copy()
    if beh is not None and beh.ndim == 3 and beh.shape[2] == 4 and beh[:, :, 3].any():
        af = beh[:, :, 3:4].astype(np.float32) / 255
        out = sdr2hlg(np.ascontiguousarray(beh[:, :, :3])) * af + out * (1 - af)
    if fe.get('front'):                                                 # v12: a close-up where her head would hide the titles -> text in front
        return out
    return content * pm + out * (1 - pm)


def frame_escape(base, t, n, beh):
    """blurred dark background -> video in a rounded white-bordered frame -> text (behind pass) -> her cut-out escaping the frame"""
    x0, y0, x1, y1 = FE['rect']; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    a = min(1.0, max(0.0, (t - FE['t0']) / FE['d'])); c1, c3 = 1.70158, 2.70158
    eb = 1 + c3 * (a - 1) ** 3 + c1 * (a - 1) ** 2                       # outBack
    fs = FE['from'] + (1 - FE['from']) * eb
    M = np.float32([[fs, 0, cx - fs * cx], [0, fs, cy - fs * (cy - FE['ty'])]])
    content = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    pm = person_mask((np.clip(base, 0, 1) * 255).astype(np.uint8), n)
    pm = cv2.warpAffine(pm, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
    bg = cv2.GaussianBlur(cv2.resize(base, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 8)
    out = cv2.resize(bg, (W, H), interpolation=cv2.INTER_LINEAR) * 0.42
    X0, Y0, X1, Y1 = cx + fs * (x0 - cx), cy + fs * (y0 - cy), cx + fs * (x1 - cx), cy + fs * (y1 - cy)
    mr = rrect(X0, Y0, X1, Y1, FE['r'] * fs)
    out = content * mr + out * (1 - mr)
    edge = np.clip(rrect(X0 - 8, Y0 - 8, X1 + 8, Y1 + 8, FE['r'] * fs + 8) - mr, 0, 1)
    out = out * (1 - edge) + 0.75 * edge                                    # white border (SDR white in HLG)
    if beh is not None and beh.ndim == 3 and beh.shape[2] == 4 and beh[:, :, 3].any():
        af = beh[:, :, 3:4].astype(np.float32) / 255
        out = sdr2hlg(np.ascontiguousarray(beh[:, :, :3])) * af + out * (1 - af)
    return content * pm + out * (1 - pm)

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


def bump(t):
    z = 1.0
    for bp in BUMPS:
        tb, s = bp[0], bp[1]
        x = t - tb
        if len(bp) > 2 and bp[2] == 'g':
            if abs(x) < 0.6:
                z += s * math.exp(-(x / 0.16) ** 2)
        elif 0 <= x < 2.5:
            z += s * (1 - math.exp(-x * 22)) * math.exp(-x * 3.2)
    return z


def shake(t):
    dx = dy = 0.0
    for t0, amp, dur in SHAKES:
        x = t - t0
        if 0 <= x <= dur:
            a = amp * math.exp(-x * 4.5 / dur)
            dx += a * math.sin(x * 57); dy += a * math.cos(x * 43)
    return dx, dy


class Reader:
    """sequential HLG frames (float BGR [0,1]) of one B-roll item, at the output frame rate (rate = playback speed)"""
    def __init__(self, item):
        t0, t1, clip, src, rate = item
        self.still = rate == 0                                  # rate 0: hold one frame (a still, never slow motion)
        dur = 0.2 if self.still else (t1 - t0) * rate + 0.3
        vf = (f'setpts=(PTS-STARTPTS)/{rate},' if rate not in (0, 1) else '') + f'fps={FPS},zscale=matrixin=2020_ncl:rangein=limited:range=full,format=gbrp16le,format=bgr48le'
        self.p = subprocess.Popen(['ffmpeg', '-v', 'quiet', '-ss', f'{src:.3f}', '-i', os.path.join(clips, clip + '.mov'), '-t', f'{dur:.3f}',
                                   '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'bgr48le', '-'], stdout=subprocess.PIPE)
        self.k, self.frame = -1, None

    def get(self, k):
        if self.still:
            k = 0
        while self.k < k:
            buf = self.p.stdout.read(W * H * 6)
            if len(buf) < W * H * 6:
                break
            self.frame = np.frombuffer(buf, np.uint16).reshape(H, W, 3).astype(np.float32) * np.float32(1 / 65535)
            self.k += 1
        return self.frame

    def close(self):
        self.p.stdout.close(); self.p.wait()


SLIM = float(os.environ.get('SLIM', '0'))
PUSHIN = os.environ.get('PUSHIN', '1') == '1'
_slim = {}


def slim_field(item):
    """(map_x, map_y) for one B-roll item, or None; her x range from the person matte of 5 frames across the item"""
    key = f'{item[2]}:{item[3]:.3f}:{item[1] - item[0]:.3f}'
    if key in _slim:
        return _slim[key]
    import mediapipe as mp
    from mediapipe.tasks import python as mpt
    from mediapipe.tasks.python import vision
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpt.BaseOptions(model_asset_path=SEG), output_confidence_masks=True))
    VF = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24'
    xs0, xs1, cxs = [], [], []
    dur = (item[1] - item[0]) * (item[4] or 0)
    a, f0 = (T.get('slim') or {}).get(item[2], [SLIM, 0.05])        # per-clip strength + where to start sampling (e.g. after a walk-in)
    for k in range(5):
        st = item[3] + dur * (f0 + (0.95 - f0) * k / 4)
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{st:.3f}', '-i', os.path.join(clips, item[2] + '.mov'), '-frames:v', '1', '-vf', VF,
                              '-f', 'rawvideo', '-'], capture_output=True).stdout
        if len(raw) < W * H * 3:
            continue
        img = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
        m = 1 - np.squeeze(seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img))).confidence_masks[0].numpy_view())
        kk, lab, stt, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8))
        if kk < 2:
            continue
        big = 1 + np.argmax(stt[1:, cv2.CC_STAT_AREA])
        ys, xs = np.nonzero(lab == big)
        if len(xs) < 800:
            continue
        xs0.append(np.percentile(xs, 2)); xs1.append(np.percentile(xs, 98)); cxs.append(np.median(xs))
    seg.close()
    if not cxs:
        _slim[key] = None; return None
    x0, x1 = min(xs0), max(xs1)
    cx, R = (x0 + x1) / 2, 1.6 * max(60.0, (x1 - x0) / 2)
    x = np.arange(W, dtype=np.float32)
    u = (x - cx) / R
    mx = np.clip(x + a * (x - cx) * np.exp(-u * u), 0, W - 1).astype(np.float32)
    _slim[key] = (np.ascontiguousarray(np.broadcast_to(mx, (H, W))), np.ascontiguousarray(np.broadcast_to(np.arange(H, dtype=np.float32)[:, None], (H, W))))
    print(f'slim {key}: a {a} x {x0:.0f}-{x1:.0f} cx {cx:.0f} R {R:.0f}', flush=True)
    return _slim[key]


def place(img, z, dx, dy):
    if abs(z - 1) < 1e-4 and abs(dx) < 0.01 and abs(dy) < 0.01:
        return img
    M = np.float32([[z, 0, 540 - 540 * z + dx], [0, z, 960 - 960 * z + dy]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


BLURS = T.get('blurs') or {}                       # privacy: per clip, keyframes [src_t, x, y, w, h] (proxy px) -> strong blur


def blur_boxes(img, clip, st):
    ks = BLURS.get(clip)
    if not ks or st < ks[0][0] - 0.05 or st > ks[-1][0] + 0.05:
        return img
    ts = [k[0] for k in ks]
    x, y, w, h = (float(np.interp(st, ts, [k[i] for k in ks])) for i in range(1, 5))
    x0, y0, x1, y1 = max(0, int(x)), max(0, int(y)), min(W, int(x + w)), min(H, int(y + h))
    if x1 - x0 < 4 or y1 - y0 < 4:
        return img
    img = img.copy()
    reg = img[y0:y1, x0:x1]
    small = cv2.resize(reg, (max(1, (x1 - x0) // 14), max(1, (y1 - y0) // 14)), interpolation=cv2.INTER_AREA)
    pix = cv2.GaussianBlur(cv2.resize(small, (x1 - x0, y1 - y0), interpolation=cv2.INTER_NEAREST), (0, 0), 6)
    m = _rmask(x1 - x0, y1 - y0, min(18, (y1 - y0) // 2 - 1))[..., None]
    img[y0:y1, x0:x1] = pix * m + reg * (1 - m)
    return img


PIPS = [tuple(p) for p in T.get('pip', [])]          # (t0, t1, clip, src, x, y, w, h, fx, ax, ay)
_pipr = {}


def _rmask(w, h, r):
    m = np.zeros((h, w), np.uint8)
    cv2.rectangle(m, (r, 0), (w - r, h), 255, -1); cv2.rectangle(m, (0, r), (w, h - r), 255, -1)
    for cx, cy in [(r, r), (w - r - 1, r), (r, h - r - 1), (w - r - 1, h - r - 1)]:
        cv2.circle(m, (cx, cy), r, 255, -1, lineType=cv2.LINE_AA)
    return m.astype(np.float32) / 255


def _ob(x):
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def _oc(x):
    return 1 - (1 - x) ** 3


def pip_draw(frame, t, n):
    for i, p in enumerate(PIPS):
        t0, t1, clip, src, x, y, w, h, fx, ax, ay = p
        if not (t0 - 1e-6 <= t < t1):
            if i in _pipr and t >= t1:
                _pipr.pop(i).close()
            continue
        if i not in _pipr:
            _pipr[i] = Reader((t0, t1, clip, src, 1.0))
        img = _pipr[i].get(int(round((t - t0) * FPS)))
        if img is None:
            continue
        if clip in BLURS:                                            # privacy blur also inside the PiP
            img = blur_boxes(img, clip, src + (t - t0))
        b, r = 7, 30
        W2, H2 = w + 2 * b, h + 2 * b
        card = np.full((H2, W2, 3), 0.75, np.float32)                 # white border (SDR white in HLG)
        inner = _rmask(w, h, r)[..., None]
        sm = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
        card[b:b + h, b:b + w] = sm * inner + card[b:b + h, b:b + w] * (1 - inner)
        alpha = _rmask(W2, H2, r + b)
        a = min(1.0, max(0.0, (t - t0) / 0.42)); o = min(1.0, max(0.0, (t - (t1 - 0.22)) / 0.22))
        cx, cy = x + w / 2, y + h / 2
        src_c = np.float32([[0, 0], [W2, 0], [W2, H2], [0, H2]])
        rel = np.float32([[-W2 / 2, -H2 / 2], [W2 / 2, -H2 / 2], [W2 / 2, H2 / 2], [-W2 / 2, H2 / 2]])
        k = 1 - 0.12 * o
        if fx == 'pop':                                              # springy pop from the centre
            dst = rel * (max(0.02, _ob(a)) * k) + [cx, cy]
        elif fx == 'slide':                                          # slides in from the side with a tilt
            side = 1 if cx > 540 else -1
            ang = np.radians(side * 14 * (1 - _oc(a))); c_, s_ = np.cos(ang), np.sin(ang)
            q = rel * k @ np.float32([[c_, s_], [-s_, c_]])
            dst = q + [cx + side * 820 * (1 - _oc(a)), cy]
        elif fx == 'flip':                                           # 3D flip around the vertical axis
            th = np.radians(88 * (1 - _oc(a))); f0 = 1500.0
            dst = []
            for qx, qy in rel * k:
                X, Z = qx * np.cos(th), qx * np.sin(th); f = f0 / (f0 + Z)
                dst.append([cx + X * f, cy + qy * f])
            dst = np.float32(dst)
        elif fx == 'zoom':                                           # grows out of the point on the map
            e = max(0.03, _oc(a))
            dst = (rel * k + [cx, cy] - [ax, ay]) * e + [ax, ay]
        else:                                                        # 'iris': circle reveal (shape below)
            dst = rel * k + [cx, cy]
        dst = np.float32(dst)
        if fx == 'iris':
            yy, xx = np.mgrid[0:H2, 0:W2]
            rad = _oc(a) * np.hypot(W2, H2) / 2 * 1.04
            alpha = alpha * np.clip((rad - np.hypot(xx - W2 / 2, yy - H2 / 2)) / 3 + 0.5, 0, 1)
            ring = np.clip(1 - np.abs(np.hypot(xx - W2 / 2, yy - H2 / 2) - rad) / 6, 0, 1) * (a < 1)
            card = card * (1 - ring[..., None]) + 0.75 * ring[..., None]
        op = (min(1.0, a * 4) if fx in ('pop', 'zoom') else min(1.0, a * 2.5)) * (1 - o)
        x0, y0 = np.floor(dst.min(0)).astype(int) - 40; x1, y1 = np.ceil(dst.max(0)).astype(int) + 40
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
        if x1 - x0 < 4 or y1 - y0 < 4 or op <= 0:
            continue
        Hm = cv2.getPerspectiveTransform(src_c, dst - np.float32([x0, y0]))
        wc = cv2.warpPerspective(card, Hm, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
        wa = cv2.warpPerspective(alpha, Hm, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR) * op
        sh = cv2.GaussianBlur(np.roll(wa, 16, axis=0), (0, 0), 12) * 0.55     # soft drop shadow
        reg = frame[y0:y1, x0:x1]
        reg *= (1 - sh[..., None])
        reg[:] = wc * wa[..., None] + reg * (1 - wa[..., None])
    return frame


zs = 'zscale=w=720:h=1280:f=spline36:' if preview else 'zscale='
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr48le', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-ss', f'{START:.3f}', '-i', audio, '-vf', zs + 'matrix=2020_ncl:range=limited,format=yuv420p10le',
                        '-c:v', 'libx265', '-preset', 'medium', '-crf', '22' if preview else '17', '-profile:v', 'main10', '-tag:v', 'hvc1',
                        '-x265-params', 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error',
                        '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv',
                        '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', out], stdin=subprocess.PIPE)
pool = ThreadPoolExecutor(4)
rd = lambda d, n: cv2.imread(os.path.join(d, f'f_{n:05d}.png'), cv2.IMREAD_UNCHANGED) if d else None
load = lambda n: (rd(ovl, n), rd(MASKDIR, n), rd(BEHIND, n))
pending = {n: pool.submit(load, n) for n in range(N0, min(N, N0 + 12))}
reader, ritem = None, None
black = np.zeros((H, W, 3), np.float32)
for n in range(N0, N):
    t = n / FPS
    item = next((b for b in BR if b[0] - 1e-6 <= t < b[1]), None)
    if item is not None:
        if ritem is not item:
            if reader:
                reader.close()
            reader, ritem = Reader(item), item
        base = reader.get(int(round((t - item[0]) * FPS)))
        if base is None:
            base = black
        if item[2] in BLURS:
            base = blur_boxes(base, item[2], item[3] + (t - item[0]) * (item[4] or 0))
        if SLIM and not item[2].startswith('REC_'):
            fld = slim_field(item)
            if fld is not None:
                base = cv2.remap(base, fld[0], fld[1], cv2.INTER_LINEAR)
        prog = (t - item[0]) / max(0.01, item[1] - item[0])
        dx, dy = shake(t)
        if item[2].startswith('REC_'):                                          # screen recordings stay pixel-locked (labels sit on them)
            frame = base.copy()
        else:
            z = (1.04 + 0.03 * prog) if PUSHIN else 1.0                         # slow push-in on every shot (PUSHIN=0: wide)
            frame = place(base, z * bump(t), dx, dy).copy()
        if any(g0 - 1e-6 <= t < g1 for g0, g1 in GRAY):                       # black & white footage (times.gray windows)
            frame[:] = (frame @ np.array([0.0593, 0.6780, 0.2627], np.float32))[..., None]
    else:
        frame = black.copy()
    o, mk, beh = pending.pop(n).result()
    fe = next((f for f in FES if f['t0'] - 1e-6 <= t < f['t1']), None)
    if fe and item is not None:
        frame = frame_escape(base, t, n, beh) if fe.get('frame', True) else text_behind(base, t, n, beh, fe)
    if n + 12 < N:
        pending[n + 12] = pool.submit(load, n + 12)
    if mk is not None and mk.ndim == 3 and mk.shape[2] == 3:                   # v12: a fully opaque mask frame is saved without alpha
        mk = np.dstack([mk, mk.max(axis=2)])
    if mk is not None and mk.ndim == 3 and mk.shape[2] == 4 and mk[:, :, 3].any():
        m = mk[:, :, 3]
        rows = np.flatnonzero(m.any(axis=1)); r0, r1 = rows[0], rows[-1] + 1
        small = cv2.GaussianBlur(cv2.resize(frame, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 6)
        up = cv2.resize(small, (W, H), interpolation=cv2.INTER_LINEAR)[r0:r1] * 0.78
        mf = m[r0:r1, :, None].astype(np.float32) * (1 / 255)
        frame[r0:r1] = up * mf + frame[r0:r1] * (1 - mf)
    if PIPS:                                                                    # v12: tiles sit on top of the frosted background
        frame = pip_draw(frame, t, n)
    if o is not None and o.ndim == 3 and o.shape[2] == 3:
        o = cv2.cvtColor(o, cv2.COLOR_BGR2BGRA)
    if o is not None and o[:, :, 3].any():
        rows = np.flatnonzero(o[:, :, 3].any(axis=1))
        brk = np.flatnonzero(np.diff(rows) > 1)
        for r0, r1 in zip(np.r_[rows[0], rows[brk + 1]], np.r_[rows[brk], rows[-1]] + 1):
            ov = o[r0:r1]; af = ov[:, :, 3:4].astype(np.float32) * (1 / 255)
            frame[r0:r1] = sdr2hlg(np.ascontiguousarray(ov[:, :, :3])) * af + frame[r0:r1] * (1 - af)
    enc.stdin.write((np.clip(frame, 0, 1) * 65535 + 0.5).astype(np.uint16).tobytes())
    if n % 300 == 0:
        print(f'{n}/{N}', flush=True)
if reader:
    reader.close()
enc.stdin.close(); enc.wait()
print('done', out)
