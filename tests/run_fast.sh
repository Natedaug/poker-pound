#!/bin/bash
# Fast gate (target < 3 min): serves pkg/ and runs the checks that catch the regressions we actually shipped.
# Full suite: tests/run_full.sh. Flaky checks are listed in tests/FLAKY.md and never block the fast gate.
cd "$(dirname "$0")/.."
PORT=${PORT:-8123}
pgrep -f "http.server $PORT" >/dev/null || (setsid nohup python3 -m http.server $PORT --bind 127.0.0.1 -d pkg >/dev/null 2>&1 &)
sleep 1
BASE=http://localhost:$PORT
FAIL=0
for t in t104_pokeronly t150_pokerlean t152_calm; do
  echo "-- $t"
  out=$(timeout 280 python3 $t.py $BASE 2>&1 | tail -3)
  echo "$out" | grep -qE "FAILS: ?\[\]|ALL PASSED|PASSED" || { echo "$out"; FAIL=1; }
done
echo "-- real-hand smoke"
python3 tests/smoke_hands.py $BASE || FAIL=1
exit $FAIL
