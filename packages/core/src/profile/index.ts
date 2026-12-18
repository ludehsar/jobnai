import { z } from "zod";

// Everything a person tells us for their CV. The profile form checks it for quick
// feedback, and the server checks it again before saving. Later, the CV writer
// reads it to tailor a CV to each job.

const text = (max = 120) =>
  z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (what: string, max = 120) => text(max).min(1, `Enter ${what}.`);

/** "2024-05", or "2024" when only the year matters, or "" for none. */
const month = z
  .string()
  .regex(/^(\d{4}(-(0[1-9]|1[0-2]))?)?$/, "Pick the year too.");

/** A link, with "https://" added when it was left off. */
const link = text(300)
  .transform((value) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value))
  .pipe(z.union([z.literal(""), z.url("Enter a full link, like https://github.com/you.")]));

/** Typed as "React, SQL" or one per line, kept as a list. */
const list = (what: string, max: number) =>
  z
    .union([z.string(), z.array(z.string())])
    .transform((value) =>
      [...new Set((typeof value === "string" ? value.split(/[,;\n]/) : value).map((each) => each.trim()))]
        .filter(Boolean),
    )
    .pipe(
      z
        .array(z.string().max(60, `Keep each ${what} under 60 characters.`))
        .max(max, `List up to ${max} ${what}s.`),
    );

export const MAX_BULLETS = 12;
export type Bullet = { text: string };

/**
 * Tidies one entry's bullet points before they are saved. People type these, and
 * paste them from old CVs, so expect blanks and stray marks.
 *
 * It runs in the browser and again on the server, on its own output, so
 * running it twice must give the same result as running it once.
 */
export function tidyBullets(bullets: Bullet[]): Bullet[] {
  // TODO(you): decide what a clean list of bullets is.
  return bullets;
}

const bullets = z
  .array(z.object({ text: text(400) }))
  .max(MAX_BULLETS, `Keep it to ${MAX_BULLETS} points or fewer.`)
  .transform(tidyBullets);

/** Start and end dates, where an end before the start is a mistake. */
function datesInOrder(entry: { start: string; end: string }, context: z.RefinementCtx) {
  const length = Math.min(entry.start.length, entry.end.length);
  if (length && entry.end.slice(0, length) < entry.start.slice(0, length))
    context.addIssue({ code: "custom", path: ["end"], message: "This is before the start date." });
}

export const basicsForm = z.object({
  fullName: required("your full name"),
  headline: text(),
  email: z.union([z.literal(""), z.email("Enter a full email address, like name@example.com.")]),
  phone: text(40),
  location: text(),
  linkedin: link,
  github: link,
  website: link,
  summary: text(2000),
});

const experience = z
  .object({
    title: required("your job title"),
    company: required("the company"),
    location: text(),
    start: month,
    end: month,
    /** "I still work here", which clears the end date */
    current: z.boolean().default(false),
    bullets,
  })
  .transform((job) => (job.current ? { ...job, end: "" } : job))
  .superRefine(datesInOrder);

const education = z
  .object({
    school: required("the school or university"),
    degree: text(),
    field: text(),
    grade: text(40),
    start: month,
    end: month,
    bullets,
  })
  .superRefine(datesInOrder);

const project = z
  .object({
    name: required("the project name"),
    role: text(),
    link,
    tech: text(300),
    start: month,
    end: month,
    bullets,
  })
  .superRefine(datesInOrder);

const certification = z.object({
  name: required("the certificate"),
  issuer: text(),
  year: z.string().regex(/^(\d{4})?$/, "Enter a year, like 2024."),
});

export const LANGUAGE_LEVELS = ["Native", "Fluent", "Professional", "Conversational", "Basic"] as const;

const language = z.object({
  name: required("the language", 60),
  level: z.union([z.literal(""), z.enum(LANGUAGE_LEVELS)]),
});

/** Languages, once saved as plain names, now with a level each. */
const languages = z.preprocess(
  (value) =>
    Array.isArray(value) ? value.map((each) => (typeof each === "string" ? { name: each, level: "" } : each)) : value,
  z.array(language).max(15, "List up to 15 languages."),
);

const entries = <T extends z.ZodType>(entry: T, max = 20) =>
  z.object({ entries: z.array(entry).max(max, `Add up to ${max}.`) });

export const profileForms = {
  basics: basicsForm,
  experience: entries(experience),
  education: entries(education),
  projects: entries(project),
  skills: z.object({
    skills: list("skill", 60),
    languages,
    certifications: z.array(certification).max(20, "Add up to 20."),
  }),
};

export type Section = keyof typeof profileForms;
export type Profile = { [S in Section]: z.output<(typeof profileForms)[S]> };

/** The sections, in the order the form asks for them. */
export const SECTIONS = [
  { id: "basics", title: "About you" },
  { id: "experience", title: "Experience" },
  { id: "education", title: "Education" },
  { id: "projects", title: "Projects" },
  { id: "skills", title: "Skills & more" },
] as const satisfies { id: Section; title: string }[];

export const isSection = (value: unknown): value is Section =>
  SECTIONS.some((section) => section.id === value);

export const EMPTY_PROFILE: Profile = {
  basics: {
    fullName: "", headline: "", email: "", phone: "", location: "",
    linkedin: "", github: "", website: "", summary: "",
  },
  experience: { entries: [] },
  education: { entries: [] },
  projects: { entries: [] },
  skills: { skills: [], languages: [], certifications: [] },
};

/** Blank entries, for the "Add" buttons. */
export const NEW = {
  experience: { title: "", company: "", location: "", start: "", end: "", current: false, bullets: [{ text: "" }] },
  education: { school: "", degree: "", field: "", grade: "", start: "", end: "", bullets: [{ text: "" }] },
  projects: { name: "", role: "", link: "", tech: "", start: "", end: "", bullets: [{ text: "" }] },
  certification: { name: "", issuer: "", year: "" },
  language: { name: "", level: "" },
};

/** The profile from its saved items. Sections never saved come back empty. */
export function readProfile(items: Record<string, unknown>[]): Profile {
  const profile = { ...EMPTY_PROFILE };
  for (const { id } of SECTIONS) {
    const item = items.find((each) => each.sk === `PROFILE#${id}`);
    if (!item) continue;
    const saved = profileForms[id].safeParse(item);
    // ponytail: if a schema change makes old data invalid, show it unchecked
    // rather than lose it. Add a migration when a change needs one.
    (profile as Record<Section, unknown>)[id] = saved.success
      ? saved.data
      : { ...EMPTY_PROFILE[id], ...item };
  }
  return profile;
}
