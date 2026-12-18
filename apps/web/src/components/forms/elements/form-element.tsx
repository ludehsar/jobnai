"use client";

import type { ReactNode } from "react";
import { Controller, useFormContext, type ControllerRenderProps } from "react-hook-form";
import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

/** The props every element takes. Anything else goes to the control itself. */
export type ElementProps = {
  /** The field's path in the form, like "fullName" or "entries.0.title" */
  name: string;
  label?: ReactNode;
  description?: ReactNode;
  /** Adds "(Optional)" after the label */
  isOptional?: boolean;
  /** Keeps the label for screen readers only */
  hideLabel?: boolean;
  /** Classes for the whole field, such as `sm:col-span-2` */
  className?: string;
  /** Classes for the control, when it must look different from the usual */
  controlClassName?: string;
};

export type ControlProps = { id: string; "aria-invalid": boolean; "aria-describedby": string };

/** Pulls the element's props out, leaving the ones meant for the control. */
export function split<T extends ElementProps>(props: T) {
  const { name, label, description, isOptional, hideLabel, className, controlClassName, ...control } = props;
  return { element: { name, label, description, isOptional, hideLabel, className }, controlClassName, control };
}

/**
 * Connects a control to the form, with its label, description and error around it:
 * above it, or beside it for checkboxes and switches. Every …Element is built on this.
 */
export function FormElement({
  name, label, description, isOptional, hideLabel, className, layout = "stacked", children,
}: Omit<ElementProps, "controlClassName"> & {
  layout?: "stacked" | "control-first" | "control-last";
  children: (field: ControllerRenderProps, control: ControlProps) => ReactNode;
}) {
  const { control } = useFormContext();
  const id = name.replaceAll(".", "-");

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const input = children(field, {
          id,
          "aria-invalid": fieldState.invalid,
          "aria-describedby": `${id}-description ${id}-error`,
        });
        const labelText = label && (
          <FieldLabel htmlFor={id} className={cn("gap-1", hideLabel && "sr-only")}>
            {label}
            {isOptional && <span className="font-normal text-muted-foreground">(Optional)</span>}
          </FieldLabel>
        );
        const about = description && <FieldDescription id={`${id}-description`}>{description}</FieldDescription>;
        const error = <FieldError id={`${id}-error`} errors={[fieldState.error]} />;

        if (layout === "stacked")
          return (
            <Field data-invalid={fieldState.invalid} className={className}>
              {labelText}
              {input}
              {about}
              {error}
            </Field>
          );
        return (
          <Field orientation="horizontal" data-invalid={fieldState.invalid} className={className}>
            {layout === "control-first" && input}
            <FieldContent>
              {labelText}
              {about}
              {error}
            </FieldContent>
            {layout === "control-last" && input}
          </Field>
        );
      }}
    />
  );
}
