#!/usr/bin/env bash
# Find or create an IOS_APP_STORE profile for one bundle ID and the imported
# distribution certificate, optionally reconciling capabilities from an
# entitlements plist, then install it for Xcode.
#
# Usage: ensure-appstore-profile.sh <bundle-id> <profile-name-prefix> <bundle-name> [entitlements-path]
# Requires: CERT_SERIAL, and an authenticated asc CLI.
# Stdout (parsed by CI): uuid=<uuid> and name=<name>
# Logs go to stderr.

set -euo pipefail

if [[ $# -lt 3 || $# -gt 4 ]]; then
  echo "usage: ensure-appstore-profile.sh <bundle-id> <profile-name-prefix> <bundle-name> [entitlements-path]" >&2
  exit 1
fi

BUNDLE_ID="$1"
PROFILE_PREFIX="$2"
BUNDLE_NAME="$3"
ENTITLEMENTS_PATH="${4:-}"
CERT_SERIAL="${CERT_SERIAL:?CERT_SERIAL is required}"

if [[ -n "$ENTITLEMENTS_PATH" && ! -f "$ENTITLEMENTS_PATH" ]]; then
  echo "Entitlements file not found: $ENTITLEMENTS_PATH" >&2
  exit 1
fi

PROFILE_TARGET_NAME="${PROFILE_PREFIX} ${CERT_SERIAL:0:8}"
PROFILE_PATH="${RUNNER_TEMP:-/tmp}/$(printf '%s' "$BUNDLE_ID" | tr '.' '-').mobileprovision"
trap 'rm -f "$PROFILE_PATH"' EXIT

export BUNDLE_ID CERT_SERIAL ENTITLEMENTS_PATH PROFILE_TARGET_NAME

entitlements_need_icloud() {
  python3 -c '
import os, plistlib, sys
with open(os.environ["ENTITLEMENTS_PATH"], "rb") as f:
    want = plistlib.load(f)
icloud_keys = {
    "com.apple.developer.ubiquity-kvstore-identifier",
    "com.apple.developer.icloud-services",
    "com.apple.developer.icloud-container-identifiers",
    "com.apple.developer.ubiquity-container-identifiers",
}
sys.exit(0 if any(k in want for k in icloud_keys) else 1)
'
}

profile_missing_entitlements() {
  local profile_info="$1"
  if [[ -z "$ENTITLEMENTS_PATH" ]]; then
    return 0
  fi
  printf '%s' "$profile_info" | python3 -c '
import json, os, plistlib, sys
info = json.load(sys.stdin)
profile_ents = info.get("entitlements") or {}
with open(os.environ["ENTITLEMENTS_PATH"], "rb") as f:
    want = plistlib.load(f)
missing = [k for k in sorted(want.keys()) if k not in profile_ents]
if missing:
    print(",".join(missing))
'
}

BUNDLE_RES_ID="$(asc bundle-ids list --paginate --output json | python3 -c '
import json, os, sys
want = os.environ["BUNDLE_ID"]
for b in json.load(sys.stdin).get("data", []):
    if b.get("attributes", {}).get("identifier") == want:
        print(b["id"])
        break
')"
if [[ -z "$BUNDLE_RES_ID" ]]; then
  echo "Registering bundle ID $BUNDLE_ID" >&2
  BUNDLE_RES_ID="$(asc bundle-ids create \
    --identifier "$BUNDLE_ID" \
    --name "$BUNDLE_NAME" \
    --platform IOS \
    --output json | python3 -c 'import json,sys; d=json.load(sys.stdin)["data"]; print((d[0] if isinstance(d, list) else d)["id"])')"
fi

if [[ -z "$BUNDLE_RES_ID" ]]; then
  echo "Failed to resolve Bundle ID ($BUNDLE_ID)" >&2
  exit 1
fi

if [[ -n "$ENTITLEMENTS_PATH" ]]; then
  if entitlements_need_icloud; then
    HAS_ICLOUD="$(asc bundle-ids capabilities list --bundle "$BUNDLE_RES_ID" --paginate --output json | python3 -c '
import json, sys
caps = json.load(sys.stdin).get("data", [])
print("yes" if any(c.get("attributes", {}).get("capabilityType") == "ICLOUD" for c in caps) else "no")
')"
    if [[ "$HAS_ICLOUD" != "yes" ]]; then
      echo "Enabling ICLOUD (XCODE_6) capability for $BUNDLE_ID..." >&2
      asc bundle-ids capabilities add \
        --bundle "$BUNDLE_RES_ID" \
        --capability ICLOUD \
        --settings '[{"key":"ICLOUD_VERSION","options":[{"key":"XCODE_6","enabled":true}]}]' \
        --if-exists skip >&2
    fi
  fi
  echo "Reconciling capabilities for $BUNDLE_ID from $ENTITLEMENTS_PATH..." >&2
  asc bundle-ids capabilities reconcile apply \
    --bundle "$BUNDLE_RES_ID" \
    --entitlements "$ENTITLEMENTS_PATH" \
    --confirm >&2
fi

PROFILES_JSON="$(asc profiles list --profile-type IOS_APP_STORE --paginate --output json)"

ACTIVE_PROFILE_IDS="$(printf '%s' "$PROFILES_JSON" | python3 -c '
import json, sys
for p in json.load(sys.stdin).get("data", []):
    if p.get("attributes", {}).get("profileState") == "ACTIVE":
        print(p["id"])
')"

STALE_NAME_IDS="$(printf '%s' "$PROFILES_JSON" | python3 -c '
import json, os, sys
want_name = os.environ["PROFILE_TARGET_NAME"]
for p in json.load(sys.stdin).get("data", []):
    attrs = p.get("attributes", {})
    if attrs.get("name") == want_name and attrs.get("profileState") != "ACTIVE":
        print(p["id"])
')"

PROFILE_ID=""
PROFILE_INFO=""
while IFS= read -r pid; do
  [[ -z "$pid" ]] && continue
  MATCH="$(asc profiles view --id "$pid" --include bundleId,certificates --output json | python3 -c '
import json, os, sys
doc = json.load(sys.stdin)
want_bid = os.environ["BUNDLE_ID"]
want_serial = os.environ["CERT_SERIAL"].lstrip("0").upper()
inc = doc.get("included", [])
has_bid = any(i.get("type") == "bundleIds" and i.get("attributes", {}).get("identifier") == want_bid for i in inc)
has_cert = any(
    i.get("type") == "certificates"
    and i.get("attributes", {}).get("serialNumber", "").lstrip("0").upper() == want_serial
    for i in inc
)
print("yes" if (has_bid and has_cert) else "no")
')"
  if [[ "$MATCH" == "yes" ]]; then
    asc profiles download --id "$pid" --output "$PROFILE_PATH" --overwrite >&2
    CANDIDATE_INFO="$(asc profiles inspect --path "$PROFILE_PATH" --output json)"
    MISSING_ENTS="$(profile_missing_entitlements "$CANDIDATE_INFO")"
    if [[ -z "$MISSING_ENTS" ]]; then
      PROFILE_ID="$pid"
      PROFILE_INFO="$CANDIDATE_INFO"
      break
    fi
    echo "Active profile $pid for $BUNDLE_ID is missing entitlements ($MISSING_ENTS); deleting to regenerate..." >&2
    asc profiles delete --id "$pid" --confirm >&2
  fi
done <<< "$ACTIVE_PROFILE_IDS"

if [[ -z "$PROFILE_ID" ]]; then
  echo "No matching IOS_APP_STORE profile for $BUNDLE_ID with cert $CERT_SERIAL; creating one..." >&2
  while IFS= read -r stale_id; do
    [[ -z "$stale_id" ]] && continue
    echo "Deleting stale profile $stale_id ($PROFILE_TARGET_NAME)..." >&2
    asc profiles delete --id "$stale_id" --confirm >&2
  done <<< "$STALE_NAME_IDS"

  CERT_RES_ID="$(asc certificates list --paginate --output json | python3 -c '
import json, os, sys
want = os.environ["CERT_SERIAL"].lstrip("0").upper()
for c in json.load(sys.stdin).get("data", []):
    if c.get("attributes", {}).get("serialNumber", "").lstrip("0").upper() == want:
        print(c["id"])
        break
')"
  if [[ -z "$CERT_RES_ID" ]]; then
    echo "Failed to resolve Distribution certificate ($CERT_SERIAL)" >&2
    exit 1
  fi
  PROFILE_ID="$(asc profiles create \
    --name "$PROFILE_TARGET_NAME" \
    --profile-type IOS_APP_STORE \
    --bundle "$BUNDLE_RES_ID" \
    --certificate "$CERT_RES_ID" \
    --output json | python3 -c 'import json,sys; d=json.load(sys.stdin)["data"]; print((d[0] if isinstance(d, list) else d)["id"])')"

  asc profiles download --id "$PROFILE_ID" --output "$PROFILE_PATH" --overwrite >&2
  PROFILE_INFO="$(asc profiles inspect --path "$PROFILE_PATH" --output json)"
  MISSING_ENTS="$(profile_missing_entitlements "$PROFILE_INFO")"
  if [[ -n "$MISSING_ENTS" ]]; then
    echo "Newly created profile $PROFILE_ID for $BUNDLE_ID is still missing entitlements: $MISSING_ENTS" >&2
    exit 1
  fi
fi

asc profiles local install --path "$PROFILE_PATH" --force >&2

PROFILE_UUID="$(printf '%s' "$PROFILE_INFO" | python3 -c 'import json,sys; print(json.load(sys.stdin)["uuid"])')"
PROFILE_NAME="$(printf '%s' "$PROFILE_INFO" | python3 -c 'import json,sys; print(json.load(sys.stdin)["name"])')"

echo "Installed App Store profile: $PROFILE_NAME ($PROFILE_UUID) for $BUNDLE_ID" >&2
printf 'uuid=%s\n' "$PROFILE_UUID"
printf 'name=%s\n' "$PROFILE_NAME"
