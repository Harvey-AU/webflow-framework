import { declareComponent } from "@webflow/react";
import { props } from "@webflow/data-types";
import { HiddenPlaceholder } from "./HiddenPlaceholder";
import {
  BackgroundImage,
  BG_ALIGN_OPTIONS,
  FOCAL_OPTIONS,
  OVERLAY_OPACITY_OPTIONS,
  type BackgroundImageProps,
} from "@/src/components/BackgroundImage";
import { tokenOptions } from "@/src/tokens";

function DeclaredBackgroundImage({ show = true, ...rest }: BackgroundImageProps & { show?: boolean }) {
  if (!show) return <HiddenPlaceholder />;
  return <BackgroundImage {...rest} />;
}

const OVERLAY_COLOURS = tokenOptions("colour").filter((c) => c !== "inherit" && c !== "transparent");

export default declareComponent(DeclaredBackgroundImage, {
  name: "Background Image | Library",
  description:
    "Cover image behind its content, with min heights and an optional colour overlay. Drop a Container inside for padding, gutters and width.",
  group: "Harvey v3",
  props: {
    show: props.Visibility({ name: "Show", defaultValue: true }),
    minHeight: props.Number({
      name: "Min height px",
      group: "Layout",
      defaultValue: 480,
      min: 0,
      max: 2000,
      decimals: 0,
      tooltip: "0 = no min height; the content sets the height.",
    }),
    minHeightMobile: props.Number({
      name: "Mobile min height px",
      group: "Layout",
      defaultValue: 0,
      min: 0,
      max: 2000,
      decimals: 0,
      tooltip: "Overrides Min height px below 767px. 0 = same as desktop.",
    }),
    align: props.Variant({
      name: "Content align",
      group: "Layout",
      options: [...BG_ALIGN_OPTIONS],
      defaultValue: "center",
      tooltip: "Where the content sits vertically when the min height leaves spare space.",
    }),
    image: props.Image({ name: "Image", group: "Image" }),
    imageMobile: props.Image({
      name: "Image mobile",
      group: "Image",
      tooltip: "Optional different asset below 767px. Empty = the main image everywhere.",
    }),
    focal: props.Variant({
      name: "Focal point",
      group: "Image",
      options: [...FOCAL_OPTIONS],
      defaultValue: "center",
      tooltip: "Which part of the image stays in view when cover crops it.",
    }),
    loading: props.Variant({
      name: "Loading",
      group: "Image",
      options: ["lazy", "eager"],
      defaultValue: "lazy",
      tooltip: "Eager for above-the-fold heroes — also gives the image high fetch priority.",
    }),
    overlay: props.Variant({
      name: "Overlay colour",
      group: "Image",
      options: ["none", ...OVERLAY_COLOURS],
      defaultValue: "none",
      tooltip: "A colour layer over the image so text on top stays readable.",
    }),
    overlayOpacity: props.Variant({
      name: "Overlay opacity",
      group: "Image",
      options: [...OVERLAY_OPACITY_OPTIONS],
      defaultValue: "50",
      tooltip: "Percent. Only applies when an overlay colour is set.",
    }),
    children: props.Slot({ name: "Content" }),
  },
});
