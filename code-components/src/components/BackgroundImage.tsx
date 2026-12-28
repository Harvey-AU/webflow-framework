import type { CSSProperties, ReactNode } from "react";
import { tokenValue, type ColourOption } from "@/src/tokens";
import { realSrc, type ImageLoading } from "./Image";
import { Css } from "./Css";

/**
 * v3 Background Image — a cover image behind its content, with min heights
 * and an optional colour overlay. Padding, gutters and width stay with the
 * Container dropped inside.
 */
export const BG_ALIGN_OPTIONS = ["top", "center", "bottom"] as const;
export type BackgroundAlign = (typeof BG_ALIGN_OPTIONS)[number];

export const FOCAL_OPTIONS = ["center", "top", "bottom", "left", "right"] as const;
export type FocalOption = (typeof FOCAL_OPTIONS)[number];

export const OVERLAY_OPACITY_OPTIONS = ["10", "20", "30", "40", "50", "60", "70", "80", "90"] as const;
export type OverlayOpacity = (typeof OVERLAY_OPACITY_OPTIONS)[number];

export type OverlayColour = Exclude<ColourOption, "inherit" | "transparent"> | "none";

export type BackgroundImageProps = {
  /** 0 = no min height; the content sets the height. */
  minHeight?: number;
  /** Overrides minHeight below 767px; 0 = same as desktop. */
  minHeightMobile?: number;
  align?: BackgroundAlign;
  image?: { src: string; alt?: string };
  imageMobile?: { src: string; alt?: string };
  focal?: FocalOption;
  loading?: ImageLoading;
  overlay?: OverlayColour;
  overlayOpacity?: OverlayOpacity;
  children?: ReactNode;
};

const ALIGN: Record<BackgroundAlign, string> = {
  top: "flex-start",
  center: "center",
  bottom: "flex-end",
};

const BG_CSS = `
.bg {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: var(--bg-jc, center);
  width: 100%;
  min-height: var(--bg-mh, auto);
}
.bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--bg-pos, center);
  z-index: -2;
}
.bg-ov { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.bg-img-m { display: none; }
@media (max-width: 767px) {
  .bg { min-height: var(--bg-mh-m, var(--bg-mh, auto)); }
  .bg-img-d { display: none; }
  .bg-img-m { display: block; }
}
`;

export function BackgroundImage({
  minHeight = 480,
  minHeightMobile = 0,
  align = "center",
  image,
  imageMobile,
  focal = "center",
  loading = "lazy",
  overlay = "none",
  overlayOpacity = "50",
  children,
}: BackgroundImageProps) {
  const minH = minHeight > 0 ? `${minHeight}px` : "auto";
  const style = {
    "--bg-jc": ALIGN[align],
    "--bg-pos": focal,
    // Both always set: custom properties inherit into a nested Background Image.
    "--bg-mh": minH,
    "--bg-mh-m": minHeightMobile > 0 ? `${minHeightMobile}px` : minH,
  } as CSSProperties;
  const mobileSrc = realSrc(imageMobile);
  // React 18 only knows the lowercase attribute; its types don't list it.
  const load = { loading, ...(loading === "eager" && { fetchpriority: "high" }) };
  return (
    <div className="bg" style={style}>
      <Css css={BG_CSS} />
      {image?.src && (
        <img className={mobileSrc ? "bg-img bg-img-d" : "bg-img"} src={image.src} alt={image.alt ?? ""} {...load} />
      )}
      {mobileSrc && (
        <img className="bg-img bg-img-m" src={mobileSrc} alt={imageMobile?.alt ?? image?.alt ?? ""} {...load} />
      )}
      {overlay !== "none" && (
        <div
          className="bg-ov"
          aria-hidden="true"
          style={{ background: tokenValue("colour", overlay), opacity: Number(overlayOpacity) / 100 }}
        />
      )}
      {children}
    </div>
  );
}
