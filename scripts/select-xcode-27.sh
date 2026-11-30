#!/usr/bin/env bash
# Select the newest installed Xcode 27 release for this job.
#
# macos-latest is still the macOS 26 image, and its default toolchain is
# Xcode 26 (iOS 26 SDK). App Store Connect warns, then rejects, those
# archives from April 2027 (ITMS-90725). The xcode-27 image defaults to
# 27.1 even when a newer 27 release is installed, so pick the newest
# non-beta explicitly and publish it through DEVELOPER_DIR.
set -euo pipefail

select_only=0
if [ "${1:-}" = "--select-only" ]; then
  select_only=1
fi

root="${SELECT_XCODE_ROOT:-/Applications}"
shopt -s nullglob
apps=("${root}"/Xcode_27*.app)
if [ "${#apps[@]}" -eq 0 ]; then
  echo "::error::No Xcode 27 found under ${root}. Run this job on the xcode-27 runner."
  exit 1
fi

chosen=""
while IFS= read -r app; do
  [ -n "$app" ] || continue
  name="$(basename "$app" | tr '[:upper:]' '[:lower:]')"
  case "$name" in
    *beta*|*candidate*|*rc.app) continue ;;
  esac
  chosen="$app"
done <<EOF
$(printf '%s\n' "${apps[@]}" | sort -V)
EOF

if [ -z "$chosen" ]; then
  echo "::error::Only Xcode 27 previews are installed. Refusing to archive with a beta SDK."
  exit 1
fi

if [ "$select_only" -eq 1 ]; then
  printf '%s\n' "$chosen"
  exit 0
fi

developer_dir="${chosen}/Contents/Developer"
if [ ! -d "$developer_dir" ]; then
  echo "::error::Missing developer directory: ${developer_dir}"
  exit 1
fi

export DEVELOPER_DIR="$developer_dir"
if [ -n "${GITHUB_ENV:-}" ]; then
  echo "DEVELOPER_DIR=${developer_dir}" >> "$GITHUB_ENV"
fi

echo "Selected ${chosen}"
xcodebuild -version

python3 - "$developer_dir" <<'PY'
import re, subprocess, sys

text = subprocess.check_output(["xcodebuild", "-showsdks"], text=True)
required = ("iphoneos", "watchos")
found = {}
for sdk in required:
    versions = [int(match.group(1)) for match in re.finditer(rf"-sdk {sdk}(\d+)\.", text)]
    if not versions or max(versions) < 27:
        print(f"::error::Expected {sdk} SDK 27 or later from {sys.argv[1]}", file=sys.stderr)
        print(text, file=sys.stderr)
        sys.exit(1)
    found[sdk] = max(versions)
print(f"SDKs: iOS {found['iphoneos']}, watchOS {found['watchos']}")
PY
