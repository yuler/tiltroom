#!/usr/bin/env bash
# Run TiltroomTests on the newest watchOS simulator.
#
# xcodebuild launches the watch app through the paired iPhone. That launch
# sometimes reaches SpringBoard before the app is registered ("Unknown
# application display identifier"). The same command succeeds once the
# simulator is already up, so retry only that failure.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT="$ROOT/watch/Tiltroom.xcodeproj"

WATCH_UDID="$(
  python3 - <<'PY'
import json, subprocess, sys

devices = json.loads(
    subprocess.check_output(["xcrun", "simctl", "list", "devices", "available", "-j"])
).get("devices", {})
candidates = []
for runtime, entries in devices.items():
    if "watchOS" not in runtime:
        continue
    for device in entries:
        if device.get("isAvailable"):
            candidates.append((runtime, device["udid"]))
if not candidates:
    print("No available watchOS Simulator found", file=sys.stderr)
    sys.exit(1)
candidates.sort(reverse=True)
print(candidates[0][1])
PY
)"

if [[ -z "$WATCH_UDID" ]]; then
  echo "No available watchOS Simulator found" >&2
  xcrun simctl list devices available >&2
  exit 1
fi

run_tests() {
  xcodebuild \
    -project "$PROJECT" \
    -scheme Tiltroom \
    -configuration Debug \
    -destination "platform=watchOS Simulator,id=${WATCH_UDID}" \
    CODE_SIGNING_ALLOWED=NO \
    test
}

echo "Running TiltroomTests on watchOS Simulator ${WATCH_UDID}"

LOG="$(mktemp)"
set +e
run_tests 2>&1 | tee "$LOG"
STATUS="${PIPESTATUS[0]}"
set -e

if [[ "$STATUS" -eq 0 ]]; then
  rm -f "$LOG"
  exit 0
fi

if ! grep -q -e "Unknown application display identifier" -e "Failed to install or launch" "$LOG"; then
  rm -f "$LOG"
  exit "$STATUS"
fi

rm -f "$LOG"
echo "Watch app failed to launch; retrying once"
run_tests
