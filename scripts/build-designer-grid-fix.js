// Generates src/css/core/designer-grid-fix.css from the e_grid column table below. Never edit the CSS by hand.
//   npm run build:grid-fix          write the CSS
//   npm run check                   also fails if the CSS no longer matches this table
//
// Why: the Webflow Designer injects <style id="grid-inflators"> into the canvas, one [data-wf-id='[...]'] rule
// per grid. When an e_grid Columns variant reaches it through parent props, that rule rebuilds the columns from
// e_grid's base variant ("Four column"), so a 50/50 grid shows four columns on the canvas. Webflow's own
// grid-slot styles lose to it there.
//
// What: e_grid's grid-template-columns, per variant and breakpoint, scoped to [data-wf-id]. That attribute only
// exists on the Designer canvas, so published sites never match. Rows are left alone: base.css sets card rows.
//
// Keep in sync: this table mirrors e_grid in the Component Library site (6784850d20f2069e4bdca8bd).
// When a Columns variant is added or changed there, update VARIANTS and run `npm run build:grid-fix`.
// Variant ids survive library install, so the same ids apply on every client site.

const fs = require("fs");
const path = require("path");

const OUTPUT = path.join(__dirname, "..", "src", "css", "core", "designer-grid-fix.css");

// Both library install prefixes, as elsewhere in the framework. The bare "grid-slot" class is left out on purpose:
// some sites (e.g. RIAA) have an unrelated site class with that name.
const GRID_SLOT = ":is(.harvey-components-jan-25--grid-slot, .component-library--grid-slot)[data-wf-id]";

const BREAKPOINTS = [
  { id: "main", media: null },
  { id: "medium", media: "screen and (max-width: 991px)" },
  { id: "small", media: "screen and (max-width: 767px)" },
  { id: "tiny", media: "screen and (max-width: 479px)" },
];

const cols = (n) => Array(n).fill("1fr").join(" ");

