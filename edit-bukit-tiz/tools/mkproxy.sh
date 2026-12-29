#!/bin/bash
# 4K HLG iPhone clip -> 1080x1920 HLG 10-bit proxy (rotation applied, colours untouched, 30 fps)
f="$1"; o="$2"
ffmpeg -v error -y -i "$f" -an -vf "fps=30,scale=1080:1920:flags=lanczos,format=yuv420p10le" \
  -c:v libx265 -preset fast -crf 12 -x265-params "colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error" \
  -colorspace bt2020nc -color_primaries bt2020 -color_trc arib-std-b67 -color_range tv -tag:v hvc1 "$o" && echo "ok $o"
