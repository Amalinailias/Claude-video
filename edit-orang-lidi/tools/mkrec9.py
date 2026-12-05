"""SDR (bt709) screen recording -> 1080x1920 HLG proxy: crop off the burned-in story caption, SDR white -> 75 % HLG.
usage: python3 mkrec.py <in> <out.mov> <t0> <dur>"""
import subprocess, sys
import numpy as np
src, out, t0, dur = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); CROP = sys.argv[5] if len(sys.argv) > 5 else 'crop=740:1315:102:405'
W, H = 1080, 1920
_LIN = ((np.arange(256) / 255.0) ** 2.4).astype(np.float32)
_M = np.array([[0.6274, 0.3293, 0.0433], [0.0691, 0.9195, 0.0114], [0.0164, 0.0880, 0.8956]], np.float32)
_YW = np.array([0.2627, 0.6780, 0.0593], np.float32)
def sdr2hlg(rgb):
    lin = _LIN[rgb] @ _M.T
    fd = np.clip(lin, 0, None) * np.float32(0.203)
    yd = fd @ _YW
    e = np.clip(fd * np.power(np.maximum(yd, 1e-6), np.float32(-1 / 6))[..., None], 0, 1)
    return np.where(e <= 1 / 12, np.sqrt(3 * e), 0.17883277 * np.log(np.maximum(12 * e - 0.28466892, 1e-6)) + 0.55991073)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', src, '-t', str(dur), '-vf',
                        'fps=30,' + CROP + ',scale=1080:1920:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-vf', 'zscale=matrix=2020_ncl:range=limited,format=yuv420p10le', '-c:v', 'libx265', '-preset', 'fast', '-crf', '14',
                        '-x265-params', 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error',
                        '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv', '-tag:v', 'hvc1', out],
                       stdin=subprocess.PIPE)
RECOLOR = len(sys.argv) > 6 and sys.argv[6] == 'orange'      # her crimson Markup strokes -> neon orange (map colours untouched)
ORANGE = np.array([255, 122, 0], np.float32)
base = None
n = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    rgb = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    if RECOLOR:
        if base is None: base = rgb.astype(np.int16)              # first frame = the clean map (no strokes yet)
        x = rgb.astype(np.int16)
        diff = np.abs(x - base).sum(-1)
        red = (x[..., 0] - x[..., 1] > 45) & (x[..., 0] > x[..., 2])
        a_ = (np.clip((diff - 40) / 110.0, 0, 1) * red).astype(np.float32)[..., None]
        rgb = np.clip(rgb.astype(np.float32) * (1 - a_) + ORANGE * a_, 0, 255).astype(np.uint8)
    f = sdr2hlg(rgb)
    enc.stdin.write((np.clip(f, 0, 1) * 65535 + 0.5).astype(np.uint16).tobytes()); n += 1
enc.stdin.close(); enc.wait(); print('frames', n)
