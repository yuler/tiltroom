import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const script = "scripts/ensure-appstore-profile.sh";
const entitlementsPath = "watch/iOS/Tiltroom.entitlements";

function createFakeAsc(dir, stateFile, logFile) {
  const ascPath = join(dir, "asc");
  const source = `#!/usr/bin/env python3
import json, os, sys

state_path = ${JSON.stringify(stateFile)}
log_path = ${JSON.stringify(logFile)}
args = sys.argv[1:]

with open(log_path, "a", encoding="utf-8") as log:
    log.write(" ".join(args) + "\\n")

with open(state_path, "r", encoding="utf-8") as f:
    state = json.load(f)

def save():
    with open(state_path, "w", encoding="utf-8") as f:
        json.dump(state, f)

def flag(name):
    i = args.index(name)
    return args[i + 1]

if args[:2] == ["bundle-ids", "list"]:
    print(json.dumps({"data": state["bundleIds"]}))
elif args[:3] == ["bundle-ids", "capabilities", "list"]:
    caps = state.get("capabilities", [])
    print(json.dumps({"data": caps}))
elif args[:3] == ["bundle-ids", "capabilities", "add"]:
    cap = flag("--capability")
    settings = json.loads(flag("--settings")) if "--settings" in args else []
    if cap == "ICLOUD":
        has_version = any(
            s.get("key") == "ICLOUD_VERSION"
            and any(o.get("key") == "XCODE_6" and o.get("enabled") is True for o in s.get("options", []))
            for s in settings
        )
        if not has_version:
            sys.stderr.write("cannot have the CloudkitVersion 'null'\\n")
            sys.exit(5)
    caps = state.setdefault("capabilities", [])
    if not any(c.get("attributes", {}).get("capabilityType") == cap for c in caps):
        caps.append({"id": f"{flag('--bundle')}_{cap}", "attributes": {"capabilityType": cap, "settings": settings}})
        if state.get("invalidateOnCapabilityAdd"):
            for p in state["profiles"]:
                if p["bundleId"] == flag("--bundle"):
                    p["profileState"] = "INVALID"
        save()
    print(json.dumps({"data": {"id": f"{flag('--bundle')}_{cap}"}}))
elif args[:3] == ["bundle-ids", "capabilities", "reconcile"]:
    caps = state.get("capabilities", [])
    if not any(c.get("attributes", {}).get("capabilityType") == "ICLOUD" for c in caps):
        sys.stderr.write("Error: bundle-ids capabilities reconcile: The identifier cannot have the CloudkitVersion 'null'.\\n")
        sys.exit(5)
    if state.get("invalidateOnReconcile"):
        for p in state["profiles"]:
            if p["bundleId"] == flag("--bundle"):
                p["profileState"] = "INVALID"
        save()
    print(json.dumps({"ok": True}))
elif args[:2] == ["profiles", "list"]:
    data = [
        {"id": p["id"], "attributes": {"name": p["name"], "profileState": p["profileState"]}}
        for p in state["profiles"]
    ]
    print(json.dumps({"data": data}))
elif args[:2] == ["profiles", "view"]:
    pid = flag("--id")
    p = next(x for x in state["profiles"] if x["id"] == pid)
    bid = next(b for b in state["bundleIds"] if b["id"] == p["bundleId"])
    cert = next(c for c in state["certificates"] if c["id"] == p["certificateId"])
    print(json.dumps({
        "data": {"id": p["id"]},
        "included": [
            {"type": "bundleIds", "id": bid["id"], "attributes": bid["attributes"]},
            {"type": "certificates", "id": cert["id"], "attributes": cert["attributes"]},
        ],
    }))
elif args[:2] == ["profiles", "download"]:
    pid = flag("--id")
    out = flag("--output")
    p = next(x for x in state["profiles"] if x["id"] == pid)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(p, f)
elif args[:2] == ["profiles", "inspect"]:
    path = flag("--path")
    with open(path, "r", encoding="utf-8") as f:
        p = json.load(f)
    print(json.dumps({
        "uuid": p["uuid"],
        "name": p["name"],
        "entitlements": p["entitlements"],
    }))
elif args[:2] == ["profiles", "delete"]:
    pid = flag("--id")
    state["profiles"] = [p for p in state["profiles"] if p["id"] != pid]
    save()
elif args[:2] == ["profiles", "create"]:
    name = flag("--name")
    if any(p["name"] == name for p in state["profiles"]):
        sys.stderr.write("409 Conflict: duplicate profile name\\n")
        sys.exit(1)
    new_p = {
        "id": "PROF_NEW",
        "uuid": "NEW-UUID-1234",
        "name": name,
        "profileState": "ACTIVE",
        "bundleId": flag("--bundle"),
        "certificateId": flag("--certificate"),
        "entitlements": state.get("createdEntitlements", {
            "application-identifier": "TEAM.cc.yuler.tiltroom",
            "com.apple.developer.ubiquity-kvstore-identifier": "TEAM.*",
        }),
    }
    state["profiles"].append(new_p)
    save()
    print(json.dumps({"data": {"id": new_p["id"]}}))
elif args[:3] == ["profiles", "local", "install"]:
    pass
elif args[:2] == ["certificates", "list"]:
    print(json.dumps({"data": state["certificates"]}))
else:
    sys.stderr.write(f"unexpected asc args: {args}\\n")
    sys.exit(2)
`;
  writeFileSync(ascPath, source, "utf8");
  chmodSync(ascPath, 0o755);
}

