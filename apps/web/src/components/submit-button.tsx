"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/**
 * A submit button that is disabled and shows a spinner while its form is busy.
 * Forms with a server `action` need no `pending`; React Hook Form passes `isSubmitting`.
 */
export function SubmitButton({
  pending,
  pendingText,
  children,
  disabled,
  ...props
}: ComponentProps<typeof Button> & { pending?: boolean; pendingText: string }) {
  const status = useFormStatus();
  const busy = pending ?? status.pending;

  return (
    <Button
      type="submit"
      size="xl"
      disabled={busy || disabled}
      aria-busy={busy}
      className={busy ? "disabled:opacity-80" : undefined}
      {...props}
    >
      {busy && <Spinner aria-hidden data-icon="inline-start" />}
      {busy ? pendingText : children}
    </Button>
  );
}
