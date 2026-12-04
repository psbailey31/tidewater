// Generates src/docs/props.json from the library's TypeScript types.
// Run with `npm run docs:props`. Only props declared in src/lib are kept, so
// inherited HTML attributes (onClick, id, ...) do not flood the tables.
import { createRequire } from "node:module";
import { readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const require = createRequire(import.meta.url);
const docgen = require("react-docgen-typescript");

const root = resolve(import.meta.dirname, "..");
const libDir = join(root, "src/lib");
const files = readdirSync(libDir).filter((f) => f.endsWith(".tsx")).map((f) => join(libDir, f));

const parser = docgen.withCustomConfig(join(root, "tsconfig.json"), {
  savePropValueAsString: true,
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  propFilter: (prop) => !prop.parent || prop.parent.fileName.includes("/src/lib/"),
});

const out = {};
for (const c of parser.parse(files)) {
  const props = Object.values(c.props)
    .map((p) => ({
      name: p.name,
      type: p.type.raw && p.type.raw.length < 90 ? p.type.raw : p.type.name,
      required: p.required,
      default: p.defaultValue?.value ?? null,
      description: p.description || "",
    }))
    .sort((a, b) => Number(b.required) - Number(a.required) || a.name.localeCompare(b.name));
  out[c.displayName] = { description: c.description || "", props };
}

writeFileSync(join(root, "src/docs/props.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`props.json: ${Object.keys(out).length} components`);
