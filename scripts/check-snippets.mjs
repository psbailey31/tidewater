// Packs the library, installs the tarball in a throwaway project, and type-checks the example from every
// docs page (docs/components/*.md) against the published types with skipLibCheck off.
// This is what an app using the package sees, so it catches broken exports and wrong examples.
//   npm run check:snippets
// Needs `npm run docs` first if examples or meta changed. The project lives in $KIROCREW_SCRATCH or the OS temp dir.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const base = process.env.KIROCREW_SCRATCH || tmpdir();
const dir = join(base, "tidewater-consumer");
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

console.log("Packing (runs the library build)…");
const tgz = join(base, run("npm", ["pack", "--silent", "--pack-destination", base], root).trim().split("\n").pop());

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "package.json"), JSON.stringify({
  name: "tidewater-consumer", private: true, type: "module",
  dependencies: { "@psbailey/tidewater": `file:${tgz}`, react: "^18.3.1", "react-dom": "^18.3.1", "react-hook-form": "^7.54.0" },
  devDependencies: { "@types/react": "^18.3.12", "@types/react-dom": "^18.3.1", typescript: "^5.6.3" },
}, null, 2));
writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({
  compilerOptions: { target: "ES2020", lib: ["ES2020", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, skipLibCheck: false, noEmit: true, resolveJsonModule: true },
  include: ["src"],
}, null, 2));

// npm reuses a cached copy of a file: tarball with the same name, so always reinstall the library fresh.
rmSync(join(dir, "node_modules", "@psbailey"), { recursive: true, force: true });
rmSync(join(dir, "package-lock.json"), { force: true });
console.log("Installing…");
run("npm", ["install", "--silent", "--no-audit", "--no-fund"], dir);

const out = join(dir, "src", "snippets");
rmSync(join(dir, "src"), { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let n = 0;
const docs = join(root, "docs", "components");
for (const f of readdirSync(docs).filter((f) => f.endsWith(".md"))) {
  const m = /```tsx\n([\s\S]*?)```/.exec(readFileSync(join(docs, f), "utf8"));
  if (!m) continue;
  writeFileSync(join(out, f.replace(/\.md$/, ".tsx")), m[1]);
  n++;
}
// The JSON manifest must import through the package's exports too.
writeFileSync(join(out, "_manifest.ts"), 'import manifest from "@psbailey/tidewater/docs/components.json";\nexport const count: number = manifest.components.length;\n');

console.log(`Type-checking ${n} examples…`);
try {
  run("npx", ["tsc", "--noEmit", "-p", "tsconfig.json"], dir);
  console.log(`OK: all ${n} examples type-check against the packed package.`);
} catch (e) {
  process.stdout.write(String(e.stdout ?? ""));
  process.stderr.write(String(e.stderr ?? ""));
  console.error(`FAILED: see the errors above (project in ${dir}).`);
  process.exit(1);
} finally {
  rmSync(tgz, { force: true });
}
