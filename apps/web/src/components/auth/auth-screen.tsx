import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Mood } from "@/lib/mascot";
import { Logo, Mascot } from "@/components/mascot";

/** The mascot panel beside (or, on phones, above) an auth form. */
export function AuthScreen({
  mood,
  hops,
  short = false,
  children,
}: {
  mood: Mood;
  hops?: number;
  /** Leaves more room for the form on phones */
  short?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <section
        aria-label="jobnai"
        className="flex min-w-0 flex-auto flex-col gap-5 bg-primary p-6 text-primary-foreground lg:flex-[1_1_520px] lg:gap-11 lg:p-14"
      >
        <Logo />
        <div className={cn("relative min-h-48 flex-auto", short && "max-lg:min-h-38")}>
          <div className="absolute inset-0">
            <Mascot mood={mood} hops={hops} />
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="max-w-[12em] text-[clamp(28px,3.5vw,46px)] leading-[1.06] font-medium tracking-[-0.035em] text-balance">
            Put your job search on autopilot.
          </p>
          <p className={cn("max-w-120 text-pretty text-brand-muted", short && "max-lg:hidden")}>
            See the full details of every job. jobnai tailors your CV to each description, then
            applies for you.
          </p>
        </div>
      </section>
      <main className="flex min-w-0 items-center justify-center px-6 py-9 lg:flex-[1_1_380px]">
        <div className="flex w-full max-w-96 flex-col gap-7">{children}</div>
      </main>
    </div>
  );
}

export function AuthHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h1 className="text-[32px] leading-[1.12] font-semibold tracking-[-0.03em]">{title}</h1>
      <div className="wrap-anywhere text-pretty text-muted-foreground">{children}</div>
    </div>
  );
}
