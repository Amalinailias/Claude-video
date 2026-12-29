# bake the face blur into a landscape HLG clip (1920x1080): every detected face except hers (her face = the big one in the first
# second), each detection held +-3 frames so short misses stay covered. usage: blur_land.py <raw> <rot.json> <out.mov>
import sys, json, subprocess, numpy as np, cv2
src, det, dst = sys.argv[1:4]
W, H = 1920, 1080
R = json.load(open(det))
def hers(t, b): return t < 1.45 and b[2] > 360
n = len(R)
F = []
for i in range(n):
    bs = []
    for j in range(max(0, i - 3), min(n, i + 4)):
        bs += [b for b in R[j][1] if not hers(R[j][0], b)]
    F.append(bs)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps=30,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-vf', 'zscale=matrix=2020_ncl:range=limited,format=yuv420p10le', '-c:v', 'libx265', '-preset', 'fast', '-crf', '10',
                        '-x265-params', 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error',
                        '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv', '-tag:v', 'hvc1', dst], stdin=subprocess.PIPE)
i = 0
while True:
    buf = dec.stdout.read(W * H * 6)
    if len(buf) < W * H * 6: break
    f = np.frombuffer(buf, np.uint16).reshape(H, W, 3).astype(np.float32)
    for cx, cy, s, _ in (F[i] if i < n else []):
        r = 0.62 * s + 6
        x0, y0, x1, y1 = int(max(0, cx - r)), int(max(0, cy - r)), int(min(W, cx + r)), int(min(H, cy + r))
        if x1 - x0 < 4 or y1 - y0 < 4: continue
        reg = f[y0:y1, x0:x1]
        k = max(3, int(r / 5))
        small = cv2.resize(reg, (max(1, (x1 - x0) // k), max(1, (y1 - y0) // k)), interpolation=cv2.INTER_AREA)
        pix = cv2.GaussianBlur(cv2.resize(small, (x1 - x0, y1 - y0), interpolation=cv2.INTER_NEAREST), (0, 0), max(2, r / 8))
        yy, xx = np.mgrid[y0:y1, x0:x1]
        m = np.clip((r - np.hypot(xx - cx, yy - cy)) / max(3, 0.18 * r), 0, 1)[..., None]
        f[y0:y1, x0:x1] = pix * m + reg * (1 - m)
    enc.stdin.write(np.clip(f, 0, 65535).astype(np.uint16).tobytes()); i += 1
enc.stdin.close(); enc.wait()
print('frames', i)
