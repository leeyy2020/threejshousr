#!/bin/sh
set -eu
F=${F:-ffmpeg}
input=blender/.work
output=blender/tour
test -f "$input/full/2879.jpg"
"$F" -hide_banner -y -framerate 24 -start_number 0 -i "$input/full/%04d.jpg" -i "$input/score.wav" \
 -filter_complex "[0:v]scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos,format=yuv420p,split=2[base][clean];[base]ass=$output/rooms.ass,fade=in:st=0:d=0.52,fade=out:st=118.85:d=1.15[main];[1:a]volume=2dB,afade=t=in:d=0.4[cue]" \
 -map '[main]' -map '[cue]' -c:v libx264 -profile:v high -crf 16 -preset fast -threads 5 -g 48 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 224k -ar 48000 -metadata title="采光井下 · A宅全屋漫游" -movflags +faststart "$output/采光井下.mp4" \
 -map '[clean]' -c:v libx264 -profile:v high -crf 16 -preset fast -threads 5 -g 48 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -an -metadata title="采光井下 · 无字无配乐" -movflags +faststart "$output/采光井下-纯画面.mp4"
