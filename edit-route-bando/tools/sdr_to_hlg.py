# SDR BT.709 clip (an already-edited phone export) -> 1080x1920 30 fps HLG BT.2020 proxy, colours unchanged in look:
# SDR white -> 75 % HLG (BT.2408), the same mapping compose8.py uses for the graphics.
# usage: sdr_to_hlg.py <in> <out.mov>
import sys, subprocess, numpy as np
src, dst = sys.argv[1:3]
W, H = 1080, 1920
_LIN = ((np.arange(256) / 255.0) ** 2.4).astype(np.float32)
_M = np.array([[0.6274, 0.3293, 0.0433], [0.0691, 0.9195, 0.0114], [0.0164, 0.0880, 0.8956]], np.float32)
_YW = np.array([0.2627, 0.6780, 0.0593], np.float32)
def sdr2hlg(rgb8):
    rgb = _LIN[rgb8] @ _M.T
    fd = np.clip(rgb, 0, None) * np.float32(0.203)
    yd = fd @ _YW
    e = np.clip(fd * np.power(np.maximum(yd, 1e-6), np.float32(-1 / 6))[..., None], 0, 1)
    return np.where(e <= 1 / 12, np.sqrt(3 * e), 0.17883277 * np.log(np.maximum(12 * e - 0.28466892, 1e-6)) + 0.55991073)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'fps=30,scale={W}:{H}:flags=lanczos,format=rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                        '-vf', 'zscale=matrix=2020_ncl:range=limited,format=yuv420p10le', '-c:v', 'libx265', '-preset', 'fast', '-crf', '10',
                        '-x265-params', 'colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error',
                        '-colorspace', 'bt2020nc', '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-color_range', 'tv', '-tag:v', 'hvc1', '-an', dst],
                       stdin=subprocess.PIPE)
n = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    enc.stdin.write((np.clip(sdr2hlg(f), 0, 1) * 65535 + 0.5).astype(np.uint16).tobytes()); n += 1
enc.stdin.close(); enc.wait()
print('frames', n)
