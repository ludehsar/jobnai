"use client";

import type { KeyboardEvent } from "react";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { FormElement, split, type ElementProps } from "./form-element";

type Props = ElementProps & { placeholder?: string };

/**
 * A list of short words, such as skills, shown as tags. Enter or a comma adds what was
 * typed, Backspace in the empty box removes the last one. The value is a string[].
 */
export function TagsElement(props: Props) {
  const { element, controlClassName, control } = split(props);
  return (
    <FormElement {...element}>
      {(field, aria) => {
        const tags: string[] = Array.isArray(field.value) ? field.value : [];
        const add = (input: HTMLInputElement) => {
          const fresh = input.value.split(/[,;\n]/).map((each) => each.trim()).filter((each) => each && !tags.includes(each));
          if (fresh.length) field.onChange([...tags, ...fresh]);
          input.value = "";
        };
        const keys = (event: KeyboardEvent<HTMLInputElement>) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add(event.currentTarget);
          } else if (event.key === "Backspace" && !event.currentTarget.value && tags.length) {
            field.onChange(tags.slice(0, -1));
          }
        };
        return (
          <div
            className={cn(
              "flex flex-wrap items-center gap-2 rounded-xl border border-input bg-white p-2 transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive",
              controlClassName,
            )}
          >
            {tags.map((tag) => (
              <span key={tag} className="inline-flex h-8 items-center gap-0.5 rounded-full bg-muted pr-0.5 pl-3 text-sm font-medium">
                {tag}
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  className="grid size-7 place-items-center rounded-full text-muted-foreground outline-none hover:bg-black/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  onClick={() => field.onChange(tags.filter((each) => each !== tag))}
                >
                  <XIcon className="size-3.5" />
                </button>
              </span>
            ))}
            <input
              {...control}
              {...aria}
              ref={field.ref}
              enterKeyHint="enter"
              className="h-8 min-w-48 flex-1 bg-transparent px-1.5 text-[15px] outline-none placeholder:text-muted-foreground"
              onKeyDown={keys}
              onBlur={(event) => {
                add(event.currentTarget);
                field.onBlur();
              }}
            />
          </div>
        );
      }}
    </FormElement>
  );
}
