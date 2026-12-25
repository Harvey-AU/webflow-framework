import type { CSSProperties, ReactNode } from "react";
import {
  typeSize,
  tokenValue,
  cssVar,
  type TypeSizeOption,
  type WeightOption,
  type TextAlignOption,
  type ColourOption,
} from "@/src/tokens";
import {
  TYPE_CSS,
  decorationStyle,
  maxLinesStyle,
  type DecorationOption,
  type MaxLinesOption,
} from "./typography";
import { Icon } from "./Icon";
import type { GlyphName } from "@/src/icons/glyphs";
import { Css } from "./Css";

/**
 * v3 Text — paragraph block, also the label inside Button/Tag so button
 * typography follows it. `Size: inherit` resolves to the p-tag variables
 * (shadow root: the site's paragraph styles can't reach us). Optional inline
 * icon after the text, spaced by the icon gap variable as in v1.
 */
export type TextProps = {
  text?: ReactNode;
  size?: TypeSizeOption | "inherit";
  weight?: WeightOption | "inherit";
  align?: TextAlignOption | "inherit";
  decoration?: DecorationOption;
  colour?: ColourOption;
  maxLines?: MaxLinesOption;
  icon?: GlyphName | "none";
};

export function Text({
  text = "Text",
  size = "inherit",
  weight = "inherit",
  align = "inherit",
  decoration = "none",
  colour = "inherit",
  maxLines = "no-limit",
  icon = "none",
}: TextProps) {
  const sized = typeSize(size === "inherit" ? "p" : size);
  const style: CSSProperties = {
    // Shadow root: the site's paragraph styles can't reach us, so the p tag's
    // family/weight come from the tag variables, as Heading does with its tag.
    fontFamily: cssVar("font---family--tag--p"),
    fontSize: sized.fontSize,
    lineHeight: sized.lineHeight,
    letterSpacing: sized.letterSpacing,
    fontWeight: weight === "inherit" ? cssVar("font---weight--tag--p") : tokenValue("weight", weight),
    textAlign: align === "inherit" ? undefined : (tokenValue("textAlign", align) as CSSProperties["textAlign"]),
    color: tokenValue("colour", colour), // undefined for inherit
  };
  return (
    <p className="t" style={{ ...style, ...decorationStyle(decoration), ...maxLinesStyle(maxLines) }}>
      <Css css={TYPE_CSS} />
      {text}
      {icon !== "none" && (
        <span style={{ marginLeft: cssVar("sizing-spacer-gap---gap--icon-base") }}>
          <Icon glyph={icon} />
        </span>
      )}
    </p>
  );
}