function runEnsure(state, extraArgs = [entitlementsPath]) {
  const dir = mkdtempSync(join(tmpdir(), "ensure-profile-"));
  const stateFile = join(dir, "state.json");
  const logFile = join(dir, "calls.log");
  writeFileSync(stateFile, JSON.stringify(state), "utf8");
  writeFileSync(logFile, "", "utf8");
  createFakeAsc(dir, stateFile, logFile);

  try {
    const stdout = execFileSync(
      "bash",
      [script, "cc.yuler.tiltroom", "Tiltroom App Store", "Tiltroom", ...extraArgs],
      {
        env: {
          ...process.env,
          PATH: `${dir}:${process.env.PATH}`,
          CERT_SERIAL: "2B5A87D39999",
          RUNNER_TEMP: dir,
        },
        encoding: "utf8",
      },
    );
    const calls = readFileSync(logFile, "utf8").trim().split("\n").filter(Boolean);
    return { stdout, calls };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function baseState(profiles, overrides = {}) {
  return {
    bundleIds: [
      { id: "BID_1", attributes: { identifier: "cc.yuler.tiltroom", name: "Tiltroom" } },
    ],
    capabilities: [],
    certificates: [
      { id: "CERT_1", attributes: { serialNumber: "2B5A87D39999" } },
    ],
    profiles,
    ...overrides,
  };
}

test("enables ICLOUD with XCODE_6 when missing, deletes invalidated profile, and recreates it", () => {
  const state = baseState(
    [
      {
        id: "PROF_OLD",
        uuid: "OLD-UUID",
        name: "Tiltroom App Store 2B5A87D3",
        profileState: "ACTIVE",
        bundleId: "BID_1",
        certificateId: "CERT_1",
        entitlements: { "application-identifier": "TEAM.cc.yuler.tiltroom" },
      },
    ],
    { invalidateOnCapabilityAdd: true },
  );

  const { stdout, calls } = runEnsure(state);
  assert.match(stdout, /^uuid=NEW-UUID-1234$/m);
  assert.match(stdout, /^name=Tiltroom App Store 2B5A87D3$/m);
  const addIdx = calls.findIndex((c) =>
    c.startsWith("bundle-ids capabilities add --bundle BID_1 --capability ICLOUD"),
  );
  const reconcileIdx = calls.findIndex((c) =>
    c.startsWith("bundle-ids capabilities reconcile apply --bundle BID_1"),
  );
  assert.ok(addIdx >= 0, "expected ICLOUD capability to be added");
  assert.ok(reconcileIdx > addIdx, "expected reconcile to run after ICLOUD add");
  assert.ok(calls.includes("profiles delete --id PROF_OLD --confirm"));
  assert.ok(calls.some((c) => c.startsWith("profiles create --name Tiltroom App Store 2B5A87D3")));
});

test("skips ICLOUD add when already enabled and reuses active profile with required entitlements", () => {
  const state = baseState(
    [
      {
        id: "PROF_OK",
        uuid: "OK-UUID-5678",
        name: "Tiltroom App Store 2B5A87D3",
        profileState: "ACTIVE",
        bundleId: "BID_1",
        certificateId: "CERT_1",
        entitlements: {
          "application-identifier": "TEAM.cc.yuler.tiltroom",
          "com.apple.developer.ubiquity-kvstore-identifier": "TEAM.*",
        },
      },
    ],
    {
      capabilities: [{ id: "BID_1_ICLOUD", attributes: { capabilityType: "ICLOUD" } }],
    },
  );

  const { stdout, calls } = runEnsure(state);
  assert.match(stdout, /^uuid=OK-UUID-5678$/m);
  assert.ok(!calls.some((c) => c.startsWith("bundle-ids capabilities add")));
  assert.ok(!calls.some((c) => c.startsWith("profiles delete")));
  assert.ok(!calls.some((c) => c.startsWith("profiles create")));
});

test("deletes active profile missing required entitlements and recreates it", () => {
  const state = baseState(
    [
      {
        id: "PROF_STALE",
        uuid: "STALE-UUID",
        name: "Tiltroom App Store 2B5A87D3",
        profileState: "ACTIVE",
        bundleId: "BID_1",
        certificateId: "CERT_1",
        entitlements: { "application-identifier": "TEAM.cc.yuler.tiltroom" },
      },
    ],
    {
      capabilities: [{ id: "BID_1_ICLOUD", attributes: { capabilityType: "ICLOUD" } }],
    },
  );

  const { stdout, calls } = runEnsure(state);
  assert.match(stdout, /^uuid=NEW-UUID-1234$/m);
  assert.ok(calls.includes("profiles delete --id PROF_STALE --confirm"));
  assert.ok(calls.some((c) => c.startsWith("profiles create --name Tiltroom App Store 2B5A87D3")));
});

test("fails when newly created profile still lacks required entitlements", () => {
  const state = baseState([], {
    createdEntitlements: { "application-identifier": "TEAM.cc.yuler.tiltroom" },
  });

  assert.throws(
    () => runEnsure(state),
    (error) =>
      error.status === 1 &&
      /still missing entitlements: com\.apple\.developer\.ubiquity-kvstore-identifier/.test(
        String(error.stderr),
      ),
  );
});
