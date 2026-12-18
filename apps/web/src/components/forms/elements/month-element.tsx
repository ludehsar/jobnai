"use client";

import { cn } from "@/lib/utils";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { FormElement, split, type ElementProps } from "./form-element";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: thisYear + 7 - 1960 }, (_, index) => String(thisYear + 6 - index));

/**
 * A month and year as "2024-05", or just "2024". Two selects, since Safari and
 * Firefox show `<input type="month">` as a plain text box.
 */
export function MonthElement(props: ElementProps) {
  const { element, controlClassName } = split(props);
  const name = typeof props.label === "string" ? props.label : "Date";
  return (
    <FormElement {...element}>
      {(field, aria) => {
        const [year = "", month = ""] = ((field.value as string) ?? "").split("-");
        const set = (y: string, m: string) => field.onChange(m ? `${y}-${m}` : y);
        return (
          <div className={cn("flex gap-2", controlClassName)} onBlur={field.onBlur}>
            <NativeSelect
              {...aria}
              ref={field.ref}
              size="lg"
              aria-label={`${name} month`}
              className="flex-1"
              value={month}
              onChange={(event) => set(year, event.target.value)}
            >
              <NativeSelectOption value="">Month</NativeSelectOption>
              {MONTHS.map((label, index) => (
                <NativeSelectOption key={label} value={String(index + 1).padStart(2, "0")}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <NativeSelect
              size="lg"
              aria-label={`${name} year`}
              aria-invalid={aria["aria-invalid"]}
              className="flex-1"
              value={year}
              onChange={(event) => set(event.target.value, month)}
            >
              <NativeSelectOption value="">Year</NativeSelectOption>
              {YEARS.map((each) => (
                <NativeSelectOption key={each} value={each}>
                  {each}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        );
      }}
    </FormElement>
  );
}
