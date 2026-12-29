# bake the face blur into a 1080x1920 HLG proxy (other people's faces only; client: "Blur face")
# usage: blur_proxy.py <tracks.json> <in.mov> <out.mov> <clip>
import sys, json, subprocess, numpy as np, cv2
trf, src, dst, clip = sys.argv[1:5]
W, H, SC = 1080, 1920, 0.5                         # tracks are in 2160x3840 px
tracks = json.load(open(trf)).get(clip, [])
def keep(tr):
    t0, t1, ks = tr
    s = max(k[3] for k in ks)
    if clip in ('IMG_7250', 'IMG_7265', 'IMG_7261', 'IMG_7268') and s >= 300: return False   # her own selfie face stays sharp (v13)
    cx = np.mean([k[1] for k in ks]); cy = np.mean([k[2] for k in ks])
    if clip == 'IMG_7263' and abs(cx - 1082) < 120 and abs(cy - 2478) < 120: return False   # her (seated, red jersey) in the group photo
    return True
tracks = [t for t in tracks if keep(t)]
print(clip, 'tracks', len(tracks))
def faces_at(t):
    out = []
    for t0, t1, ks in tracks:
        if t0 <= t <= t1:
            ts = [k[0] for k in ks]
            out.append([float(np.interp(t, ts, [k[i] for k in ks])) * SC for i in (1, 2, 3)])
    return out
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-vf', 'zscale=matrix=2020_ncl:range=limited,format=yuv420p10le', '-c:v', 'libx265', '-preset', 'fast', '-crf', '12',
                        '-x265-params', 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error',
                        '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv', '-tag:v', 'hvc1', dst], stdin=subprocess.PIPE)
n = nb = 0
while True:
    buf = dec.stdout.read(W * H * 6)
    if len(buf) < W * H * 6: break
    fs = faces_at(n / 30)
    if fs:
        im = np.frombuffer(buf, np.uint16).reshape(H, W, 3).astype(np.float32)
        for cx, cy, s in fs:
            a, b = max(12, s * 0.42), max(15, s * 0.52)
            x0, y0, x1, y1 = int(max(0, cx - a - 4)), int(max(0, cy - b - 4)), int(min(W, cx + a + 4)), int(min(H, cy + b + 4))
            if x1 - x0 < 4 or y1 - y0 < 4: continue
            reg = im[y0:y1, x0:x1]
            blk = max(3, int(s / 6))
            small = cv2.resize(reg, (max(1, (x1 - x0) // blk), max(1, (y1 - y0) // blk)), interpolation=cv2.INTER_AREA)
            pix = cv2.GaussianBlur(cv2.resize(small, (x1 - x0, y1 - y0), interpolation=cv2.INTER_LINEAR), (0, 0), max(2, blk * 0.6))
            m = np.zeros((y1 - y0, x1 - x0), np.float32)
            cv2.ellipse(m, (int(round(cx - x0)), int(round(cy - y0))), (int(a), int(b)), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
            m = cv2.GaussianBlur(m, (0, 0), max(1.5, s * 0.04))[..., None]
            im[y0:y1, x0:x1] = pix * m + reg * (1 - m)
        buf = np.clip(im, 0, 65535).astype(np.uint16).tobytes(); nb += 1
    enc.stdin.write(buf); n += 1
enc.stdin.close(); enc.wait(); dec.wait()
print(clip, 'frames', n, 'blurred', nb)
