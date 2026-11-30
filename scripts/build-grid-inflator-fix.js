// Generates src/css/core/designer-grid-fix.css. Edit the data here and re-run; never edit the CSS by hand.
//
// Since Nov 2026 the Webflow Designer injects <style id="grid-inflators"> into the canvas <head>:
// one [data-wf-id='[...]'] rule per grid, rewriting grid-template-columns/rows with minmax(75px, ...) tracks.
// For e_grid it builds the tracks from the base variant ("Four column"), so a 50/50 grid renders four columns.
// The rule is one attribute selector, so it beats our single-class styles and ignores breakpoints.
//
// This file replays e_grid's own grid-slot styles with one extra [data-wf-id] attribute.
// That attribute only exists on the canvas, so published sites are untouched.
//
// Source: e_grid in the Component Library site (6784850d20f2069e4bdca8bd), read via the Webflow MCP, 2026-11-30.
// Variant ids survive library install, so the same ids apply on client sites.

const fs = require("fs");
const path = require("path");

const OUTPUT = path.join(__dirname, "..", "src", "css", "core", "designer-grid-fix.css");

// Library-installed e_grid only. Some sites (e.g. RIAA) also have an unrelated site class named plain "grid-slot",
// so the bare class is left out on purpose.
const GRID_SLOT = ":is(.harvey-components-jan-25--grid-slot, .component-library--grid-slot)[data-wf-id]";

const BREAKPOINTS = [
  { id: "main", media: null },
  { id: "medium", media: "screen and (max-width: 991px)" },
  { id: "small", media: "screen and (max-width: 767px)" },
  { id: "tiny", media: "screen and (max-width: 479px)" },
];

const cols = (n) => Array(n).fill("1fr").join(" ");

// [variant id, name, { breakpoint: { property: value } }]
const VARIANTS = [
  ["base", "Four column", { main: { "grid-template-columns": cols(4), "grid-template-rows": "auto" }, medium: { "grid-template-columns": cols(2) }, tiny: { "grid-template-columns": "1fr" } }],
  ["505f8962-f38f-ea7d-2f20-d4b6e9748d9b", "One column", { main: { "grid-template-columns": "1fr" }, medium: { "grid-template-columns": "1fr" } }],
  ["afb369f2-6a86-a7da-c042-e87a927b97ad", "One Column (Card)", { main: { "grid-template-columns": "1fr", "grid-template-rows": "auto 1fr" } }],
  ["e82d9f20-f870-48ad-88d8-fc1fcf4bbe80", "Two column 10/90", { main: { "grid-template-columns": "10fr 90fr" }, medium: { "grid-template-columns": "10fr 90fr" }, small: { "grid-template-columns": "10fr" } }],
  ["bd6cc9e3-8551-d82d-3210-eecc64aa92de", "Two Column 15/85", { main: { "grid-template-columns": "15fr 85fr" } }],
  ["eedc650a-11b2-0480-c36e-ecc096fed2d5", "Two column 20/80", { main: { "grid-template-columns": "20fr 80fr" }, medium: { "grid-template-columns": "20fr 80fr" }, small: { "grid-template-columns": "20fr" } }],
  ["4f47ab94-cd7a-1b45-c8e2-63f407630dfd", "Two column 25/75", { main: { "grid-template-columns": "25fr 75fr" }, medium: { "grid-template-columns": "25fr 75fr" }, small: { "grid-template-columns": "25fr" } }],
  ["9d7663ca-2c47-4492-de2d-3dd6df4afae8", "Two column 30/70", { main: { "grid-template-columns": "30fr 70fr" }, medium: { "grid-template-columns": "30fr 70fr" }, small: { "grid-template-columns": "30fr" } }],
  ["de2e48f4-b304-d1f4-95d3-1c63f7579f14", "Two column 33/66", { main: { "grid-template-columns": "33fr 66fr" }, medium: { "grid-template-columns": "33fr 66fr" }, small: { "grid-template-columns": "33fr" } }],
  ["9f3d85a0-398f-407e-8c6c-666e247ab6d1", "Two column 40/60", { main: { "grid-template-columns": "40fr 60fr" }, medium: { "grid-template-columns": "40fr 60fr" }, small: { "grid-template-columns": "40fr" } }],
  ["85bd7cf2-c305-c28f-26c0-fa595e7a1364", "Two column 50/50", { main: { "grid-template-columns": "1fr 1fr" }, small: { "grid-template-columns": "1fr" } }],
  ["2d58f2c2-7c87-c494-6ae6-57b7ae477e0f", "Two column 60/40", { main: { "grid-template-columns": "60fr 40fr" }, medium: { "grid-template-columns": "60fr 40fr" }, small: { "grid-template-columns": "60fr" } }],
  ["507e92af-0169-a12c-0012-573beeb93def", "Two column 66/33", { main: { "grid-template-columns": "66fr 33fr" }, medium: { "grid-template-columns": "66fr 33fr" }, small: { "grid-template-columns": "66fr" } }],
  ["a4181319-340a-1a76-857e-0bbc427d7cf3", "Two column 70/30", { main: { "grid-template-columns": "70fr 30fr" }, medium: { "grid-template-columns": "70fr 30fr" }, small: { "grid-template-columns": "70fr" } }],
  ["98aa4ade-6baf-34fd-dde8-5d6b2b88ccb1", "Two column 75/25", { main: { "grid-template-columns": "75fr 25fr" }, medium: { "grid-template-columns": "75fr 25fr" }, small: { "grid-template-columns": "75fr" } }],
  ["5c4b51e4-5291-3c89-121f-cdc6e2d2e15c", "Two column 80/20", { main: { "grid-template-columns": "80fr 20fr" }, medium: { "grid-template-columns": "80fr 20fr" }, small: { "grid-template-columns": "80fr" } }],
  ["f40c3cd6-ca45-437a-e0ca-470bb472bbb8", "Two column 90/10", { main: { "grid-template-columns": "90fr 10fr" }, medium: { "grid-template-columns": "90fr 10fr" }, small: { "grid-template-columns": "90fr" } }],
  ["b6c2feb0-c19a-839e-322d-4a8acef730fc", "Three column", { main: { "grid-template-columns": cols(3) }, tiny: { "grid-template-columns": "1fr" } }],
  ["9866b796-3d7b-8cec-bc07-c3a754f1978e", "Five column", { main: { "grid-template-columns": cols(5) }, tiny: { "grid-template-columns": "1fr" } }],
  ["a055fb06-6634-3b68-baa4-1f1d6179682e", "Six column", { main: { "grid-template-columns": cols(6) }, small: { "grid-template-columns": cols(2) } }],
  ["89b87e11-aaf2-84f3-a39a-b6f014b3859d", "Seven column", { main: { "grid-template-columns": cols(7) }, tiny: { "grid-template-columns": "1fr" } }],
  ["c236deaa-8093-c933-f4a7-655febf008fd", "Eight column", { main: { "grid-template-columns": cols(8) }, medium: { "grid-template-columns": cols(4) }, tiny: { "grid-template-columns": cols(2) } }],
  ["f89c5b01-f4d3-9348-dd83-06ab99e68890", "Nine column", { main: { "grid-template-columns": cols(9) }, small: { "grid-template-columns": cols(3) } }],
  ["532d33d9-541d-9a50-2e59-734a519a1a14", "Ten column", { main: { "grid-template-columns": cols(10) }, small: { "grid-template-columns": cols(5) }, tiny: { "grid-template-columns": cols(2) } }],
];

