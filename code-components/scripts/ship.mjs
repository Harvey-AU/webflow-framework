// Publish core or a client's library to Webflow.
//   npm run ship -- caf             publish to Harvey
//   npm run ship -- caf --sandbox   publish to Harvey Sandbox
//   npm run ship -- caf --build     build only, nothing is published
//   npm run ship                    list the libraries
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { WORKSPACES, fail, loadLibraries, root } from "./libraries.mjs";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    sandbox: { type: "boolean", default: false },
    build: { type: "boolean", default: false },
    force: { type: "boolean", default: false },
  },
});
const libraries = loadLibraries();

if (positionals.length === 0) {
  console.table(
    Object.fromEntries(libraries.map((l) => [l.key, { library: l.name, id: l.id, blocks: l.files.length }])),
  );
  console.log("Publish one with: npm run ship -- <name>");
  process.exit(0);
}

const targets = positionals.map((key) => {
  const library = libraries.find((l) => l.key === key);
  if (!library) fail(`No library "${key}". Available: ${libraries.map((l) => l.key).join(", ")}.`);
  if (library.files.length === 0) fail(`${key} has no blocks yet. Start one with: npm run add -- ${key} BlockName`);
  return library;
});

/** The token the CLI would use, in the CLI's own order: environment, .env, saved login. */
function findToken() {
  const env = join(root, ".env");
  if (existsSync(env)) process.loadEnvFile(env);
  if (process.env.WEBFLOW_API_TOKEN) return process.env.WEBFLOW_API_TOKEN;
  const login = join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "webflow", "auth.json");
  return existsSync(login) ? JSON.parse(readFileSync(login, "utf8")).session?.accessToken : undefined;
}

/** An import goes to whichever workspace the login belongs to, without asking. */
async function tokenFor(workspace) {
  const login = "npx webflow auth login --force";
  const token = findToken();
  if (!token) fail(`Not logged in to Webflow. Run "${login}" and pick ${workspace.label}.`);
  const response = await fetch("https://api.webflow.com/v2/token/introspect", {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!response.ok) fail(`Webflow rejected the login (${response.status}). Run "${login}" and pick ${workspace.label}.`);
  const ids = (await response.json()).authorization.authorizedTo.workspaceIds;
  if (ids.length !== 1 || ids[0] !== workspace.id) {
    const current = Object.values(WORKSPACES).find((w) => w.id === ids[0])?.label ?? (ids.join(", ") || "no workspace");
    fail(`Nothing published: you are logged in to ${current}, not ${workspace.label}. Run "${login}" and pick ${workspace.label}.`);
  }
  return token;
}

const workspace = values.sandbox ? WORKSPACES.sandbox : WORKSPACES.harvey;
const env = { ...process.env };
if (!values.build) env.WEBFLOW_API_TOKEN = await tokenFor(workspace);

for (const { key, name, manifest, files } of targets) {
  const count = `${files.length} block${files.length === 1 ? "" : "s"}`;
  console.log(`\n${values.build ? "Building" : `Publishing to ${workspace.label}:`} ${name} (${key}, ${count})`);
  const command = values.build ? ["bundle"] : ["import"];
  const args = ["webflow", "devlink", ...command, "--manifest", relative(root, manifest), "--no-input", "--skip-update-check"];
  if (values.force) args.push("--force");
  const { status } = spawnSync("npx", args, { cwd: root, env, stdio: "inherit", shell: process.platform === "win32" });
  if (status !== 0) fail(`${name} failed.`);
}
