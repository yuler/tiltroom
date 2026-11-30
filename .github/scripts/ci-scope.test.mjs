import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import { classifyChangedFiles, listChangedFiles, resolveScope } from "./ci-scope.mjs";

function makeTempRepo() {
  const dir = mkdtempSync(join(tmpdir(), "tiltroom-ci-scope-"));
  const run = (args) =>
    execFileSync("git", args, {
      cwd: dir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();

  run(["init", "-b", "main"]);
  run(["config", "user.name", "Test User"]);
  run(["config", "user.email", "test@example.com"]);

  const commitFile = (relPath, content, message) => {
    const abs = join(dir, relPath);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content);
    run(["add", relPath]);
    run(["commit", "-m", message]);
    return run(["rev-parse", "HEAD"]);
  };

  return { dir, run, commitFile, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

test("docs-only changes run no product CI", () => {
  const scope = classifyChangedFiles([
    "README.md",
    "README.zh.md",
    "docs/game-design-research.md",
    "GLOSSARY.md",
    "prototypes/gravity-shutter.html",
  ]);
  assert.deepEqual(scope, { scripts: false, web: false, watch: false });
});

test("each product tree runs only its own jobs", () => {
  assert.deepEqual(classifyChangedFiles(["web/src/App.tsx"]), {
    scripts: false,
    web: true,
    watch: false,
  });
  assert.deepEqual(classifyChangedFiles(["watch/project.yml"]), {
    scripts: false,
    web: false,
    watch: true,
  });
  assert.deepEqual(classifyChangedFiles(["levels/ch1.json"]), {
    scripts: false,
    web: true,
    watch: true,
  });
  assert.deepEqual(classifyChangedFiles([".github/scripts/resolve-release.mjs"]), {
    scripts: true,
    web: false,
    watch: false,
  });
  assert.deepEqual(classifyChangedFiles(["scripts/lib.sh"]), {
    scripts: true,
    web: false,
    watch: true,
  });
});

test("workflow edits run the jobs that workflow owns", () => {
  assert.deepEqual(classifyChangedFiles([".github/workflows/ci.yml"]), {
    scripts: true,
    web: true,
    watch: true,
  });
  assert.deepEqual(classifyChangedFiles([".github/workflows/pages.yml"]), {
    scripts: true,
    web: true,
    watch: false,
  });
  assert.deepEqual(classifyChangedFiles([".github/workflows/release.yml"]), {
    scripts: true,
    web: false,
    watch: false,
  });
  assert.deepEqual(classifyChangedFiles([".github/actions/setup-web/action.yml"]), {
    scripts: false,
    web: true,
    watch: false,
  });
  assert.deepEqual(classifyChangedFiles([".github/actions/setup-xcodegen/action.yml"]), {
    scripts: false,
    web: false,
    watch: true,
  });
  assert.deepEqual(classifyChangedFiles(["scripts/select-xcode-27.sh"]), {
    scripts: true,
    web: false,
    watch: true,
  });
});

test("manual dispatch and an unknown push run every job", () => {
  assert.deepEqual(resolveScope({ eventName: "workflow_dispatch", files: null }), {
    scripts: true,
    web: true,
    watch: true,
  });
  assert.deepEqual(resolveScope({ eventName: "push", files: null }), {
    scripts: true,
    web: true,
    watch: true,
  });
});

test("pull request diff is the branch, not unrelated docs on main", () => {
  const repo = makeTempRepo();
  try {
    repo.commitFile("README.md", "# Tiltroom\n", "docs: readme");
    repo.run(["checkout", "-b", "feature"]);
    repo.commitFile("web/src/App.tsx", "export {}\n", "feat: web");
    repo.run(["checkout", "main"]);
    const base = repo.commitFile("watch/project.yml", "name: Tiltroom\n", "feat: watch on main");
    repo.run(["checkout", "feature"]);

    const files = listChangedFiles({
      eventName: "pull_request",
      baseSha: base,
      cwd: repo.dir,
    });
    assert.deepEqual(files, ["web/src/App.tsx"]);
    assert.deepEqual(resolveScope({ eventName: "pull_request", files }), {
      scripts: false,
      web: true,
      watch: false,
    });
  } finally {
    repo.cleanup();
  }
});

test("push diff uses the previous commit and a missing before runs full CI", () => {
  const repo = makeTempRepo();
  try {
    const before = repo.commitFile("README.md", "# Tiltroom\n", "docs: readme");
    repo.commitFile("watch/Tiltroom/TiltroomApp.swift", "// app\n", "feat: watch");
    const files = listChangedFiles({
      eventName: "push",
      beforeSha: before,
      cwd: repo.dir,
    });
    assert.deepEqual(files, ["watch/Tiltroom/TiltroomApp.swift"]);
    assert.equal(
      listChangedFiles({
        eventName: "push",
        beforeSha: "0".repeat(40),
        cwd: repo.dir,
      }),
      null
    );
  } finally {
    repo.cleanup();
  }
});
