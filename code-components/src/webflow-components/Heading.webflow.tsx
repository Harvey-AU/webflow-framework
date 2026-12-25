import { declareComponent } from "@webflow/react";
import { props } from "@webflow/data-types";
import { HiddenPlaceholder } from "./HiddenPlaceholder";
import { Heading, type HeadingProps } from "@/src/components/Heading";
import { DECORATION_OPTIONS, MAX_LINES_OPTIONS } from "@/src/components/typography";
import { tokenOptions, typeSizeOptions } from "@/src/tokens";

function DeclaredHeading({ show = true, ...rest }: HeadingProps & { show?: boolean }) {
  if (!show) return <HiddenPlaceholder />;
  return <Heading {...rest} />;
}

export default declareComponent(DeclaredHeading, {
  name: "Heading | Library",
  description:
    "Heading block. Tag is SEO-only; Size styles independently (inherit = the tag's size from the site's variables). Font family comes from the site, not a prop.",
  group: "Harvey v3",
  props: {
    show: props.Visibility({ name: "Show", defaultValue: true }),
    size: props.Variant({
      name: "Size",
      group: "Style",
      options: ["inherit", ...typeSizeOptions()],
      defaultValue: "inherit",
    }),
    weight: props.Variant({
      name: "Weight",
      group: "Style",
      options: ["inherit", ...tokenOptions("weight")],
      defaultValue: "inherit",
    }),
    align: props.Variant({
      name: "Align",
      group: "Style",
      options: ["inherit", ...tokenOptions("textAlign")],
      defaultValue: "inherit",
    }),
    decoration: props.Variant({
      name: "Decoration",
      group: "Style",
      options: [...DECORATION_OPTIONS],
      defaultValue: "none",
    }),
    colour: props.Variant({
      name: "Colour",
      group: "Style",
      options: tokenOptions("colour"),
      defaultValue: "inherit",
      tooltip: "Inherit follows the Container's text colour. Any other choice wins over it.",
    }),
    maxLines: props.Variant({
      name: "Max lines",
      group: "Style",
      options: [...MAX_LINES_OPTIONS],
      defaultValue: "no-limit",
      tooltip:
        'Cuts the text after N lines with "…"; the full text stays in the page. Switch to no-limit to edit long copy on canvas.',
    }),
    text: props.TextNode({ name: "Text", group: "Content", defaultValue: "Heading" }),
    tag: props.Variant({
      name: "Tag",
      group: "Content",
      options: ["h1", "h2", "h3", "h4", "h5", "h6"],
      defaultValue: "h2",
      tooltip: "SEO/structure only — Size controls how it looks.",
    }),
  },
});
