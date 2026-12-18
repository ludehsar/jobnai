"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { FormElement, split, type ElementProps } from "./form-element";

type Props = ElementProps & Omit<ComponentProps<"input">, "name" | "className">;

/** `<InputElement name="fullName" label="Full name" autoComplete="name" />` */
export function InputElement(props: Props) {
  const { element, controlClassName, control } = split(props);
  return (
    <FormElement {...element}>
      {(field, aria) => (
        <Input
          {...control}
          {...field}
          {...aria}
          value={field.value ?? ""}
          className={cn("h-11 bg-white px-3.5 md:text-[15px]", controlClassName)}
        />
      )}
    </FormElement>
  );
}
