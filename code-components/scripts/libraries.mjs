// Every client has one Webflow library: all of v3 (src/) plus that client's own
// blocks (clients/<client>/). Shared by `npm run add` and `npm run ship`.
import { existsSync, globSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const clientsDir = join(root, "clients");

/** Harvey is where every client site lives. Sandbox is the partner test workspace. */
export const WORKSPACES = {
  harvey: { id: "63c98ca72022d6161d9b78b4", label: "Harvey" },
  sandbox: { id: "68649e8982e8d84115afe042", label: "Harvey Sandbox" },
};

/** Left out of `ship -- all`: Kaytetye's site doesn't have a v3 library installed. */
const ON_REQUEST = ["kaytetye"];

const V3_BLOCKS = "../../src/webflow-components/**/*.webflow.tsx";

/** The webflow.json of a new client. */
export function newLibrary(client, label) {
  return {
    name: `Component Library V3 | ${label}`,
    id: `harvey-v3-${client}`,
    description: `Harvey v3 blocks, plus the blocks made for ${label}.`,
    components: [V3_BLOCKS, "./**/*.webflow.tsx"],
    globals: "../../src/globals.ts",
    bundleConfig: "../../webpack.webflow.cjs",
  };
}

export function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function load(key) {
  const dir = join(clientsDir, key);
  const manifest = join(dir, "webflow.json");
  const { library } = JSON.parse(readFileSync(manifest, "utf8"));
  if (!library.id) fail(`${key} has no library.id in its webflow.json.`);
  if (!library.components.includes(V3_BLOCKS)) fail(`${key} doesn't include v3. Add "${V3_BLOCKS}" to its components.`);

  const files = library.components.flatMap((pattern) => globSync(pattern, { cwd: dir }));
  // Webflow knows a block by its file name alone, so a second one would replace the first.
  const seen = new Set();
  for (const file of files.map((f) => basename(f))) {
    if (seen.has(file)) fail(`${key} has two blocks called ${file}. Rename the one in clients/${key}/.`);
    seen.add(file);
  }
  const own = files.filter((f) => !f.startsWith("..")).length;
  return { key, manifest, id: library.id, name: library.name, own, v3: files.length - own, onRequest: ON_REQUEST.includes(key) };
}

export function loadLibraries() {
  const libraries = readdirSync(clientsDir).filter((d) => existsSync(join(clientsDir, d, "webflow.json"))).sort().map(load);

  // The id decides which library an import overwrites, so a copied one would
  // publish one client's blocks over another's.
  for (const field of ["id", "name"]) {
    const owner = new Map();
    for (const library of libraries) {
      const value = library[field];
      if (owner.has(value)) fail(`${library.key} and ${owner.get(value)} share the library ${field} "${value}". Each needs its own.`);
      owner.set(value, library.key);
    }
  }
  return libraries;
}
