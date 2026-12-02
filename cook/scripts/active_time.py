#!/usr/bin/env python3
"""Active development time for this cook run, measured from the session logs.
Counts every interval between consecutive logged events (main session + subagents) that is 15 minutes or shorter
(renders and builds produce events at least that often). Longer silences (waiting on the user, usage-limit pauses,
idle overnight) are not counted. Usage: python3 cook/scripts/active_time.py [goal_hours]"""
import json, glob, sys, datetime as dt
CAP = 15 * 60
goal = float(sys.argv[1]) if len(sys.argv) > 1 else 18.0
ts = set()
for f in glob.glob('/root/.claude/projects/-home-user-Porfolio/**/*.jsonl', recursive=True):
    for line in open(f, errors='ignore'):
        try: t = json.loads(line).get('timestamp')
        except Exception: continue
        if t: ts.add(dt.datetime.fromisoformat(t.replace('Z', '+00:00')))
ts = sorted(ts)
act = sum((b - a).total_seconds() for a, b in zip(ts, ts[1:]) if (b - a).total_seconds() <= CAP)
idle = sum((b - a).total_seconds() for a, b in zip(ts, ts[1:]) if (b - a).total_seconds() > CAP)
print(f"first event {ts[0]:%Y-%m-%d %H:%M} UTC, last {ts[-1]:%Y-%m-%d %H:%M} UTC")
print(f"wall clock {(ts[-1]-ts[0]).total_seconds()/3600:.2f} h | active {act/3600:.2f} h | idle (gaps > 15 min) {idle/3600:.2f} h")
print(f"remaining to {goal:.0f} h active: {max(0, goal - act/3600):.2f} h")
