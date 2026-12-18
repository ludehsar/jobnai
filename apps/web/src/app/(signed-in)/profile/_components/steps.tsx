import type { ReactNode } from "react";
import { BriefcaseIcon, GitBranchIcon, GraduationCapIcon, SparklesIcon } from "lucide-react";
import { NEW, type Profile, type Section } from "@jobnai/core/profile";
import { InputElement, TagsElement, TextAreaElement } from "@/components/forms/elements";
import { Bullets } from "./bullets";
import { CvPreview } from "./cv-preview";
import { DateRange } from "./date-range";
import { Entries, type Starter } from "./entries";
import { FormCard } from "./form-card";
import { Languages } from "./languages";

type Job = Profile["experience"]["entries"][number];
type School = Profile["education"]["entries"][number];
type Project = Profile["projects"]["entries"][number];
type Certificate = Profile["skills"]["certifications"][number];

const grid = "grid gap-x-4 gap-y-5 sm:grid-cols-2";
const tip = "Start with a verb, add a number, say what changed.";

// "2024-05" → "May 2024", for the collapsed cards
const when = (value = "") => {
  const [year, month] = value.split("-");
  return month ? `${new Date(+year, +month - 1).toLocaleString("en", { month: "short" })} ${year}` : year;
};
const period = (entry: { start: string; end: string; current?: boolean }) =>
  [when(entry.start), entry.current ? "Present" : when(entry.end)].filter(Boolean).join(" – ");
const points = (bullets: { text: string }[] = []) => {
  const n = bullets.filter(({ text }) => text.trim()).length;
  return n ? `${n} point${n === 1 ? "" : "s"}` : "";
};
const join = (...parts: string[]) => parts.filter(Boolean).join(" · ");

const projectStarters: Starter[] = [
  { label: "A university project", icon: GraduationCapIcon, entry: { ...NEW.projects, role: "University project" } },
  { label: "Something built for fun", icon: SparklesIcon, entry: { ...NEW.projects, role: "Personal project" } },
  { label: "Open-source work", icon: GitBranchIcon, entry: { ...NEW.projects, role: "Contributor" } },
  { label: "A project at work", icon: BriefcaseIcon, entry: { ...NEW.projects, role: "Work project" } },
];

