#!/bin/bash
set -eu
cd "$(dirname "$0")"
F="../.work/ffmpeg"
mkdir -p 片段
opts=(-c:v libx264 -threads 6 -preset medium -crf 15 -profile:v high -pix_fmt yuv420p -g 48 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart)
conv='scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos,format=yuv420p'
check(){
  got=$("$F" -v error -xerror -nostats -progress pipe:1 -i "$1" -map 0:v -map '0:a?' -f null - | awk -F= '/^frame=/{x=$2}END{print x}')
  test "$got" = "$2"
}
if [[ $1 == clip ]]; then
  n=$(( $3 - $2 + 1 ))
  "$F" -nostdin -y -v error -framerate 24 -start_number "$2" -i 'frames/%04d.png' -frames:v "$n" -vf "$conv" "${opts[@]}" "片段/.$4.part.mp4"
  check "片段/.$4.part.mp4" "$n"
  mv "片段/.$4.part.mp4" "片段/$4.mp4"
elif [[ $1 == final ]]; then
  "$F" -nostdin -v error -y -framerate 24 -start_number 1 -i 'frames/%04d.png' -i score.wav \
   -filter_complex "[0:v]$conv,split=2[base][clean];[base]ass=rooms.ass,fade=in:st=0:d=0.52,fade=out:st=118.85:d=1.15[main];[1:a]volume=2dB,afade=t=in:d=0.4[cue]" \
   -map '[main]' -map '[cue]' "${opts[@]}" -c:a aac -b:a 224k -ar 48000 -metadata title='采光井下 · Cycles 全屋漫游' .main.part.mp4 \
   -map '[clean]' "${opts[@]}" -an -metadata title='采光井下 · Cycles 纯画面' .clean.part.mp4
  check .main.part.mp4 2880
  check .clean.part.mp4 2880
  mv .clean.part.mp4 采光井下-Cycles-纯画面.mp4
  mv .main.part.mp4 采光井下-Cycles.mp4
else exit 1; fi
