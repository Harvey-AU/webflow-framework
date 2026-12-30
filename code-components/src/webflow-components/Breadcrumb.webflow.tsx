import { declareComponent } from "@webflow/react";
import { props } from "@webflow/data-types";
import { HiddenPlaceholder } from "./HiddenPlaceholder";
import {
  Breadcrumb,
  BREADCRUMB_COLOUR_OPTIONS,
  BREADCRUMB_GAP_OPTIONS,
  BREADCRUMB_HOVER_OPTIONS,
  BREADCRUMB_LAYOUT_OPTIONS,
  BREADCRUMB_WRAP_OPTIONS,
  type BreadcrumbProps,
} from "@/src/components/Breadcrumb";
import { ICON_SIZE_OPTIONS } from "@/src/components/Icon";
import { GLYPH_NAMES } from "@/src/icons/glyphs";
import { typeSizeOptions } from "@/src/tokens";

function DeclaredBreadcrumb({ show = true, ...rest }: BreadcrumbProps & { show?: boolean }) {
  if (!show) return <HiddenPlaceholder />;
  return <Breadcrumb {...rest} />;
}

export default declareComponent(DeclaredBreadcrumb, {
  name: "Breadcrumb | Library",
  description:
    "Breadcrumb trail — Home plus up to three items with slash separators, sized by the site's breadcrumb variables.",
  group: "Harvey v3",
  props: {
    show: props.Visibility({ name: "Show", defaultValue: true }),
    separator: props.Variant({
      name: "Separator",
      group: "Style",
      options: ["none", ...GLYPH_NAMES],
      defaultValue: "forward-slash",
      tooltip: "Glyph between items. None removes it.",
    }),
    size: props.Variant({
      name: "Size",
      group: "Style",
      options: typeSizeOptions(),
      defaultValue: "breadcrumb",
    }),
    colour: props.Variant({
      name: "Colour",
      group: "Style",
      options: [...BREADCRUMB_COLOUR_OPTIONS],
      defaultValue: "inherit",
      tooltip: "Breadcrumb uses the site's breadcrumb text colour variable.",
    }),
    hover: props.Variant({
      name: "Hover",
      group: "Style",
      options: [...BREADCRUMB_HOVER_OPTIONS],
      defaultValue: "underline",
      tooltip: "None is the old library's hover.",
    }),
    separatorSize: props.Variant({
      name: "Separator size",
      group: "Style",
      options: [...ICON_SIZE_OPTIONS],
      defaultValue: "small",
      tooltip: "Follows the breadcrumb text size, or normal text size in the classic layout. Site uses the site's own icon height and width.",
    }),
    separatorColour: props.Variant({
      name: "Separator colour",
      group: "Style",
      options: [...BREADCRUMB_COLOUR_OPTIONS],
      defaultValue: "inherit",
      tooltip: "Inherit follows Colour. Breadcrumb uses the site's breadcrumb separator colour variable.",
    }),
    separatorWeight: props.Number({
      name: "Separator weight",
      group: "Style",
      defaultValue: 1.25,
      min: 0,
      max: 3,
      decimals: 2,
      tooltip: "Stroke thickness. 0 = as drawn, like the old library. No effect on filled glyphs.",
    }),
    layout: props.Variant({
      name: "Layout",
      group: "Layout",
      options: [...BREADCRUMB_LAYOUT_OPTIONS],
      defaultValue: "standard",
      tooltip: "Classic is the old library's build: each item is as tall as a line of normal text.",
    }),
    gapBefore: props.Variant({
      name: "Gap before separator",
      group: "Layout",
      options: [...BREADCRUMB_GAP_OPTIONS],
      defaultValue: "standard",
      tooltip: "Standard is half the text size. Breadcrumb uses the site's breadcrumb padding variable, the rest are padding sizes.",
    }),
    gapAfter: props.Variant({
      name: "Gap after separator",
      group: "Layout",
      options: [...BREADCRUMB_GAP_OPTIONS],
      defaultValue: "standard",
      tooltip: "Same options as the gap before.",
    }),
    wrap: props.Variant({
      name: "Wrap",
      group: "Layout",
      options: [...BREADCRUMB_WRAP_OPTIONS],
      defaultValue: "wrap",
      tooltip: "Wrap moves items that don't fit to a new line. No-wrap keeps them on one row, like the old library.",
    }),
    homeText: props.TextNode({ name: "Text", group: "Home", defaultValue: "Home" }),
    homeLink: props.Link({ name: "Link", group: "Home" }),
    item1Text: props.TextNode({ name: "Text", group: "Item 1", defaultValue: "Page" }),
    item1Link: props.Link({ name: "Link", group: "Item 1" }),
    showItem2: props.Boolean({
      name: "Show",
      group: "Item 2",
      defaultValue: false,
      trueLabel: "Shown",
      falseLabel: "Hidden",
    }),
    item2Text: props.TextNode({ name: "Text", group: "Item 2", defaultValue: "Page" }),
    item2Link: props.Link({ name: "Link", group: "Item 2" }),
    showItem3: props.Boolean({
      name: "Show",
      group: "Item 3",
      defaultValue: false,
      trueLabel: "Shown",
      falseLabel: "Hidden",
    }),
    item3Text: props.TextNode({ name: "Text", group: "Item 3", defaultValue: "Page" }),
    item3Link: props.Link({ name: "Link", group: "Item 3" }),
  },
});
