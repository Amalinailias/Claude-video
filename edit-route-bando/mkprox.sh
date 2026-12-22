#!/bin/bash
# full-frame HLG proxies at 1080x1920, 30 fps (all her clips are short). 7268 is landscape: an anamorphic 1080x1920 squeeze for the
# PiP card (the compositor resizes it back to 16:9) + a blurred fill for the background.
S=/tmp/claude-0/s/650437156322/scratchpad
X265="-c:v libx265 -preset fast -crf 8 -pix_fmt yuv420p10le -tag:v hvc1 -x265-params colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error -colorspace bt2020nc -color_primaries bt2020 -color_trc arib-std-b67 -color_range tv -an"
for f in $S/v13/raw/d_*/*.MOV; do
  n=$(basename $f .MOV)
  if [ $n = IMG_7268 ]; then
    ffmpeg -nostdin -v error -y -i $f -map 0:v:0 -vf "fps=30,scale=1080:1920:flags=lanczos" $X265 $S/v13/prox/IMG_7268_sq.mov
    ffmpeg -nostdin -v error -y -i $f -map 0:v:0 -vf "fps=30,scale=-2:1920:flags=bilinear,crop=1080:1920,boxblur=30:2" $X265 $S/v13/prox/IMG_7268_bg.mov
  else
    ffmpeg -nostdin -v error -y -i $f -map 0:v:0 -vf "fps=30,scale=1080:1920:flags=lanczos" $X265 $S/v13/prox/$n.mov
  fi
  echo done $n
done
