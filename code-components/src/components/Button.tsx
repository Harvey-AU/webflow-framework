import type { CSSProperties, ReactNode } from "react";
import { cssVar, tokenValue, typeSize, type CornersOption, type TypeSizeOption } from "@/src/tokens";
import { Css } from "./Css";
import { Icon } from "./Icon";
import type { GlyphName } from "@/src/icons/glyphs";

/**
 * v3 Button — link with a label and optional icon, coloured by the semantic
 * button layer. Colour semantics VERIFIED against the v2 stylesheet
 * (playground embed, 2026-09-14):
 * - every style family carries a 1px border (filled ones in the bg colour),
 *   so outline↔fill hovers never shift layout;
 * - colour-N fills, hover swaps to the hover pair;
 * - outline-N is transparent with bg-coloured ink/border, fills on hover;
 * - outline-no-fill-N never fills — hover shifts ink/border to hover-bg;
 * - hover-N starts in the hover pair and swaps back on hover;
 * - text-N has no border and NO side padding; hover shifts ink to hover-bg;
 * - text-alt-N is v1's "Text N": ink in the pair's text colour, hover in its
 *   background colour, side padding from Size.
 *
 * Settings that reproduce v1 are opt-in; the defaults render v3's own button,
 * because sites built in v3 (CAF) rely on them. For an exact v1 clone: Layout
 * classic, Hover swap, Icon size site (site-paragraph when Text size is set),
 * Icon weight 0, and the text/icon offsets and line height the site's v1
 * custom CSS uses.
 */
export const BUTTON_SIZE_OPTIONS = [
  "standard",
  "xshort-narrow",
  "short-narrow",
  "short",
  "wider",
  "no-side-padding",
  "no-padding",
  "short-classic",
  "wider-classic",
] as const;
export type ButtonSize = (typeof BUTTON_SIZE_OPTIONS)[number];

export const BUTTON_WEIGHT_OPTIONS = ["inherit", "normal", "medium", "semibold", "bold"] as const;
export type ButtonWeight = (typeof BUTTON_WEIGHT_OPTIONS)[number];

export const BUTTON_LAYOUT_OPTIONS = ["standard", "classic"] as const;
export type ButtonLayout = (typeof BUTTON_LAYOUT_OPTIONS)[number];

export const BUTTON_HOVER_OPTIONS = ["standard", "swap"] as const;
export type ButtonHover = (typeof BUTTON_HOVER_OPTIONS)[number];

export const BUTTON_ICON_SIZE_OPTIONS = ["standard", "site", "site-paragraph"] as const;
export type ButtonIconSize = (typeof BUTTON_ICON_SIZE_OPTIONS)[number];

/* Paddings from the site's Sizing Button variables (site's own --_ set first,
   library-namespaced copy as fallback). Verified on the Component Library and
   CAF variable panels 2026-09-20: standard / wide / short-narrow /
   xshort-narrow. Short/padding-* variables were added by the user 2026-09-20;
   sites that predate them fall back to the composite (short-narrow vertical +
   standard horizontal, the v2 behaviour). no-side-padding composes; no-padding
   is literal 0. The -classic sizes are v1's Short and Wider, which used the
   general padding tokens rather than the button variables. */
const sp = (group: string, side: "top-bottom" | "left-right") =>
  cssVar(`sizing-button---${group}--padding-${side}`);

export const SIZE_PADDING: Record<ButtonSize, string> = {
  standard: `${sp("standard", "top-bottom")} ${sp("standard", "left-right")}`,
  "xshort-narrow": `${sp("xshort-narrow", "top-bottom")} ${sp("xshort-narrow", "left-right")}`,
  "short-narrow": `${sp("short-narrow", "top-bottom")} ${sp("short-narrow", "left-right")}`,
  short: `${cssVar("sizing-button---short--padding-top-bottom", sp("short-narrow", "top-bottom"))} ${cssVar("sizing-button---short--padding-left-right", sp("standard", "left-right"))}`,
  wider: `${sp("wide", "top-bottom")} ${sp("wide", "left-right")}`,
  "no-side-padding": `${sp("standard", "top-bottom")} 0`,
  "no-padding": "0",
  "short-classic": `${tokenValue("padding", "xxsmall")} ${sp("standard", "left-right")}`,
  "wider-classic": `${sp("standard", "top-bottom")} ${tokenValue("padding", "medium")}`,
};

