import type { CSSProperties, ReactNode } from "react";
import { tokenValue, type AlignmentOption, type MaxWidthTokenOption } from "@/src/tokens";
import { Css } from "./Css";

/**
 * v3 Stack — vertical flex column. Spacing between children comes from
 * Spacer blocks, not a gap: deliberate, so spacing is visible in the tree
 * (component-spec.md). Settings: horizontal alignment of children, a width
 * cap from the site's max-width variables, and height: `fill` takes the full
 * height of the grid cell and centres the content in it, as v1's text column.
 */
export const STACK_HEIGHT_OPTIONS = ["auto", "fill"] as const;
export type StackHeight = (typeof STACK_HEIGHT_OPTIONS)[number];

export type StackProps = {
  alignment?: AlignmentOption;
  maxWidth?: MaxWidthTokenOption;
  height?: StackHeight;
  children?: ReactNode;
};

const STACK_CSS = `
.stack {
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
}
/* Dissolve Webflow's single slot wrapper so each dropped element is its own
   flex item (see code-conventions.md, slot DOM). No-op in local preview. */
::slotted([slot]) { display: contents; }
`;

export function Stack({ alignment = "stretch", maxWidth = "none", height = "auto", children }: StackProps) {
  const style: CSSProperties = {
    alignItems: tokenValue("alignment", alignment),
    maxWidth: maxWidth === "none" ? undefined : tokenValue("maxWidth", maxWidth),
    height: height === "fill" ? "100%" : undefined,
  };
  return (
    <div className="stack" style={style}>
      <Css css={STACK_CSS} />
      {children}
    </div>
  );
}
