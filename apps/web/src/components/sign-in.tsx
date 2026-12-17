"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useFormState } from "react-hook-form";
import { codeForm, emailForm } from "@jobnai/core/auth";
import { changeEmail, requestCode, verifyCode } from "@/app/actions";
import { AuthHeading, AuthScreen } from "@/components/auth-screen";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";

const RESEND_SECONDS = 30;
const offline = "We couldn’t reach jobnai. Check your connection and try again.";

/** `sentTo` is the address a code is waiting for, so a reload keeps your place. */
export function SignIn({ sentTo }: { sentTo?: string }) {
  const [email, setEmail] = useState(sentTo);
  const [draft, setDraft] = useState("");

  return email ? (
    <CodeStep
      email={email}
      onBack={() => {
        setDraft(email);
        setEmail(undefined);
      }}
    />
  ) : (
    <EmailStep draft={draft} onSent={setEmail} />
  );
}

function EmailStep({ draft, onSent }: { draft: string; onSent: (email: string) => void }) {
  const form = useForm({
    resolver: zodResolver(emailForm),
    defaultValues: { email: draft },
  });
  const { isSubmitting, errors } = useFormState({ control: form.control });

  const submit = form.handleSubmit(async ({ email }) => {
    const result = await requestCode(email).catch(() => ({ error: offline }));
    if (result.error) form.setError("email", { message: result.error }, { shouldFocus: true });
    else onSent(email);
  });

  return (
    <AuthScreen mood={errors.email ? "oops" : "hello"}>
      <AuthHeading title="Sign in to jobnai">
        We’ll email you a six-digit code. If you’re new, the same step creates your account.
      </AuthHeading>
      <form onSubmit={submit} noValidate className="flex flex-col gap-7">
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email address</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="name@example.com"
                readOnly={isSubmitting}
                aria-invalid={fieldState.invalid}
                aria-describedby="email-error"
                className="h-13 bg-white px-4 md:text-base"
              />
              <FieldError id="email-error" errors={[fieldState.error]} />
            </Field>
          )}
        />
        <SubmitButton pending={isSubmitting} pendingText="Sending your code…">
          Email me a code
        </SubmitButton>
      </form>
    </AuthScreen>
  );
}

function CodeStep({ email, onBack }: { email: string; onBack: () => void }) {
  const form = useForm({
    resolver: zodResolver(codeForm),
    defaultValues: { code: "" },
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, errors } = useFormState({ control: form.control });
  const [accepted, setAccepted] = useState(false);
  const [hops, setHops] = useState(0);
  const [resent, setResent] = useState(false);
  const [resending, setResending] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  // The boxes are disabled while busy, which drops the cursor. Put it back after.
  const signingIn = isSubmitting || accepted;
  const busy = signingIn || resending;
  useEffect(() => {
    if (!busy) form.setFocus("code");
  }, [busy, form]);

  function showError(message: string) {
    form.reset({ code: "" });
    form.setError("code", { message });
  }

  // On success the page re-renders without this form. Stay busy until it does.
  const submit = form.handleSubmit(async ({ code }) => {
    const result = await verifyCode(code).catch(() => ({ error: offline }));
    if (result.error) showError(result.error);
    else setAccepted(true);
  });

  async function resend() {
    setResending(true);
    const result = await requestCode(email).catch(() => ({ error: offline }));
    setResending(false);
    if (result.error) return showError(result.error);
    form.reset({ code: "" });
    setResent(true);
    setWait(RESEND_SECONDS);
  }

  return (
    <AuthScreen mood={errors.code ? "oops" : "mail"} hops={hops} short>
      <AuthHeading title="Check your inbox">
        <p>
          We sent a code to <strong className="font-medium text-foreground">{email}</strong>
        </p>
        <Button
          variant="link"
          className="-mb-3 h-11 px-0 text-[15px] underline"
          disabled={busy}
          onClick={() => {
            onBack();
            void changeEmail().catch(() => {});
          }}
        >
          Use a different email
        </Button>
      </AuthHeading>
      <form onSubmit={submit} noValidate className="flex flex-col gap-7">
        <Controller
          control={form.control}
          name="code"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="code">Six-digit code</FieldLabel>
              <InputOTP
                {...field}
                id="code"
                maxLength={6}
                pattern="^\d+$"
                // "123 456" and "123-456" paste as 123456
                pasteTransformer={(text) => text.replace(/\D/g, "")}
                autoFocus
                // Otherwise it widens the input past the edge of a phone screen
                pushPasswordManagerStrategy="none"
                disabled={busy}
                aria-invalid={fieldState.invalid}
                aria-describedby="code-help"
                onChange={(value) => {
                  field.onChange(value);
                  if (value) form.clearErrors("code");
                  setHops((count) => count + 1);
                }}
                onComplete={() => void submit()}
              >
                <InputOTPGroup className="grid w-full grid-cols-6 gap-2 has-aria-invalid:ring-0">
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      aria-invalid={fieldState.invalid}
                      className="h-15 w-full rounded-lg border bg-white font-mono text-2xl font-medium"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
              <div id="code-help" aria-live="polite">
                {fieldState.error ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    {resent
                      ? "New code sent. Earlier codes no longer work."
                      : "Nothing yet? Check your spam folder."}
                  </FieldDescription>
                )}
              </div>
            </Field>
          )}
        />
        <div className="flex flex-col gap-2">
          <SubmitButton pending={signingIn} pendingText="Signing you in…" disabled={resending}>
            Sign in
          </SubmitButton>
          <Button
            type="button"
            variant="ghost"
            size="xl"
            className="text-[15px] tabular-nums"
            disabled={busy || wait > 0}
            aria-busy={resending}
            onClick={resend}
          >
            {resending && <Spinner aria-hidden data-icon="inline-start" />}
            {resending
              ? "Sending a new code…"
              : wait > 0
                ? `Send a new code in ${wait}s`
                : "Send a new code"}
          </Button>
        </div>
      </form>
    </AuthScreen>
  );
}
