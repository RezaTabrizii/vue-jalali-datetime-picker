// Publish the built package to GitHub Packages.
//
// GitHub's npm registry only accepts scoped names (@owner/name), while npmjs.org
// gets the unscoped `vue-jalali-datetime-picker`. So publish a temporary copy of
// the package whose name is scoped to the repository owner, leaving package.json
// untouched. Run `npm run verify` first (the `release:github` script does).
import { execSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REGISTRY = "https://npm.pkg.github.com/";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
// git+https://github.com/<Owner>/<repo>.git → owner, lower-cased as GitHub requires for the scope.
const owner = new URL(pkg.repository.url.replace(/^git\+/, "")).pathname.split("/")[1].toLowerCase();
const name = `@${owner}/${pkg.name}`;

const dir = mkdtempSync(join(tmpdir(), "publish-github-"));
try {
  for (const file of pkg.files) cpSync(file, join(dir, file), { recursive: true });

  // Without `scripts`, so prepublishOnly (verify) doesn't run again in the copy.
  const { scripts: _scripts, ...manifest } = pkg;
  const scoped = { ...manifest, name, publishConfig: { ...pkg.publishConfig, registry: REGISTRY } };
  writeFileSync(join(dir, "package.json"), JSON.stringify(scoped, null, 2) + "\n");

  console.log(`Publishing ${name}@${pkg.version} to ${REGISTRY}`);
  execSync(`npm publish --registry=${REGISTRY}`, { cwd: dir, stdio: "inherit" });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