/* The 54-option colour vocabulary, generated so it can't drift. */
const N10 = Array.from({ length: 10 }, (_, i) => i + 1);
export const BUTTON_COLOUR_OPTIONS = [
  "standard",
  ...N10.map((n) => `colour-${n}`),
  ...N10.map((n) => `outline-${n}`),
  ...[1, 2, 3].map((n) => `outline-no-fill-${n}`),
  ...N10.map((n) => `hover-${n}`),
  ...N10.map((n) => `text-${n}`),
  ...N10.map((n) => `text-alt-${n}`),
];
export type ButtonColour = string;

const sb = (group: string, key: string) =>
  cssVar(`colour-semantic-button---${group}--${key}`);

/** Colour option → the group's four custom properties (v2's --btn-* set). */
export function buttonColourVars(option: string): Record<string, string> {
  const m = option.match(/(\d+)$/);
  const group = option === "standard" || !m ? "standard" : `button-${m[1]}`;
  return {
    "--btn-bg": sb(group, "background"),
    "--btn-fg": sb(group, "text"),
    "--btn-hbg": sb(group, "hover-background"),
    "--btn-hfg": sb(group, "hover-text"),
  };
}

/** Colour option → its style-family class. */
export function buttonFamilyClass(option: string): string {
  if (option.includes("no-fill")) return "btn-nofill";
  if (option.startsWith("outline-")) return "btn-outline";
  if (option.startsWith("hover-")) return "btn-hstart";
  if (option.startsWith("text-alt-")) return "btn-text-alt";
  if (option.startsWith("text-")) return "btn-text";
  return "btn-fill"; // standard + colour-N
}

/* Label typography is the p tag's variables — in the old library the label was
   paragraph-styled text, and the shadow root gets no typography from the
   site's cascade. */
const P_TYPE = typeSize("p");
const LABEL_TYPE = `
  font-family: ${cssVar("font---family--tag--p")};
  font-size: var(--btn-fs, ${P_TYPE.fontSize});
  line-height: var(--btn-lh, ${P_TYPE.lineHeight});
  letter-spacing: var(--btn-ls, ${P_TYPE.letterSpacing});
  font-weight: var(--btn-fw, ${cssVar("font---weight--tag--p")});`;

/* Colour families sit on the painted element: the link itself in the standard
   layout, the inner box (.btn-b) in the classic one. */
const PAINT_CSS = `
.btn-fill { background: var(--btn-bg); color: var(--btn-fg); border: 1px solid var(--btn-bg); }
.btn-outline, .btn-nofill { background: transparent; color: var(--btn-bg); border: 1px solid var(--btn-bg); }
.btn-hstart { background: var(--btn-hbg); color: var(--btn-hfg); border: 1px solid var(--btn-hbg); }
.btn-text { background: transparent; color: var(--btn-bg); border: none; padding-left: 0; padding-right: 0; }
.btn-text-alt { background: transparent; color: var(--btn-fg); border: none; }
`;

const HOVER_CSS = `
.btn, .btn-b { transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease; }
.btn-fill:hover { background: var(--btn-hbg); color: var(--btn-hfg); border-color: var(--btn-hbg); }
.btn-outline:hover { background: var(--btn-bg); color: var(--btn-fg); }
.btn-nofill:hover { color: var(--btn-hbg); border-color: var(--btn-hbg); }
.btn-hstart:hover { background: var(--btn-bg); color: var(--btn-fg); border-color: var(--btn-bg); }
.btn-text:hover { color: var(--btn-hbg); }
.btn-text-alt:hover { color: var(--btn-bg); }
/* Hover: swap is v1's filled hover — the pair trades places, border stays. */
.btn-fill.btn-swap:hover { background: var(--btn-fg); color: var(--btn-bg); border-color: var(--btn-bg); }
/* Page CSS can't reach into the shadow root, so the keyboard focus ring
   lives here (v1 framework's focus style, ported). */
a:focus-visible { outline: 0.125rem solid currentColor; outline-offset: 0.125rem; }
`;

/* Resting rules shared with Tag (which has no hover states). */
export const BUTTON_RESTING_CSS = `
.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--btn-gap);
  width: fit-content;
  text-decoration: none;
  border-radius: var(--btn-r);
  padding: var(--btn-p);${LABEL_TYPE}
}
${PAINT_CSS}`;

const BUTTON_CSS = `
${BUTTON_RESTING_CSS}
.btn { cursor: pointer; }
.btn-ip { display: inline-flex; font-size: ${P_TYPE.fontSize}; }
${HOVER_CSS}`;

/* Classic layout: v1's markup, because v1's geometry comes from it. .btn-b
   carries colour and padding, so a link stretched or shrunk by its parent
   behaves as v1's did. .btn-l keeps the page's inherited font as its line
   strut, .btn-w is middle-aligned on that line, and the icon is inline after
   the last word, so it follows the text when the label wraps. .btn-ip drops
   the label's Text size, because v1's icon box is always a plain paragraph.
   The link's own colour only shows in its focus ring. */
