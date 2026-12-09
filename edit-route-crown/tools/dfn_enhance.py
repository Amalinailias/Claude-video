"""DeepFilterNet3 speech enhancement (noise + some room echo) for one 48 kHz voice file.
Run with a venv that has torch (cpu) + deepfilternet; model dir = config.ini + checkpoints/model_120.ckpt.best.
usage: dfn_enhance.py <in.wav> <out.wav> <model_dir> [atten_lim_db]"""
import sys, warnings
warnings.filterwarnings('ignore')
import torch, soundfile as sf
from df.enhance import enhance, init_df
src, dst, mdir = sys.argv[1:4]
lim = float(sys.argv[4]) if len(sys.argv) > 4 else None
model, st, _ = init_df(model_base_dir=mdir, log_level='ERROR')
x, sr = sf.read(src, dtype='float32')
assert sr == st.sr(), (sr, st.sr())
t = torch.from_numpy(x[None, :] if x.ndim == 1 else x.T.copy())
y = enhance(model, st, t, atten_lim_db=lim)
sf.write(dst, y.squeeze(0).numpy(), sr, subtype='PCM_16')
