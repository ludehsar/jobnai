"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { FormElement, split, type ElementProps } from "./form-element";

type Option = string | { value: string; label: string };
type Props = ElementProps &
  Omit<ComponentProps<"select">, "name" | "className" | "size"> & {
    options: readonly Option[];
    /** A first, empty choice, such as "Any country" */
    placeholder?: string;
  };

/** `<SelectElement name="country" label="Country" options={COUNTRIES} placeholder="Any country" />` */
export function SelectElement({ options, placeholder, ...props }: Props) {
  const { element, controlClassName, control } = split(props);
  return (
    <FormElement {...element}>
      {(field, aria) => (
        <NativeSelect
          {...control}
          {...field}
          {...aria}
          value={field.value ?? ""}
          size="lg"
          className={cn("w-full", controlClassName)}
        >
          {placeholder !== undefined && <NativeSelectOption value="">{placeholder}</NativeSelectOption>}
          {options.map((option) => {
            const { value, label } = typeof option === "string" ? { value: option, label: option } : option;
            return (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            );
          })}
        </NativeSelect>
      )}
    </FormElement>
  );
}
