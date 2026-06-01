import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

globalThis.require = createRequire(import.meta.url);
const artifactDir = path.dirname(fileURLToPath(import.meta.url));

await build({
  entryPoints: [path.resolve(artifactDir, "src/seed.ts")],
  platform: "node",
  bundle: true,
  format: "esm",
  outfile: path.resolve(artifactDir, "dist/seed.mjs"),
  external: ["*.node", "pg-native"],
  logLevel: "silent",
  banner: {
    js: `import { createRequire as __cr } from 'node:module'; import __p from 'node:path'; import __u from 'node:url'; globalThis.require = __cr(import.meta.url); globalThis.__filename = __u.fileURLToPath(import.meta.url); globalThis.__dirname = __p.dirname(globalThis.__filename);`,
  },
});

console.log("✔  seed bundle ready");
