import Link from "next/link";
import { ArrowRightIcon, BookmarkIcon, CheckIcon } from "lucide-react";
import { cn } from "cn";
import { describePay, hoursSince, skillsMatched, timeAgo, type Job } from "@jobnai/core/jobs";
import { Button } from "@/components/ui/button";

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export function JobCard({
  job,
  order,
  now,
  cv,
  saved,
  onSave,
}: {
  job: Job;
  /** Its place in the list, to stagger how jobs appear */
  order: number;
  now: number;
  cv: string[];
  saved: boolean;
  onSave: () => void;
}) {
  const pay = job.wage && describePay(job.wage);
  const matched = skillsMatched(job, cv);
  const fresh = hoursSince(job.postedAt, now) <= 24;
  const href = `/jobs/${job.id}`;
  const mark = <path d={job.logo.path} fill={job.logo.color} />;

  return (
    <article
      className="job"
      style={{ animationDelay: `${order * 0.05}s`, viewTransitionName: `job-${job.id}` }}
    >
      <div className="job-tile" style={{ background: job.logo.background }}>
        <svg className="job-mark" role="img" aria-label={`${job.company} logo`} viewBox="-8 -8 64 64">
          {mark}
        </svg>
        <svg className="job-mark job-ghost" aria-hidden viewBox="0 0 48 48">
          {mark}
        </svg>
      </div>

      <div className="job-head flex flex-col gap-0.75">
        <h2 className="text-[23px] leading-tight font-semibold tracking-[-0.03em]">
          <Link className="job-title rounded-sm" href={href}>
            {job.title}
          </Link>
        </h2>
        <p className="text-[15px] text-muted-foreground">
          <strong className="font-medium text-foreground">{job.company}</strong> · {job.place} ·{" "}
          <span className="whitespace-nowrap">{job.mode}</span> ·{" "}
          <span className="whitespace-nowrap">{job.type}</span>
        </p>
        <p className="flex flex-wrap gap-x-3.5 text-[15px] text-muted-foreground">
          <span className={cn(pay && "font-medium text-foreground")}>
            {pay ? pay.listed : "Pay not listed"}
          </span>
          {pay?.dollars && <span>{pay.dollars}</span>}
          {job.visa && (
            <span className="flex items-center gap-1.5 text-foreground">
              <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
                <circle cx="12" cy="10" r="3.5" />
                <path d="M9 17.5h6" />
              </svg>
              Visa sponsorship
            </span>
          )}
        </p>
      </div>

      <div className="job-body flex flex-col gap-3.5">
        <p className="max-w-155 text-pretty">{job.about}</p>
        <div className="flex flex-col gap-2">
          <ul aria-label="Required skills" className="flex flex-wrap gap-1.5">
            {job.skills.map((skill) => {
              const known = cv.includes(skill);
              return (
                <li
                  key={skill}
                  className={cn(
                    "flex min-h-7.5 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium",
                    known ? "border-transparent bg-brand/30" : "border-input/60 bg-white",
                  )}
                >
                  {known && <CheckIcon role="img" aria-label="On your CV:" className="size-3" strokeWidth={3} />}
                  {skill}
                </li>
              );
            })}
          </ul>
          <p className="text-sm text-muted-foreground">
            {matched === job.skills.length
              ? `All ${matched} skills are on your CV`
              : `${matched} of ${job.skills.length} skills are on your CV`}
          </p>
        </div>
      </div>

      <div className="job-side">
        <div className="job-when">
          <time
            dateTime={job.postedAt}
            title={day.format(Date.parse(job.postedAt))}
            className={cn("text-sm whitespace-nowrap", fresh ? "font-semibold" : "text-muted-foreground")}
          >
            {timeAgo(job.postedAt, now)}
          </time>
          <Button
            variant="ghost"
            size="icon"
            className="job-over -mr-3 size-11"
            aria-pressed={saved}
            aria-label={`${saved ? "Remove from saved" : "Save"}: ${job.title}`}
            onClick={onSave}
          >
            <BookmarkIcon className="size-5.5" fill={saved ? "currentColor" : "none"} />
          </Button>
        </div>
        <Button asChild className="job-over h-11 px-4 text-[15px]">
          <Link href={href} aria-label={`View Job Details: ${job.title}`}>
            View Job Details
            <ArrowRightIcon className="job-arrow" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
