"use client";

import type { ComponentProps } from "react";
import { Switch } from "@/components/ui/switch";
import { FormElement, split, type ElementProps } from "./form-element";

type Props = ElementProps & Pick<ComponentProps<typeof Switch>, "disabled">;

/** A setting that is on or off, switched after its label: `<SwitchElement name="alerts" label="Email me new jobs" />` */
export function SwitchElement(props: Props) {
  const { element, controlClassName, control } = split(props);
  return (
    <FormElement {...element} layout="control-last">
      {(field, aria) => (
        <Switch
          {...control}
          {...aria}
          ref={field.ref}
          onBlur={field.onBlur}
          className={controlClassName}
          checked={field.value === true}
          onCheckedChange={field.onChange}
        />
      )}
    </FormElement>
  );
}
