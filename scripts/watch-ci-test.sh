#!/usr/bin/env bash
# Run TiltroomTests on the paired watchOS simulator.
#
# xcodebuild deploys a watch app through the paired iPhone. Passing only the
# watch UDID matches both iPhone architectures, and the launch often races
# SpringBoard ("Unknown application display identifier"). Boot the pair first,
# target the phone's arm64 destination, and retry that launch failure once.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT="$ROOT/watch/Tiltroom.xcodeproj"

read_pair() {
  python3 - <<'PY'
import json, subprocess, sys

devices = json.loads(
    subprocess.check_output(["xcrun", "simctl", "list", "devices", "available", "-j"])
).get("devices", {})
watches = []
for runtime, entries in devices.items():
    if "watchOS" not in runtime:
        continue
    for device in entries:
        if device.get("isAvailable"):
            watches.append((runtime, device["name"], device["udid"]))
if not watches:
    print("No available watchOS Simulator found", file=sys.stderr)
    sys.exit(1)
watches.sort(reverse=True)
runtime, name, watch_udid = watches[0]

pairs = json.loads(
    subprocess.check_output(["xcrun", "simctl", "list", "pairs", "-j"])
).get("pairs", {})
phone_udid = ""
phone_name = ""
for pair in pairs.values():
    watch = pair.get("watch") or {}
    phone = pair.get("phone") or {}
    if watch.get("udid") == watch_udid:
        phone_udid = phone.get("udid") or ""
        phone_name = phone.get("name") or ""
        break
if not phone_udid:
    print(f"Watch {name} ({watch_udid}) has no paired iPhone", file=sys.stderr)
    sys.exit(1)

print(watch_udid)
print(name)
print(runtime)
print(phone_udid)
print(phone_name)
PY
}

# macOS /bin/bash is 3.2 and has no mapfile.
{
  IFS= read -r WATCH_UDID
  IFS= read -r WATCH_NAME
  IFS= read -r WATCH_RUNTIME
  IFS= read -r PHONE_UDID
  IFS= read -r PHONE_NAME
} < <(read_pair)

echo "Watch: ${WATCH_NAME} ${WATCH_UDID} (${WATCH_RUNTIME})"
echo "Phone: ${PHONE_NAME} ${PHONE_UDID}"

boot() {
  local udid="$1"
  xcrun simctl boot "$udid" || true
  xcrun simctl bootstatus "$udid" -b
}

boot_pair() {
  boot "$PHONE_UDID"
  boot "$WATCH_UDID"
}

run_tests() {
  xcodebuild \
    -project "$PROJECT" \
    -scheme Tiltroom \
    -configuration Debug \
    -destination "platform=iOS Simulator,id=${PHONE_UDID},arch=arm64" \
    -destination-timeout 120 \
    CODE_SIGNING_ALLOWED=NO \
    test
}

boot_pair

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

echo "Watch app failed to launch; rebooting the pair and retrying once"
rm -f "$LOG"
xcrun simctl shutdown "$WATCH_UDID" || true
xcrun simctl shutdown "$PHONE_UDID" || true
boot_pair
run_tests
