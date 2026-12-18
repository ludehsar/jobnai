import { Suspense } from "react";
import { cvSkills, filterForm, listJobs } from "@jobnai/core/jobs";
import { JobBoard } from "@/components/jobs/job-board";
import { SignIn } from "@/components/sign-in";
import { SiteHeader } from "@/components/site-header";
import { Spinner } from "@/components/ui/spinner";
import { getLogin, getUser } from "@/lib/auth";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<Spinner className="m-auto size-6 text-muted-foreground" />}>
      <Session searchParams={searchParams} />
    </Suspense>
  );
}

async function Session({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const user = await getUser();
  if (!user) return <SignIn sentTo={(await getLogin())?.email} />;

  const [{ jobs, now }, query] = await Promise.all([loadJobs(), searchParams]);
  return (
    <div className="jobs-page">
      <SiteHeader email={user.id} current="/" />
      <JobBoard jobs={jobs} cv={cvSkills} now={now} start={filterForm.parse(query)} />
    </div>
  );
}

/** The jobs, and the time they were loaded, so "2 hours ago" reads the same on the server and in the browser. */
async function loadJobs() {
  const now = Date.now();
  return { jobs: await listJobs(now), now };
}