// One nested block keeps the shipped CSS small: the long selector is written once.
// Every nested rule is (0,3,0): above the inflator (0,1,0) and Webflow's own grid-slot rules (0,1,0 / 0,2,0),
// below grid.css's breakpoint-utility rules (0,4,0), which keep winning as they do today.
// Base rules skip elements that carry a variant class, so a variant missing from this list
// falls back to today's behaviour instead of being forced to four columns.
function rule([id, name, styles], breakpoint, indent) {
  const props = styles[breakpoint];
  if (!props) return null;
  const selector = id === "base" ? '&:not([class*="w-variant-"])' : `&.w-variant-${id}`;
  const body = Object.entries(props)
    .map(([prop, value]) => `${indent}  ${prop}: ${value};`)
    .join("\n");
  return `${indent}/* ${name} */\n${indent}${selector} {\n${body}\n${indent}}`;
}

function build() {
  const blocks = BREAKPOINTS.map(({ id, media }) => {
    const indent = media ? "    " : "  ";
    const rules = VARIANTS.map((variant) => rule(variant, id, indent)).filter(Boolean);
    return media ? `  @media ${media} {\n${rules.join("\n")}\n  }` : rules.join("\n");
  });

  const header = `/* GENERATED by scripts/build-grid-inflator-fix.js. Do not edit by hand. */
/* Designer-only: cancels Webflow's canvas <style id="grid-inflators"> for e_grid. Never matches on published sites. */`;

  // Rows: every grid-slot is auto in Webflow; the inflator adds a 75px floor. The Card variant's rows rule outranks this.
  const css = `${header}\n\n${GRID_SLOT} {\n  grid-template-rows: auto;\n\n${blocks.join("\n\n")}\n}\n`;

  fs.writeFileSync(OUTPUT, css);
  console.log(`Wrote ${path.relative(process.cwd(), OUTPUT)}`);
}

build();
