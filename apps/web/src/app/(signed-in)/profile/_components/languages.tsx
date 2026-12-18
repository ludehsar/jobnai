"use client";

import { useFieldArray } from "react-hook-form";
import { PlusIcon, XIcon } from "lucide-react";
import { LANGUAGE_LEVELS, NEW } from "@jobnai/core/profile";
import { InputElement, SelectElement } from "@/components/forms/elements";
import { Button } from "@/components/ui/button";

/** The languages they speak, each with how well. */
export function Languages() {
  const { fields, append, remove } = useFieldArray({ name: "languages" });
  return (
    <div className="flex flex-col gap-2.5">
      <ul className="flex flex-col gap-2.5 empty:hidden">
        {fields.map((item, index) => (
          <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,10rem)_auto] items-start gap-2.5">
            <InputElement name={`languages.${index}.name`} label={`Language ${index + 1}`} hideLabel placeholder="Like “English”" />
            <SelectElement name={`languages.${index}.level`} label={`Level for language ${index + 1}`} hideLabel
              options={LANGUAGE_LEVELS} placeholder="Level" />
            <Button type="button" variant="ghost" size="icon-lg" className="mt-1" aria-label={`Remove language ${index + 1}`}
              onClick={() => remove(index)}>
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="ghost" className="h-10 self-start px-2 text-[15px]" onClick={() => append(NEW.language)}>
        <PlusIcon data-icon="inline-start" />
        Add a language
      </Button>
    </div>
  );
}
