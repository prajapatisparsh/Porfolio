#!/usr/bin/env bash
# Chaos test for the loader: serve the static build from nginx in Docker (HTTP/2, TLS, production cache headers),
# break that container with Pumba (https://github.com/alexei-led/pumba) while Chromium loads the page, and time
# every loader stage with chaos/probe.mjs.
#
#   npm run build && chaos/run.sh                 # every scenario
#   chaos/run.sh clean 3g stall                   # some
#   SITE=/path/to/other/out PORT=8444 chaos/run.sh clean 4g   # another build, side by side
#
# Scenarios
#   clean     no fault
#   4g, 3g    latency + bandwidth: Pumba netem on the container (Chrome throttling if the kernel has no netem)
#   lossy     Pumba iptables: 10% of packets to the server dropped, plus 4g latency
#   stall     Pumba pause: the server freezes for 6 s, 0.8 s into a 3g load (open connections hang, then resume)
#   restart   Pumba restart: nginx restarts 0.8 s into a 3g load (connections reset, requests fail)
#   kill      Pumba kill: the server dies 0.8 s into a 3g load and stays dead
#
# Pass: the loader always leaves (hall or poster), the screen is never blank, and with no fault nothing errors.
# Results: one JSON line per run in chaos/results/<scenario>.jsonl, and a table at the end. Exit 1 on any failure.
# Needs: docker, node, Playwright's Chromium (npx playwright install chromium).
set -uo pipefail
cd "$(dirname "$0")/.."

