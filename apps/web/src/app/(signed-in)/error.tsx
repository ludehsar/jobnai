"use client"; // Next requires error screens to be client components

import { Button } from "@/components/ui/button";

/** Shown under the header when a signed-in page fails to load. */
export default function PageError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-6 pt-10 pb-24">
      <h1 className="text-3xl font-semibold tracking-tight">We couldn’t load this page</h1>
      <p className="text-muted-foreground">Your details are safe. Try again in a moment.</p>
      <Button size="xl" className="mt-2 text-[15px]" onClick={retry}>
        Try again
      </Button>
    </main>
  );
}
