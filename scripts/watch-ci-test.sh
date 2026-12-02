#!/usr/bin/env bash
# Run TiltroomTests on a standalone (unpaired) watchOS simulator.
#
# Pre-created watchOS simulators are paired with an iPhone simulator; targeting
# a paired watch forces xcodebuild to boot both simulators simultaneously, which
# frequently stalls lockdown/DTServiceHub on CI runners. Because Tiltroom is a
# watch-only app (WKWatchOnly), creating and pre-booting an unpaired watchOS
# simulator avoids booting a companion iPhone and keeps launches reliable.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT="$ROOT/watch/Tiltroom.xcodeproj"

SIM_INFO="$(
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
            candidates.append((
                runtime,
                device.get("deviceTypeIdentifier") or "",
                device["udid"],
            ))
if not candidates:
    print("No available watchOS Simulator found", file=sys.stderr)
    sys.exit(1)
candidates.sort(reverse=True)
runtime, device_type, udid = candidates[0]
print(f"{runtime}|{device_type}|{udid}")
PY
)"

IFS='|' read -r WATCH_RUNTIME WATCH_DEVICE_TYPE FALLBACK_UDID <<<"$SIM_INFO"

if [[ -z "${FALLBACK_UDID:-}" ]]; then
  echo "No available watchOS Simulator found" >&2
  xcrun simctl list devices available >&2
  exit 1
fi

CREATED_UDID=""
LOG=""
cleanup() {
  rm -f "${LOG:-}"
  if [[ -n "$CREATED_UDID" ]]; then
    xcrun simctl shutdown "$CREATED_UDID" >/dev/null 2>&1 || true
    xcrun simctl delete "$CREATED_UDID" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

if [[ -n "${WATCH_DEVICE_TYPE:-}" ]] && CREATED_UDID="$(xcrun simctl create "Tiltroom-CI-Watch" "$WATCH_DEVICE_TYPE" "$WATCH_RUNTIME")"; then
  WATCH_UDID="$CREATED_UDID"
else
  CREATED_UDID=""
  WATCH_UDID="$FALLBACK_UDID"
fi

echo "Booting watchOS Simulator ${WATCH_UDID} (${WATCH_RUNTIME})"
xcrun simctl bootstatus "$WATCH_UDID" -b

run_tests() {
  local action="${1:-test}"
  xcodebuild \
    -project "$PROJECT" \
    -scheme Tiltroom \
    -configuration Debug \
    -destination "platform=watchOS Simulator,id=${WATCH_UDID}" \
    -parallel-testing-enabled NO \
    CODE_SIGNING_ALLOWED=NO \
    "$action"
}

echo "Running TiltroomTests on watchOS Simulator ${WATCH_UDID}"

LOG="$(mktemp)"
set +e
run_tests test 2>&1 | tee "$LOG"
STATUS="${PIPESTATUS[0]}"
set -e

if [[ "$STATUS" -eq 0 ]]; then
  exit 0
fi

if ! grep -q \
  -e "Unknown application display identifier" \
  -e "Failed to install or launch" \
  -e "The test runner hung before establishing connection" \
  -e "Early unexpected exit, operation never finished bootstrapping" \
  -e 'unable to connect to "com.apple.instruments.deviceservice.lockdown"' \
  "$LOG"; then
  exit "$STATUS"
fi

echo "Watch test runner failed to connect; retrying once"
run_tests test-without-building
