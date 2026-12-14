#!/bin/zsh
cd "${0:A:h}" || exit 1
if [[ -f PAUSE ]]; then unlink PAUSE; fi
open -n -g -a /Applications/Blender.app --args -b --factory-startup --python-exit-code 1 -P "$PWD/run.py"
