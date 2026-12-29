# Harvey v3 code components

React blocks published to Webflow as [Code Components](https://developers.webflow.com/code-components/introduction).
Separate npm project - nothing to do with the CDN build in the repo root.

## Local preview

```bash
npm install
npm run dev     # http://localhost:4000, no Webflow account needed
```

Runs the Tailwind watcher and esbuild together. v3 blocks are at `/blocks.html`, `/grid.html` and so on; the Kaytetye
pages are at `/` and `/words.html`. It never publishes anything.

## Libraries

Every client has **one** library in Webflow: all of v3, plus the blocks made only for them.

| Code | What it is |
| --- | --- |
| `src/` | v3. Identical for every client, written once. |
| `clients/<client>/` | That client's own blocks, and the `webflow.json` that puts both in one library. |

- **Never change v3 for one client.** A block only one client needs goes in their folder. When a second client needs it,
  move it to `src/`.
- **After changing v3, publish to everyone** with `ship -- all`, so no client falls behind.
- Publishing never changes a site by itself. Each site accepts the update in Designer > Libraries, then gets published.

```bash
npm run ship                                          # list the libraries
npm run ship -- all                                   # v3 changed: publish to every client
npm run ship -- caf                                   # only CAF's own blocks changed
npm run ship -- caf --build                           # check it builds, publishes nothing
npm run ship -- caf --sandbox                         # publish to Harvey Sandbox instead
npm run add -- caf ResourceFilter                     # start a block for CAF
npm run add -- climate-council --name "Climate Council"   # new client
```

If one library fails, `ship -- all` still publishes the others and ends by naming the ones left behind.

- Client blocks can use v3: `import { Button } from "@/src/components/Button"`.
- **Never change a published library `id` or rename a published block file.** Webflow would treat it as a new library or
  a new block, and the ones already on the site stop updating.
- CAF's library is the original shared one, so its `id` is `harvey-store---elliott`. Until CPSN, RIAA, JO and ACSI are
  moved to their own library they still use it too, which is why it is still called plain "Component Library V3".

### Logging in

A login covers one workspace, and Webflow publishes to it without asking. `ship` checks it first and stops if it is the
wrong one. To switch, run this in a real terminal, not an agent session, and pick the workspace in the browser:

```bash
npx webflow auth login --force
```

Requires Node 22.13+.

## Styling

v3 blocks style themselves from the site's Webflow variables. `src/globals.css` is the small base stylesheet every block
gets inside its shadow root. It only scans v3's own files for Tailwind classes; a client whose blocks use Tailwind needs
its own `globals.css`, as in `clients/kaytetye/`.

`webpack.webflow.cjs` provides the `@` path alias. It has to be `.cjs`: `package.json` is `"type": "module"`, so a
`module.exports` file with any other extension fails to load.