/** What each step asks for. Plain markup: the fields find the form through <FormProvider>. */
export const steps: Record<Section, { intro: string; fields: ReactNode }> = {
  basics: {
    intro: "Your name and how employers reach you. This goes at the top of every CV.",
    fields: (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <FormCard title="Who you are">
            <div className={grid}>
              <InputElement name="fullName" label="Full name" autoComplete="name" autoFocus />
              <InputElement name="headline" label="Headline" isOptional placeholder="Frontend developer"
                autoComplete="organization-title" />
              <TextAreaElement name="summary" label="About you" isOptional className="sm:col-span-2"
                placeholder="A few sentences on what you do and what you want next."
                description="jobnai rewrites this for each job, so plain and honest works best." />
            </div>
          </FormCard>
          <FormCard title="How to reach you">
            <div className={grid}>
              <InputElement name="email" label="Email" type="email" autoComplete="email" />
              <InputElement name="phone" label="Phone" isOptional type="tel" autoComplete="tel" />
              <InputElement name="location" label="City and country" placeholder="Dhaka, Bangladesh" className="sm:col-span-2" />
            </div>
          </FormCard>
          <FormCard title="Links" isOptional description="Paste them however you like. We add the https:// part.">
            <div className={grid}>
              <InputElement name="linkedin" label="LinkedIn" inputMode="url" placeholder="linkedin.com/in/you" />
              <InputElement name="github" label="GitHub" inputMode="url" placeholder="github.com/you" />
              <InputElement name="website" label="Website or portfolio" inputMode="url" autoComplete="url"
                placeholder="you.dev" className="sm:col-span-2" />
            </div>
          </FormCard>
        </div>
        <CvPreview />
      </div>
    ),
  },
  experience: {
    intro: "Jobs, internships and volunteering, newest first.",
    fields: (
      <Entries name="entries" noun="role" blank={NEW.experience}
        summary={(job: Job) => ({ title: job.title, detail: join(job.company, period(job), points(job.bullets)) })}
        empty="Students can skip this, or add internships and volunteering.">
        {(index) => (
          <>
            <div className={grid}>
              <InputElement name={`entries.${index}.title`} label="Job title" />
              <InputElement name={`entries.${index}.company`} label="Company" autoComplete="organization" />
              <InputElement name={`entries.${index}.location`} label="Location" isOptional placeholder="A city, or “Remote”"
                className="sm:col-span-2" />
              <DateRange name={`entries.${index}`} currentLabel="I still work here" />
            </div>
            <Bullets name={`entries.${index}.bullets`} label="Key points" tip={tip} />
          </>
        )}
      </Entries>
    ),
  },
  education: {
    intro: "Degrees, diplomas and courses, newest first.",
    fields: (
      <Entries name="entries" noun="school" blank={NEW.education}
        summary={(school: School) => ({
          title: [school.degree, school.field].filter(Boolean).join(" in ") || school.school,
          detail: join(school.degree || school.field ? school.school : "", period(school), school.grade),
        })}
        empty="Add your university, college or a bootcamp.">
        {(index) => (
          <>
            <div className={grid}>
              <InputElement name={`entries.${index}.school`} label="School or university" className="sm:col-span-2" />
              <InputElement name={`entries.${index}.degree`} label="Degree" isOptional placeholder="BSc" />
              <InputElement name={`entries.${index}.field`} label="Subject" isOptional placeholder="Computer Science" />
              <DateRange name={`entries.${index}`} endLabel="Finished"
                hint="The year alone is fine. Not finished yet? Put when you expect to." />
              <InputElement name={`entries.${index}.grade`} label="Grade" isOptional placeholder="CGPA 3.7 of 4" />
            </div>
            <Bullets name={`entries.${index}.bullets`} label="Highlights" isOptional
              description="Awards, a thesis, clubs you led, or courses that fit the jobs you want." />
          </>
        )}
      </Entries>
    ),
  },
  projects: {
    intro: "Things you built at work, at university or for fun.",
    fields: (
      <Entries name="entries" noun="project" blank={NEW.projects} starters={projectStarters}
        summary={(project: Project) => ({ title: project.name, detail: join(project.role, period(project), points(project.bullets)) })}
        empty="Projects show what you can do, and they matter most when you have little work experience. Pick a starting point, or add one from scratch.">
        {(index) => (
          <>
            <div className={grid}>
              <InputElement name={`entries.${index}.name`} label="Project name" />
              <InputElement name={`entries.${index}.role`} label="Your role" isOptional placeholder="Solo, or “Backend lead”" />
              <InputElement name={`entries.${index}.link`} label="Link" isOptional inputMode="url" placeholder="github.com/you/project" />
              <InputElement name={`entries.${index}.tech`} label="Built with" isOptional placeholder="Next.js, Postgres" />
              <DateRange name={`entries.${index}`} endLabel="Finished" hint="Leave the end blank if it’s ongoing." />
            </div>
            <Bullets name={`entries.${index}.bullets`} label="Key points" tip={tip} />
          </>
        )}
      </Entries>
    ),
  },
  skills: {
    intro: "What you can do, the languages you speak, and any certificates.",
    fields: (
      <>
        <FormCard title="Skills" description="List everything. jobnai picks the ones each job asks for.">
          <TagsElement name="skills" label="Skills" hideLabel placeholder="Type a skill, then press Enter" />
        </FormCard>
        <FormCard title="Languages">
          <Languages />
        </FormCard>
        <FormCard title="Certificates" isOptional>
          <Entries name="certifications" noun="certificate" blank={NEW.certification}
            summary={(certificate: Certificate) => ({ title: certificate.name, detail: join(certificate.issuer, certificate.year) })}>
            {(index) => (
              <div className="grid gap-x-4 gap-y-5 sm:grid-cols-[1fr_1fr_7rem]">
                <InputElement name={`certifications.${index}.name`} label="Certificate" />
                <InputElement name={`certifications.${index}.issuer`} label="Given by" />
                <InputElement name={`certifications.${index}.year`} label="Year" inputMode="numeric" maxLength={4} />
              </div>
            )}
          </Entries>
        </FormCard>
      </>
    ),
  },
};