// [variant id, name, { breakpoint: grid-template-columns }]; breakpoints a variant doesn't set are omitted.
const VARIANTS = [
  ["base", "Four column", { main: cols(4), medium: cols(2), tiny: "1fr" }],
  ["505f8962-f38f-ea7d-2f20-d4b6e9748d9b", "One column", { main: "1fr", medium: "1fr" }],
  ["afb369f2-6a86-a7da-c042-e87a927b97ad", "One Column (Card)", { main: "1fr" }],
  ["e82d9f20-f870-48ad-88d8-fc1fcf4bbe80", "Two column 10/90", { main: "10fr 90fr", medium: "10fr 90fr", small: "10fr" }],
  ["bd6cc9e3-8551-d82d-3210-eecc64aa92de", "Two Column 15/85", { main: "15fr 85fr" }],
  ["eedc650a-11b2-0480-c36e-ecc096fed2d5", "Two column 20/80", { main: "20fr 80fr", medium: "20fr 80fr", small: "20fr" }],
  ["4f47ab94-cd7a-1b45-c8e2-63f407630dfd", "Two column 25/75", { main: "25fr 75fr", medium: "25fr 75fr", small: "25fr" }],
  ["9d7663ca-2c47-4492-de2d-3dd6df4afae8", "Two column 30/70", { main: "30fr 70fr", medium: "30fr 70fr", small: "30fr" }],
  ["de2e48f4-b304-d1f4-95d3-1c63f7579f14", "Two column 33/66", { main: "33fr 66fr", medium: "33fr 66fr", small: "33fr" }],
  ["9f3d85a0-398f-407e-8c6c-666e247ab6d1", "Two column 40/60", { main: "40fr 60fr", medium: "40fr 60fr", small: "40fr" }],
  ["85bd7cf2-c305-c28f-26c0-fa595e7a1364", "Two column 50/50", { main: "1fr 1fr", small: "1fr" }],
  ["2d58f2c2-7c87-c494-6ae6-57b7ae477e0f", "Two column 60/40", { main: "60fr 40fr", medium: "60fr 40fr", small: "60fr" }],
  ["507e92af-0169-a12c-0012-573beeb93def", "Two column 66/33", { main: "66fr 33fr", medium: "66fr 33fr", small: "66fr" }],
  ["a4181319-340a-1a76-857e-0bbc427d7cf3", "Two column 70/30", { main: "70fr 30fr", medium: "70fr 30fr", small: "70fr" }],
  ["98aa4ade-6baf-34fd-dde8-5d6b2b88ccb1", "Two column 75/25", { main: "75fr 25fr", medium: "75fr 25fr", small: "75fr" }],
  ["5c4b51e4-5291-3c89-121f-cdc6e2d2e15c", "Two column 80/20", { main: "80fr 20fr", medium: "80fr 20fr", small: "80fr" }],
  ["f40c3cd6-ca45-437a-e0ca-470bb472bbb8", "Two column 90/10", { main: "90fr 10fr", medium: "90fr 10fr", small: "90fr" }],
  ["b6c2feb0-c19a-839e-322d-4a8acef730fc", "Three column", { main: cols(3), tiny: "1fr" }],
  ["9866b796-3d7b-8cec-bc07-c3a754f1978e", "Five column", { main: cols(5), tiny: "1fr" }],
  ["a055fb06-6634-3b68-baa4-1f1d6179682e", "Six column", { main: cols(6), small: cols(2) }],
  ["89b87e11-aaf2-84f3-a39a-b6f014b3859d", "Seven column", { main: cols(7), tiny: "1fr" }],
  ["c236deaa-8093-c933-f4a7-655febf008fd", "Eight column", { main: cols(8), medium: cols(4), tiny: cols(2) }],
  ["f89c5b01-f4d3-9348-dd83-06ab99e68890", "Nine column", { main: cols(9), small: cols(3) }],
  ["532d33d9-541d-9a50-2e59-734a519a1a14", "Ten column", { main: cols(10), small: cols(5), tiny: cols(2) }],
];

// Nested rules are (0,3,0): above the inflator (0,1,0), below grid.css's breakpoint utilities (0,4,0),
// which keep winning. The base rule skips elements with any variant class, so a variant missing from
// the table keeps Webflow's behaviour instead of being forced to four columns.
function rule([id, name, columns], breakpoint, indent) {
  const value = columns[breakpoint];
  if (!value) return null;
  const selector = id === "base" ? '&:not([class*="w-variant-"])' : `&.w-variant-${id}`;
  return `${indent}/* ${name} */\n${indent}${selector} {\n${indent}  grid-template-columns: ${value};\n${indent}}`;
}

function render() {
  const blocks = BREAKPOINTS.map(({ id, media }) => {
    const indent = media ? "    " : "  ";
    const rules = VARIANTS.map((variant) => rule(variant, id, indent)).filter(Boolean);
    return media ? `  @media ${media} {\n${rules.join("\n")}\n  }` : rules.join("\n");
  });

  const header = `/* GENERATED by scripts/build-designer-grid-fix.js from e_grid's Columns variants. Do not edit by hand. */
/* Designer canvas only: keeps e_grid columns correct under Webflow's <style id="grid-inflators">. */`;

  return `${header}\n\n${GRID_SLOT} {\n${blocks.join("\n\n")}\n}\n`;
}

const css = render();
const relative = path.relative(process.cwd(), OUTPUT);

if (process.argv.includes("--check")) {
  const current = fs.existsSync(OUTPUT) ? fs.readFileSync(OUTPUT, "utf8") : "";
  if (current !== css) {
    console.error(`${relative} is out of date. Run: npm run build:grid-fix`);
    process.exit(1);
  }
  console.log(`${relative} is up to date`);
} else {
  fs.writeFileSync(OUTPUT, css);
  console.log(`Wrote ${relative}`);
}