SITE="$(cd "${SITE:-out}" && pwd)" || { echo "no build: run npm run build first"; exit 2; }
PORT="${PORT:-8443}"
NAME="${NAME:-portfolio-chaos-site-$PORT}"
PUMBA="${PUMBA_IMAGE:-ghcr.io/alexei-led/pumba:latest}"
NETTOOLS="${NETTOOLS_IMAGE:-ghcr.io/alexei-led/pumba-alpine-nettools:latest}"
NGINX="${NGINX_IMAGE:-nginx:alpine}"
GL="${GL:-force}"                 # force: run the 3D hall even on a software GPU; auto: what a visitor without a GPU gets
TIMEOUT="${TIMEOUT:-120000}"
RESULTS="${RESULTS:-chaos/results}"; mkdir -p "$RESULTS" chaos/.certs
SCENARIOS=("$@"); [ ${#SCENARIOS[@]} -eq 0 ] && SCENARIOS=(clean 4g 3g lossy stall restart kill)

if [ ! -f chaos/.certs/site.crt ]; then
  openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
    -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" -keyout chaos/.certs/site.key -out chaos/.certs/site.crt 2>/dev/null
fi

serve() {
  docker rm -f "$NAME" >/dev/null 2>&1
  docker run -d --name "$NAME" -p "$PORT:8443" \
    -v "$SITE:/usr/share/nginx/html:ro" -v "$PWD/chaos/nginx.conf:/etc/nginx/conf.d/default.conf:ro" \
    -v "$PWD/chaos/.certs:/etc/nginx/certs:ro" "$NGINX" >/dev/null
  for _ in $(seq 50); do curl -skf -o /dev/null "https://localhost:$PORT/" && { settle; return 0; }; sleep 0.2; done
  echo "nginx did not come up"; docker logs "$NAME" | tail -5; return 1
}
# Chrome closes its open HTTP/2 connections (net::ERR_NETWORK_CHANGED on every request in flight) whenever an address
# on any of the machine's interfaces changes, and a new container's interface keeps changing for a second or two after
# it starts (on IPv6 hosts its link-local address is checked for duplicates, then confirmed). So before each load, wait
# until the address list has been still for 1 s; a change before Chrome starts does no harm.
settle() {
  command -v ip >/dev/null || return 0
  local prev="" cur still=0
  for _ in $(seq 40); do
    cur="$(ip -o addr show 2>/dev/null | sed -E 's/(valid|preferred)_lft [^ ]+//g')"   # lifetimes tick every second
    if [ "$cur" = "$prev" ]; then still=$((still + 1)); [ "$still" -ge 4 ] && return 0; else still=0; prev="$cur"; fi
    sleep 0.25
  done
  echo "note: the network did not settle in 10 s"
}
# Pumba only needs the Docker socket: --network none keeps its own container from adding an interface mid-load (which
# would break the page's connections as above, a fault nobody asked for). Its netem and iptables helpers join the
# target container's network, so they add none either.
pumba() { docker run --rm --network none -v /var/run/docker.sock:/var/run/docker.sock "$PUMBA" "$@"; }
pumba_bg() { docker run -d --name "pumba-$NAME" --network none -v /var/run/docker.sock:/var/run/docker.sock "$PUMBA" "$@" >/dev/null; sleep 3; }
pumba_stop() { docker stop -t 10 "pumba-$NAME" >/dev/null 2>&1; docker rm -f "pumba-$NAME" >/dev/null 2>&1; }

# does this kernel have netem? (the sandboxes some CI and cloud agents run in do not; GitHub's Ubuntu runners do)
serve || exit 1
if docker run --rm --cap-add NET_ADMIN --network "container:$NAME" "$NETTOOLS" sh -c "tc qdisc add dev eth0 root netem delay 1ms && tc qdisc del dev eth0 root" >/dev/null 2>&1; then NETEM=1; else NETEM=0; echo "note: no netem in this kernel; latency and bandwidth come from Chrome's throttling instead"; fi

# latency + bandwidth: on the server's egress with netem, or in Chrome
shape() { # $1 = one-way delay ms, $2 = rate kbit
  if [ "$NETEM" = 1 ]; then pumba_bg netem --duration 10m combine --delay --delay-time "$1" --delay-jitter 10 --rate --rate-value "${2}kbit" -- "$NAME"; THROTTLE=();
  else THROTTLE=(--throttle "$(( $1 * 2 )),$2"); fi
}

probe() { node chaos/probe.mjs --url "https://localhost:$PORT/" --gl "$GL" --timeout "$TIMEOUT" --label "$@" "${THROTTLE[@]}"; }

fail=0
for s in "${SCENARIOS[@]}"; do
  echo "$(date -u +%H:%M:%S.%3N) $s"   # to line up with the address log in CI
  serve || exit 1
  THROTTLE=(); out="$RESULTS/$s.jsonl"
  case "$s" in
    clean)   probe "$s" >>"$out" || fail=1 ;;
    4g)      shape 75 9000;  probe "$s" >>"$out" || fail=1; pumba_stop ;;
    3g)      shape 200 1600; probe "$s" >>"$out" || fail=1; pumba_stop ;;
    lossy)   shape 75 9000; docker run -d --name "pumba-loss-$NAME" --network none -v /var/run/docker.sock:/var/run/docker.sock "$PUMBA" iptables --duration 10m loss --probability 0.1 "$NAME" >/dev/null; sleep 3
             probe "$s" --fault >>"$out" || fail=1; docker stop -t 10 "pumba-loss-$NAME" >/dev/null 2>&1; docker rm -f "pumba-loss-$NAME" >/dev/null 2>&1; pumba_stop ;;
    stall)   shape 200 1600; probe "$s" --fault >>"$out" & p=$!; sleep 0.8; pumba pause --duration 6s "$NAME" >/dev/null 2>&1; wait $p || fail=1; pumba_stop ;;
    restart) shape 200 1600; probe "$s" --fault >>"$out" & p=$!; sleep 0.8; pumba restart --timeout 0s "$NAME" >/dev/null 2>&1; wait $p || fail=1; pumba_stop ;;
    kill)    shape 200 1600; probe "$s" --fault >>"$out" & p=$!; sleep 0.8; pumba kill "$NAME" >/dev/null 2>&1; wait $p || fail=1; pumba_stop ;;
    *) echo "unknown scenario: $s"; fail=1 ;;
  esac
done
docker rm -f "$NAME" >/dev/null 2>&1

RESULTS="$RESULTS" node -e '
const fs = require("fs"), rows = [];
for (const s of process.argv.slice(1)) { const f = `${process.env.RESULTS}/${s}.jsonl`; if (!fs.existsSync(f)) continue; const l = fs.readFileSync(f, "utf8").trim().split("\n").pop(); if (l) rows.push(JSON.parse(l)); }
const ms = (v) => (v == null ? "-" : (v / 1000).toFixed(2) + "s");
console.log("\nscenario   loader   3d code  assets   ready    gone     shows   errors");
for (const r of rows) console.log([r.label.padEnd(10), ms(r.loader).padEnd(8), ms(r.code3d).padEnd(8), ms(r.assets).padEnd(8), ms(r.ready).padEnd(8), ms(r.gone).padEnd(8), (r.hallCanvas ? "hall" : r.poster ? "poster" : "BLANK").padEnd(7), r.errors.length + r.failed.length].join(" "));
' "${SCENARIOS[@]}"
[ "$fail" = 0 ] && echo "PASS" || echo "FAIL (see chaos/results)"
exit $fail
