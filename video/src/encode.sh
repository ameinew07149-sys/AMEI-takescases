#!/bin/bash
# encode.sh <影格資料夾> <wav> <輸出.mp4>：1080p60、BT.709、響度 -14 LUFS
set -e
G=$(ffmpeg -hide_banner -nostats -i "$2" -af ebur128=framelog=quiet -f null - 2>&1 | awk '/I:/{print -14-$2}')
ffmpeg -v error -y -framerate 60 -i "$1/%05d.jpg" -i "$2" -frames:v 1800 -t 30 \
  -vf "scale=1920:1080:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
  -af "volume=${G}dB,alimiter=limit=0.7:attack=2:release=60:level=disabled" \
  -c:v libx264 -preset medium -crf 17 -profile:v high -level 4.2 -bf 2 -g 60 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$3"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,color_space -show_entries format=size -of compact "$3"
ffmpeg -hide_banner -nostats -i "$3" -af ebur128=framelog=quiet:peak=true -vn -f null - 2>&1 | grep -E "I:|Peak:"
