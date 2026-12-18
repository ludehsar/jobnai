"use client";

import type { ComponentProps } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { FormElement, split, type ElementProps } from "./form-element";

type Props = ElementProps & Pick<ComponentProps<typeof Checkbox>, "disabled">;

/** A yes/no choice, ticked before its label: `<CheckboxElement name="visa" label="Needs a visa" />` */
export function CheckboxElement(props: Props) {
  const { element, controlClassName, control } = split(props);
  return (
    <FormElement {...element} layout="control-first">
      {(field, aria) => (
        <Checkbox
          {...control}
          {...aria}
          ref={field.ref}
          onBlur={field.onBlur}
          className={controlClassName}
          checked={field.value === true}
          onCheckedChange={(checked) => field.onChange(checked === true)}
        />
      )}
    </FormElement>
  );
}
