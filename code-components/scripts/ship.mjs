// Publish client libraries to Webflow. Each one holds all of v3 plus the client's own blocks.
//   npm run ship -- all             publish to every client: use this after changing v3
//   npm run ship -- caf             publish one client: use this after changing its own blocks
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
    Object.fromEntries(
      libraries.map((l) => [l.key, { library: l.name, id: l.id, "v3 blocks": l.v3, "own blocks": l.own, "in all": !l.onRequest }]),
    ),
  );
  console.log("Publish with: npm run ship -- all, or npm run ship -- <client>");
  process.exit(0);
}

const all = positionals.includes("all");
if (all && positionals.length > 1) fail('Use "all" on its own, or name the clients.');
const targets = all
  ? libraries.filter((l) => !l.onRequest)
  : positionals.map(
      (key) =>
        libraries.find((l) => l.key === key) ??
        fail(`No client "${key}". Available: all, ${libraries.map((l) => l.key).join(", ")}.`),
    );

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

const failed = [];
for (const { key, name, manifest, own } of targets) {
  console.log(`\n${values.build ? "Building" : `Publishing to ${workspace.label}:`} ${name} (v3 + ${own} own block${own === 1 ? "" : "s"})`);
  const command = values.build ? "bundle" : "import";
  const args = ["webflow", "devlink", command, "--manifest", relative(root, manifest), "--no-input", "--skip-update-check"];
  if (values.force) args.push("--force");
  const { status } = spawnSync("npx", args, { cwd: root, env, stdio: "inherit", shell: process.platform === "win32" });
  if (status !== 0) failed.push(key);
}

// One broken client block mustn't keep the others from getting a v3 change, so
// every client is tried and the ones left behind are named at the end.
const done = targets.filter((l) => !failed.includes(l.key)).map((l) => l.key);
if (done.length) console.log(`\n✓ ${values.build ? "Built" : "Published"}: ${done.join(", ")}`);
if (failed.length) {
  const flags = [values.sandbox && "--sandbox", values.build && "--build", values.force && "--force"].filter(Boolean);
  fail(`${values.build ? "Didn't build" : "NOT published, still on the old version"}: ${failed.join(", ")}. Fix it, then run: npm run ship -- ${[...failed, ...flags].join(" ")}`);
}
