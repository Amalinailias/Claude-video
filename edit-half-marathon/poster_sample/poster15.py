"""Video 15 style sample: halftone cut-out posters (after her reference reel "Nak claude cmni").
Per frame: behind pass (poster paper/colour, sun, giant word) -> her clip as a mono halftone print (person cut-out or a tilted
photo card) with a soft shadow -> main pass (words, chips, ornaments) -> horizontal motion blur on the whip-pans.
Output: SDR BT.709 H.264 (the poster is all graphics; her footage is tone-mapped from HLG before the halftone).
usage: python3 poster15.py <prox_dir> <ovl_main> <ovl_behind> <audio.wav> <out.mp4>"""
import json, os, subprocess, sys
import numpy as np, cv2
PROX, OVL, BEH, AUD, OUT = sys.argv[1:6]
SEG = os.environ.get('SEG_MODEL')
W, H, FPS = 1080, 1920, 30
meta = json.load(open(os.path.join(OVL, 'meta.json')))
T = meta['times']; TOTAL = meta['total']
CUTS, PST, (WIN, WOUT) = T['cuts'], T['posters'], T['whip']
N = int(round(TOTAL * FPS))
TM = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=pc,format=rgb24'
PAPER = np.array([243, 235, 221], np.float32) / 255
INK = np.array([26, 22, 19], np.float32) / 255

oc = lambda x: 1 - (1 - x) ** 3
ic = lambda x: x ** 3
cl = lambda x: min(1.0, max(0.0, x))


def ox(i, t):
    a, b = PST[i]
    if i > 0 and t < a + WIN: return 1080 * (1 - oc(cl((t - a) / WIN)))
    if i < len(PST) - 1 and t >= b - WOUT: return -1080 * ic(cl((t - (b - WOUT)) / WOUT))
    return 0.0


def poster_at(t):
    for i, (a, b) in enumerate(PST):
        if a - 1e-6 <= t < b: return i
    return len(PST) - 1


# fixed print screen (45 deg, 7.5 px cells) in output pixels, so the dots never crawl
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
CELL, ANG = 7.5, np.deg2rad(45)
u = (xx * np.cos(ANG) + yy * np.sin(ANG)) / CELL; v = (-xx * np.sin(ANG) + yy * np.cos(ANG)) / CELL
DIST = np.sqrt((u - np.round(u)) ** 2 + (v - np.round(v)) ** 2) * CELL
del u, v


def halftone(rgb, y0, y1, x0, x1, lo=0.06, hi=0.92, gam=0.8):
    """rgb float (h,w,3) placed at [y0:y1, x0:x1] of the frame -> mono print: paper tone + ink dots (area ~ darkness)"""
    L = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
    L = np.clip((L - lo) / (hi - lo), 0, 1) ** gam
    dark = 1 - L
    r = CELL * 0.71 * np.sqrt(dark)
    ink = np.clip(r - DIST[y0:y1, x0:x1] + 0.5, 0, 1)
    base = PAPER[None, None] * (1 - 0.30 * dark[..., None])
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
    m = np.clip((m - 0.35) / 0.3, 0, 1)                                   # firmer cut-out edge (paper cut look)
    return cv2.GaussianBlur(m, (0, 0), 1.2)


class Clip:
    def __init__(self, c):
        self.c = c
        dur = c['t1'] - c['t0'] + 0.2
        self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f"{c['src']:.3f}", '-i', os.path.join(PROX, c['clip'] + '.mov'), '-t', f'{dur:.3f}',
                                   '-vf', f'fps={FPS},{TM}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
        self.last = None

    def next(self):
        b = self.p.stdout.read(W * H * 3)
        if len(b) == W * H * 3: self.last = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        return self.last


