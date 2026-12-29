#!/bin/bash
# 60 fps HLG proxies for slow-motion use: <src.MOV> <out.mov> <start> <dur> [crop-filter]
f="$1"; o="$2"; ss="$3"; d="$4"; cr="${5:-}"
vf="${cr:+$cr,}scale=1080:1920:flags=lanczos,format=yuv420p10le"
ffmpeg -v error -y -ss "$ss" -i "$f" -t "$d" -an -vf "$vf" -r 60 -c:v libx265 -preset fast -crf 13 \
  -x265-params "colorprim=bt2020:transfer=arib-std-b67:colormatrix=bt2020nc:range=limited:log-level=error" \
  -colorspace bt2020nc -color_primaries bt2020 -color_trc arib-std-b67 -color_range tv -tag:v hvc1 "$o" && echo "ok $o"
