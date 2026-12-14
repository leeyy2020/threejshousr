#!/bin/sh
set -eu
lib=/Applications/Blender.app/Contents/Resources/lib
work=blender/.work/${EXPORT_DIR:-.}
clang++ -std=c++17 -O2 blender/scripts/filter.cpp -L"$lib" -lOpenImageDenoise -Wl,-rpath,"$lib" -framework CoreFoundation -framework CoreGraphics -framework ImageIO -o blender/.work/filter
blender/.work/filter "$work/light.png" "$work/filtered.png"
