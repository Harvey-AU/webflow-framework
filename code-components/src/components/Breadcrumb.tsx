import type { CSSProperties, ReactNode } from "react";
import {
  typeSize,
  tokenOptions,
  tokenValue,
  cssVar,
  type ColourOption,
  type PaddingOption,
  type TypeSizeOption,
} from "@/src/tokens";
import { Icon, type IconSize } from "./Icon";
import type { GlyphName } from "@/src/icons/glyphs";
import { Css } from "./Css";

/**
 * v3 Breadcrumb — port of v1's e_breadcrumb: Home plus up to three items.
 * Separator is any glyph (default forward-slash) and Size any type size
 * (default the breadcrumb tag size) — user 2026-09-14. Spacing, separator
 * look, colours, hover and wrap are settings; their defaults are the look
 * live sites already have (user 2026-12-30).
 */
export type BreadcrumbLink = { href: string; target?: string };

/* `breadcrumb` options read the site's own breadcrumb variables. */
export const BREADCRUMB_GAP_OPTIONS = ["standard", "breadcrumb", ...tokenOptions("padding")] as const;
export type BreadcrumbGap = "standard" | "breadcrumb" | PaddingOption;
export const BREADCRUMB_COLOUR_OPTIONS = [...tokenOptions("colour"), "breadcrumb"] as const;
export type BreadcrumbColour = ColourOption | "breadcrumb";
export const BREADCRUMB_HOVER_OPTIONS = ["underline", "none"] as const;
export type BreadcrumbHover = (typeof BREADCRUMB_HOVER_OPTIONS)[number];
export const BREADCRUMB_LAYOUT_OPTIONS = ["standard", "classic"] as const;
export type BreadcrumbLayout = (typeof BREADCRUMB_LAYOUT_OPTIONS)[number];
export const BREADCRUMB_WRAP_OPTIONS = ["wrap", "no-wrap"] as const;
export type BreadcrumbWrap = (typeof BREADCRUMB_WRAP_OPTIONS)[number];

export type BreadcrumbProps = {
  homeText?: ReactNode;
  homeLink?: BreadcrumbLink;
  item1Text?: ReactNode;
  item1Link?: BreadcrumbLink;
  showItem2?: boolean;
  item2Text?: ReactNode;
  item2Link?: BreadcrumbLink;
  showItem3?: boolean;
  item3Text?: ReactNode;
  item3Link?: BreadcrumbLink;
  separator?: GlyphName | "none";
  size?: TypeSizeOption;
  colour?: BreadcrumbColour;
  separatorSize?: IconSize;
  separatorColour?: BreadcrumbColour;
  /** Separator stroke; 0 keeps the glyph's drawn stroke. */
  separatorWeight?: number;
  hover?: BreadcrumbHover;
  layout?: BreadcrumbLayout;
  gapBefore?: BreadcrumbGap;
  gapAfter?: BreadcrumbGap;
  wrap?: BreadcrumbWrap;
};

const P_TYPE = typeSize("p");

/* Classic layout: v1's markup, because v1's row height comes from it. .crumb
   is a line of normal text, and the smaller crumb sits middle-aligned on it,
   next to a separator that is sized by normal text. */
const CRUMB_CSS = `
.crumbs { display: flex; align-items: center; flex-wrap: wrap; gap: 0.5em; }
.crumbs a { color: currentColor; text-decoration: none; }
.crumbs a:hover { text-decoration: underline; }
.crumbs a:focus-visible { outline: 0.125rem solid currentColor; outline-offset: 0.125rem; }
.crumbs-plain a:hover { text-decoration: none; }
.crumbs-nowrap { flex-wrap: nowrap; }
.crumbs-gaps { column-gap: 0; }
.crumb-gap { display: inline-block; margin-left: var(--bc-before); margin-right: var(--bc-after); color: var(--bc-sep, inherit); }
.crumb { display: block; font-size: ${P_TYPE.fontSize}; line-height: ${P_TYPE.lineHeight}; }
.crumb-line { vertical-align: middle; }
.crumb-text { font-size: var(--bc-fs); line-height: var(--bc-lh); }
`;

