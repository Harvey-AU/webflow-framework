import { declareComponent } from "@webflow/react";
import { props } from "@webflow/data-types";
import { HiddenPlaceholder } from "./HiddenPlaceholder";
import {
  Button,
  BUTTON_COLOUR_OPTIONS,
  BUTTON_HOVER_OPTIONS,
  BUTTON_ICON_SIZE_OPTIONS,
  BUTTON_LAYOUT_OPTIONS,
  BUTTON_SIZE_OPTIONS,
  BUTTON_WEIGHT_OPTIONS,
  type ButtonProps,
} from "@/src/components/Button";
import { GLYPH_NAMES } from "@/src/icons/glyphs";
import { tokenOptions, typeSizeOptions } from "@/src/tokens";

function DeclaredButton({ show = true, ...rest }: ButtonProps & { show?: boolean }) {
  if (!show) return <HiddenPlaceholder />;
  return <Button {...rest} />;
}

export default declareComponent(DeclaredButton, {
  name: "Button | Library",
  description:
    "Button — link with a label and optional icon, coloured by the site's semantic button variables. Hover states come with the colour choice.",
  group: "Harvey v3",
  props: {
    show: props.Visibility({ name: "Show", defaultValue: true }),
    colour: props.Variant({
      name: "Colour",
      group: "Style",
      options: BUTTON_COLOUR_OPTIONS,
      defaultValue: "standard",
      tooltip:
        "colour-N filled · outline-N outlined · outline-no-fill-N never fills · hover-N starts in hover colours · text-N text only · text-alt-N text only in the pair's text colour (the old library's Text N).",
    }),
    size: props.Variant({
      name: "Size",
      group: "Style",
      options: [...BUTTON_SIZE_OPTIONS],
      defaultValue: "standard",
      tooltip: "short-classic and wider-classic are the old library's Short and Wider.",
    }),
    textSize: props.Variant({
      name: "Text size",
      group: "Style",
      options: ["inherit", ...typeSizeOptions()],
      defaultValue: "inherit",
      tooltip: "Inherit uses the site's paragraph size.",
    }),
    weight: props.Variant({
      name: "Weight",
      group: "Style",
      options: [...BUTTON_WEIGHT_OPTIONS],
      defaultValue: "inherit",
      tooltip: "Inherit uses the site's paragraph weight (the usual button look). Normal = regular.",
    }),
    corners: props.Variant({
      name: "Corners",
      group: "Style",
      options: tokenOptions("corners"),
      defaultValue: "button",
      tooltip:
        "For a pill use full — the button token is square on the library. The old library's Circle is full here.",
    }),
    hover: props.Variant({
      name: "Hover",
      group: "Style",
      options: [...BUTTON_HOVER_OPTIONS],
      defaultValue: "standard",
      tooltip:
        "Filled buttons only. Standard uses the site's hover colours. Swap trades the text and background colours, as the old library does.",
    }),
    layout: props.Variant({
      name: "Layout",
      group: "Layout",
      options: [...BUTTON_LAYOUT_OPTIONS],
      defaultValue: "standard",
      tooltip:
        "Standard centres the text and icon in a row. Classic is the old library's build: the icon is part of the text line and wraps with it.",
    }),
    textOffset: props.Number({
      name: "Text offset rem",
      group: "Layout",
      defaultValue: 0,
      min: -2,
      max: 2,
      decimals: 3,
      tooltip: "Classic layout only. Moves the text up (minus) or down.",
    }),
    lineHeight: props.Number({
      name: "Line height",
      group: "Layout",
      defaultValue: 0,
      min: 0,
      max: 3,
      decimals: 2,
      tooltip: "Classic layout only. Line height of the link around the text. 0 = inherit from the page.",
    }),
    text: props.TextNode({ name: "Text", group: "Content", defaultValue: "Button" }),
    link: props.Link({ name: "Link", group: "Content" }),
    icon: props.Variant({
      name: "Glyph",
      group: "Icon",
      options: ["none", ...GLYPH_NAMES],
      defaultValue: "none",
      tooltip: "None hides the icon. CAF's usual glyph is arrow-stem-up-right.",
    }),
    iconBefore: props.Variant({
      name: "Before text",
      group: "Icon",
      options: ["none", ...GLYPH_NAMES],
      defaultValue: "none",
      tooltip: "Glyph before the text. None hides it.",
    }),
    iconSize: props.Variant({
      name: "Icon size",
      group: "Icon",
      options: [...BUTTON_ICON_SIZE_OPTIONS],
      defaultValue: "standard",
      tooltip:
        "Standard = 1.35em. Site uses the site's own icon height and width, as the old library does. Site-paragraph is the same but ignores Text size: use it for old small buttons.",
    }),
    iconWeight: props.Number({
      name: "Icon weight",
      group: "Icon",
      defaultValue: 1.25,
      min: 0,
      max: 3,
      decimals: 2,
      tooltip: "Stroke thickness. 0 = as drawn, like the old library. No effect on filled glyphs.",
    }),
    iconOffset: props.Number({
      name: "Icon offset em",
      group: "Icon",
      defaultValue: 0,
      min: -2,
      max: 2,
      decimals: 3,
      tooltip: "Moves the icons up (minus) or down.",
    }),
  },
});
