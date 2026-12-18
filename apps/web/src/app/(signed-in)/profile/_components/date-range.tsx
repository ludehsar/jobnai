"use client";

import { useWatch } from "react-hook-form";
import { CheckboxElement, MonthElement } from "@/components/forms/elements";

/** An entry's start and end on one line, with "I still work here" when it applies. */
export function DateRange({
  name, endLabel = "Ended", currentLabel, hint,
}: {
  /** The entry's path, like "entries.0" */
  name: string;
  endLabel?: string;
  /** Offers a checkbox that replaces the end date with "Present" */
  currentLabel?: string;
  hint?: string;
}) {
  const current = useWatch({ name: `${name}.current` }) === true;
  return (
    <fieldset className="flex flex-col gap-3 sm:col-span-2">
      <legend className="mb-2 text-sm font-medium">Dates</legend>
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <MonthElement name={`${name}.start`} label="Started" hideLabel className="w-full sm:w-64" />
        <span className="text-sm text-muted-foreground sm:mt-3">to</span>
        {current ? (
          <span className="text-[15px] font-medium sm:mt-2.5">Present</span>
        ) : (
          <MonthElement name={`${name}.end`} label={endLabel} hideLabel className="w-full sm:w-64" />
        )}
      </div>
      {currentLabel && <CheckboxElement name={`${name}.current`} label={currentLabel} className="min-h-11 items-center" />}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </fieldset>
  );
}
