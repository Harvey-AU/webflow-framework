import { declareComponent } from "@webflow/react";
import { props } from "@webflow/data-types";
import { HiddenPlaceholder } from "./HiddenPlaceholder";
import { Stack, type StackProps } from "@/src/components/Stack";
import { tokenOptions } from "@/src/tokens";

function DeclaredStack({ show = true, ...rest }: StackProps & { show?: boolean }) {
  if (!show) return <HiddenPlaceholder />;
  return <Stack {...rest} />;
}

export default declareComponent(DeclaredStack, {
  name: "Stack | Library",
  description:
    "Vertical column of blocks. Space children with Spacer blocks so spacing stays visible in the tree. Alignment sets the children's horizontal alignment.",
  group: "Harvey v3",
  props: {
    show: props.Visibility({ name: "Show", defaultValue: true }),
    alignment: props.Variant({
      name: "Alignment",
      options: tokenOptions("alignment"),
      defaultValue: "stretch",
    }),
    maxWidth: props.Variant({
      name: "Max width",
      options: tokenOptions("maxWidth"),
      defaultValue: "none",
      tooltip: "Caps the stack's width using the site's max-width variables. None = no cap.",
    }),
    children: props.Slot({ name: "Content" }),
  },
});
