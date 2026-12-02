#!/bin/bash
# build once, serve out/, capture the live hero at desktop and phone, stop
set -e
cd "$(dirname "$0")/../.."
R=$1
npx next build > /tmp/claude-0/-home-user-Porfolio/070cc743-6c84-5287-ab36-124d7d05ca1e/scratchpad/build.log 2>&1 || { tail -20 /tmp/claude-0/-home-user-Porfolio/070cc743-6c84-5287-ab36-124d7d05ca1e/scratchpad/build.log; exit 1; }
python3 -m http.server 3000 --directory out > /dev/null 2>&1 &
SRV=$!; trap "kill $SRV 2>/dev/null" EXIT
for i in $(seq 1 30); do curl -s -o /dev/null localhost:3000/ && break; sleep 0.5; done
node cook/scripts/site-shots.mjs cook/stills/${R}site 1440 900 0
node cook/scripts/site-shots.mjs cook/stills/${R}site-m 390 844 0
