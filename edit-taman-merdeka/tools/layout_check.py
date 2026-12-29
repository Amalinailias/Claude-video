# composite overlay PNGs (normal + behind pass) over the B-roll frame at each time -> contact sheet (layout check only)
import sys, os, json, glob, subprocess, numpy as np, cv2
V, ovl, beh, times, out = sys.argv[1], sys.argv[2], sys.argv[3], [float(x) for x in sys.argv[4].split(',')], sys.argv[5]
BR = json.load(open(os.path.join(V, 'broll.json')))
tiles = []
for i, t in enumerate(times):
    b = next((x for x in BR if x[0] - 1e-6 <= t < x[1]), None)
    if b and not b[2].startswith('REC_'):
        st = b[3] + (t - b[0]) * (b[4] or 0)
        f = glob.glob(os.path.join(V, 'raw', '*', b[2] + '.MOV'))[0]
        p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{st:.3f}', '-i', f, '-frames:v', '1', '-vf', 'scale=1080:1920', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        im = np.frombuffer(p, np.uint8).reshape(1920, 1080, 3).astype(np.float32)
    else:
        im = cv2.imread(os.path.join(V, 'map/canvas_sdr.png')).astype(np.float32)
    for d in (beh, ovl):
        pth = os.path.join(d, f't_{i:03d}.png')
        if d and os.path.exists(pth):
            o = cv2.imread(pth, cv2.IMREAD_UNCHANGED).astype(np.float32)
            a = o[:, :, 3:4] / 255; im = o[:, :, :3] * a + im * (1 - a)
    im = cv2.resize(im.astype(np.uint8), (432, 768), interpolation=cv2.INTER_AREA)
    cv2.putText(im, f'{t:.2f}', (8, 30), 0, 0.9, (0, 255, 255), 2); tiles.append(im)
rows = [np.hstack(tiles[i:i + 6] + [np.zeros_like(tiles[0])] * (6 - len(tiles[i:i + 6]))) for i in range(0, len(tiles), 6)]
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85]); print('ok', out)
