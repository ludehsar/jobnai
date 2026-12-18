import type { ReactNode } from "react";
import {
  COUNTRIES, LEVELS, MODES, PAY_STEP, PAY_TOP, payFilterText, POSTED, TYPES, type Filters,
} from "@jobnai/core/jobs";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Slider } from "@/components/ui/slider";

type ListKey = "mode" | "type" | "level";
const groups: [string, ListKey, readonly string[]][] = [
  ["Workplace", "mode", MODES],
  ["Job type", "type", TYPES],
  ["Experience", "level", LEVELS],
];
const heading = "text-[15px] font-semibold";

export function JobFilters({
  filters,
  change,
  countWith,
  open,
  inUse,
  onClear,
  onDone,
  doneLabel,
}: {
  filters: Filters;
  change: (next: Partial<Filters>) => void;
  /** How many jobs there would be with this change */
  countWith: (next: Partial<Filters>) => number;
  /** Shown on phones */
  open: boolean;
  inUse: boolean;
  onClear: () => void;
  onDone: () => void;
  doneLabel: string;
}) {
  const { min, max } = filters;
  const toggle = (key: ListKey, value: string) =>
    (filters[key] as string[]).includes(value)
      ? (filters[key] as string[]).filter((each) => each !== value)
      : [...filters[key], value];

  return (
    <section
      id="filters"
      aria-label="Filters"
      className={cn(
        "flex-col gap-6 lg:flex",
        open ? "flex max-lg:mb-7 max-lg:border-b max-lg:pb-7" : "hidden",
      )}
    >
      <div className="flex min-h-11 items-center justify-between">
        <h2 className="text-xl font-semibold tracking-[-0.02em]">Filters</h2>
        {inUse && (
          <Button variant="ghost" className="-mr-3 h-11 px-3 text-[15px] underline underline-offset-3" onClick={onClear}>
            Clear all
          </Button>
        )}
      </div>

      <div className="-mt-3 flex flex-col gap-2">
        <label htmlFor="country" className={heading}>
          Country
        </label>
        <NativeSelect
          id="country"
          size="lg"
          className="w-full"
          value={filters.country}
          onChange={(event) => change({ country: event.target.value as Filters["country"] })}
        >
          <NativeSelectOption value="">Any country</NativeSelectOption>
          {COUNTRIES.map((country) => (
            <NativeSelectOption key={country}>{country}</NativeSelectOption>
          ))}
        </NativeSelect>
        <Check
          checked={filters.visa}
          onChange={(visa) => change({ visa })}
          count={countWith({ visa: true })}
        >
          Offers visa sponsorship
        </Check>
      </div>

      <div role="group" aria-labelledby="pay" className="flex flex-col gap-2">
        <h3 id="pay" className={heading}>
          Pay a year, in US dollars
        </h3>
        <p className="text-xl font-medium tracking-[-0.02em]">{payFilterText(filters) ?? "Any pay"}</p>
        <Slider
          min={0}
          max={PAY_TOP}
          step={PAY_STEP}
          minStepsBetweenThumbs={1}
          value={[min, max]}
          onValueChange={([min, max]) => change({ min, max })}
          thumbs={[
            { label: "Lowest pay", text: `$${min}k` },
            { label: "Highest pay", text: max === PAY_TOP ? "No limit" : `$${max}k` },
          ]}
          className="h-11 **:data-[slot=slider-thumb]:size-6.5 **:data-[slot=slider-thumb]:cursor-grab **:data-[slot=slider-thumb]:border-3 **:data-[slot=slider-thumb]:border-primary **:data-[slot=slider-thumb]:hover:bg-brand **:data-[slot=slider-track]:bg-[#c5cbd9]"
        />
        <Check checked={filters.unlisted} onChange={(unlisted) => change({ unlisted })}>
          Include jobs with no pay listed
        </Check>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="posted" className={heading}>
          Date posted
        </label>
        <NativeSelect
          id="posted"
          size="lg"
          className="w-full"
          value={filters.posted}
          onChange={(event) => change({ posted: event.target.value as Filters["posted"] })}
        >
          <NativeSelectOption value="">Any time</NativeSelectOption>
          {POSTED.map(([hours, label]) => (
            <NativeSelectOption key={hours} value={hours}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      {groups.map(([name, key, options]) => (
        <fieldset key={key} className="flex min-w-0 flex-col">
          <legend className={cn(heading, "mb-0.5")}>{name}</legend>
          {options.map((option) => (
            <Check
              key={option}
              checked={(filters[key] as string[]).includes(option)}
              onChange={() => change({ [key]: toggle(key, option) })}
              count={countWith({ [key]: [option] })}
            >
              {option}
            </Check>
          ))}
        </fieldset>
      ))}

      <fieldset className="flex min-w-0 flex-col">
        <legend className={cn(heading, "mb-0.5")}>Your list</legend>
        <Check checked={filters.saved} onChange={(saved) => change({ saved })} count={countWith({ saved: true })}>
          Saved jobs only
        </Check>
      </fieldset>

      <Button size="xl" className="h-12 text-base lg:hidden" onClick={onDone}>
        {doneLabel}
      </Button>
    </section>
  );
}

function Check({
  checked,
  onChange,
  count,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  count?: number;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-8.5 cursor-pointer items-center gap-2.5 text-[15px] max-lg:min-h-11">
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => onChange(value === true)}
        className="size-5 rounded-[5px] bg-white"
      />
      {children}
      {count !== undefined && <span className="ml-auto text-sm text-muted-foreground">{count}</span>}
    </label>
  );
}
