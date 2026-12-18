import { z } from "zod";

export { cvSkills, listJobs } from "./sample";

export const MODES = ["Remote", "Hybrid", "On-site"] as const;
export const TYPES = ["Full-time", "Part-time", "Contract"] as const;
export const LEVELS = ["Entry level", "Mid-level", "Senior"] as const;

const REGIONS = {
  Bangladesh: "Asia",
  Germany: "Europe",
  Netherlands: "Europe",
  Portugal: "Europe",
  "United Kingdom": "Europe",
  "United States": "America",
} as const;
type Country = keyof typeof REGIONS;
export const COUNTRIES = Object.keys(REGIONS) as Country[];

/** Choices for "Date posted", as hours ago */
export const POSTED = [
  ["24", "Last day"],
  ["72", "Last 3 days"],
  ["168", "Last week"],
  ["336", "Last 2 weeks"],
  ["730", "Last month"],
  ["2190", "Last 3 months"],
] as const;

type Wage = {
  low: number;
  high: number;
  currency: "EUR" | "USD" | "GBP" | "BDT";
  per: "year" | "month" | "day" | "hour";
};

export type Job = {
  id: string;
  title: string;
  company: string;
  /** Where the job is, as people read it */
  place: string;
  /** Countries or regions people can work from. "Anywhere" means all of them. */
  openTo: (Country | (typeof REGIONS)[Country] | "Anywhere")[];
  level: (typeof LEVELS)[number];
  mode: (typeof MODES)[number];
  type: (typeof TYPES)[number];
  visa: boolean;
  wage: Wage | null;
  /** ISO date */
  postedAt: string;
  about: string;
  skills: string[];
  logo: { background: string; color: string; path: string };
};

/** The pay slider goes up to this many thousand dollars, where it means "no limit". */
export const PAY_TOP = 150;
export const PAY_STEP = 5;

const pay = z.coerce.number().min(0).max(PAY_TOP).multipleOf(PAY_STEP);
const anyOf = <T extends string>(options: readonly [T, ...T[]]) =>
  z.preprocess(
    (value) => (value === undefined ? [] : [value].flat()),
    z.array(z.enum(options)).transform((values) => [...new Set(values)]),
  ).catch([]);

// Filters live in the page's address, where anything can be typed, so a value
// that makes no sense falls back to "no filter" instead of failing.
export const filterForm = z
  .object({
    query: z.string().max(100).catch(""),
    country: z.enum(["", ...COUNTRIES]).catch(""),
    visa: z.coerce.boolean().catch(false),
    min: pay.catch(0),
    max: pay.catch(PAY_TOP),
    /** With a pay filter on, also show jobs that don't say what they pay */
    unlisted: z.coerce.boolean().catch(false),
    posted: z.enum(["", ...POSTED.map(([hours]) => hours)]).catch(""),
    mode: anyOf(MODES),
    type: anyOf(TYPES),
    level: anyOf(LEVELS),
    saved: z.coerce.boolean().catch(false),
    sort: z.enum(["new", "match"]).catch("new"),
    view: z.enum(["list", "grid"]).catch("list"),
  })
  .transform((form) => (form.min < form.max ? form : { ...form, min: 0, max: PAY_TOP }));
export type Filters = z.output<typeof filterForm>;

export const NO_FILTERS: Filters = filterForm.parse({});

/** The address for these filters, such as `?country=Germany&min=60`. */
export function filterLink(filters: Filters) {
  const link = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (String(value) === String(NO_FILTERS[key as keyof Filters])) continue;
    for (const each of [value].flat()) link.append(key, String(each));
  }
  return link.size ? `?${link}` : "";
}

// ponytail: sample exchange rates for one euro. Fetch live ones when jobs are real.
const RATES = { EUR: 1, USD: 1.15, GBP: 0.87, BDT: 140 };
const SIGNS = { EUR: "€", USD: "$", GBP: "£", BDT: "৳" };
const PER_YEAR = { year: 1, month: 12, day: 220, hour: 1800 };

const yearlyDollars = (amount: number, { currency, per }: Wage) =>
  ((amount * PER_YEAR[per]) / RATES[currency]) * RATES.USD;

const short = (amount: number) =>
  amount >= 1e6
    ? `${(amount / 1e6).toFixed(1)}M`
    : amount >= 1000
      ? `${Math.round(amount / 1000)}k`
      : `${Math.round(amount)}`;

function wageText({ low, high, currency, per }: Wage) {
  const range = [...new Set([low, high])].map((amount) => SIGNS[currency] + short(amount));
  return `${range.join(" to ")} ${per === "hour" ? "an" : "a"} ${per}`;
}

/** The pay as the company listed it, and in dollars a year when that differs. */
export function describePay(wage: Wage) {
  if (wage.currency === "USD" && wage.per === "year") return { listed: wageText(wage) };
  const low = yearlyDollars(wage.low, wage);
  const high = yearlyDollars(wage.high, wage);
  return {
    listed: wageText(wage),
    dollars: `about ${wageText({ low, high, currency: "USD", per: "year" })}`,
  };
}

/** The pay filter in words, or undefined when it's off. */
export function payFilterText({ min, max }: Pick<Filters, "min" | "max">) {
  if (max === PAY_TOP) return min ? `$${min}k or more` : undefined;
  return min ? `$${min}k to $${max}k` : `Up to $${max}k`;
}

const HOUR = 60 * 60 * 1000;
export const hoursSince = (postedAt: string, now: number) => (now - Date.parse(postedAt)) / HOUR;

/** "2 hours ago", "3 weeks ago" */
export function timeAgo(postedAt: string, now: number) {
  const hours = hoursSince(postedAt, now);
  if (hours < 1) return "Just now";
  const [unit, size] = (
    [["month", 730], ["week", 168], ["day", 24], ["hour", 1]] as const
  ).find(([, size]) => hours >= size * (size === 730 ? 2 : 1))!;
  const count = Math.floor(hours / size);
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

export const skillsMatched = (job: Job, cv: string[]) =>
  job.skills.filter((skill) => cv.includes(skill)).length;

type Person = { now: number; cv: string[]; savedIds: string[] };

/** The jobs that fit these filters, in order. */
export function findJobs(jobs: Job[], filters: Filters, { now, cv, savedIds }: Person) {
  const { query, country, min, max, posted } = filters;
  const words = query.trim().toLowerCase();

  const paysWithin = (wage: Job["wage"]) => {
    if (!payFilterText(filters)) return true;
    if (!wage) return filters.unlisted;
    return (
      yearlyDollars(wage.high, wage) >= min * 1000 &&
      (max === PAY_TOP || yearlyDollars(wage.low, wage) <= max * 1000)
    );
  };
  const fits = (job: Job) =>
    [job.title, job.company, ...job.skills].join(" ").toLowerCase().includes(words) &&
    (!country ||
      job.openTo.some((place) => ["Anywhere", REGIONS[country], country].includes(place))) &&
    (!filters.visa || job.visa) &&
    paysWithin(job.wage) &&
    (!posted || hoursSince(job.postedAt, now) <= Number(posted)) &&
    (!filters.mode.length || filters.mode.includes(job.mode)) &&
    (!filters.type.length || filters.type.includes(job.type)) &&
    (!filters.level.length || filters.level.includes(job.level)) &&
    (!filters.saved || savedIds.includes(job.id));
  const match = (job: Job) => skillsMatched(job, cv) / job.skills.length;

  return jobs
    .filter(fits)
    .sort(
      (a, b) =>
        (filters.sort === "match" ? match(b) - match(a) : 0) ||
        Date.parse(b.postedAt) - Date.parse(a.postedAt),
    );
}
