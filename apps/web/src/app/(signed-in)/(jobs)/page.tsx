import { cvSkills, filterForm, listJobs } from "@jobnai/core/jobs";
import { JobBoard } from "./_components/job-board";

export default async function JobsPage({ searchParams }: PageProps<"/">) {
  const [{ jobs, now }, query] = await Promise.all([loadJobs(), searchParams]);
  return (
    <div className="jobs-page">
      <JobBoard jobs={jobs} cv={cvSkills} now={now} start={filterForm.parse(query)} />
    </div>
  );
}

/** The jobs, and the time they were loaded, so "2 hours ago" reads the same on the server and in the browser. */
async function loadJobs() {
  const now = Date.now();
  return { jobs: await listJobs(now), now };
}
