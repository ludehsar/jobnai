"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { FormElement, split, type ElementProps } from "./form-element";

type Props = ElementProps & Omit<ComponentProps<"textarea">, "name" | "className">;

/** A text box that grows with its text. A list value shows as "a, b, c". */
export function TextAreaElement(props: Props) {
  const { element, controlClassName, control } = split(props);
  return (
    <FormElement {...element}>
      {(field, aria) => (
        <Textarea
          {...control}
          {...field}
          {...aria}
          value={Array.isArray(field.value) ? field.value.join(", ") : (field.value ?? "")}
          className={cn("min-h-24 bg-white px-3.5 py-2.5 md:text-[15px]", controlClassName)}
        />
      )}
    </FormElement>
  );
}
