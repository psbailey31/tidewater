// Publishes the package to the Gitea npm registry.
//   npm run release            → publish the version in package.json
//   npm run release -- --dry   → show what would be published
// The token comes from $GITEA_TOKEN, or ~/.portal/config.json (giteaPackageToken, then giteaToken).
// It needs the write:package scope.
// It is written to a temporary npmrc that is deleted afterwards and never printed.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const registry = process.env.TIDEWATER_REGISTRY ?? pkg.publishConfig?.registry;
if (!registry) throw new Error("No registry: set publishConfig.registry in package.json or TIDEWATER_REGISTRY.");

let token = process.env.GITEA_TOKEN;
const portal = join(homedir(), ".portal/config.json");
if (!token && existsSync(portal)) {
  const cfg = JSON.parse(readFileSync(portal, "utf8"));
  // Publishing needs a token with the write:package scope; the repo token usually lacks it.
  token = cfg.giteaPackageToken ?? cfg.giteaToken;
}
if (!token) throw new Error("No token: set GITEA_TOKEN to a Gitea access token with package write permission.");

const host = registry.replace(/^https?:/, "");
const dir = mkdtempSync(join(tmpdir(), "tw-publish-"));
const npmrc = join(dir, ".npmrc");
writeFileSync(npmrc, `${host}:_authToken=${token}\n`, { mode: 0o600 });
try {
  const args = ["publish", "--registry", registry, "--userconfig", npmrc];
  if (process.argv.includes("--dry")) args.push("--dry-run");
  execFileSync("npm", args, { stdio: "inherit" });
  console.log(`\n${pkg.name}@${pkg.version} → ${registry}`);
} finally {
  rmSync(npmrc, { force: true });
  rmSync(dir, { recursive: true, force: true });
}
