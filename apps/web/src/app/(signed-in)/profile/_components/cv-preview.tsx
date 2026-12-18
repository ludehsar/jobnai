"use client";

import { useWatch } from "react-hook-form";

const bare = (link: string) => link.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** The top of their CV, updating as they type the About you step. */
export function CvPreview() {
  const [fullName, headline, email, phone, location, ...links] = useWatch({
    name: ["fullName", "headline", "email", "phone", "location", "linkedin", "github", "website"],
  }) as string[];
  const contact = [email, phone, location, ...links.map((link) => link && bare(link))].filter(Boolean);

  return (
    <aside aria-label="How it looks on your CV" className="hidden flex-col gap-3 xl:sticky xl:top-6 xl:flex">
      <p className="text-[13px] font-semibold tracking-wider text-muted-foreground uppercase">On your CV</p>
      <div className="flex flex-col gap-3.5 rounded-md bg-white px-6 py-7 shadow-[0_0_0_1px_var(--border),0_24px_48px_-28px_rgba(17,26,51,.45)]">
        <div className="flex flex-col gap-1">
          <p className="text-[22px] font-bold tracking-tight break-words">
            {fullName || <span className="text-muted-foreground/60">Your name</span>}
          </p>
          {headline && <p className="text-sm text-muted-foreground">{headline}</p>}
        </div>
        <div className="h-0.5 w-9 bg-brand" />
        {contact.length > 0 && (
          <p className="text-xs leading-relaxed break-all text-foreground/80">
            {contact.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </p>
        )}
        <div aria-hidden className="flex flex-col gap-2 pt-1.5">
          <div className="h-2 w-2/5 rounded bg-border/70" />
          <div className="h-1.5 rounded bg-muted" />
          <div className="h-1.5 w-11/12 rounded bg-muted" />
          <div className="h-1.5 w-2/3 rounded bg-muted" />
        </div>
      </div>
      <p className="text-[13px] text-muted-foreground">Updates as you type. Each job gets its own version of the rest.</p>
    </aside>
  );
}
