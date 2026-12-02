#!/bin/bash
# usage: cook/scripts/stills-only.sh ROUND [SHOTS...]  build once, serve out/ on :3000, render 3D stills only
set -e
cd "$(dirname "$0")/../.."
R=$1; shift; SHOTS=${@:-S01 S02 S03 S04}
LOG=/tmp/claude-0/-home-user-Porfolio/070cc743-6c84-5287-ab36-124d7d05ca1e/scratchpad/build.log
npx next build > $LOG 2>&1 || { tail -20 $LOG; exit 1; }
python3 -m http.server 3000 --directory out > /dev/null 2>&1 &
SRV=$!; trap "kill $SRV 2>/dev/null" EXIT
for i in $(seq 1 30); do curl -s -o /dev/null localhost:3000/ && break; sleep 0.5; done
node cook/scripts/stills.mjs $R $SHOTS
echo STILLS_DONE
