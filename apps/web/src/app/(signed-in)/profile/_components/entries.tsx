"use client";

import { useState, type ReactNode } from "react";
import { get, useFieldArray, useFormState, useWatch } from "react-hook-form";
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, PlusIcon, Trash2Icon, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export type Starter = { label: string; icon: LucideIcon; entry: object };

/**
 * A list of entries, such as jobs or degrees. One is open for editing at a time and
 * the rest are one-line summaries; an entry with a mistake in it opens by itself.
 */
export function Entries<T extends object>({
  name, noun, blank, summary, empty, starters = [], children,
}: {
  name: string;
  /** "role", "school" */
  noun: string;
  blank: T;
  /** The collapsed card's two lines */
  summary: (entry: T) => { title: string; detail: string };
  /** Shown while there are none. Leave it out to show only the Add button */
  empty?: string;
  /** Ready-made first entries, offered while there are none */
  starters?: Starter[];
  children: (index: number) => ReactNode;
}) {
  const { fields, append, remove, move } = useFieldArray({ name });
  const values = (useWatch({ name }) ?? []) as T[];
  const { errors } = useFormState({ name });
  const [open, setOpen] = useState<number | null>(null);

  const add = (entry: object) => {
    append(entry);
    setOpen(fields.length);
  };
  const swap = (from: number, to: number) => {
    move(from, to);
    setOpen((index) => (index === from ? to : index === to ? from : index));
  };

  return (
    <div className="flex flex-col gap-4">
      {fields.length === 0 && empty && (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-white px-6 py-10 text-center shadow-[0_0_0_1px_var(--border)]">
          <h3 className="text-lg font-semibold">No {noun}s yet</h3>
          <p className="max-w-md text-[15px] text-muted-foreground">{empty}</p>
          {starters.length > 0 && (
            <div className="mt-1 grid w-full max-w-xl gap-2.5 sm:grid-cols-2">
              {starters.map(({ label, icon: Icon, entry }) => (
                <button key={label} type="button" onClick={() => add(entry)}
                  className="flex min-h-14 items-center gap-3 rounded-xl border bg-white px-4 text-left text-[15px] font-medium outline-none hover:border-input focus-visible:ring-3 focus-visible:ring-ring/50">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
                    <Icon aria-hidden className="size-4" />
                  </span>
                  {label}
                </button>
              ))}
            </div>
          )}
          <Button type="button" variant="outline" size="xl" className="mt-1 border-primary bg-white text-[15px]"
            onClick={() => add(blank)}>
            <PlusIcon data-icon="inline-start" />
            {`Add a ${noun}${starters.length ? " from scratch" : ""}`}
          </Button>
        </div>
      )}

      {fields.map((item, index) => {
        const { title, detail } = summary(values[index] ?? blank);
        const id = `${name}-${index}`;

        if (open !== index && !get(errors, `${name}.${index}`))
          return (
            <section key={item.id} aria-labelledby={id}
              className="flex items-center gap-1 rounded-2xl bg-white py-3 pr-2 pl-5 shadow-[0_0_0_1px_var(--border)]">
              <div className="mr-auto min-w-0 py-0.5">
                <h3 id={id} className="truncate font-semibold">{title || `Untitled ${noun}`}</h3>
                {detail && <p className="truncate text-sm text-muted-foreground">{detail}</p>}
              </div>
              {fields.length > 1 && (
                <>
                  <Button type="button" variant="ghost" size="icon-lg" aria-label={`Move ${title || noun} up`}
                    disabled={index === 0} onClick={() => swap(index, index - 1)}>
                    <ArrowUpIcon />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-lg" aria-label={`Move ${title || noun} down`}
                    disabled={index === fields.length - 1} onClick={() => swap(index, index + 1)}>
                    <ArrowDownIcon />
                  </Button>
                </>
              )}
              <Button type="button" variant="outline" className="ml-1 h-10 bg-white px-3.5 text-[15px]" onClick={() => setOpen(index)}>
                <PencilIcon data-icon="inline-start" />
                Edit<span className="sr-only"> {title || noun}</span>
              </Button>
            </section>
          );

        return (
          <section key={item.id} aria-labelledby={id}
            className="flex flex-col gap-6 rounded-2xl bg-white p-5 shadow-[0_0_0_2px_var(--primary),0_18px_40px_-24px_rgba(17,26,51,.5)] sm:p-6">
            <div className="flex items-center gap-1">
              <h3 id={id} className="mr-auto min-w-0 truncate text-[17px] font-semibold">{title || `New ${noun}`}</h3>
              <Button type="button" variant="ghost" size="icon-lg" aria-label={`Remove ${title || `this ${noun}`}`}
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  remove(index);
                  setOpen(null);
                }}>
                <Trash2Icon />
              </Button>
              <Button type="button" variant="outline" className="h-10 bg-white px-3.5 text-[15px]" onClick={() => setOpen(null)}>
                Done
              </Button>
            </div>
            {children(index)}
          </section>
        );
      })}

      {(fields.length > 0 || !empty) && (
        <Button type="button" variant="outline" onClick={() => add(blank)}
          className="h-14 w-full rounded-2xl border-[1.5px] border-dashed border-input bg-transparent text-[15px] hover:bg-white">
          <PlusIcon data-icon="inline-start" />
          {`Add ${fields.length ? "another" : "a"} ${noun}`}
        </Button>
      )}
    </div>
  );
}
