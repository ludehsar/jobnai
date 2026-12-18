"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useFormState, type FieldValues } from "react-hook-form";
import type { z } from "zod";
import { ArrowLeftIcon, CheckIcon, ChevronDownIcon } from "lucide-react";
import { profileForms, SECTIONS, type Profile, type Section } from "@jobnai/core/profile";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { saveProfileSection } from "../actions";
import { sectionStatus, strength } from "./progress";
import { steps } from "./steps";

const offline = "We couldn’t reach jobnai. Check your connection and try again.";
const eyebrow = "text-[13px] font-semibold tracking-wider text-muted-foreground uppercase";

/**
 * One section of the profile as a form, beside the list of steps. The page gives it
 * a new `key` for each step, so each step starts fresh with that section's saved
 * details. Leaving a step saves it first if anything changed, so nothing is lost.
 */
export function ProfileForm({ profile, step }: { profile: Profile; step: Section }) {
  const router = useRouter();
  const [moving, startMoving] = useTransition();
  const form = useForm<FieldValues>({
    // The sections' schemas differ, and the fields match whichever one this is
    resolver: zodResolver(profileForms[step] as z.ZodType<FieldValues, FieldValues>),
    defaultValues: profile[step],
  });
  const { isSubmitting, isSubmitSuccessful, isDirty, errors } = useFormState({ control: form.control });
  const busy = isSubmitting || moving;

  const index = SECTIONS.findIndex(({ id }) => id === step);
  const back = SECTIONS[index - 1];
  const next = SECTIONS[index + 1];
  const saved = (id: Section) => Boolean(sectionStatus(profile, id));
  const percent = strength(profile);
  const missing = SECTIONS.find(({ id }) => !saved(id));
  // Nothing saved here and nothing typed: say so, and let them move on
  const skippable = step !== "basics" && !saved(step) && !isDirty;
  const finished = isSubmitSuccessful && !isDirty && !next;

  const open = (target: Section) => startMoving(() => router.push(`/profile?step=${target}`));
  const save = (target?: Section) =>
    form.handleSubmit(async (values) => {
      const result = await saveProfileSection(step, values).catch(() => ({ error: offline }));
      if (result.error) form.setError("root.server", { message: result.error });
      else if (target) open(target);
      else form.reset(form.getValues()); // the last step stays put, saved
    });
  const leave = (target: Section) => (isDirty ? save(target)() : open(target));

  const stepList = (
    <ol className="flex flex-col gap-1">
      {SECTIONS.map(({ id, title }, number) => {
        const status = sectionStatus(profile, id);
        const current = id === step;
        return (
          <li key={id}>
            <button type="button" aria-current={current ? "step" : undefined} disabled={busy}
              onClick={() => !current && leave(id)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-none hover:bg-black/3 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-[current=step]:bg-white aria-[current=step]:shadow-[0_0_0_1px_var(--border),0_6px_16px_-10px_rgba(17,26,51,.35)]">
              <span aria-hidden className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold",
                current ? "bg-brand" : status ? "bg-primary text-primary-foreground" : "text-muted-foreground shadow-[inset_0_0_0_1.5px_var(--input)]",
              )}>
                {status && !current ? <CheckIcon className="size-3.5" strokeWidth={3} /> : number + 1}
              </span>
              <span className="flex flex-col">
                <span className={cn("text-[15px]", current ? "font-semibold" : "font-medium")}>{title}</span>
                <span className="text-[13px] text-muted-foreground">{status || "Not started"}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );

  return (
    <form onSubmit={save(next?.id)} noValidate className="grid items-start gap-6 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-12">
      <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:gap-6">
        <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">Your profile</h1>
        <div className="hidden flex-col gap-2.5 rounded-2xl bg-white p-4.5 shadow-[0_0_0_1px_var(--border)] lg:flex">
          <div className="flex justify-between text-sm font-semibold">
            <span id="strength">Profile strength</span>
            <span>{percent}%</span>
          </div>
          <div role="progressbar" aria-labelledby="strength" aria-valuenow={percent} className="h-2 rounded-full bg-muted">
            <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
          </div>
          <p className="text-[13px] text-muted-foreground">
            {missing ? `${missing.title} is still empty.` : "Complete. Keep it up to date."}
          </p>
        </div>
        <nav aria-label="Profile sections" className="hidden lg:block">{stepList}</nav>

        {/* Phones: the steps as a bar, with the list behind "All steps" */}
        <div className="flex flex-col gap-2 lg:hidden">
          <div className="flex items-center justify-between">
            <p className={eyebrow}>Step {index + 1} of {SECTIONS.length}</p>
            <details className="group relative">
              <summary className="flex h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
                All steps
                <ChevronDownIcon aria-hidden className="size-4 transition-transform group-open:rotate-180" />
              </summary>
              <nav aria-label="Profile sections"
                className="absolute right-0 z-20 mt-1 w-72 rounded-2xl bg-background p-2 shadow-[0_0_0_1px_var(--border),0_24px_48px_-24px_rgba(17,26,51,.45)]">
                {stepList}
              </nav>
            </details>
          </div>
          <div aria-hidden className="flex gap-1">
            {SECTIONS.map(({ id }) => (
              <span key={id} className={cn("h-1.5 flex-1 rounded-full", id === step ? "bg-brand" : saved(id) ? "bg-primary" : "bg-border")} />
            ))}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <p className={cn(eyebrow, "max-lg:hidden")}>Step {index + 1} of {SECTIONS.length}</p>
          <h2 className="text-2xl font-semibold tracking-tight lg:text-[26px]">{SECTIONS[index].title}</h2>
          <p className="text-[15px] text-muted-foreground">{steps[step].intro}</p>
        </div>

        {/* A disabled fieldset disables every field and button in it while saving */}
        <fieldset disabled={busy} className="flex min-w-0 flex-col gap-6">
          <FormProvider {...form}>{steps[step].fields}</FormProvider>
        </fieldset>

        <p role="alert" className="text-[15px] text-destructive empty:hidden">{errors.root?.server?.message}</p>

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl bg-primary p-3 text-primary-foreground shadow-[0_20px_40px_-20px_rgba(17,26,51,.6)] sm:pl-5">
          <p role="status" className={cn("mr-auto flex items-center gap-2 text-sm text-brand-muted", !finished && "max-sm:sr-only")}>
            {isDirty ? (
              <>
                <span aria-hidden className="size-2 rounded-full bg-brand" />
                Unsaved changes
              </>
            ) : isSubmitSuccessful ? (
              <>
                <CheckIcon aria-hidden className="size-4 text-brand" strokeWidth={2.5} />
                {next ? "All changes saved" : (
                  <span>
                    Your profile is saved.{" "}
                    <Link href="/" className="text-white underline underline-offset-4">Browse jobs</Link>
                  </span>
                )}
              </>
            ) : skippable ? (
              "Nothing to add? Skip this and come back later."
            ) : (
              `Saved when you ${next ? "continue" : "finish"}`
            )}
          </p>
          {back && (
            <Button type="button" variant="outline" size="xl" disabled={busy} onClick={() => leave(back.id)}
              className="border-white/25 bg-transparent text-[15px] text-white hover:bg-white/10 hover:text-white">
              <ArrowLeftIcon data-icon="inline-start" />
              <span className="max-sm:sr-only">Back</span>
            </Button>
          )}
          <SubmitButton pending={busy} pendingText={moving ? "Opening…" : "Saving…"}
            className="flex-1 bg-brand text-[15px] font-semibold text-primary hover:bg-brand/85 sm:flex-none">
            {!next ? "Save and finish" : skippable ? `Skip to ${next.title.toLowerCase()}` : "Save and continue"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
