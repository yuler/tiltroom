import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const script = "scripts/select-xcode-27.sh";

function withApps(names, run) {
  const root = mkdtempSync(join(tmpdir(), "xcode-select-"));
  try {
    for (const name of names) mkdirSync(join(root, name));
    return run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function select(root) {
  return execFileSync("bash", [script, "--select-only"], {
    env: { ...process.env, SELECT_XCODE_ROOT: root },
    encoding: "utf8",
  }).trim();
}

test("picks the newest Xcode 27 release and skips betas", () => {
  withApps(
    [
      "Xcode_26.4.app",
      "Xcode_27.app",
      "Xcode_27.1.app",
      "Xcode_27.2.app",
      "Xcode_27.2.0.app",
      "Xcode_27.3_beta.app",
    ],
    (root) => {
      assert.equal(select(root), join(root, "Xcode_27.2.0.app"));
    },
  );
});

test("refuses a directory that only has Xcode 27 previews", () => {
  withApps(["Xcode_27.3_beta.app", "Xcode_27.4_Release_Candidate.app"], (root) => {
    assert.throws(
      () => select(root),
      (error) => error.status === 1 && /previews/.test(String(error.stdout)),
    );
  });
});