const CLASSIC_CSS = `
.btn-classic {
  color: inherit;
  display: inline-block;
  vertical-align: top;
  width: fit-content;
  text-decoration: none;
  border-radius: var(--btn-r);
  cursor: pointer;
}
.btn-b { display: flow-root; box-sizing: border-box; border-radius: var(--btn-r); padding: var(--btn-p); }
.btn-l { display: block; }
.btn-w { vertical-align: middle; }
.btn-t {${LABEL_TYPE}
}
.btn-i { display: inline-block; }
.btn-ip { --btn-fs: initial; --btn-lh: initial; --btn-ls: initial; }
.btn-i-before .icn { margin-right: var(--btn-gap); }
.btn-i-after .icn { margin-left: var(--btn-gap); }
${PAINT_CSS}${HOVER_CSS}`;

export type IconChoice = GlyphName | "none";

export type ButtonProps = {
  text?: ReactNode;
  link?: { href: string; target?: string };
  colour?: ButtonColour;
  size?: ButtonSize;
  textSize?: TypeSizeOption | "inherit";
  weight?: ButtonWeight;
  corners?: CornersOption;
  hover?: ButtonHover;
  layout?: ButtonLayout;
  /** Classic layout: vertical shift of the label in rem; 0 = none. */
  textOffset?: number;
  /** Classic layout: line-height of the link around the label; 0 = inherit. */
  lineHeight?: number;
  icon?: IconChoice;
  iconBefore?: IconChoice;
  iconSize?: ButtonIconSize;
  /** Icon stroke; 0 keeps each glyph's drawn stroke. */
  iconWeight?: number;
  /** Vertical shift of the icons in em; 0 = none. */
  iconOffset?: number;
};

export function Button({
  text = "Button",
  link,
  colour = "standard",
  size = "standard",
  textSize = "inherit",
  weight = "inherit",
  corners = "button",
  hover = "standard",
  layout = "standard",
  textOffset = 0,
  lineHeight = 0,
  icon = "none",
  iconBefore = "none",
  iconSize = "standard",
  iconWeight = 1.25,
  iconOffset = 0,
}: ButtonProps) {
  const type = textSize === "inherit" ? undefined : typeSize(textSize);
  const classic = layout === "classic";
  const style = {
    ...buttonColourVars(colour),
    "--btn-p": SIZE_PADDING[size],
    ...(type && { "--btn-fs": type.fontSize, "--btn-lh": type.lineHeight, "--btn-ls": type.letterSpacing }),
    "--btn-fw": weight === "inherit" ? cssVar("font---weight--tag--p") : tokenValue("weight", weight),
    "--btn-r": tokenValue("corners", corners),
    "--btn-gap": cssVar("sizing-spacer-gap---gap--icon-base"),
    ...(classic && lineHeight > 0 && { lineHeight }),
  } as CSSProperties;
  const paint = `${buttonFamilyClass(colour)}${hover === "swap" ? " btn-swap" : ""}`;
  const paragraphIcon = iconSize === "site-paragraph";
  const iconProps = {
    size: iconSize === "standard" ? "inherit" : "site",
    weight: iconWeight,
    offset: iconOffset,
  } as const;
  const before = iconBefore !== "none" && <Icon glyph={iconBefore} {...iconProps} />;
  const after = icon !== "none" && <Icon glyph={icon} {...iconProps} />;
  const iconBox = `btn-t btn-i${paragraphIcon ? " btn-ip" : ""}`;
  return (
    <a
      className={classic ? "btn-classic" : `btn ${paint}`}
      href={link?.href ?? "#"}
      target={link?.target}
      style={style}
    >
      {classic ? (
        <>
          <Css css={CLASSIC_CSS} />
          <span className={`btn-b ${paint}`}>
            <span className="btn-l" style={textOffset !== 0 ? { marginTop: `${textOffset}rem` } : undefined}>
              <span className="btn-w">
                {before && <span className={`${iconBox} btn-i-before`}>{before}</span>}
                <span className="btn-t">{text}</span>
                {after && <span className={`${iconBox} btn-i-after`}>{after}</span>}
              </span>
            </span>
          </span>
        </>
      ) : (
        <>
          <Css css={BUTTON_CSS} />
          {before && paragraphIcon ? <span className="btn-ip">{before}</span> : before}
          <span>{text}</span>
          {after && paragraphIcon ? <span className="btn-ip">{after}</span> : after}
        </>
      )}
    </a>
  );
}
