import { expect, test } from "vitest";
import {
  cvSkills, describePay, filterForm, filterLink, findJobs, listJobs, NO_FILTERS, timeAgo,
  type Filters,
} from "./index";

const now = Date.parse("2026-12-18T12:00:00Z");
const jobs = await listJobs(now);
const find = (filters: Partial<Filters>, savedIds: string[] = []) =>
  findJobs(jobs, { ...NO_FILTERS, ...filters }, { now, cv: cvSkills, savedIds }).map(
    (job) => job.company,
  );

test("shows every job, newest first, until something is filtered", () => {
  expect(find({})).toHaveLength(8);
  expect(find({})[0]).toBe("Pocketgrain");
});

test("a country includes jobs open to its region or to anyone", () => {
  expect(find({ country: "Germany" })).toEqual(["Pocketgrain", "Harbourlight", "Tidewell", "Kitewire"]);
  expect(find({ country: "United States" })).toEqual(["Tidewell"]);
});

test("pay is compared in dollars a year", () => {
  expect(find({ max: 50 })).toEqual(["Larkfield"]); // paid in taka a month
  expect(find({ min: 60, max: 90 })).toEqual(["Pocketgrain", "Harbourlight", "Stitchbird", "Mossgate"]);
  expect(find({ max: 50, unlisted: true })).toEqual(["Nookwork", "Larkfield"]);
  expect(describePay({ low: 70000, high: 85000, currency: "EUR", per: "year" })).toEqual({
    listed: "€70k to €85k a year",
    dollars: "about $81k to $98k a year",
  });
});

test("other filters narrow the list", () => {
  expect(find({ posted: "24" })).toEqual(["Pocketgrain", "Harbourlight", "Nookwork"]);
  expect(find({ query: " react " })).toContain("Stitchbird");
  expect(find({ mode: ["Hybrid"], visa: true })).toEqual(["Pocketgrain", "Stitchbird"]);
  expect(find({ saved: true }, ["2"])).toEqual(["Harbourlight"]);
  expect(find({ sort: "match" })[0]).toBe("Harbourlight");
});

test("filters survive a trip through the address", () => {
  const filters: Filters = {
    ...NO_FILTERS, query: "c++ & go", country: "Germany", min: 60, posted: "336",
    mode: ["Remote", "Hybrid"], visa: true, view: "grid",
  };
  const params: Record<string, string | string[]> = {};
  const link = new URLSearchParams(filterLink(filters));
  for (const key of link.keys()) {
    const all = link.getAll(key);
    params[key] = all.length > 1 ? all : all[0];
  }
  expect(filterForm.parse(params)).toEqual(filters);
  expect(filterLink(NO_FILTERS)).toBe("");
});

test("nonsense in the address is ignored", () => {
  expect(
    filterForm.parse({ min: "abc", max: "7", country: "Mars", mode: "Nope", posted: ["1"], x: "1" }),
  ).toEqual(NO_FILTERS);
  expect(filterForm.parse({ min: "90", max: "20" })).toEqual(NO_FILTERS);
});

test("says how long ago in the largest unit that fits", () => {
  const ago = (hours: number) => timeAgo(new Date(now - hours * 3.6e6).toISOString(), now);
  expect([0.5, 1, 2, 49, 504, 1008, 1500].map(ago)).toEqual([
    "Just now", "1 hour ago", "2 hours ago", "2 days ago", "3 weeks ago", "6 weeks ago", "2 months ago",
  ]);
});
