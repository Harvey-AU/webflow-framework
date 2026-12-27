// Every library this project can publish: core (./webflow.json) plus one per
// folder in clients/. Shared by `npm run add` and `npm run ship`.
import { existsSync, globSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const clientsDir = join(root, "clients");

/** Harvey is where every client site lives. Sandbox is the partner test workspace. */
export const WORKSPACES = {
  harvey: { id: "63c98ca72022d6161d9b78b4", label: "Harvey" },
  sandbox: { id: "68649e8982e8d84115afe042", label: "Harvey Sandbox" },
};

export function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

function load(key, dir) {
  const manifest = join(dir, "webflow.json");
  const { library } = JSON.parse(readFileSync(manifest, "utf8"));
  const files = library.components.flatMap((pattern) => globSync(pattern, { cwd: dir }));
  return { key, dir, manifest, id: library.id, name: library.name, files };
}

export function loadLibraries() {
  const clients = readdirSync(clientsDir).filter((d) => existsSync(join(clientsDir, d, "webflow.json")));
  const libraries = [load("core", root), ...clients.sort().map((c) => load(c, join(clientsDir, c)))];

  // The id decides which library an import overwrites, so a copied one would
  // publish a client's blocks over another library.
  const owner = new Map();
  for (const { key, id } of libraries) {
    if (!id) fail(`${key} has no library.id in its webflow.json.`);
    if (owner.has(id)) fail(`${key} and ${owner.get(id)} share the library id "${id}". Each needs its own.`);
    owner.set(id, key);
  }
  return libraries;
}
