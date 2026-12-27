#!/usr/bin/env bash
# Generate the Universal (iOS + iPadOS + watchOS) Xcode project with injected APP_VERSION and APP_BUILD.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/lib.sh"

# Ensure Signing.xcconfig exists for unsigned local/CI Simulator builds.
if [[ ! -f "$ROOT/watch/Signing.xcconfig" ]]; then
  : > "$ROOT/watch/Signing.xcconfig"
fi

# Empty when not signing. Release CI exports the real App Store profile UUIDs.
export CONTAINER_PROFILE_UUID="${CONTAINER_PROFILE_UUID:-}"
export WATCH_PROFILE_UUID="${WATCH_PROFILE_UUID:-}"

generate_xcode_project
echo "Generated $WATCH_PROJECT (version=$APP_VERSION, build=$APP_BUILD)"
