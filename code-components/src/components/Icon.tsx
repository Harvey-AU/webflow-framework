import type { CSSProperties } from "react";
import { CUSTOM_GLYPHS, GLYPHS, type GlyphName } from "@/src/icons/glyphs";
import { tokenValue, type ColourOption } from "@/src/tokens";
import { Css } from "./Css";

/**
 * v3 Icon — inline SVG glyphs extracted from the v1 masks (all 49; names are
 * the stable API). Most glyphs are stroke-based, so Weight overrides
 * stroke-width; the fill-only ones (triangles, dot, plus, quote, the content
 * icons…) ignore it, as documented in glyphs.ts. Weight 0 keeps the stroke
 * each glyph was drawn with (1 or 1.25), as the v1 masks do.
 *
 * Sizes are em-based so icons track the surrounding text; `inherit` is 1.35em.
 * `site` is v1's box: the framework's `--icon_element-height` and
 * `--icon_<glyph>-width` on :root reach into the shadow root, so the site's
 * own overrides apply.
 *
 * custom-1…5 are v1's per-site icons: the site defines `--icon_custom-N` (and
 * optionally `-width` / `-colour`) on :root, and they render as v1's mask.
 */
export const ICON_SIZE_OPTIONS = ["inherit", "small", "medium", "large", "xlarge", "site"] as const;
export type IconSize = (typeof ICON_SIZE_OPTIONS)[number];

const SIZES: Record<IconSize, string> = {
  inherit: "1.35em",
  small: "1em",
  medium: "1.5em",
  large: "2em",
  xlarge: "3em",
  site: "var(--icon_element-height, 1.35em)",
};

export type IconProps = {
  glyph?: GlyphName;
  size?: IconSize;
  colour?: ColourOption;
  /** stroke-width override; 0 keeps the glyph's drawn stroke */
  weight?: number;
  /** Vertical shift in em (v1's icon margin-top); 0 = none. */
  offset?: number;
};

const ICON_CSS = `
.icn { display: inline-block; height: var(--icn-h); vertical-align: middle; line-height: 0; }
.icn svg { height: 100%; display: inline; }
.icn:not(.icn-box) svg { width: auto; }
.icn-sw svg * { stroke-width: var(--icn-sw); }
.icn-box { width: var(--icn-w); }
.icn-box svg { width: 100%; }
.icn-mask { background-color: currentColor; mask: var(--icn-mask) no-repeat 0 0 / contain; -webkit-mask: var(--icn-mask) no-repeat 0 0 / contain; }
`;

export function Icon({
  glyph = "arrow-stem-right",
  size = "inherit",
  colour = "inherit",
  weight = 1.25,
  offset = 0,
}: IconProps) {
  const custom = (CUSTOM_GLYPHS as readonly string[]).includes(glyph);
  const svg = custom ? undefined : GLYPHS[glyph as keyof typeof GLYPHS]?.svg;
  if (!custom && !svg) return null;
  const boxed = custom || size === "site";
  const style = {
    "--icn-h": SIZES[size],
    ...(weight > 0 && { "--icn-sw": String(weight) }),
    ...(boxed && {
      "--icn-w": size === "site" ? `var(--icon_${glyph}-width, var(--icon-width, ${SIZES.site}))` : SIZES[size],
    }),
    ...(custom && { "--icn-mask": `var(--icon_${glyph})` }),
    ...(offset !== 0 && { marginTop: `${offset}em` }),
    color: tokenValue("colour", colour) ?? (boxed ? `var(--icon_${glyph}-colour, currentColor)` : undefined),
  } as CSSProperties;
  const className = ["icn", weight > 0 && "icn-sw", boxed && "icn-box", custom && "icn-mask"].filter(Boolean).join(" ");
  if (!svg) {
    return (
      // Css goes inside: the Designer draws a 75px box around an empty root child.
      <span className={className} style={style} aria-hidden="true">
        <Css css={ICON_CSS} />
      </span>
    );
  }
  return (
    <>
      <Css css={ICON_CSS} />
      {/* Safe innerHTML: svg is static build-time output of
          scripts/extract-icons.mjs from our own repo — glyph is a keyof
          union, so no runtime/user content can ever reach this sink. */}
      <span className={className} style={style} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
    </>
  );
}
