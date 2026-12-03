#!/bin/bash
cd "$(dirname "$0")/.."
PORT=${PORT:-8123}
pgrep -f "http.server $PORT" >/dev/null || (setsid nohup python3 -m http.server $PORT --bind 127.0.0.1 -d pkg >/dev/null 2>&1 &)
sleep 1
BASE=http://localhost:$PORT
for t in t79 t90_audit t104_pokeronly t143_cast t144_load t146_world t147_skeet t148_gamefix t148_finale t150_pokerlean t151 t152_calm t153_menudesk t154_tableexit; do
  echo "== $t"; timeout 290 python3 $t.py $BASE 2>&1 | grep -E "^FAIL|FAILS|PASSED" | tail -3
done
