import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const PREFIXES = {
  scripts: [".github/scripts/", ".github/workflows/", "scripts/"],
  web: ["web/", "levels/", ".github/actions/setup-web/"],
  watch: ["watch/", "levels/", ".github/actions/setup-xcodegen/"],
};

const EXACT = {
  scripts: new Set(),
  web: new Set([
    ".github/workflows/ci.yml",
    ".github/workflows/pages.yml",
    "scripts/sync-levels.ts",
  ]),
  watch: new Set([
    ".github/workflows/ci.yml",
    ".github/workflows/watch-release.yml",
    "scripts/lib.sh",
    "scripts/resolve-version.sh",
    "scripts/sync-levels.ts",
    "scripts/select-xcode-27.sh",
    "scripts/watch-ci-test.sh",
    "scripts/watch-xcodegen.sh",
  ]),
};

const SCOPES = ["scripts", "web", "watch"];

export function classifyChangedFiles(files) {
  const scope = { scripts: false, web: false, watch: false };
  for (const file of files) {
    const normalized = String(file || "").trim().replaceAll("\\", "/");
    if (!normalized || normalized === "/dev/null") continue;
    for (const name of SCOPES) {
      if (matchesScope(normalized, name)) scope[name] = true;
    }
  }
  return scope;
}

export function listChangedFiles({
  eventName,
  baseSha = "",
  beforeSha = "",
  cwd = process.cwd(),
} = {}) {
  if (eventName === "workflow_dispatch") return null;
  if (eventName === "pull_request") {
    if (!baseSha) throw new Error("pull_request event is missing the base SHA");
    return diffNames(cwd, [`${baseSha}...HEAD`]);
  }
  if (eventName === "push") {
    if (!beforeSha || /^0+$/.test(beforeSha)) return null;
    return diffNames(cwd, [beforeSha, "HEAD"]);
  }
  return null;
}

export function resolveScope({ eventName, files }) {
  if (files == null) {
    return { scripts: true, web: true, watch: true };
  }
  return classifyChangedFiles(files);
}

function matchesScope(file, name) {
  if (EXACT[name].has(file)) return true;
  return PREFIXES[name].some((prefix) => file.startsWith(prefix));
}

function diffNames(cwd, rangeArgs) {
  const out = execFileSync("git", ["diff", "--name-only", ...rangeArgs], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
  if (!out) return [];
  return out.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function writeGitHubOutput(scope) {
  if (!process.env.GITHUB_OUTPUT) return;
  const lines = SCOPES.map((name) => `${name}=${scope[name]}`);
  appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const eventName = process.env.EVENT_NAME || process.env.GITHUB_EVENT_NAME || "";
  const files = listChangedFiles({
    eventName,
    baseSha: process.env.BASE_SHA || "",
    beforeSha: process.env.BEFORE_SHA || "",
  });
  const scope = resolveScope({ eventName, files });
  const listed = files == null ? "full history (manual or unknown push)" : files.join(", ") || "(none)";
  console.log(
    `CI scope scripts=${scope.scripts} web=${scope.web} watch=${scope.watch}; changes: ${listed}`
  );
  writeGitHubOutput(scope);
}
