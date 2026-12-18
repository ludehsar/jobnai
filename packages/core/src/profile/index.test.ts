import { expect, test } from "vitest";
import { basicsForm, EMPTY_PROFILE, NEW, profileForms, readProfile, tidyBullets } from "./index";

const job = (changes: object) => ({ ...NEW.experience, title: "Engineer", company: "Acme", ...changes });

test("blank bullets are dropped, and tidying twice changes nothing", () => {
  const once = tidyBullets([{ text: "" }, { text: "Cut build time by 40%" }, { text: "" }]);
  expect(once).toEqual([{ text: "Cut build time by 40%" }]);
  expect(tidyBullets(once)).toEqual(once);
});

test("an end before the start is refused, at the precision both were given", () => {
  const backwards = profileForms.experience.safeParse({
    entries: [job({ start: "2024-05", end: "2023" })],
  });
  expect(backwards.error?.issues[0].path).toEqual(["entries", 0, "end"]);
  expect(profileForms.experience.safeParse({ entries: [job({ start: "2024-05", end: "2024" })] }).success).toBe(true);
});

test("links get https:// and lists accept commas or lines", () => {
  const basics = basicsForm.parse({ ...EMPTY_PROFILE.basics, fullName: "Ada", github: "github.com/ada" });
  expect(basics.github).toBe("https://github.com/ada");

  const { skills } = profileForms.skills.parse({ ...EMPTY_PROFILE.skills, skills: "React, SQL\nReact;  Go " });
  expect(skills).toEqual(["React", "SQL", "Go"]);
});

test("the server's second check accepts what the form already checked", () => {
  const checked = profileForms.skills.parse({ ...EMPTY_PROFILE.skills, skills: "React, SQL" });
  expect(profileForms.skills.parse(checked)).toEqual(checked);
});

test("languages saved as plain names get a blank level", () => {
  const { languages } = profileForms.skills.parse({ ...EMPTY_PROFILE.skills, languages: ["Bangla"] });
  expect(languages).toEqual([{ name: "Bangla", level: "" }]);
});

test("a current job has no end date", () => {
  const { entries } = profileForms.experience.parse({ entries: [job({ end: "2020", current: true })] });
  expect(entries[0].end).toBe("");
});

test("sections never saved come back empty", () => {
  const profile = readProfile([{ pk: "USER#a", sk: "PROFILE#basics", ...EMPTY_PROFILE.basics, fullName: "Ada" }]);
  expect(profile.basics.fullName).toBe("Ada");
  expect(profile.experience).toEqual({ entries: [] });
});
