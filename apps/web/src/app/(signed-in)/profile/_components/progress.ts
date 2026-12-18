import { SECTIONS, type Profile, type Section } from "@jobnai/core/profile";

const NOUNS = { experience: "role", education: "school", projects: "project" } as const;
const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** What the step list says under a section, like "2 roles". Empty when nothing is saved. */
export function sectionStatus(profile: Profile, section: Section): string {
  const data = profile[section];
  if ("entries" in data) return data.entries.length ? count(data.entries.length, NOUNS[section as keyof typeof NOUNS]) : "";
  if ("fullName" in data) return data.fullName ? "Done" : "";
  if (data.skills.length) return count(data.skills.length, "skill");
  return data.languages.length + data.certifications.length ? "Done" : "";
}

/** Each section with something saved in it is an equal share of a complete profile. */
export const strength = (profile: Profile) =>
  Math.round((SECTIONS.filter(({ id }) => sectionStatus(profile, id)).length / SECTIONS.length) * 100);
