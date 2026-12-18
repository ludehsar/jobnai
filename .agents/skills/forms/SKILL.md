---
name: forms
description: House rules for forms in jobnai. Use whenever creating, changing or reviewing any form, input, submit button or form server action in this repo, including sign-in, search, filters, profile, settings, CV and job application forms. React Hook Form with a Zod resolver, as few hooks as possible, and a submit button that is disabled with a spinner while saving.
---

# Forms in jobnai

References: `apps/web/src/app/(signed-in)/profile/_components/` (a big form) and
`apps/web/src/components/auth/sign-in.tsx` (a small one). Copy their structure.

## The shape of every form

```tsx
"use client";

const form = useForm({ resolver: zodResolver(schema), defaultValues });
const { isSubmitting, errors } = useFormState({ control: form.control });

const submit = form.handleSubmit(async (values) => {
  const result = await save(values).catch(() => ({ error: offline }));
  if (result.error) form.setError("root.server", { message: result.error });
});

<FormProvider {...form}>
  <form onSubmit={submit} noValidate>
    <fieldset disabled={isSubmitting}>
      <InputElement name="fullName" label="Full name" autoComplete="name" />
      <TextAreaElement name="summary" label="About you" description="A few sentences." />
    </fieldset>
    <p role="alert" className="empty:hidden">{errors.root?.server?.message}</p>
    <SubmitButton pending={isSubmitting} pendingText="Saving…">Save</SubmitButton>
  </form>
</FormProvider>
```

## Rules

1. **Schema in core.** Put the Zod schema in `packages/core/src/<area>/index.ts`. The form
   uses it for quick feedback, and the server checks it again: the API's Lambda when the
   action calls the API, otherwise the action itself with `schema.safeParse`. Never trust
   the browser's check. Write messages that say how to fix the problem.
2. **Few hooks.** One `useForm` per form, and one `useFormState` at the top for
   `isSubmitting`, `isDirty`, `isSubmitSuccessful` and `errors`. Don't add `useState` for
   things React Hook Form already tracks: server errors go in `errors.root.server`, and
   "saved" is `isSubmitSuccessful && !isDirty`. Use `useWatch` only when the screen must
   change as someone types.
3. **Fields are the shared elements** from `@/components/forms/elements`: `InputElement`,
   `TextAreaElement`, `SelectElement`, `MonthElement`, `CheckboxElement` and `SwitchElement`,
   one per file (`input-element.tsx`…), all built on `FormElement` in `form-element.tsx`.
   Wrap the form in `<FormProvider {...form}>` and give each element a `name` and a `label`.
   Each one shows its label, an optional `description` and its error, and links them
   for screen readers.
   - Any other prop (`type`, `placeholder`, `autoComplete`, `readOnly`…) goes to the control.
   - `className` goes on the whole field (for grid spans), and `controlClassName` on the control.
   - `hideLabel` keeps the label for screen readers only, and `isOptional` adds "(Optional)".
   - Need a kind that's missing? Add a `<kind>-element.tsx` there, built on `FormElement`, and
     export it from `index.ts`, rather
     than writing a `Controller` in the form. A one-off control (like the sign-in code boxes)
     can still be a `Controller`.
4. **Lists use `useFieldArray`.** Use it for repeated entries and bullet points, with
   objects for items (`{ text }`, not bare strings).
5. **Busy means busy.** Wrap the fields and the form's other buttons in
   `<fieldset disabled={busy}>`, and use `<SubmitButton pending={busy} pendingText="…">`
   from `@/components/submit-button`. It disables itself and shows the spinner.
6. **Server actions** return `{ error?: string }` for problems people can fix. Catch rejected
   calls in the form too (`.catch(() => ({ error: offline }))`), since the network can fail.

## Don't

- Use `form.watch()` or `form.formState`. The React Compiler is on and they can go stale.
- Write validation by hand, or keep a `useState` per field.
- Add a form library, a date picker or a select library. Native `<select>` and `<input>` are enough.

## The one exception

A button with no fields, such as Sign out, can be `<form action={serverAction}>` with
`<SubmitButton pendingText="…">`. It picks up the pending state by itself, with no React
Hook Form.

## Before finishing

Do the small things that make a form nicer: keep what was typed after an error, set
`autoComplete` and `inputMode`, accept messy pastes (add `https://`, split on commas), and
focus what needs attention. Suggest bigger ideas instead of building them. Try it with the
keyboard and at phone width.
