// Start a client block, or a new client.
//   npm run add -- caf ResourceFilter
//   npm run add -- new-client --name "New Client"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { clientsDir, fail, loadLibraries } from "./libraries.mjs";

const { positionals, values } = parseArgs({ allowPositionals: true, options: { name: { type: "string" } } });
const [client, block] = positionals;

if (!client) fail('Usage: npm run add -- <client> [BlockName] [--name "Client name"]');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(client) || client === "core") {
  fail(`"${client}" can't be a client folder. Use lowercase words joined with "-". Core blocks go in src/.`);
}
if (block && !/^[A-Z][A-Za-z0-9]*$/.test(block)) fail(`"${block}" can't be a block name. Write it like ResourceFilter.`);

const dir = join(clientsDir, client);
const manifest = join(dir, "webflow.json");

if (!existsSync(manifest)) {
  if (!values.name) fail(`There is no client "${client}" yet. To create it, add --name "Client name".`);
  mkdirSync(dir, { recursive: true });
  const library = {
    name: `${values.name} Custom`,
    id: `harvey-${client}-custom`,
    description: `One-off blocks for ${values.name}. Shared blocks are in Component Library V3.`,
    components: ["./**/*.webflow.tsx"],
    bundleConfig: "../../webpack.webflow.cjs",
  };
  writeFileSync(manifest, JSON.stringify({ library }, null, 2) + "\n");
  loadLibraries();
  console.log(`✓ Client ready: clients/${client}/ (library "${library.name}", id ${library.id})`);
} else if (!block) {
  fail(`Client "${client}" already exists. To start a block: npm run add -- ${client} BlockName`);
}

if (block) {
  const { name: libraryName } = JSON.parse(readFileSync(manifest, "utf8")).library;
  const label = libraryName.replace(/ Custom$/, "");
  const title = block.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");
  const component = join(dir, `${block}.tsx`);
  const declaration = join(dir, `${block}.webflow.tsx`);
  if (existsSync(component) || existsSync(declaration)) fail(`clients/${client}/${block} already exists.`);

  writeFileSync(
    component,
    `import { Css } from "@/src/components/Css";

export type ${block}Props = {
  text?: string;
};

const CSS = \`
.root { display: block; }
\`;

export function ${block}({ text = "${title}" }: ${block}Props) {
  return (
    <div className="root">
      <Css css={CSS} />
      {text}
    </div>
  );
}
`,
  );
  writeFileSync(
    declaration,
    `import { declareComponent } from "@webflow/react";
import { props } from "@webflow/data-types";
import { HiddenPlaceholder } from "@/src/webflow-components/HiddenPlaceholder";
import { ${block}, type ${block}Props } from "./${block}";

function Declared${block}({ show = true, ...rest }: ${block}Props & { show?: boolean }) {
  if (!show) return <HiddenPlaceholder />;
  return <${block} {...rest} />;
}

export default declareComponent(Declared${block}, {
  name: "${title} | ${label}",
  description: "${title} for ${label}.",
  group: "${libraryName}",
  props: {
    show: props.Visibility({ name: "Show", defaultValue: true }),
    text: props.Text({ name: "Text", defaultValue: "${title}" }),
  },
});
`,
  );
  console.log(`✓ Block started: clients/${client}/${block}.tsx and ${block}.webflow.tsx`);
  console.log(`  Check it builds: npm run ship -- ${client} --build`);
  console.log(`  Publish it:      npm run ship -- ${client}`);
}
