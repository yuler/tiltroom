#!/usr/bin/env bash
# Run TiltroomiOSTests on an available standard iOS Simulator.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT="$ROOT/watch/Tiltroom.xcodeproj"

SIM_UDID="$(
  python3 - <<'PY'
import json, re, subprocess, sys

devices = json.loads(
    subprocess.check_output(["xcrun", "simctl", "list", "devices", "available", "-j"])
).get("devices", {})
standard_runtime_re = re.compile(r"\.SimRuntime\.iOS-\d+-\d+$")
candidates = []
for runtime, entries in devices.items():
    if "iOS" not in runtime:
        continue
    is_standard = 1 if standard_runtime_re.search(runtime) else 0
    for device in entries:
        if device.get("isAvailable"):
            name = device.get("name") or ""
            prefer_iphone = 1 if "iPhone" in name else 0
            candidates.append((is_standard, prefer_iphone, runtime, name, device["udid"]))
if not candidates:
    print("No available iOS Simulator found", file=sys.stderr)
    sys.exit(1)
candidates.sort(reverse=True)
print(candidates[0][4])
PY
)"

echo "Booting iOS Simulator ${SIM_UDID}"
xcrun simctl bootstatus "$SIM_UDID" -b

echo "Running TiltroomiOSTests on iOS Simulator ${SIM_UDID}"
xcodebuild \
  -project "$PROJECT" \
  -scheme TiltroomContainer \
  -configuration Debug \
  -destination "platform=iOS Simulator,id=${SIM_UDID}" \
  -parallel-testing-enabled NO \
  CODE_SIGNING_ALLOWED=NO \
  test
