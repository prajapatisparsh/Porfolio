#!/bin/bash
# usage: cook/scripts/batch.sh ROUND   build once, serve out/ on :3000, render stills + site + sections, stop
set -e
cd "$(dirname "$0")/../.."
R=$1
npx next build > /tmp/claude-0/-home-user-Porfolio/070cc743-6c84-5287-ab36-124d7d05ca1e/scratchpad/build.log 2>&1 || { tail -20 /tmp/claude-0/-home-user-Porfolio/070cc743-6c84-5287-ab36-124d7d05ca1e/scratchpad/build.log; exit 1; }
python3 -m http.server 3000 --directory out > /dev/null 2>&1 &
SRV=$!; trap "kill $SRV 2>/dev/null" EXIT
for i in $(seq 1 30); do curl -s -o /dev/null localhost:3000/ && break; sleep 0.5; done
node cook/scripts/stills.mjs $R S01 S02 S03 S04
node cook/scripts/site-shots.mjs cook/stills/${R}site 1440 900 0 0.6 1400
node cook/scripts/site-shots.mjs cook/stills/${R}site-m 390 844 0
mkdir -p cook/stills/${R}ui && node cook/scripts/ui-shots2.mjs cook/stills/${R}ui 1440 900 privacysuraksha crm work contact && node cook/scripts/ui-shots2.mjs cook/stills/${R}ui 390 844 privacysuraksha crm work
