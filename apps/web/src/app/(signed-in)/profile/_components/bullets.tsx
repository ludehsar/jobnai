"use client";

import type { KeyboardEvent } from "react";
import { useFieldArray } from "react-hook-form";
import { LightbulbIcon, PlusIcon, XIcon } from "lucide-react";
import { MAX_BULLETS } from "@jobnai/core/profile";
import { TextAreaElement } from "@/components/forms/elements";
import { Button } from "@/components/ui/button";

/** One entry's bullet points. Enter starts the next one. */
export function Bullets({
  name, label, isOptional, description, tip,
}: { name: string; label: string; isOptional?: boolean; description?: string; tip?: string }) {
  const { fields, insert, remove } = useFieldArray({ name });
  const full = fields.length >= MAX_BULLETS;

  const next = (index: number) => (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!full) insert(index + 1, { text: "" });
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">
        {label}
        {isOptional && <span className="ml-1 font-normal text-muted-foreground">(Optional)</span>}
      </legend>
      {description && <p className="-mt-1 mb-1 text-sm text-muted-foreground">{description}</p>}
      <ul className="flex flex-col gap-2">
        {fields.map((item, index) => (
          <li key={item.id} className="flex items-start gap-2">
            <span aria-hidden className="mt-4.5 size-1.5 shrink-0 rounded-full bg-foreground/60" />
            <TextAreaElement name={`${name}.${index}.text`} label={`Point ${index + 1}`} hideLabel
              rows={1} onKeyDown={next(index)} className="flex-1" controlClassName="min-h-11" />
            <Button type="button" variant="ghost" size="icon-lg" className="mt-0.5"
              aria-label={`Remove point ${index + 1}`} onClick={() => remove(index)}>
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="ghost" className="h-10 self-start px-2 text-[15px]" disabled={full}
        onClick={() => insert(fields.length, { text: "" })}>
        <PlusIcon data-icon="inline-start" />
        {full ? `${MAX_BULLETS} points is the most` : "Add a point"}
      </Button>
      {tip && (
        <p className="flex gap-2.5 rounded-xl bg-brand/15 px-4 py-3 text-sm">
          <LightbulbIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          {tip}
        </p>
      )}
    </fieldset>
  );
}
