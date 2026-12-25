import { declareComponent } from "@webflow/react";
import { props } from "@webflow/data-types";
import { HiddenPlaceholder } from "./HiddenPlaceholder";
import {
  Flex,
  FLEX_GAP_MOBILE_OPTIONS,
  FLEX_GAP_OPTIONS,
  JUSTIFY_OPTIONS,
  type FlexProps,
} from "@/src/components/Flex";

function DeclaredFlex({ show = true, ...rest }: FlexProps & { show?: boolean }) {
  if (!show) return <HiddenPlaceholder />;
  return <Flex {...rest} />;
}

const DIRECTIONS = ["row", "column"] as const;

export default declareComponent(DeclaredFlex, {
  name: "Flex | Library",
  description:
    "Row or column group for buttons, tags and similar. Rows centre items, columns stretch them; wrapping is off unless turned on.",
  group: "Harvey v3",
  props: {
    show: props.Visibility({ name: "Show", defaultValue: true }),
    direction: props.Variant({
      name: "Direction",
      group: "Layout",
      options: [...DIRECTIONS],
      defaultValue: "row",
    }),
    directionMobileL: props.Variant({
      name: "Direction mobile L",
      group: "Layout",
      options: ["inherit", ...DIRECTIONS],
      defaultValue: "inherit",
      tooltip: "Applies 767px and below — e.g. stack a button row on mobile.",
    }),
    gap: props.Variant({
      name: "Gap",
      group: "Layout",
      options: [...FLEX_GAP_OPTIONS],
      defaultValue: "small",
      tooltip:
        "The spacer options use the spacer scale. space-between here is the old way — use Justify instead. It will be removed.",
    }),
    gapMobileL: props.Variant({
      name: "Gap mobile L",
      group: "Layout",
      options: [...FLEX_GAP_MOBILE_OPTIONS],
      defaultValue: "inherit",
      tooltip: "Applies 767px and below. The spacer options use the spacer scale.",
    }),
    justify: props.Variant({
      name: "Justify",
      group: "Layout",
      options: [...JUSTIFY_OPTIONS],
      defaultValue: "start",
      tooltip:
        "Distributes items along the direction — across in a row, down in a column. Gap stays the minimum space between items.",
    }),
    wrap: props.Variant({
      name: "Wrap",
      group: "Layout",
      options: ["no-wrap", "wrap"],
      defaultValue: "no-wrap",
      tooltip: "Wrap lets a long row break onto new lines (tag clouds, logo strips).",
    }),
    children: props.Slot({ name: "Content" }),
  },
});
