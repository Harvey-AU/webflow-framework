import type { CSSProperties, ReactNode } from "react";
import { tokenOptions, tokenValue, type GapOption, type SpacerOption } from "@/src/tokens";
import { Css } from "./Css";

/**
 * v3 Flex — row/column group for buttons, tags and the like. A row centres
 * items on the cross axis, a column stretches them (v2's documented
 * behaviour). Direction can flip at mobile L so button rows stack below
 * 767px. No wrap by default (decided 2026-09-13).
 *
 * Gap offers the gap scale plus the spacer scale (`spacer-*`), whose sizes
 * often match v1 rows the gap scale can't.
 *
 * `space-between` was a Gap option until v51 and moved to Justify in v52.
 * CAF still has it saved on its rows, so it stays selectable and maps to
 * Justify until those rows are switched. Then delete it here.
 */
type SpacerGap = Exclude<SpacerOption, "zero">; // Gap has its own zero
type FlexGapSize = GapOption | `spacer-${SpacerGap}`;
const GAP_SIZES: FlexGapSize[] = [
  ...tokenOptions("gap"),
  ...tokenOptions("spacer")
    .filter((s): s is SpacerGap => s !== "zero")
    .map((s) => `spacer-${s}` as const),
];
export type FlexGap = FlexGapSize | "space-between";
export const FLEX_GAP_OPTIONS: FlexGap[] = [...GAP_SIZES, "space-between"];
export type FlexGapMobile = FlexGapSize | "inherit";
export const FLEX_GAP_MOBILE_OPTIONS: FlexGapMobile[] = ["inherit", ...GAP_SIZES];

export type FlexDirection = "row" | "column";
export type FlexDirectionOverride = FlexDirection | "inherit";
export type FlexWrap = "no-wrap" | "wrap";
export const JUSTIFY_OPTIONS = [
  "start",
  "center",
  "end",
  "space-between",
  "space-around",
  "space-evenly",
] as const;
export type FlexJustify = (typeof JUSTIFY_OPTIONS)[number];

export type FlexProps = {
  direction?: FlexDirection;
  directionMobileL?: FlexDirectionOverride;
  gap?: FlexGap;
  gapMobileL?: FlexGapMobile;
  justify?: FlexJustify;
  wrap?: FlexWrap;
  children?: ReactNode;
};

const FLEX_CSS = `
.flex {
  display: flex;
  width: 100%;
  flex-direction: var(--fd, row);
  align-items: var(--fai, center);
  gap: var(--fg);
}
.flex > * { min-width: 0; }
/* Dissolve Webflow's single slot wrapper so each dropped element is its own
   flex item (see code-conventions.md, slot DOM). No-op in local preview. */
::slotted([slot]) { display: contents; }
@media (max-width: 767px) {
  .flex {
    flex-direction: var(--fd-ml, var(--fd, row));
    align-items: var(--fai-ml, var(--fai, center));
    gap: var(--fg-ml, var(--fg));
  }
}
`;

const crossAxis = (dir: FlexDirection) => (dir === "row" ? "center" : "stretch");

const JUSTIFY: Record<FlexJustify, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  "space-between": "space-between",
  "space-around": "space-around",
  "space-evenly": "space-evenly",
};

const gapSize = (option: FlexGapSize) =>
  option.startsWith("spacer-")
    ? tokenValue("spacer", option.slice("spacer-".length) as SpacerGap)
    : tokenValue("gap", option as GapOption);

export function Flex({
  direction = "row",
  directionMobileL = "inherit",
  gap = "small",
  gapMobileL = "inherit",
  justify = "start",
  wrap = "no-wrap",
  children,
}: FlexProps) {
  const dirML = directionMobileL === "inherit" ? direction : directionMobileL;
  const gapValue = gap === "space-between" ? "normal" : gapSize(gap);
  const style = {
    // Both always set: custom properties inherit into a nested Flex.
    "--fg": gapValue,
    "--fg-ml": gapMobileL === "inherit" ? gapValue : gapSize(gapMobileL),
    justifyContent: JUSTIFY[gap === "space-between" && justify === "start" ? "space-between" : justify],
    flexWrap: wrap === "wrap" ? ("wrap" as const) : ("nowrap" as const),
    "--fd": direction,
    "--fai": crossAxis(direction),
    "--fd-ml": dirML,
    "--fai-ml": crossAxis(dirML),
  } as CSSProperties;
  return (
    <div className="flex" style={style}>
      <Css css={FLEX_CSS} />
      {children}
    </div>
  );
}