def place_person(frame, c, rgb8, shift, key):
    m = person_mask(rgb8, key)
    s = c['s']; sw, sh = int(W * s), int(H * s)
    img = cv2.resize(rgb8, (sw, sh), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    a = cv2.resize(m, (sw, sh), interpolation=cv2.INTER_AREA)
    x0 = int(round(c['cx'] - sw / 2 + shift)); y0 = int(round(c['bottom'] - sh))
    paste(frame, img, a, x0, y0)


def place_card(frame, c, rgb8, shift):
    cx, cy, cw, ch = c['crop']
    crop = rgb8[int(cy - ch / 2):int(cy + ch / 2), int(cx - cw / 2):int(cx + cw / 2)]
    w, h, bd = c['w'], c['h'], 14
    img = cv2.resize(crop, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    big = np.ones((h + 2 * bd, w + 2 * bd, 3), np.float32) * PAPER
    big[bd:bd + h, bd:bd + w] = img
    a = np.ones(big.shape[:2], np.float32)
    big[bd:bd + h, bd:bd + w] = -1                                          # marks the photo area (halftoned after rotation)
    M = cv2.getRotationMatrix2D(((w + 2 * bd) / 2, (h + 2 * bd) / 2), -c['rot'], 1.0)
    D = int(np.hypot(w + 2 * bd, h + 2 * bd)) + 4
    M[0, 2] += (D - (w + 2 * bd)) / 2; M[1, 2] += (D - (h + 2 * bd)) / 2
    photo = np.zeros((h + 2 * bd, w + 2 * bd, 3), np.float32); photo[bd:bd + h, bd:bd + w] = img
    isph = np.zeros(big.shape[:2], np.float32); isph[bd:bd + h, bd:bd + w] = 1
    rot = lambda x, fl=cv2.INTER_LINEAR: cv2.warpAffine(x, M, (D, D), flags=fl, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    rp, ra, rph = rot(photo), rot(a), rot(isph)
    x0 = int(round(cx_ := c['cx'] - D / 2 + shift)); y0 = int(round(c['cy'] - D / 2))
    paste(frame, rp, ra, x0, y0, card=rph)


def paste(frame, img, a, x0, y0, card=None):
    h, w = a.shape
    fx0, fy0, fx1, fy1 = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if fx1 <= fx0 or fy1 <= fy0: return
    sx0, sy0 = fx0 - x0, fy0 - y0
    im = img[sy0:sy0 + fy1 - fy0, sx0:sx0 + fx1 - fx0]; al = a[sy0:sy0 + fy1 - fy0, sx0:sx0 + fx1 - fx0]
    ht = halftone(im, fy0, fy1, fx0, fx1, lo=0.02, hi=0.80, gam=0.62) if card is not None else halftone(im, fy0, fy1, fx0, fx1)
    if card is not None:                                                    # paper border stays plain, the photo is printed
        cp = card[sy0:sy0 + fy1 - fy0, sx0:sx0 + fx1 - fx0][..., None]
        ht = ht * cp + PAPER[None, None] * (1 - cp)
    # soft paper shadow under the cut-out
    sh = np.zeros((H, W), np.float32); sh[fy0:fy1, fx0:fx1] = al
    sh = cv2.GaussianBlur(np.roll(np.roll(sh, 14, 0), 10, 1), (0, 0), 16) * 0.30
    frame *= (1 - sh[..., None])
    reg = frame[fy0:fy1, fx0:fx1]
    reg[:] = reg * (1 - al[..., None]) + ht * al[..., None]


def rd(d, n):
    im = cv2.imread(os.path.join(d, f'f_{n:05d}.png'), cv2.IMREAD_UNCHANGED)
    if im is None: return None
    im = im.astype(np.float32) / 255
    if im.shape[2] == 3: im = np.dstack([im, np.ones(im.shape[:2], np.float32)])
    return np.dstack([im[..., 2], im[..., 1], im[..., 0], im[..., 3]])


enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', AUD, '-map', '0:v', '-map', '1:a', '-t', f'{N / FPS:.3f}',
                        '-af', f'afade=t=out:st={N / FPS - 0.15:.3f}:d=0.15', '-c:a', 'aac', '-b:a', '192k',
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
                        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
clips = {}
for n in range(N):
    t = n / FPS
    back, front = rd(BEH, n), rd(OVL, n)
    frame = back[..., :3].copy() if back is not None else np.ones((H, W, 3), np.float32) * PAPER
    if back is not None and back[..., 3].min() < 0.999:                     # (behind pass should be opaque paper)
        frame = frame * back[..., 3:4] + PAPER * (1 - back[..., 3:4])
    for k, c in enumerate(CUTS):
        if c['t0'] - 1e-6 <= t < c['t1']:
            if k not in clips: clips[k] = Clip(c)
            rgb8 = clips[k].next()
            if rgb8 is None: continue
            sh = ox(c['p'], t)
            if c['kind'] == 'person': place_person(frame, c, rgb8, sh, k)
            else: place_card(frame, c, rgb8, sh)
    if front is not None:
        frame = frame * (1 - front[..., 3:4]) + front[..., :3] * front[..., 3:4]
    # whip-pan: horizontal motion blur from the poster's speed
    i = poster_at(t)
    vel = abs(ox(i, t + 0.5 / FPS) - ox(i, t - 0.5 / FPS))
    if vel > 4:
        k = int(min(321, vel * 0.9)) | 1
        frame = cv2.blur(frame, (k, 1))
    enc.stdin.write((np.clip(frame, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes())
    if n % 30 == 0: print(f'{n}/{N}', flush=True)
enc.stdin.close(); enc.wait()
print('done', OUT)
