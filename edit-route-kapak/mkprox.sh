#!/bin/bash
# Video 16: full-frame HLG proxies at 1080x1920, 30 fps (iPhone 4K HLG, rotation applied by ffmpeg).
S=/tmp/claude-0/s/650437156322/scratchpad
X265="-c:v libx265 -preset fast -crf 8 -pix_fmt yuv420p10le -tag:v hvc1 -x265-params colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error -colorspace bt2020nc -color_primaries bt2020 -color_trc arib-std-b67 -color_range tv -an"
for f in $S/dl16/IMG_73*/*.MOV; do
  n=$(basename $f .MOV)
  [ -s $S/v16/prox/$n.mov ] && { echo skip $n; continue; }
  ffmpeg -nostdin -v error -y -i $f -map 0:v:0 -vf "fps=30,scale=1080:1920:flags=lanczos" $X265 $S/v16/prox/$n.mov
  echo done $n
done
echo PROXDONE
