"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ArrowRightIcon, LayoutGridIcon, ListIcon, SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import {
  filterForm, filterLink, findJobs, NO_FILTERS, payFilterText, POSTED, type Filters, type Job,
} from "@jobnai/core/jobs";
import { calm, Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useSavedJobs } from "@/lib/saved-jobs";
import { JobCard } from "./job-card";
import { JobFilters } from "./job-filters";

const PAGE = 6;
const jobsText = (count: number) => (count === 1 ? "1 job" : `${count} jobs`);

// Logos floating around the mascot: which job, where, size, how far it drifts, how fast it bobs
const floats = [
  [0, 0, 44, 68, 1.2, 5.2],
  [2, 36, 176, 52, -0.8, 6.1],
  [4, 462, 16, 56, -1, 5.7],
  [3, 484, 140, 72, 1.5, 6.6],
] as const;

export function JobBoard({ jobs, cv, now, start }: { jobs: Job[]; cv: string[]; now: number; start: Filters }) {
  const form = useForm({ resolver: zodResolver(filterForm), defaultValues: start });
  const filters = useWatch({ control: form.control }) as Filters;
  const [savedIds, toggleSaved] = useSavedJobs();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const results = useRef<HTMLElement>(null);
  const count = useRef<HTMLParagraphElement>(null);

  const person = { now, cv, savedIds };
  const found = findJobs(jobs, filters, person);
  const countWith = (next: Partial<Filters>) => findJobs(jobs, { ...filters, ...next }, person).length;
  const shown = all ? found : found.slice(0, PAGE);
  const fresh = findJobs(jobs, { ...NO_FILTERS, posted: "24" }, person).length;

  // Keep the filters in the address, so a reload or a shared link shows the same jobs
  useEffect(() => {
    const link = filterLink(filters);
    if (link === location.search) return;
    const timer = setTimeout(() => history.replaceState(null, "", location.pathname + link), 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const change = (next: Partial<Filters>) => {
    for (const [key, value] of Object.entries(next))
      form.setValue(key as keyof Filters, value as never);
  };
  const clear = () => {
    form.reset({ ...NO_FILTERS, sort: filters.sort, view: filters.view });
    count.current?.focus();
  };
  const toResults = () =>
    results.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });

  const show = (view: Filters["view"]) => {
    const swap = () => flushSync(() => change({ view }));
    if (calm() || !document.startViewTransition) swap();
    else document.startViewTransition(swap);
  };

  const chips: { label: string; off: Partial<Filters> }[] = [];
  if (filters.country) chips.push({ label: filters.country, off: { country: "" } });
  if (filters.visa) chips.push({ label: "Visa sponsorship", off: { visa: false } });
  const pay = payFilterText(filters);
  if (pay) chips.push({ label: pay, off: { min: NO_FILTERS.min, max: NO_FILTERS.max } });
  const posted = POSTED.find(([hours]) => hours === filters.posted);
  if (posted) chips.push({ label: posted[1], off: { posted: "" } });
  for (const key of ["mode", "type", "level"] as const)
    for (const value of filters[key])
      chips.push({ label: value, off: { [key]: (filters[key] as string[]).filter((each) => each !== value) } });
  if (filters.saved) chips.push({ label: "Saved", off: { saved: false } });

  const parallax = (event: PointerEvent<HTMLElement>) => {
    if (calm()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const clamp = (value: number, max: number) => Math.max(-max, Math.min(max, value));
    const x = event.clientX - box.left - box.width * 0.76;
    const y = event.clientY - box.top - box.height * 0.5;
    event.currentTarget.style.setProperty("--px", `${clamp(x / 60, 14)}px`);
    event.currentTarget.style.setProperty("--py", `${clamp(y / 40, 10)}px`);
  };

  return (
    <>
      <section aria-label="Search jobs" onPointerMove={parallax} className="relative z-10 bg-primary text-primary-foreground">
        <div className="mx-auto flow-root max-w-310 px-6 pt-9">
          <h1 className="rise text-[clamp(44px,8.4vw,108px)] leading-[0.96] font-medium tracking-[-0.055em]">
            Find your
            <br />
            next job
          </h1>
          <p className="rise mt-4.5 mb-8.5 text-lg text-brand-muted [animation-delay:.1s] max-sm:max-w-42.5">
            {jobsText(fresh)} posted in the last 24 hours
          </p>
          <div className="relative -mb-9.5">
            <div
              aria-hidden
              className="absolute right-2 bottom-full h-28 w-37.5 sm:right-6 sm:h-55.5 sm:w-75 min-[68.75rem]:h-74 min-[68.75rem]:w-140"
            >
              {floats.map(([index, x, y, size, depth, pace]) => {
                const job = jobs[index];
                return (
                  job && (
                    <div
                      key={job.id}
                      className="absolute transition-transform duration-300 ease-out max-[68.75rem]:hidden"
                      style={{
                        left: x,
                        top: y,
                        transform: `translate(calc(var(--px, 0px) * ${depth}), calc(var(--py, 0px) * ${depth}))`,
                      }}
                    >
                      <div className="bob rounded-[24%]" style={{ width: size, height: size, background: job.logo.background, animationDuration: `${pace}s` }}>
                        <svg width="100%" height="100%" viewBox="-10 -10 68 68">
                          <path d={job.logo.path} fill={job.logo.color} />
                        </svg>
                      </div>
                    </div>
                  )
                );
              })}
              <div className="absolute inset-y-0 left-0 w-37.5 overflow-hidden sm:w-75 min-[68.75rem]:left-20 min-[68.75rem]:w-100">
                <div className="climb aspect-[480/422]">
                  <Mascot mood="find" />
                </div>
              </div>
            </div>
            <form
              role="search"
              noValidate
              onSubmit={(event) =>
                void form.handleSubmit(() => {
                  (document.activeElement as HTMLElement | null)?.blur();
                  toResults();
                })(event)
              }
              className="relative flex flex-wrap items-center gap-1 rounded-[20px] bg-white p-2.5 shadow-[0_24px_48px_-24px_rgb(17_26_51/.5)]"
            >
              <label className="flex min-w-0 flex-[1_1_240px] items-center gap-2.5 px-3 text-muted-foreground">
                <SearchIcon aria-hidden className="size-5 shrink-0" />
                <Controller
                  control={form.control}
                  name="query"
                  render={({ field }) => (
                <input
                  {...field}
                  type="search"
                  aria-label="Job title, skill or company"
                  placeholder="Job title, skill or company"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-14 min-w-0 flex-1 rounded-md bg-transparent text-[17px] text-foreground outline-none placeholder:text-[#666f86] focus-visible:ring-3 focus-visible:ring-ring/50"
                />
                  )}
                />
              </label>
              <Button
                type="submit"
                size="xl"
                className="go h-14 gap-2.5 rounded-xl bg-brand px-6 text-[17px] font-semibold text-primary hover:bg-[#ffc684] max-sm:w-full"
              >
                {found.length ? `See ${jobsText(found.length)}` : "No matches"}
                <ArrowRightIcon className="job-arrow" />
              </Button>
            </form>
            <svg
              aria-hidden
              viewBox="0 0 76 58"
              className="pointer-events-none absolute -top-2.25 right-25 w-6.5 sm:-top-6.75 sm:right-52 sm:w-12.5 min-[68.75rem]:right-87.5 min-[68.75rem]:w-16.5"
            >
              <rect x="1" y="0" width="74" height="56" rx="28" fill="var(--brand)" />
              <path d="M26 28v20M50 28v20" stroke="var(--primary)" strokeOpacity="0.28" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </section>

      <main className="mx-auto grid w-full max-w-310 items-start gap-x-16 px-6 pt-21.5 pb-24 lg:grid-cols-[248px_minmax(0,1fr)]">
        <JobFilters
          filters={filters}
          change={change}
          countWith={countWith}
          open={open}
          inUse={chips.length > 0}
          onClear={clear}
          onDone={() => {
            flushSync(() => setOpen(false)); // close the panel first, so the results are where we scroll
            toResults();
          }}
          doneLabel={`Show ${jobsText(found.length)}`}
        />

        <section ref={results} id="jobs" aria-label="Jobs" className="min-w-0 scroll-mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-5">
            <Button
              variant="outline"
              className="h-11 gap-2 border-input bg-white px-4 text-[15px] lg:hidden"
              aria-expanded={open}
              aria-controls="filters"
              onClick={() => setOpen(!open)}
            >
              <SlidersHorizontalIcon />
              {chips.length ? `Filters (${chips.length})` : "Filters"}
            </Button>
            <p
              ref={count}
              tabIndex={-1}
              aria-live="polite"
              className="mr-auto text-[32px] leading-tight font-medium tracking-[-0.04em] outline-none max-lg:order-3 max-lg:flex-[1_1_140px]"
            >
              {jobsText(found.length)}
            </p>
            <ToggleGroup
              type="single"
              variant="outline"
              spacing={0}
              aria-label="Show jobs as"
              value={filters.view}
              onValueChange={(view) => view && show(view as Filters["view"])}
              className="rounded-[10px] bg-white max-lg:order-4"
            >
              {(
                [
                  ["list", "List", ListIcon],
                  ["grid", "Grid", LayoutGridIcon],
                ] as const
              ).map(([value, label, Icon]) => (
                <ToggleGroupItem
                  key={value}
                  value={value}
                  aria-label={label}
                  title={label}
                  className="h-11 w-11.5 border-input data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  <Icon className="size-5" />
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <NativeSelect
              size="lg"
              aria-label="Sort by"
              value={filters.sort}
              onChange={(event) => change({ sort: event.target.value as Filters["sort"] })}
            >
              <NativeSelectOption value="new">Newest first</NativeSelectOption>
              <NativeSelectOption value="match">Best skill match</NativeSelectOption>
            </NativeSelect>
          </div>

          {chips.length > 0 && (
            <ul aria-label="Filters in use" className="flex flex-wrap gap-2 pb-4">
              {chips.map(({ label, off }) => (
                <li key={label}>
                  <Button
                    variant="secondary"
                    aria-label={`Remove filter: ${label}`}
                    className="h-11 gap-2 rounded-[10px] bg-muted pr-3 pl-3.5 text-[15px] hover:bg-[#e6e9f1]"
                    onClick={() => {
                      change(off);
                      count.current?.focus();
                    }}
                  >
                    {label}
                    <XIcon className="size-3.5" strokeWidth={2.5} />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div data-view={filters.view}>
            {shown.map((job, order) => (
              <JobCard
                key={job.id}
                job={job}
                order={order}
                now={now}
                cv={cv}
                saved={savedIds.includes(job.id)}
                onSave={() => toggleSaved(job.id)}
              />
            ))}
          </div>

          {found.length > shown.length && (
            <div className="flex justify-center pt-7">
              <Button variant="outline" className="h-12 border-input bg-white px-5.5 text-[15px]" onClick={() => setAll(true)}>
                Show {found.length - shown.length} more
              </Button>
            </div>
          )}

          {!found.length && (
            <div className="flex flex-col items-center gap-3.5 py-10 text-center">
              <div aria-hidden className="aspect-[480/422] w-50">
                <Mascot mood="oops" />
              </div>
              <h2 className="text-[32px] leading-tight font-medium tracking-[-0.04em]">No jobs match that yet</h2>
              <p className="max-w-95 text-pretty text-muted-foreground">
                Try a broader title or another country, or clear everything and start again.
              </p>
              <Button className="h-12 px-5.5 text-[15px]" onClick={() => form.reset({ ...NO_FILTERS, view: filters.view })}>
                Clear search and filters
              </Button>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
