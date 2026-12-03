#!/bin/bash
# Poker Pound: one command from change to deploy.
#   ./ship.sh 115            bump to pp-v115, build, check, test, commit
#   ./ship.sh 115 --push     ...and push (Vercel then deploys; main = live, other branches = preview links)
#   ./ship.sh 115 --zip      ...and also write poker-pound-v1-pkg.zip
# Order matters (this is what went wrong by hand): bump FIRST, build AFTER, then verify the stamp.
set -euo pipefail
cd "$(dirname "$0")"
N=${1:?usage: ship.sh <build number> [--push] [--zip]}; shift || true
bash tools/setup_paths.sh
echo "== bump sw.js -> pp-v$N"
sed -i -E "s/const C='pp-v[0-9]+'/const C='pp-v$N'/" pkg/sw.js
grep -q "pp-v$N" pkg/sw.js
echo "== build"
python3 lab-src/build_t3.py >/tmp/ship_lab.log 2>&1 || { tail -20 /tmp/ship_lab.log; exit 1; }
bash build.sh >/tmp/ship_build.log 2>&1 || { tail -30 /tmp/ship_build.log; exit 1; }
echo "== budget"; python3 check_budget.py | tail -3
echo "== version stamp"
grep -q "\"build\": \"pp-v$N\"" pkg/version.json || { echo "version.json does not say pp-v$N"; exit 1; }
echo "== fast tests"; bash tests/run_fast.sh
echo "== README entry"
grep -q "^## pp-v$N" pkg/README.md || echo "NOTE: add a '## pp-v$N' section to pkg/README.md (known issues, honestly)"
git add -A && git commit -qm "pp-v$N" && echo "committed pp-v$N" || echo "nothing to commit"
for a in "$@"; do
  case $a in
    --push) git push -u origin "$(git rev-parse --abbrev-ref HEAD)";;
    --zip) rm -f poker-pound-v1-pkg.zip; (cd pkg && zip -qr ../poker-pound-v1-pkg.zip . -x '*.pre-*'); ls -la poker-pound-v1-pkg.zip;;
  esac
done