const gapValue = (gap: BreadcrumbGap) =>
  gap === "standard"
    ? "0.5em"
    : gap === "breadcrumb"
      ? cssVar("sizing-spacer-gap---padding--breadcrumb")
      : tokenValue("padding", gap);

const colourValue = (colour: BreadcrumbColour, part: "text" | "separator") =>
  colour === "breadcrumb" ? cssVar(`colour-semantic---breadcrumb--${part}`) : tokenValue("colour", colour);

function Crumb({ text, link }: { text?: ReactNode; link?: BreadcrumbLink }) {
  if (text === undefined || text === null || text === "") return null;
  return link?.href ? (
    <a href={link.href} target={link.target}>
      {text}
    </a>
  ) : (
    <span>{text}</span>
  );
}

export function Breadcrumb({
  homeText = "Home",
  homeLink,
  item1Text = "Page",
  item1Link,
  showItem2 = false,
  item2Text,
  item2Link,
  showItem3 = false,
  item3Text,
  item3Link,
  separator = "forward-slash",
  size = "breadcrumb",
  colour = "inherit",
  separatorSize = "small",
  separatorColour = "inherit",
  separatorWeight = 1.25,
  hover = "underline",
  layout = "standard",
  gapBefore = "standard",
  gapAfter = "standard",
  wrap = "wrap",
}: BreadcrumbProps) {
  const classic = layout === "classic";
  const gaps = classic || gapBefore !== "standard" || gapAfter !== "standard";
  const sized = typeSize(size);
  const glyph = separator !== "none" && (
    <Icon glyph={separator} size={separatorSize} weight={separatorWeight} />
  );
  const sepColour = colourValue(separatorColour, "separator");
  // The plain glyph is the default markup; it only gets a box when a setting needs one.
  const sep = gaps || sepColour ? (
    <span className="crumb-gap" style={gaps ? undefined : { margin: 0 }}>
      {glyph}
    </span>
  ) : (
    glyph
  );
  const style = {
    // Shadow root: the breadcrumb tag's family/weight come from its tag
    // variables (Size only swaps the size pair, as in v1).
    fontFamily: cssVar("font---family--tag--breadcrumb"),
    fontWeight: cssVar("font---weight--tag--breadcrumb"),
    fontSize: sized.fontSize,
    lineHeight: sized.lineHeight,
    letterSpacing: sized.letterSpacing,
    color: colourValue(colour, "text"),
    ...(sepColour && { "--bc-sep": sepColour }),
    ...(gaps && { "--bc-before": gapValue(gapBefore), "--bc-after": gapValue(gapAfter) }),
    ...(classic && { "--bc-fs": sized.fontSize, "--bc-lh": sized.lineHeight }),
  } as CSSProperties;
  const className = [
    "crumbs",
    hover === "none" && "crumbs-plain",
    wrap === "no-wrap" && "crumbs-nowrap",
    gaps && "crumbs-gaps",
  ]
    .filter(Boolean)
    .join(" ");
  const item = (text: ReactNode, link: BreadcrumbLink | undefined, first = false) =>
    classic ? (
      <span className="crumb">
        <span className="crumb-line">
          {!first && sep}
          <span className="crumb-text">
            <Crumb text={text} link={link} />
          </span>
        </span>
      </span>
    ) : (
      <>
        {!first && sep}
        <Crumb text={text} link={link} />
      </>
    );
  return (
    <nav className={className} aria-label="Breadcrumb" style={style}>
      <Css css={CRUMB_CSS} />
      {item(homeText, homeLink, true)}
      {item(item1Text, item1Link)}
      {showItem2 && item(item2Text, item2Link)}
      {showItem3 && item(item3Text, item3Link)}
    </nav>
  );
}
