import subprocess, numpy as np, cv2, json, sys
S = '/tmp/claude-0/-home-user-Claude-video/f3d34ded-851e-55f4-b712-958fd8422b45/scratchpad'
TM = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=bgr24'
out = {}
for clip, t0, t1 in [('IMG_6299', 0.0, 5.0), ('IMG_6301', 2.0, 5.5)]:
    ks = []
    for t in np.arange(t0, t1 + 1e-6, 0.1):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', f'{S}/v10/work/{clip}.mov', '-frames:v', '1', '-vf', TM, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        if len(raw) < 1080 * 1920 * 3: continue
        f = np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3)
        g = cv2.GaussianBlur(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (0, 0), 9)[300:1100]
        # the crown = the brightest blob in the upper part of the frame
        _, mx, _, loc = cv2.minMaxLoc(g)
        m = (g > mx * 0.85).astype(np.uint8)
        n, lab, st, cen = cv2.connectedComponentsWithStats(m)
        k = lab[loc[1], loc[0]]
        x, y, w, h = st[k][:4]
        ks.append([round(float(t), 2), int(x + w / 2), int(y + 300)])   # top of the crown glow
    out[clip] = ks
    print(clip, ks[::5])
json.dump(out, open(sys.argv[1], 'w'))
