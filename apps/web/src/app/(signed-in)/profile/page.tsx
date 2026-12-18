import type { Metadata } from "next";
import { Resource } from "sst";
import { isSection, SECTIONS, type Profile } from "@jobnai/core/profile";
import { getToken, getUser } from "@/lib/auth";
import { ProfileForm } from "./_components/profile-form";

const stepOf = (step: unknown) => (isSection(step) ? step : "basics");

// Each step has its own title, which screen readers announce when the step changes
export async function generateMetadata({ searchParams }: PageProps<"/profile">): Promise<Metadata> {
  const step = stepOf((await searchParams).step);
  return { title: `${SECTIONS.find(({ id }) => id === step)?.title} · Your profile · jobnai` };
}

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  // Pages render alongside the layout, so check here too: the layout shows the sign-in form
  const user = await getUser();
  if (!user) return null;

  const response = await fetch(`${Resource.Api.url}/profile`, {
    headers: { Authorization: `Bearer ${await getToken()}` },
  });
  // The error page, rather than an empty form that could be saved over their details
  if (!response.ok) throw new Error(`Loading the profile failed: ${response.status}`);

  const profile: Profile = await response.json();
  profile.basics.email ||= user.id;
  const step = stepOf((await searchParams).step);

  return (
    <main className="mx-auto w-full max-w-7xl px-5 pt-8 pb-10 sm:px-8 lg:pt-10">
      {/* A new step is a new form, with that section's saved details */}
      <ProfileForm key={step} profile={profile} step={step} />
    </main>
  );
}
