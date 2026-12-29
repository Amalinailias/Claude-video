# frames from the (blurred) proxies across each clip's used ranges -> one sheet per call
# usage: blur_sheet.py <V> <out.jpg> <clip> [<clip> ...]
import sys, os, json, subprocess, numpy as np, cv2
V, out, clips = sys.argv[1], sys.argv[2], sys.argv[3:]
BR = json.load(open(os.path.join(V, 'broll.json')))
rows = []
for c in clips:
    ts = []
    for b in BR:
        if b[2] == c:
            r = b[4] or 0; s1 = b[3] + (b[1] - b[0]) * r if r else b[3]
            ts += list(np.linspace(b[3] + 0.05, max(b[3] + 0.05, s1 - 0.05), 3))
    ts = ts[:6]
    tiles = []
    for t in ts:
        p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', os.path.join(V, 'prox', c + '.mov'), '-frames:v', '1',
                            '-vf', 'scale=360:640', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        im = np.frombuffer(p, np.uint8).reshape(640, 360, 3).copy()
        cv2.putText(im, f'{c[4:]} {t:.2f}', (6, 24), 0, 0.7, (0, 255, 255), 2); tiles.append(im)
    tiles += [np.zeros((640, 360, 3), np.uint8)] * (6 - len(tiles))
    rows.append(np.hstack(tiles))
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 88]); print('ok', out)
